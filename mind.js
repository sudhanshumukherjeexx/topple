/* A real language model in plain JavaScript. It has 935,040 weights and 4 layers.
   We trained it on simple children's stories (TinyStories), so it can only write such stories. */
export async function load(url = 'data/mind.json'){
  const j = await (await fetch(url)).json(), bin = atob(j.weights), I = new Int8Array(bin.length); for (let i = 0; i < bin.length; i++) I[i] = bin.charCodeAt(i) << 24 >> 24;
  const W = {}; for (const k in j.meta) { const m = j.meta[k], n = m.shape.reduce((a, b) => a * b), r = m.s.length, c = n / r, f = new Float32Array(n); for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) f[y * c + x] = I[m.at + y * c + x] * m.s[y]; W[k] = f; }
  const D = 128, H = 4, Q = D / H, L = 4, F = 512, CTX = 128, V = j.vocab.length, id = new Map(j.vocab.map((t, i) => [t, i])), rank = new Map(j.merges.map((m, i) => [m, i]));
  const mul = (w, x, out, rows, cols) => { for (let r = 0; r < rows; r++) { let s = 0; const o = r * cols; for (let c = 0; c < cols; c += 4) s += w[o + c] * x[c] + w[o + c + 1] * x[c + 1] + w[o + c + 2] * x[c + 2] + w[o + c + 3] * x[c + 3]; out[r] = s; } return out; };
  const norm = (x, w) => { let s = 0; for (let i = 0; i < D; i++) s += x[i] * x[i]; const k = 1 / Math.sqrt(s / D + 1e-5), o = new Float32Array(D); for (let i = 0; i < D; i++) o[i] = x[i] * w[i] * k; return o; };
  const encode = text => { const out = []; for (const w of text.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").match(/'(?:s|t|re|ve|m|ll|d)| ?[A-Za-z]+| ?[0-9]+| ?[^\sA-Za-z0-9]+|\s+(?!\S)|\s+/g) || []) { let p = [...w].map(c => c === ' ' ? 'Ġ' : c === '\n' ? 'Ċ' : c).filter(c => id.has(c)); for (;;) { let b = Infinity, at = -1; for (let i = 0; i < p.length - 1; i++) { const r = rank.get(p[i] + ' ' + p[i + 1]); if (r < b) { b = r; at = i; } } if (at < 0) break; p.splice(at, 2, p[at] + p[at + 1]); } out.push(...p.map(t => id.get(t))); } return out; };
  const show = i => (j.vocab[i] || '').replace(/Ġ/g, ' ').replace(/Ċ/g, '\n');
  const fresh = () => ({n:0, k:[...Array(L)].map(() => new Float32Array(CTX * D)), v:[...Array(L)].map(() => new Float32Array(CTX * D))});
  let S = fresh(), ids = [], logits = null, att = null;
  const step = t => {     // read one token, and remember its keys and values
    const n = S.n, x = new Float32Array(D), a = new Float32Array(n + 1); for (let i = 0; i < D; i++) x[i] = W['te.weight'][t * D + i] + W['pe.weight'][n * D + i];
    for (let l = 0; l < L; l++) { const b = `b.${l}.`, q = mul(W[b + 'qkv.weight'], norm(x, W[b + 'n1.w']), new Float32Array(3 * D), 3 * D, D), K = S.k[l], U = S.v[l], o = new Float32Array(D); K.set(q.subarray(D, 2 * D), n * D); U.set(q.subarray(2 * D), n * D);
      for (let h = 0; h < H; h++) { const e = new Float32Array(n + 1); let m = -Infinity, s = 0; for (let i = 0; i <= n; i++) { let z = 0; for (let d = 0; d < Q; d++) z += q[h * Q + d] * K[i * D + h * Q + d]; e[i] = z / Math.sqrt(Q); m = Math.max(m, e[i]); } for (let i = 0; i <= n; i++) s += e[i] = Math.exp(e[i] - m); for (let i = 0; i <= n; i++) { const p = e[i] / s; a[i] += p / (H * L); for (let d = 0; d < Q; d++) o[h * Q + d] += p * U[i * D + h * Q + d]; } }
      const r = mul(W[b + 'o.weight'], o, new Float32Array(D), D, D); for (let i = 0; i < D; i++) x[i] += r[i]; const u = mul(W[b + 'up.weight'], norm(x, W[b + 'n2.w']), new Float32Array(F), F, D); for (let i = 0; i < F; i++) if (u[i] < 0) u[i] = 0; const y = mul(W[b + 'dn.weight'], u, new Float32Array(D), D, F); for (let i = 0; i < D; i++) x[i] += y[i]; }
    logits = mul(W['te.weight'], norm(x, W['n.w']), new Float32Array(V), V, D); att = a; S.n++;
  };
  const probs = (temp = 1) => { let m = -Infinity, s = 0; for (const x of logits) m = Math.max(m, x); const p = Array.from(logits, x => Math.exp((x - m) / temp)); for (const x of p) s += x; return p.map(x => x / s); };
  const feed = l => { for (const t of l) { if (S.n >= CTX - 1) { ids = ids.slice(-80); S = fresh(); step(0); ids.forEach(step); } ids.push(t); step(t); } };
  return { encode, show, size:Object.values(W).reduce((a, b) => a + b.length, 0),
    read(text){ S = fresh(); ids = []; step(0); feed(encode(text).slice(-90)); return this; },
    next(n = 6){ return probs().map((p, i) => [i, p]).sort((a, b) => b[1] - a[1]).slice(0, n).map(([i, p]) => [i ? show(i).trim() || '␣' : 'end', p, i]); },
    draw(temp = .7){ const p = probs(temp), top = p.map((x, i) => [i, x]).sort((a, b) => b[1] - a[1]).slice(0, 40), s = top.reduce((a, b) => a + b[1], 0); let r = Math.random() * s; for (const [i, x] of top) if ((r -= x) <= 0) return i; return top[0][0]; },
    add(i){ feed([i]); return show(i); }, get text(){ return ids.map(show).join(''); }, tokens:() => ids.map(i => ({id:i, text:show(i).trim()})),
    attention(){ const l = ids.map((t, i) => [show(t).trim() || '␣', att[i + 1]]), s = l.reduce((a, b) => a + b[1], 0) || 1; return l.map(([t, p]) => [t, p / s]); }
  };
}
