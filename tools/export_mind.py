"""Change the trained model (tools/mind/) into data/mind.json, which the browser can read."""
import torch, json, base64, sys, numpy as np
src = sys.argv[1]; sys.path.insert(0, src)
sd = torch.load(src + '/m.pt', map_location='cpu'); tok = json.load(open(src + '/tok.json'))
W, meta = b'', {}
for k, v in sd.items():
    a = v.float().numpy(); a2 = a.reshape(a.shape[0], -1) if a.ndim > 1 else a.reshape(1, -1)
    s = np.abs(a2).max(1) / 127 + 1e-12; q = np.round(a2 / s[:, None]).clip(-127, 127).astype(np.int8)
    meta[k] = dict(shape=list(a.shape), at=len(W), s=[float('%.5g' % x) for x in s]); W += q.tobytes()
vocab = [None] * len(tok['model']['vocab'])
for t, i in tok['model']['vocab'].items(): vocab[i] = t
E = sd['te.weight'].float(); E = E - E.mean(0); E = E / E.norm(dim=1, keepdim=True)
groups = dict(yellow='cat dog bird bear bunny frog fish'.split(), red='red blue green yellow'.split(), mint='run walk jump play'.split(), pink='happy sad scared excited'.split(), sky='mom dad Mom girl boy'.split(), orange='ball car toy box'.split(), lilac='park house tree garden'.split())
have = {w: tok['model']['vocab'].get('Ġ' + w) for g in groups.values() for w in g}
pts = [(w, c) for c, g in groups.items() for w in g if have[w] is not None]
X = E[[have[w] for w, _ in pts]]; cos = (X @ X.T).numpy()
for (w, _), r in zip(pts, cos): print('%-8s' % w, [pts[j][0] for j in np.argsort(-r)[1:4]])
np.save('/tmp/cos.npy', cos); json.dump([p for p in pts], open('/tmp/pts.json', 'w'))
json.dump(dict(vocab=vocab, merges=[m if isinstance(m, str) else ' '.join(m) for m in tok['model']['merges']], meta=meta, weights=base64.b64encode(W).decode()), open('data/mind.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(W), 'weights,', len(pts), 'words on the map')
