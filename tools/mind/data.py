import re,numpy as np
from tokenizers import Tokenizer,models,pre_tokenizers,trainers,decoders
def clean(s):
    for a,b in {'“':'"','”':'"','’':"'",'‘':"'",'—':'-','–':'-','…':'...','é':'e'}.items(): s=s.replace(a,b)
    return s
def stories(f):
    for s in open(f,errors='ignore').read().split('<|endoftext|>'):
        s=re.sub(r'\s*\n\s*','\n',clean(s).strip())
        if s.isascii() and len(s)>100: yield s
if __name__=='__main__':
    T=list(stories('train.txt')); V=list(stories('valid.txt'))[:3000]; print(len(T),len(V))
    t=Tokenizer(models.BPE()); t.pre_tokenizer=pre_tokenizers.ByteLevel(add_prefix_space=False); t.decoder=decoders.ByteLevel()
    alpha=[chr(c) for c in range(33,127)]+['Ġ','Ċ']
    t.train_from_iterator(T[:60000],trainers.BpeTrainer(vocab_size=1024,special_tokens=['<end>'],initial_alphabet=alpha)); t.save('tok.json')
    for n,L in(('train',T),('val',V)):
        out=[]; 
        for i in range(0,len(L),5000):
            for e in t.encode_batch(L[i:i+5000]): out.append(np.array([0]+e.ids,dtype=np.uint16))
        a=np.concatenate(out); a.tofile(n+'.bin'); print(n,len(a))
