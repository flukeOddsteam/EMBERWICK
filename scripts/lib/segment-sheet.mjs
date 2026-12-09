import sharp from 'sharp';

// Splits a generated cols×rows sheet into whole figures.
// Painted figures often straddle the nominal grid lines, so cutting on the grid clips them and drags
// fragments of the neighbouring figure into the cell. Instead we remove the edge-connected matte for
// the whole sheet, label connected regions, give each large region to the grid slot holding its
// centroid, and attach small detached pieces (sparkles, a dropped charm, the ground shadow) to the
// nearest figure.
export async function segmentSheet(file,cols,rows,{minArea=2500,attachDist=40}={}){
  const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const sw=info.width,sh=info.height,N=sw*sh,cw=sw/cols,ch=sh/rows;
  const seen=new Uint8Array(N),queue=new Int32Array(N);let head=0,tail=0;
  const matte=i=>{const p=i*4,r=data[p],g=data[p+1],b=data[p+2];return data[p+3]>0&&Math.min(r,g,b)>214&&Math.max(r,g,b)-Math.min(r,g,b)<24};
  const seed=i=>{if(!seen[i]&&matte(i)){seen[i]=1;queue[tail++]=i}};
  for(let x=0;x<sw;x++){seed(x);seed((sh-1)*sw+x)}for(let y=0;y<sh;y++){seed(y*sw);seed(y*sw+sw-1)}
  while(head<tail){const i=queue[head++],x=i%sw,y=(i/sw)|0;data[i*4+3]=0;if(x)seed(i-1);if(x+1<sw)seed(i+1);if(y)seed(i-sw);if(y+1<sh)seed(i+sw)}
  const lab=new Int32Array(N),comps=[];
  for(let s0=0;s0<N;s0++){
    if(lab[s0]||data[s0*4+3]<=24)continue;const id=comps.length+1;let h=0,t=0;queue[t++]=s0;lab[s0]=id;
    let n=0,sx=0,sy=0,x0=sw,y0=sh,x1=0,y1=0;
    while(h<t){const i=queue[h++],x=i%sw,y=(i/sw)|0;n++;sx+=x;sy+=y;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=sw||Y>=sh)continue;const j=Y*sw+X;if(!lab[j]&&data[j*4+3]>24){lab[j]=id;queue[t++]=j}}}
    comps.push({id,n,cx:sx/n,cy:sy/n,x0,y0,x1,y1});
  }
  const slot=new Map();
  for(const c of comps.filter(c=>c.n>=minArea)){
    const k=`${Math.min(rows-1,Math.floor(c.cy/ch))}_${Math.min(cols-1,Math.floor(c.cx/cw))}`;
    if(!slot.has(k)||slot.get(k).n<c.n)slot.set(k,c);
  }
  if(slot.size!==cols*rows)throw new Error(`${file}: found ${slot.size} figures, expected ${cols*rows}`);
  const owner=new Map();for(const [k,c] of slot)owner.set(c.id,k);
  const gap=(a,b)=>Math.hypot(Math.max(0,b.x0-a.x1,a.x0-b.x1),Math.max(0,b.y0-a.y1,a.y0-b.y1));
  for(const c of comps){if(owner.has(c.id))continue;let best=null,bd=Infinity;for(const [k,b] of slot){const d=gap(c,b);if(d<bd){bd=d;best=k}}if(bd<attachDist)owner.set(c.id,best)}
  const out=new Map();
  for(const k of slot.keys()){
    let x0=sw,y0=sh,x1=0,y1=0;for(const c of comps)if(owner.get(c.id)===k){x0=Math.min(x0,c.x0);y0=Math.min(y0,c.y0);x1=Math.max(x1,c.x1);y1=Math.max(y1,c.y1)}
    const w=x1-x0+1,h=y1-y0+1,raw=Buffer.alloc(w*h*4);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y+y0)*sw+x+x0;if(owner.get(lab[i])===k){const p=i*4,q=(y*w+x)*4;raw[q]=data[p];raw[q+1]=data[p+1];raw[q+2]=data[p+2];raw[q+3]=data[p+3]}}
    out.set(k,{raw,width:w,height:h});
  }
  return out;
}

// Horizontal anchor for a figure: centroid of the lower body (bottom 35% of opaque rows), so a swinging
// sword or a flaring cloak does not drag the whole frame sideways.
export function bodyAnchorX(raw,w,h){
  let top=h,bottom=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(raw[(y*w+x)*4+3]>120){if(y<top)top=y;bottom=y;break}
  if(bottom<0)return w/2;const from=Math.round(bottom-(bottom-top)*.35);let s=0,n=0;
  for(let y=from;y<=bottom;y++)for(let x=0;x<w;x++)if(raw[(y*w+x)*4+3]>120){s+=x;n++}
  return n?s/n:w/2;
}
