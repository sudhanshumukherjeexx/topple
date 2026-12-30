'use strict';
const NO_EMBED = ['9vM4p9NN0Ts'];   // the owners let these videos play only on YouTube
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const app = $('#app'), IN_CLAUDE = !!window.claude;
let D = {}, st = {done:{}, read:{}, save:{}, code:{}, flat:{}};
try { const o = JSON.parse((localStorage.getItem('topple') || localStorage.getItem('marbleworks') || localStorage.getItem('nightschool')) || '{}'); for (const k in st) if (o[k] && typeof o[k] === 'object') st[k] = o[k]; } catch {}
const keep = () => { try { localStorage.setItem('topple', JSON.stringify(st)); } catch {} };
const plural = (n, w) => n.toLocaleString('en-US') + ' ' + w + (n === 1 ? '' : 's');
const NAMES = {tokens:'Tokens', vectors:'Vectors', learning:'Learning', 'next-token':'Next token', attention:'Attention', training:'Training', inference:'Inference', retrieval:'Retrieval', evals:'Evals', agents:'Agents', context:'Context', security:'Security', production:'Production', systems:'Systems'};
const parts = u => u.problems.length + u.quiz.length;
const got = u => u.problems.filter((_, i) => st.done[u.id + 'p' + i]).length + u.quiz.filter((_, i) => st.done[u.id + 'q' + i]).length;
const lit = u => got(u) === parts(u);
const nextUnit = () => D.course.find(u => !lit(u)) || D.course[0];
const STAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-5-6 5z"/></svg>', STAR2 = STAR.replace('fill="none"', 'fill="currentColor"'), TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l5 5L20 7"/></svg>';

