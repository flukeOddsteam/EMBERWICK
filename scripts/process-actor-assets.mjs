import fs from 'node:fs/promises';
import sharp from 'sharp';

const dirs=['S','SE','E','NE','N','NW','W','SW'],sourceDirs=['S','SE','E','NE','N'];
const actors=[
  {id:'elder',file:'public/art/actors/sources/elder-sheet.png',kind:'npc'},
  {id:'shopkeeper',file:'public/art/actors/sources/shopkeeper-sheet.png',kind:'npc'},
  {id:'mossling',file:'public/art/actors/sources/mossling-sheet.png',kind:'monster'},
  {id:'mushcap',file:'public/art/actors/sources/mushcap-sheet.png',kind:'monster'},
  {id:'bramble-boar',file:'public/art/actors/sources/bramble-boar-sheet.png',kind:'monster'},
];
const W=256,H=256,BASE=238;
const getBounds=(d,w,h)=>{let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>24){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}return x1<0?null:{left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}};

for(const actor of actors){
 const meta=await sharp(actor.file).metadata(),cw=meta.width/6,ch=meta.height/5,source=new Map();
 for(let row=0;row<5;row++)for(let col=0;col<6;col++){
  const left=Math.round(col*cw),top=Math.round(row*ch),width=Math.round((col+1)*cw)-left,height=Math.round((row+1)*ch)-top;
  const {data,info}=await sharp(actor.file).extract({left,top,width,height}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  // Generated sheets use a pale checker matte. Flood-fill only neutral matte connected to the cell edge.
  const seen=new Uint8Array(info.width*info.height),queue=new Int32Array(info.width*info.height);let head=0,tail=0;
  const matte=i=>{const p=i*4,r=data[p],g=data[p+1],b=data[p+2];return Math.min(r,g,b)>214&&Math.max(r,g,b)-Math.min(r,g,b)<24};
  const seed=i=>{if(!seen[i]&&matte(i)){seen[i]=1;queue[tail++]=i}};
  for(let x=0;x<info.width;x++){seed(x);seed((info.height-1)*info.width+x)}for(let y=0;y<info.height;y++){seed(y*info.width);seed(y*info.width+info.width-1)}
  while(head<tail){const i=queue[head++],x=i%info.width,y=(i/info.width)|0;data[i*4+3]=0;if(x)seed(i-1);if(x+1<info.width)seed(i+1);if(y)seed(i-info.width);if(y+1<info.height)seed(i+info.width)}
  const bounds=getBounds(data,info.width,info.height);if(!bounds)throw new Error(`${actor.id} empty frame ${row}/${col}`);
  const cropped=await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).extract(bounds).resize({width:Math.max(1,Math.round(bounds.width*Math.min(204/bounds.width,210/bounds.height))),height:Math.max(1,Math.round(bounds.height*Math.min(204/bounds.width,210/bounds.height)))}).png().toBuffer();
  source.set(`${sourceDirs[row]}_${col}`,cropped);
 }
  const files=actor.kind==='npc'?{idle:{frames:[0,1,4,5],fps:6,loop:true},talk:{frames:[1,2,3,4],fps:4,loop:true}}:{idle:{frames:[0,1,4,5],fps:6,loop:true},walk:{frames:[0,1,2,3,4,5],fps:10,loop:true},attack:{frames:[0,1,2,3,4,5],fps:12,loop:false},hit:{frames:[2,3],fps:12,loop:false},die:{frames:[1,2,3,4,5],fps:8,loop:false}};
 for(const [move,cfg] of Object.entries(files)){
  const outFrames=[],packed=[],frames={},animations={};
  for(let di=0;di<dirs.length;di++){
   const srcDir=di<5?dirs[di]:['NE','E','SE'][di-5],mirror=di>=5,seq=[];
   for(let f=0;f<cfg.frames.length;f++){
    let buf=source.get(`${srcDir}_${cfg.frames[f]}`);if(mirror)buf=await sharp(buf).flop().png().toBuffer();
    if(move==='hit')buf=await sharp(buf).modulate({brightness:1.04,saturation:1.2}).tint({r:255,g:135,b:115}).png().toBuffer();
    const m=await sharp(buf).metadata();let width=m.width,height=m.height,alpha=1,angle=0;
    if(move==='die'){const k=[.94,.78,.58,.35,.18][f];width=Math.max(1,Math.round(width*k));height=Math.max(1,Math.round(height*k));alpha=1-f*.18;angle=[-4,-10,-20,-31,-45][f]}
    buf=await sharp(buf).resize({width,height}).rotate(angle,{background:{r:0,g:0,b:0,alpha:0}}).ensureAlpha().linear(alpha,0).png().toBuffer();
    const bm=await sharp(buf).metadata(),left=f*W+Math.round((W-bm.width)/2),top=BASE-bm.height,name=`${actor.id}_${move}_${dirs[di]}_${f}`;
    packed.push({input:buf,left,top:di*H+top});frames[name]={frame:{x:f*W,y:di*H,w:W,h:H},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:W,h:H},sourceSize:{w:W,h:H}};seq.push(name);
   }
   animations[dirs[di]]=seq;
  }
  await fs.mkdir(`public/art/actors/${actor.id}`,{recursive:true});
  await sharp({create:{width:W*cfg.frames.length,height:H*8,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(packed).png().toFile(`public/art/actors/${actor.id}/${move}.png`);
  const json={frames,animations,meta:{app:'EMBERWICK Painted Actor Atlas',version:'1.0',image:`${move}.png`,format:'RGBA8888',size:{w:W*cfg.frames.length,h:H*8},scale:'1',frameSize:{w:W,h:H},anchor:{x:.5,y:.92},fps:cfg.fps,loop:cfg.loop,directions:dirs,mirrored:{SW:'SE',W:'E',NW:'NE'}}};
  await fs.writeFile(`public/art/actors/${actor.id}/${move}.json`,JSON.stringify(json,null,2));
 }
 console.log(`${actor.id}: ${Object.keys(files).join(', ')} painted atlases`);
}
