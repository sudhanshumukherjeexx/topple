import torch,numpy as np,time,math,sys
from model import LM
torch.manual_seed(1); torch.set_num_threads(2)
D=np.memmap('train.bin',dtype=np.uint16,mode='r'); V=np.memmap('val.bin',dtype=np.uint16,mode='r'); m=LM(); C=m.ctx; B=32
print(sum(p.numel() for p in m.parameters()),flush=True)
o=torch.optim.AdamW(m.parameters(),lr=3e-3,betas=(.9,.98),weight_decay=.05); LIM=float(sys.argv[1]); t0=time.time(); i=0
def b(D,B=B):
    s=np.random.randint(0,len(D)-C-1,B); a=torch.from_numpy(np.stack([D[k:k+C+1] for k in s]).astype(np.int64)); return a[:,:-1],a[:,1:]
while True:
    f=(time.time()-t0)/LIM
    if f>=1: break
    lr=3e-3*min(1,(i+1)/300)*(.04+.96*.5*(1+math.cos(math.pi*f)))
    for g in o.param_groups: g['lr']=lr
    l=m(*b(D)); o.zero_grad(set_to_none=True); l.backward(); torch.nn.utils.clip_grad_norm_(m.parameters(),1.); o.step(); i+=1
    if i%250==0:
        with torch.no_grad(): v=np.mean([m(*b(V,64)).item() for _ in range(4)])
        print(i,int(time.time()-t0),round(l.item(),3),round(float(v),3),flush=True); torch.save(m.state_dict(),'m.pt')
torch.save(m.state_dict(),'m.pt'); print('done',i,flush=True)
