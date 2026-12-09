"""Seamless cartoon ground tiles: flat colour fields with soft large-scale variation, small
hand-drawn grass tufts / pebbles with dark ink accents. Original procedural art."""
import numpy as np, sys
from PIL import Image, ImageDraw, ImageFilter
S=512
def wrapnoise(rng,cells,amp):
    g=rng.random((cells,cells))
    big=np.tile(g,(3,3))
    im=Image.fromarray((big*255).astype(np.uint8)).resize((S*3,S*3),Image.BICUBIC)
    a=np.array(im).astype(float)[S:2*S,S:2*S]/255-.5
    return a*amp
def base(rng,color,var):
    n=wrapnoise(rng,4,var)+wrapnoise(rng,9,var*.5)
    img=np.zeros((S,S,3));img[:]=color;img+=n[...,None];return img
def stamp(draw_fn,rng,count):
    for _ in range(count):
        x,y=rng.random()*S,rng.random()*S
        for dx in (-S,0,S):
            for dy in (-S,0,S):
                draw_fn(x+dx,y+dy)
def grass(path,color,seed,flowers=True,moss=False):
    rng=np.random.default_rng(seed)
    img=Image.fromarray(np.clip(base(rng,color,26),0,255).astype(np.uint8))
    d=ImageDraw.Draw(img)
    dark=tuple(int(c*.72) for c in color);light=tuple(min(255,int(c*1.18)) for c in color)
    def tuft(x,y):
        s=rng.uniform(5,9);col=dark if rng.random()<.6 else light
        for k in (-1,0,1):
            d.line([(x+k*s*.45,y),(x+k*s*.9,y-s*(1.1 if k==0 else .8))],fill=col,width=2)
    stamp(tuft,rng,170)
    if flowers:
        def flower(x,y):
            c=[(255,250,235),(255,224,110),(240,160,200)][int(rng.random()*3)]
            r=2.2
            d.ellipse([x-r,y-r,x+r,y+r],fill=c,outline=(70,58,46))
        stamp(flower,rng,26)
    img=img.filter(ImageFilter.SMOOTH)
    img.save(path)
def ground(path,color,seed,pebbles=60,peb=(150,130,105)):
    rng=np.random.default_rng(seed)
    img=Image.fromarray(np.clip(base(rng,color,22),0,255).astype(np.uint8));d=ImageDraw.Draw(img)
    def pebble(x,y):
        r=rng.uniform(3,7);c=tuple(int(v*rng.uniform(.9,1.1)) for v in peb)
        d.ellipse([x-r,y-r*.7,x+r,y+r*.7],fill=c,outline=(84,68,52),width=2)
    stamp(pebble,rng,pebbles)
    def crack(x,y):
        d.arc([x-10,y-4,x+10,y+4],0,140,fill=tuple(int(v*.8) for v in color),width=2)
    stamp(crack,rng,40)
    img.filter(ImageFilter.SMOOTH).save(path)
root=sys.argv[1] if len(sys.argv)>1 else 'public/world/tiles'
grass(f'{root}/grass.png',(122,176,72),3)
grass(f'{root}/grass-mossy.png',(104,156,66),5,flowers=False)
ground(f'{root}/dirt-path.png',(206,170,118),7)
ground(f'{root}/dirt-worn.png',(188,156,110),8,pebbles=30)
ground(f'{root}/riverbank-sand.png',(226,204,150),9,pebbles=40,peb=(190,176,150))
ground(f'{root}/mud.png',(140,110,80),10,pebbles=20,peb=(110,90,70))
print('ground tiles written')
