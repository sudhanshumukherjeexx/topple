import torch,torch.nn as nn,torch.nn.functional as F
class RMS(nn.Module):
    def __init__(s,d): super().__init__(); s.w=nn.Parameter(torch.ones(d))
    def forward(s,x): return x*s.w*torch.rsqrt(x.pow(2).mean(-1,keepdim=True)+1e-5)
class Block(nn.Module):
    def __init__(s,d,h,m):
        super().__init__(); s.h=h; s.n1=RMS(d); s.n2=RMS(d); s.qkv=nn.Linear(d,3*d,bias=False); s.o=nn.Linear(d,d,bias=False); s.up=nn.Linear(d,m,bias=False); s.dn=nn.Linear(m,d,bias=False)
    def forward(s,x):
        B,T,D=x.shape; q,k,v=s.qkv(s.n1(x)).view(B,T,3,s.h,D//s.h).permute(2,0,3,1,4)
        x=x+s.o(F.scaled_dot_product_attention(q,k,v,is_causal=True).transpose(1,2).reshape(B,T,D))
        return x+s.dn(F.relu(s.up(s.n2(x))))
class LM(nn.Module):
    def __init__(s,V=1024,d=128,h=4,L=4,m=512,ctx=128):
        super().__init__(); s.ctx=ctx; s.te=nn.Embedding(V,d); s.pe=nn.Embedding(ctx,d); s.b=nn.ModuleList(Block(d,h,m) for _ in range(L)); s.n=RMS(d)
        for p in s.parameters():
            if p.dim()>1: nn.init.normal_(p,0,.02)
        for b in s.b: nn.init.normal_(b.o.weight,0,.02/(2*L)**.5); nn.init.normal_(b.dn.weight,0,.02/(2*L)**.5)
    def forward(s,i,y=None):
        x=s.te(i)+s.pe.weight[:i.shape[1]]
        for b in s.b: x=b(x)
        g=s.n(x)@s.te.weight.T
        return g if y is None else F.cross_entropy(g.view(-1,g.shape[-1]),y.reshape(-1))
