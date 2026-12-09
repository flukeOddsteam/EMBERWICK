"""Generates seamless cartoon stone tiles (flagstone, cobblestone) with crisp mortar lines.
Original procedural art: wrapped Voronoi cells, per-stone colour variation, bevel light, dark outline."""
import numpy as np, sys
from PIL import Image, ImageFilter

def tile(path, n, size, base, var, mortar, outline_w, seed, warm=0):
    rng=np.random.default_rng(seed)
    pts=rng.random((n,2))*size
    # relax points a little for even stones
    for _ in range(3):
        yy,xx=np.mgrid[0:size:4,0:size:4]
        P=np.stack([xx.ravel(),yy.ravel()],1).astype(float)
        best=np.full(len(P),1e9);idx=np.zeros(len(P),int)
        for i,(px,py) in enumerate(pts):
            dx=np.abs(P[:,0]-px);dx=np.minimum(dx,size-dx);dy=np.abs(P[:,1]-py);dy=np.minimum(dy,size-dy)
            d=dx*dx+dy*dy;m=d<best;best[m]=d[m];idx[m]=i
        for i in range(n):
            sel=P[idx==i]
            if len(sel):
                # circular mean on torus
                ang=sel/size*2*np.pi
                pts[i]=(np.arctan2(np.sin(ang).mean(0),np.cos(ang).mean(0))%(2*np.pi))/(2*np.pi)*size
    yy,xx=np.mgrid[0:size,0:size].astype(float)
    d1=np.full((size,size),1e9);d2=np.full((size,size),1e9);id1=np.zeros((size,size),int);vx=np.zeros((size,size));vy=np.zeros((size,size))
    for i,(px,py) in enumerate(pts):
        dx=xx-px;dx=(dx+size/2)%size-size/2;dy=yy-py;dy=(dy+size/2)%size-size/2
        d=np.sqrt(dx*dx+dy*dy)
        m=d<d1
        d2=np.where(m,d1,np.minimum(d2,d));id1=np.where(m,i,id1);vx=np.where(m,dx,vx);vy=np.where(m,dy,vy);d1=np.where(m,d,d1)
    edge=(d2-d1)/2  # distance to cell border
    cols=np.array(base,float)[None,:]+rng.normal(0,var,(n,1))+rng.normal(0,var*.18,(n,3));cols[:,0]+=rng.random(n)*warm
    img=cols[id1]
    # bevel: light from top-left near edges, darker bottom-right
    r=np.maximum(d1,1);nx=vx/r;ny=vy/r
    rim=np.clip(1-edge/18,0,1)**1.5
    shade=(-nx*.6-ny*.8)*rim*48
    img=img-shade[...,None]
    # soft centre highlight
    img+=np.clip(1-d1/40,0,1)[...,None]*10
    # mottling
    noise=np.array(Image.fromarray((rng.random((size//8,size//8))*255).astype(np.uint8)).resize((size,size),Image.BICUBIC)).astype(float)/255-.5
    img+=noise[...,None]*14
    # mortar and outline
    mort=edge<mortar
    img[mort]=np.array([104,92,76])
    line=(edge>=mortar)&(edge<mortar+outline_w)
    img[line]=np.array([70,58,46])
    out=Image.fromarray(np.clip(img,0,255).astype(np.uint8)).filter(ImageFilter.SMOOTH)
    out.save(path)

root=sys.argv[1] if len(sys.argv)>1 else 'public/world/tiles'
tile(f'{root}/flagstone.png',22,512,(176,170,158),9,2.2,2.2,7)
tile(f'{root}/cobblestone.png',70,512,(196,168,128),11,1.8,1.8,11,warm=10)
print('tiles written')