/* ---------- lists in the style of Hacker News ---------- */
const L = {
  blogs:{h:'Engineering blogs', c:'#84d0ff', s:'inference', p:'Companies explain how they built their systems, and what broke. The points come from Hacker News, where engineers vote for the best texts.', data:() => S.blogs.fresh ? D.fresh.posts : D.blogs, chips:['tags', NAMES, 'All units'], sel:{by:['Any company', null], kind:['Any type', {post:'Posts', guide:'Guides', incident:'Incident reports', research:'Research', paper:'Papers'}]}, sort:'pts'},
  videos:{h:'Videos', c:'#ff9a3c', s:'training', p:'These are the best teachers on the internet. Watch one video for each unit. Then do the problems by hand.', data:() => D.videos, chips:['tags', {...NAMES, craft:'Great talks'}, 'All units'], sel:{}, sort:'none'}
};
const S = {}; for (const k in L) S[k] = {q:'', chip:'', sort:L[k].sort, show:'', max:0, n:30, fresh:false, sel:{}};
const mix = a => a;
function pick(k){
  const s = S[k], fr = k === 'blogs' && s.fresh, w = s.q.toLowerCase().split(/\s+/).filter(Boolean);
  let a = L[k].data().filter(x => {
    const id = x.url || x.id;
    if (!fr && s.chip && !x.tags.includes(s.chip)) return false;
    for (const f in s.sel) if (s.sel[f] && !(fr && f === 'kind') && x[f] !== s.sel[f]) return false;
    if (s.max && !fr && !(x.min && x.min <= s.max)) return false;
    if (s.show === 'save' && !st.save[id]) return false;
    if (s.show === 'new' && st.read[id]) return false;
    const t = `${x.t} ${x.by} ${x.note || ''} ${x.site || ''} ${x.y || ''}`.toLowerCase();
    return w.every(v => t.includes(v));
  });
  if (fr) return a;
  if (s.sort === 'mix') return mix(a);
  const o = {pts:(x, y) => y.pts - x.pts, new:(x, y) => y.y - x.y || y.pts - x.pts, old:(x, y) => x.y - y.y, short:(x, y) => (x.min || 999) - (y.min || 999)}[s.sort];
  return o ? a.sort(o) : a;
}
function row(x, n){
  const id = x.url || x.id, url = x.url || 'https://www.youtube.com/watch?v=' + x.id, v = !x.url;
  const m = [x.pts ? (x.hn ? `<a href="https://news.ycombinator.com/item?id=${esc(x.hn)}">${plural(x.pts, 'point')}</a>` : plural(x.pts, 'point')) : '', esc(x.by), x.y ? (x.y < 1000 ? 'about ' + x.y + ' AD' : x.y) : '', x.d ? new Date(x.d + 'T12:00').toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'}) : '', x.min ? x.min + ' min' : ''].filter(Boolean).join(' | ');
  return `<article class="li ${st.read[id] ? 'done' : ''}" data-id="${esc(id)}"><span>${n}.</span><div><h3><a href="${esc(url)}" target="_blank" rel="noopener">${esc(x.t)}</a> ${x.site ? `<small>(${esc(x.site)})</small>` : ''}</h3>${x.note ? `<p>${esc(x.note)}</p>` : ''}<div class="m">${m}</div>${v && !IN_CLAUDE && !NO_EMBED.includes(x.id) ? `<button class="btn" data-play="${esc(x.id)}" style="margin-top:8px">Play here</button>` : ''}</div>
  <div class="ic"><button data-k="save" aria-pressed="${!!st.save[id]}" aria-label="Save: ${esc(x.t)}" title="Save">${st.save[id] ? STAR2 : STAR}</button><button data-k="read" aria-pressed="${!!st.read[id]}" aria-label="${v ? 'Watched' : 'Read'}: ${esc(x.t)}" title="${v ? 'Watched' : 'Read'}">${TICK}</button></div></article>`;
}
function list(k){
  const c = L[k], s = S[k], opt = (o, v, all) => `<option value="">${all}</option>` + Object.entries(o).map(([a, b]) => `<option value="${esc(a)}" ${a === v ? 'selected' : ''}>${esc(b)}</option>`).join('');
  const co = () => Object.fromEntries([...new Set(c.data().map(x => x.by))].sort((a, b) => a.localeCompare(b)).map(x => [x, x]));
  app.innerHTML = `<header class="head" style="--c:${c.c}"><div class="in"><div><h1>${c.h}</h1><p>${c.p}</p></div><img src="img/${c.s}.webp" alt="" width="620" height="500"></div></header><section class="band" style="padding-top:18px"><div class="in"><div class="filt">
  ${k === 'blogs' ? `<div class="chips"><button data-fresh="" aria-pressed="${!s.fresh}">Best of all time</button><button data-fresh="1" aria-pressed="${s.fresh}">New posts</button></div>` : ''}
  ${s.fresh ? '' : `<div class="chips" role="group" aria-label="${c.chips[2]}"><button data-chip="" aria-pressed="${!s.chip}">${c.chips[2]}</button>${Object.entries(c.chips[1]).map(([a, b]) => `<button data-chip="${a}" aria-pressed="${a === s.chip}">${b}</button>`).join('')}</div>`}
  <div class="sel"><input id="f-q" type="search" placeholder="Search" aria-label="Search" value="${esc(s.q)}">
  ${Object.entries(c.sel).filter(([f]) => !(s.fresh && f === 'kind')).map(([f, [all, o]]) => `<select id="f-${f}" data-sel="${f}" aria-label="${all}">${opt(o || co(), s.sel[f], all)}</select>`).join('')}
  ${k === 'videos' || s.fresh ? '' : `<select id="f-max" aria-label="Reading time">${[[0, 'Any length'], [5, '5 minutes or less'], [15, '15 minutes or less'], [30, '30 minutes or less']].map(([a, b]) => `<option value="${a}" ${a === s.max ? 'selected' : ''}>${b}</option>`).join('')}</select><select id="f-sort" aria-label="Sequence">${[...(k === 'essays' ? [['mix', 'A mix of authors']] : []), ['pts', 'Most points'], ['new', 'Newest'], ['old', 'Oldest'], ['short', 'Shortest']].map(([a, b]) => `<option value="${a}" ${a === s.sort ? 'selected' : ''}>${b}</option>`).join('')}</select>`}
  <select id="f-show" aria-label="Show">${[['', 'Show all'], ['new', k === 'videos' ? 'Not watched' : 'Not read'], ['save', 'Saved']].map(([a, b]) => `<option value="${a}" ${a === s.show ? 'selected' : ''}>${b}</option>`).join('')}</select></div></div>
  <p class="soft" id="cnt" role="status"></p><div id="ls"></div></div></section>`;
  const draw = () => {
    const a = pick(k), n = Math.min(s.n, a.length);
    $('#cnt').textContent = (a.length ? plural(a.length, 'result') + '.' : 'Nothing agrees with these filters. Remove one filter.') + (s.fresh ? ` The site looked for new posts on ${new Date(D.fresh.updated + 'T12:00').toLocaleDateString('en-US', {month:'long', day:'numeric', year:'numeric'})}.` : '');
    $('#ls').innerHTML = a.slice(0, n).map((x, i) => row(x, i + 1)).join('') + (n < a.length ? '<button class="btn" id="more" style="margin-top:16px">Show more</button>' : '');
    if ($('#more')) $('#more').onclick = () => { s.n += 30; draw(); $$('#ls .li h3 a')[n]?.focus({preventScroll:true}); };
  };
  draw();
  $('#f-q').oninput = e => { s.q = e.target.value; s.n = 30; draw(); };
  $$('[data-sel]').forEach(e => e.onchange = () => { s.sel[e.dataset.sel] = e.value; s.n = 30; draw(); });
  for (const f of ['max', 'sort', 'show']) if ($('#f-' + f)) $('#f-' + f).onchange = e => { s[f] = f === 'max' ? +e.target.value : e.target.value; s.n = 30; draw(); };
  $$('[data-chip]').forEach(b => b.onclick = () => { s.chip = b.dataset.chip; s.n = 30; $$('[data-chip]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  $$('[data-fresh]').forEach(b => b.onclick = () => { s.fresh = !!b.dataset.fresh; s.sel = {}; s.n = 30; const y = scrollY; list(k); scrollTo(0, y); });
}
app.addEventListener('click', e => {
  const b = e.target.closest('.ic button'), p = e.target.closest('[data-play]');
  if (b) { const li = b.closest('.li'), id = li.dataset.id, k = b.dataset.k; if (st[k][id]) delete st[k][id]; else st[k][id] = 1; keep(); b.setAttribute('aria-pressed', !!st[k][id]); if (k === 'save') b.innerHTML = st.save[id] ? STAR2 : STAR; else li.classList.toggle('done', !!st.read[id]); }
  if (p) p.outerHTML = `<iframe class="play" src="https://www.youtube-nocookie.com/embed/${esc(p.dataset.play)}?autoplay=1" title="Video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
});

/* ---------- the domino chain ---------- */
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let LIBRARY = window.LIBRARY_URL || '../old-news/';
const can3D = () => { if (st.flat.on || calm || navigator.connection?.saveData) return false; try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
/* [name, colour of the page, 1 = light title, what the machine shows] */
const STOPS = [
  ['home', '#ffc52e', 0, ''],
  ['tokens', '#ffa6cd', 0, 'A model cannot read words. The blade cuts your sentence into tokens. Each token is a number.'],
  ['vectors', '#2c50ff', 1, 'Each token gets a place on a map. Words with related meanings stand together. The model found these places by itself.'],
  ['learning', '#ff5c3e', 0, 'The columns show the error of a model. Each step of training makes the error smaller. The first steps are the largest.'],
  ['next-token', '#97e3b8', 0, 'The model gives a chance to each possible next word. A high stack shows a high chance.'],
  ['attention', '#bfa9ff', 0, 'The last word looks back at the words before it. A thick arc shows more attention. The numbers are from the model in this page.'],
  ['training', '#ff9a3c', 0, 'The wheel brings text to the model, again and again. Each turn makes the model a little better.'],
  ['inference', '#84d0ff', 0, 'Each chain is one question. Good engineers run many questions at the same time.'],
  ['retrieval', '#0c7650', 1, 'A model does not know your documents. Search finds the correct tile and gives it to the model.'],
  ['evals', '#ffd04a', 0, 'Do not trust a feeling. Put each answer on the scale, and count.'],
  ['agents', '#ff6a4d', 0, 'An agent is a model in a loop. It thinks, it acts, and it looks at the result.'],
  ['context', '#ffe3b8', 0, 'A model can hold a fixed quantity of text. When a new tile goes in, the oldest tile falls out.'],
  ['security', '#2340d8', 1, 'Some text tries to control your model. Find the black tile before it goes through.'],
  ['production', '#8fdfc4', 0, 'Real users arrive at the same time. Divide the work, and watch the gauges.'],
  ['systems', '#ffb0d2', 0, 'One push goes through the full system. Design all the parts together.'],
  ['end', '#ffd21f', 0, '']];
/* a small domino. The two halves add up to n */
const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8], [0, 2, 3, 4, 5, 6, 8]];
const domino = n => { const h = [Math.floor(n / 2), Math.ceil(n / 2)]; return `<svg class="dom" viewBox="0 0 84 42" aria-hidden="true"><rect x="1.500" y="1.500" width="81" height="39" rx="8" fill="none" stroke="currentColor" stroke-width="3"/><path d="M42 8v26" stroke="currentColor" stroke-width="2.500"/>${h.map((c, i) => PIPS[c].map(p => `<circle cx="${i * 41 + 11 + p % 3 * 10.500}" cy="${10.500 + Math.floor(p / 3) * 10.500}" r="3.700" fill="currentColor"/>`).join('')).join('')}</svg>`; };
const stopOf = id => STOPS.findIndex(s => s[0] === id);
const stage = $('#stage'), cv = $('#world');
let world = null, making = null, leave = () => {}, mind = null, minding = null, story = '';
const paint = (c, light) => { root.style.setProperty('--page', c); root.classList.toggle('light', !!light); };
const getWorld = () => making ??= (async () => {
  const [m] = await Promise.all([import('./chain.js'), document.fonts?.load?.('40px "Bagel Fat One"').catch(() => {}), document.fonts?.load?.('800 20px Figtree').catch(() => {})]);
  const w = m.start(cv, {data:D.start, low:matchMedia('(pointer:coarse)').matches || innerWidth < 800}); w.lost = () => { st.flat.on = 1; world = null; route(); };
  let d = null; cv.onpointerdown = e => { d = {x:e.clientX, y:e.clientY, l:e.clientX, m:0}; };
  cv.onpointermove = e => { const r = cv.getBoundingClientRect(); if (d && (e.buttons || e.pointerType === 'touch')) { const q = e.clientX - d.l; d.l = e.clientX; d.m = Math.max(d.m, Math.hypot(e.clientX - d.x, e.clientY - d.y)); if (Math.abs(e.clientX - d.x) > 8) w.drag(q / r.width * 3); } else if (e.pointerType !== 'touch') w.move(e.clientX - r.left, e.clientY - r.top); };
  cv.onpointerup = () => { if (d && d.m < 9) w.poke(); d = null; w.free(); }; cv.onpointercancel = cv.onpointerleave = () => { d = null; w.free(); };
  return world = window.__world = w;
})().catch(e => { console.warn('3D is off:', e); making = null; st.flat.on = 1; return null; });
const getMind = () => minding ??= import('./mind.js').then(m => m.load()).then(m => { mind = m; m.read(D.start.text); return m; });
const show3 = m => { const d = {tokens:m.tokens(), next:m.next(), attention:m.attention()}; world?.set(d); return d; };

const NAME = i => i === 0 ? 'Start' : i === STOPS.length - 1 ? 'The library' : NAMES[STOPS[i][0]];
function home(){
  const n = nextUnit(), done = D.course.filter(lit).length, flat = !can3D(), last = STOPS.length - 1, total = D.course.length;
  app.innerHTML = `<div id="ride">${STOPS.map(([id, c, l, text], i) => { const u = D.course.find(x => x.id === id), pic = flat ? `<img src="img/${id}.webp" alt="" width="620" height="500" ${i > 1 ? 'loading="lazy"' : ''}>` : '';
    const shell = (h, top, b) => `<section class="stop ${l ? 'pale' : ''}" id="s-${id}" data-i="${i}" ${flat ? `style="background:${c}"` : ''}><div class="col">${h}${pic}<div class="tile"><div class="cap">${top}</div>${b}</div></div></section>`;
    if (!i) return shell('<h1><span>How AI</span> thinks</h1>', `${domino(1)}<b>A free course</b>`, `<p>One word pushes the next, like a line of dominoes. See the 14 parts of a language model. Then build each part yourself.</p><p class="acts"><a class="btn full" href="#${n.id}">${done ? 'Continue' : 'Start'}: ${esc(NAMES[n.id])}</a><a class="btn" href="#course">See all units</a></p>`);
    if (i === last) return shell('<h2>Never stop</h2>', `${domino(12)}<b>The library</b>`, `<p>Take Five gives you five good things to read. They come from more than 900 free essays, memos, letters, and blog posts.</p><p class="acts"><a class="btn full" data-lib href="${LIBRARY}" ${IN_CLAUDE ? 'target="_blank" rel="noopener"' : ''}>Open Take Five</a><a class="btn" href="#blogs">Engineering blogs</a></p>`);
    const play = id === 'tokens' ? `<form class="try" data-try><input id="mine" maxlength="160" autocomplete="off" aria-label="Your sentence" value="${esc(D.start.text)}"><button class="btn">Cut it</button></form>` : id === 'next-token' ? `<p class="story" aria-live="polite"><span id="story"></span></p>` : '';
    return shell(`<h2>${NAMES[id]}</h2>`, `${domino(i)}<b>Unit ${i} of ${total}</b>${lit(u) ? '<span>Complete</span>' : ''}`, `<p>${text}</p>${play}<p class="acts"><a class="btn full" href="#${id}">${lit(u) ? 'Open again' : 'Open this unit'}</a>${id === 'next-token' ? '<button class="btn" data-word="1">Add one token</button><button class="btn" data-word="24">Write more</button>' : ''}</p>`); }).join('')}</div>
    <nav id="rail" aria-label="Parts">${STOPS.map(([id], i) => `<a href="#" data-go="${i}" aria-label="${NAME(i)}" title="${NAME(i)}" class="${D.course.some(u => u.id === id && lit(u)) ? 'lit' : ''}"></a>`).join('')}</nav>`;
  const secs = $$('.stop'), rail = $$('#rail a'), off = new AbortController(), o = {signal:off.signal, passive:true};
  const setStory = () => { const e = $('#story'); if (e) e.textContent = story || D.start.text; }; setStory();
  const near = i => rail.forEach((a, k) => a.toggleAttribute('aria-current', k === i));
  const go = i => scrollTo({top:scrollY + secs[i].getBoundingClientRect().top + (secs[i].offsetHeight - innerHeight) / 2, behavior:calm ? 'auto' : 'smooth'});
  $('#rail').onclick = e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); go(+a.dataset.go); };
  $('[data-try]').onsubmit = async e => { e.preventDefault(); const b = $('button', e.target), v = $('#mine').value.trim() || D.start.text; b.disabled = true; b.textContent = 'Loading'; const m = await getMind().catch(() => null); b.disabled = false; b.textContent = 'Cut it'; if (!m) return; m.read(v); story = m.text; setStory(); show3(m); $('#mine').blur(); };
  let writing = 0; $$('[data-word]').forEach(b => b.onclick = async () => { const n = +b.dataset.word; if (writing) { writing = 0; return; } writing = n; b.disabled = n === 1; const m = await getMind().catch(() => null); b.disabled = false; if (!m) { writing = 0; return; } if (!story) story = m.text; if (n > 1) b.textContent = 'Stop'; for (let i = 0; i < n && writing && b.isConnected; i++) { const k = m.draw(); if (!k) { story += ' The end.'; m.read(D.start.text); setStory(); story = ''; break; } story += m.add(k); setStory(); if (n > 1) await new Promise(r => setTimeout(r, 130)); } writing = 0; b.textContent = n > 1 ? 'Write more' : 'Add one token'; show3(m); world?.poke(); });
  const place = () => { const c = secs.map(s => { const r = s.getBoundingClientRect(); return r.top + r.height / 2; }), y = innerHeight / 2; if (y <= c[0]) return 0; for (let i = 0; i < c.length - 1; i++) if (y < c[i + 1]) return i + (y - c[i]) / (c[i + 1] - c[i]); return c.length - 1; };
  if (flat) { paint(STOPS[0][1], 0); const tick = () => { const p = Math.round(place()); near(p); paint(STOPS[p][1], STOPS[p][2]); }; addEventListener('scroll', tick, o); tick(); root.classList.add('ride'); leave = () => { off.abort(); root.classList.remove('ride', 'light'); leave = () => {}; }; return; }
  root.classList.add('ride', 'deep'); document.body.prepend(stage); stage.className = 'on'; let on = true, now = -1, wP = 0;
  const cols = secs.map(s => $('.col', s));
  /* Only one topic shows its text. Measure the free space, and put the machine there. */
  const show = p => { wP = p; const i = Math.round(p), k = Math.abs(p - i) < .355 ? i : -1; if (k === now) return; now = k; cols.forEach((c, j) => { c.classList.toggle('on', j === k); c.classList.toggle('past', j < (k < 0 ? p : k)); }); if (k >= 0) near(k); };
  const size = () => { const W = stage.clientWidth, H = stage.clientHeight, vis = innerHeight, tall = W / vis < .95, bar = $('#bar').offsetHeight, edge = $('#rail').getBoundingClientRect().left - 6;
    cols.forEach(c => { const h = $('h1,h2', c), t = $('.tile', c); t.style.zoom = 1; const room = c.clientHeight - h.offsetHeight - (tall ? vis * .27 : 34), need = t.offsetHeight; if (need > room) t.style.zoom = Math.max(.76, room / need).toFixed(3); });
    const list = cols.map(c => { const h = $('h1,h2', c), t = $('.tile', c), o = c.offsetTop, x = c.offsetLeft; let L, R, U, B; if (tall) { L = 4; R = edge; U = o + h.offsetTop + h.offsetHeight + 4; B = o + c.clientHeight - t.getBoundingClientRect().height - 10; if (!c.classList.contains('on')) B = o + c.clientHeight - t.offsetHeight * (+t.style.zoom || 1) - 10; } else { const g = document.createRange(); g.selectNodeContents(h); L = Math.max(x + c.offsetWidth, g.getBoundingClientRect().right) + 14; R = edge; U = bar + 4; B = vis - 18; } const w = Math.max(80, R - L), z = Math.max(80, B - U); return {cx:(L + w / 2) / W, cy:(U + z / 2) / H, w:w / W * .97, h:z / H * .97}; });
    world?.view(list[0], 'ride', list); };
  const foot = $('footer'); let was0 = 0; show(0); paint(STOPS[0][1], 0); addEventListener('scroll', () => { const p = place(); world?.scroll(p); if (!world) show(p); const v = Math.max(0, Math.round(innerHeight - foot.getBoundingClientRect().top)); if (v !== was0) root.style.setProperty('--foot', (was0 = v) + 'px'); }, o);
  let iw = innerWidth, ih = innerHeight; addEventListener('resize', () => { if (innerWidth === iw && Math.abs(innerHeight - ih) < 120) return; iw = innerWidth; ih = innerHeight; size(); }, o); document.fonts?.ready.then(() => on && size());
  leave = () => { on = false; writing = 0; off.abort(); world?.stop(); if (world) world.onframe = null; stage.className = ''; root.classList.remove('ride', 'deep', 'light'); leave = () => {}; };
  getWorld().then(w => { if (!on) return; if (!w) return route(); let was = -1; w.onframe = (p, c, l) => { show(p); if (c !== was) { was = c; paint(c, l); } }; size(); w.jump(place()); w.ready = () => cv.classList.add('live'); w.go(); (window.requestIdleCallback || setTimeout)(() => { if (on) w.prepare(1); }); });
}
/* the same machine, at the top of a unit page */
function mount(u){
  const box = $('#mach'), i = stopOf(u.id), [, c, l] = STOPS[i]; paint(c, l); root.classList.toggle('light', !!l); root.classList.add('unit'); let on = true, fitted = null;
  const io = new IntersectionObserver(([e]) => { if (!world) return; if (e.isIntersecting) world.go(); else world.stop(); });
  const old = leave; leave = () => { on = false; io.disconnect(); world?.stop(); document.body.prepend(stage); stage.className = ''; root.classList.remove('unit', 'light'); leave = old; leave(); };
  if (!can3D()) { box.innerHTML = `<img src="img/${u.id}.webp" alt="" width="620" height="500">`; return; }
  getWorld().then(w => { if (!on) return; if (!w) { box.innerHTML = `<img src="img/${u.id}.webp" alt="">`; return; } const uh = box.closest('.uh'); uh.prepend(stage); stage.className = 'in'; w.onframe = null; fitted = () => { const R = uh.getBoundingClientRect(), r = box.getBoundingClientRect(); w.view({cx:(r.left - R.left + r.width / 2) / R.width, cy:(r.top - R.top + r.height * .52) / R.height, w:r.width / R.width * .97, h:r.height / R.height * .93}, 'one'); }; fitted(); w.jump(i); w.ready = () => cv.classList.add('live'); w.go(); io.observe(box); });
  const f = () => { if (on) fitted?.(); else removeEventListener('resize', f); }; addEventListener('resize', f);
}
function course(){
  const n = nextUnit(); app.innerHTML = `<header class="head" style="--c:#ffc52e"><div class="in"><div><h1>The course</h1><p>Do the units in sequence, because each one uses the one before it. A good speed is one unit each week. You must know basic Python: lists, dictionaries, loops, and functions.</p></div></div></header><section class="band"><div class="in">
  <ol class="cards">${D.course.map((u, i) => { const [, c, l] = STOPS[i + 1]; return `<li><a href="#${u.id}" class="${l ? 'pale' : ''}" style="--c:${c}"><img src="img/${u.id}.webp" alt="" width="620" height="500" loading="lazy"><span class="half"><span class="nm">${NAMES[u.id]}</span>${domino(i + 1)}<span class="gl">${esc(u.goal)}</span>${lit(u) ? '<span class="ok">Complete</span>' : got(u) ? `<span class="ok">${got(u)} of ${parts(u)} done</span>` : u === n ? '<span class="ok">Do this next</span>' : ''}</span></a></li>`; }).join('')}</ol>
  <div class="sec"><h2>See all the parts together</h2><p>The library bot is a broken AI product. Repair its search, its rules, and its tools until each test passes. Do this after unit 9.</p><p><a class="btn" href="lab.html">Open the library bot</a></p></div>
  <div class="sec"><h2>Six projects to show an employer</h2><p>Units teach you the parts. Projects show that you can use them. A project is complete only when a stranger can check it.</p><ol class="proj">
  <li><h3>A test set</h3><p>Select a subject that you know well. Write 30 real questions and the answers that you accept.</p><p><b>Complete when:</b> five questions have no answer in the source, and two friends agree with your marks.</p></li>
  <li><h3>A search system with a score</h3><p>Cut a handbook into chunks. Build keyword search, then vector search, then use both.</p><p><b>Complete when:</b> you can show recall@3 for the three versions in one table.</p></li>
  <li><h3>A bot that says "I do not know"</h3><p>Connect your search to a model. Log each question, the chunks, and the answer.</p><p><b>Complete when:</b> you read 50 logs by hand and put the errors into named groups.</p></li>
  <li><h3>A small GPT</h3><p>Follow the Karpathy video, and train a model on text that you like.</p><p><b>Complete when:</b> you can explain each line to a friend.</p></li>
  <li><h3>An agent with one tool</h3><p>Write the loop yourself. Do not use a framework.</p><p><b>Complete when:</b> it stops by itself, it continues after a tool error, and it never does more than five steps.</p></li>
  <li><h3>An attack and a defense</h3><p>Hide an instruction in a document, and see if your bot obeys. Then limit what the bot can do.</p><p><b>Complete when:</b> you publish the score before and after, the cost for each question, and one problem that you did not solve.</p></li></ol></div></div></section>`;
}
const hl = c => esc(c).replace(/(#(?![0-9]+;)[^\n]*)|(f?&#39;.*?&#39;|f?&#34;.*?&#34;)|\b(def|return|for|in|if|else|elif|while|import|from|as|class|not|and|or|try|except|raise|break|True|False|None|lambda|pass)\b/g, (m, a, b, k) => a ? `<span class="c">${a}</span>` : b ? `<span class="s">${b}</span>` : `<span class="k">${k}</span>`);
function unit(u){
  const i = D.course.indexOf(u), nx = D.course[i + 1], vids = u.videos.map(v => D.videos.find(x => x.id === v)).filter(Boolean), more = D.videos.filter(v => v.tags.includes(u.id) && !u.videos.includes(v.id)), posts = D.blogs.filter(b => b.tags.includes(u.id)).sort((a, b) => b.tags.includes(u.id) - a.tags.includes(u.id) || (a.tags[0] === u.id ? 0 : 1) - (b.tags[0] === u.id ? 0 : 1) || b.pts - a.pts).slice(0, 8);
  app.innerHTML = `<header class="uh ${STOPS[i + 1][2] ? 'pale' : ''}" style="--c:${STOPS[i + 1][1]}"><div class="in"><div class="tx"><h1>${esc(NAMES[u.id])}</h1><div class="tile"><div class="cap">${domino(i + 1)}<b>Unit ${i + 1} of ${D.course.length}</b></div><p>${esc(u.goal)}</p></div></div><div id="mach"></div></div></header><section class="band"><div class="in" style="max-width:820px">
  <div class="sec"><h2>The idea</h2>${u.text.map(t => `<p>${esc(t)}</p>`).join('')}</div>
  <div class="sec"><h2>Do it by hand</h2>${u.walk.map(w => `<div class="cell"><p>${esc(w.say)}</p><pre class="${w.out ? '' : 'solo'}"><code>${hl(w.code)}</code></pre>${w.out ? `<pre class="out"><code>${esc(w.out)}</code></pre>` : ''}</div>`).join('')}</div>
  <div class="sec"><h2>Solve these problems</h2><p>Write the function and press Run. The first run takes some seconds, because Python must load.</p>${u.problems.map((p, j) => { const id = u.id + 'p' + j; return `<div class="prob ${st.done[id] ? 'ok' : ''}" id="${id}"><h3>${esc(p.t)}</h3><p>${esc(p.task)}</p><textarea class="code" id="c-${id}" rows="${Math.max(9, p.start.split('\n').length + 5)}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Your code: ${esc(p.t)}">${esc(st.code[id] ?? p.start)}</textarea><div class="acts" style="margin-top:10px"><button class="btn full" data-run="${j}">Run</button><button class="btn" data-hint="${j}">Hint</button><button class="btn" data-sol="${j}">Solution</button><button class="btn" data-reset="${j}">Start again</button></div><div class="res" role="status">${st.done[id] ? '<b>Solved.</b>' : ''}</div></div>`; }).join('')}</div>
  <div class="sec"><h2>Check yourself</h2>${u.quiz.map(([q, o, r, why], j) => `<div class="qz" data-q="${j}"><p><b>${esc(q)}</b></p>${o.map((x, n) => `<button class="opt" data-o="${n}">${esc(x)}</button>`).join('')}<p class="res" role="status"></p></div>`).join('')}</div>
  ${vids.length + more.length ? `<div class="sec"><h2>Watch</h2>${[...vids, ...more].map((v, n) => row(v, n + 1)).join('')}</div>` : ''}
  <div class="sec"><h2>Read how companies do it</h2>${posts.map((p, n) => row(p, n + 1)).join('')}<p style="margin-top:14px"><button class="btn" id="all">Show all posts for this unit</button></p></div>
  <div class="sec"><h2>Words</h2><dl>${u.words.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>
  <div class="nx"><a class="btn" href="#course">All units</a>${nx ? `<a class="btn full" href="#${nx.id}">Next: ${esc(nx.title)}</a>` : `<a class="btn full" href="lab.html">Repair the library bot</a>`}</div></div></section>`;
  mount(u); $('#all').onclick = () => { Object.assign(S.blogs, {chip:u.id, fresh:false, q:'', sel:{}, max:0, show:''}); location.hash = 'blogs'; };
  u.problems.forEach((p, j) => {
    const id = u.id + 'p' + j, box = $('#' + id), ta = $('textarea', box), res = $('.res', box), say = (c, h) => { res.className = 'res ' + c; res.innerHTML = h; };
    ta.oninput = () => { st.code[id] = ta.value; keep(); };
    ta.onkeydown = e => {
      if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); ta.oninput(); }
      if (e.key === 'Escape') $('[data-run]', box).focus();
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('[data-run]', box).click(); }
      else if (e.key === 'Enter') { const b = ta.value.slice(0, ta.selectionStart), l = b.slice(b.lastIndexOf('\n') + 1), ind = l.match(/^ */)[0] + (l.trimEnd().endsWith(':') ? '    ' : ''); if (ind) { e.preventDefault(); ta.setRangeText('\n' + ind, ta.selectionStart, ta.selectionEnd, 'end'); ta.oninput(); } }
    };
    $('[data-run]', box).onclick = async e => {
      const b = e.currentTarget; b.disabled = true; say('', py ? 'The tests are running.' : 'Python is loading. This happens one time.');
      const r = await run(ta.value, p.test); b.disabled = false; if (!box.isConnected) return;
      const out = r.out ? `<pre class="out" style="border-radius:8px;margin-top:8px">${esc(r.out.slice(0, 4000))}</pre>` : '';
      if (r.ok) { st.done[id] = 1; keep(); box.classList.add('ok'); say('y', '<b>All tests pass.</b>' + (lit(u) ? ' You completed this unit.' : '') + out); }
      else say('n', `<b>${r.fail ? 'Not yet.' : 'Python stopped.'}</b> ${esc(r.msg)}` + out);
    };
    $('[data-hint]', box).onclick = () => say('', '<b>Hint</b> ' + esc(p.hint));
    $('[data-sol]', box).onclick = () => say('', `<b>One solution</b><pre class="solo" style="margin-top:8px"><code>${hl(p.sol)}</code></pre>`);
    $('[data-reset]', box).onclick = () => { ta.value = p.start; delete st.code[id]; keep(); say('', ''); };
  });
  $$('.qz').forEach(z => { const j = +z.dataset.q, [, , r, why] = u.quiz[j]; const show = n => { $$('.opt', z).forEach((o, k) => { o.disabled = true; o.classList.add(k === r ? 'y' : k === n ? 'n' : 'z'); }); $('.res', z).className = 'res ' + (n === r ? 'y' : 'n'); $('.res', z).innerHTML = `<b>${n === r ? 'Correct.' : 'Not correct.'}</b> ${esc(why)}`; };
    if (st.done[u.id + 'q' + j]) show(r); else $$('.opt', z).forEach(o => o.onclick = () => { st.done[u.id + 'q' + j] = 1; keep(); show(+o.dataset.o); }); });
}

/* ---------- Python in the page (Pyodide, in a worker) ---------- */
let py = null, job = null, count = 0;
const PY = 'https://cdn.jsdelivr.net/pyodide/v0.28.3/full/';
const WORKER = `importScripts('${PY}pyodide.js');
const ready = loadPyodide({indexURL:'${PY}'}).then(p => { postMessage({ready:1}); return p; }).catch(e => postMessage({dead:String(e)}));
onmessage = async e => { const p = await ready; if (!p) return; p.globals.set('_code', e.data.code); p.globals.set('_test', e.data.test);
 const r = p.runPython(${JSON.stringify(`
import io, contextlib, traceback, json
_f = io.StringIO(); _r = {'ok': True}
def _go():
    g = {'__name__': 'main'}
    try:
        with contextlib.redirect_stdout(_f):
            exec(compile(_code, 'your code', 'exec'), g)
            try: exec(compile(_test, 'test', 'exec'), g)
            except AssertionError as e: return {'fail': True, 'msg': str(e) or 'One test did not pass.'}
        return {'ok': True}
    except BaseException as e:
        line = e.lineno if isinstance(e, SyntaxError) else next((t.lineno for t in reversed(traceback.extract_tb(e.__traceback__)) if t.filename == 'your code'), None)
        return {'msg': type(e).__name__ + ': ' + str(getattr(e, 'msg', e)) + (f' (line {line} of your code)' if line else '')}
_r = _go(); _r['out'] = _f.getvalue(); json.dumps(_r)
`)}); postMessage({id:e.data.id, r:JSON.parse(r)}); };`;
function run(code, test){
  return new Promise(ok => {
    const id = ++count; let timer;
    const end = r => { clearTimeout(timer); job = null; ok(r); };
    const kill = r => { py?.w.terminate(); py = null; end(r); };
    const go = () => { timer = setTimeout(() => kill({msg:'The code ran for more than 10 seconds. Look for a loop that does not stop.'}), 10000); py.w.postMessage({id, code, test}); };
    job = {id, end};
    if (py?.ready) return go();
    timer = setTimeout(() => kill({msg:'Python did not load. Check your connection, and press Run again.'}), 60000);
    if (!py) {
      try { py = {w:new Worker(URL.createObjectURL(new Blob([WORKER], {type:'text/javascript'}))), ready:false}; } catch (e) { return kill({msg:'This browser cannot run Python here.'}); }
      py.w.onerror = () => job && kill({msg:'Python did not load. Check your connection, and press Run again.'});
      py.w.onmessage = e => { const d = e.data; if (d.ready) { py.ready = true; clearTimeout(timer); py.start?.(); } else if (d.dead) kill({msg:'Python did not load. Check your connection, and press Run again.'}); else if (job && d.id === job.id) job.end(d.r); };
    }
    py.start = go;
  });
}

/* ---------- about ---------- */
function about(){
  app.innerHTML = `<section class="band"><div class="in" style="max-width:820px"><h1>How this site works</h1>
  <div class="sec"><h2>The language</h2><p>We write this site with the main rules of ASD-STE100, Simplified Technical English. Aircraft companies use this standard so that all people can understand their manuals. Sentences are short. Each sentence has one idea. We use the same word for the same thing.</p><p>No official body checked the text. Titles and linked texts keep their own words.</p></div>
  <div class="sec"><h2>The points</h2><p>The points come from Hacker News. When a text appeared there more than one time, we show the highest number. A text with no points can be excellent, because Hacker News readers prefer technology.</p></div>
  <div class="sec"><h2>The daily update</h2><p>Each day, GitHub runs a small program. It reads ${D.fresh.blogs} blogs and adds the new posts. It also updates the points. The last update was on ${esc(D.fresh.updated)}.</p></div>
  <div class="sec"><h2>The dominoes</h2><p>We draw the dominoes with three.js. All of it is code. There are no models from other people. It stops when you do not look at it.</p><p><button class="btn" id="flat">${st.flat.on ? 'Use the 3D dominoes' : 'Use pictures, not 3D'}</button></p></div>
  <div class="sec"><h2>The small model</h2><p>A real language model runs in this page. It has 935,040 weights. We trained it for this site on TinyStories, a set of simple children's stories. It writes only such stories, and it makes many errors. ChatGPT-size models use the same method with many more weights.</p><p>The tokens, the word map, the chances, and the arcs on the front page come from this model. We made the map flat, so the distances are not exact. The other machines show an idea, not a measurement. Your text stays in your browser.</p></div>
  <div class="sec"><h2>Your data</h2><p>The site saves your code, your progress, and your list in this browser only. If you clear the browser data, you lose them.</p></div>
  <div class="sec"><h2>The selection</h2><p>We selected each text by hand, with the help of Claude. The notes are our own words. Each author keeps all rights to the linked text. Some sites ask you to register.</p></div></div></section>`;
  $('#flat').onclick = () => { if (st.flat.on) delete st.flat.on; else st.flat.on = 1; keep(); making = world ? making : null; location.hash = 'home'; };
}

/* ---------- routes ---------- */
let first = true;
function route(){ leave(); if (!first && document.startViewTransition && !calm && !document.hidden) document.startViewTransition(show); else show(); }
function show(){
  const h = location.hash.slice(1) || 'home', u = D.course.find(x => x.id === h);
  if (h === 'essays') { location.replace(LIBRARY); return; } if (!u && h !== 'home' && h) paint(L[h]?.c || '#ffc52e', 0); if (u) unit(u); else if (L[h]) list(h); else ({course, about}[h] || home)();
  $$('#bar a').forEach(a => { const t = a.hash.slice(1); t === h || (t === 'course' && u) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  document.title = (u ? u.title + ' | ' : L[h] ? L[h].h + ' | ' : '') + 'Topple';
  if (!first) { scrollTo(0, 0); const t = $('h1', app); t.tabIndex = -1; t.focus({preventScroll:true}); } first = false;
}
{ const l = $('#lib'); l.href = LIBRARY; if (IN_CLAUDE) { l.target = '_blank'; l.rel = 'noopener'; } }
if (!window.LIBRARY_URL && !IN_CLAUDE) fetch('../take-five/data/fresh.json', {method:'HEAD'}).then(r => { if (!r.ok) return; LIBRARY = '../take-five/'; document.querySelectorAll('#lib,[data-lib]').forEach(a => a.href = LIBRARY); }).catch(() => {});   // the library can be at its new address or at its old one
Promise.all(['course', 'blogs', 'videos', 'fresh', 'start'].map(f => fetch(`data/${f}.json`).then(r => { if (!r.ok) throw Error(f); return r.json(); }).then(j => D[f] = j)))
  .then(() => { route(); addEventListener('hashchange', route); })
  .catch(() => { app.innerHTML = '<div class="band"><div class="in"><h1>The page did not load</h1><p>Check your connection, and load the page again. If you opened this file on your computer, start a small server first: <code>python3 -m http.server</code></p></div></div>'; });
