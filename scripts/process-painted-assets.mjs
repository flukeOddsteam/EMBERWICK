import fs from 'node:fs/promises';
import sharp from 'sharp';

const root='public/art/characters/wayfarer';
const out=`${root}/standard`;
const directions=['S','SE','E','NE','N','NW','W','SW'];
const sourceRows=['S','SE','E','NE','N'];
const configs=[
  {move:'idle',file:`${root}/source/painted-idle-sheet.png`,cols:4,rows:5,frames:4,fps:6,loop:true,cellW:400,cellH:360},
  {move:'walk',file:`${root}/source/painted-walk-sheet.png`,cols:6,rows:5,frames:6,fps:10,loop:true,cellW:400,cellH:360},
  {move:'attack',file:`${root}/source/painted-attack-sheet.png`,cols:6,rows:5,frames:6,fps:12,loop:false,cellW:480,cellH:420},
  {move:'skill',file:`${root}/source/painted-skill-sheet.png`,cols:6,rows:5,frames:6,fps:12,loop:false,cellW:480,cellH:420},
  {move:'hit',file:`${root}/source/painted-hit-sheet.png`,cols:6,rows:5,frames:2,fps:10,loop:false,cellW:400,cellH:360},
  {move:'die',file:`${root}/source/painted-die-sheet.png`,cols:6,rows:5,frames:5,fps:8,loop:false,cellW:400,cellH:360},
  {move:'sit',file:`${root}/source/painted-sit-sheet.png`,cols:6,rows:5,frames:2,fps:4,loop:true,cellW:400,cellH:360},
];
await fs.mkdir(out,{recursive:true});
function alphaBounds(raw,w,h){let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=raw[(y*w+x)*4+3];if(a>24){if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y}}return x1<0?null:{left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}}
for(const c of configs){
  const W=c.cellW,H=c.cellH,BASE=Math.round(H*.92),CONTENT_H=318;
  const src=sharp(c.file);const meta=await src.metadata();const cells=[];
  for(let row=0;row<c.rows;row++)for(let col=0;col<c.cols;col++){
    const left=Math.round(col*meta.width/c.cols),right=Math.round((col+1)*meta.width/c.cols),top=Math.round(row*meta.height/c.rows),bottom=Math.round((row+1)*meta.height/c.rows);
    const {data,info}=await sharp(c.file).extract({left,top,width:right-left,height:bottom-top}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    // Strip a neutral matte only when it is connected to the cell edge, preserving pale painted highlights.
    const seen=new Uint8Array(info.width*info.height),queue=new Int32Array(info.width*info.height);let head=0,tail=0;
    const matte=i=>{const p=i*4,r=data[p],g=data[p+1],b=data[p+2];return data[p+3]>0&&Math.min(r,g,b)>214&&Math.max(r,g,b)-Math.min(r,g,b)<24};
    const seed=i=>{if(!seen[i]&&matte(i)){seen[i]=1;queue[tail++]=i}};
    for(let x=0;x<info.width;x++){seed(x);seed((info.height-1)*info.width+x)}for(let y=0;y<info.height;y++){seed(y*info.width);seed(y*info.width+info.width-1)}
    while(head<tail){const i=queue[head++],x=i%info.width,y=(i/info.width)|0;data[i*4+3]=0;if(x)seed(i-1);if(x+1<info.width)seed(i+1);if(y)seed(i-info.width);if(y+1<info.height)seed(i+info.width)}
    const bounds=alphaBounds(data,info.width,info.height);if(!bounds)throw new Error(`Empty ${c.move} frame ${row},${col}`);
    cells.push({row,col,raw:data,width:info.width,height:info.height,bounds});
  }
  const commonScale=Math.min((W-24)/Math.max(...cells.map(x=>x.bounds.width)),CONTENT_H/Math.max(...cells.map(x=>x.bounds.height)));
  const frameBuffers=new Map();
  for(const cell of cells){const cropped=await sharp(cell.raw,{raw:{width:cell.width,height:cell.height,channels:4}}).extract(cell.bounds).resize({width:Math.max(1,Math.round(cell.bounds.width*commonScale)),height:Math.max(1,Math.round(cell.bounds.height*commonScale)),fit:'fill'}).png().toBuffer();const key=`${sourceRows[cell.row]}_${cell.col}`;frameBuffers.set(key,cropped)}
  const packed=[];const frames={};const animations={};
  for(let di=0;di<directions.length;di++){
    const sourceDir=di<5?directions[di]:['NE','E','SE'][di-5];const mirror=di>=5;const row=sourceRows.indexOf(sourceDir);const keyframes=[];
    for(let f=0;f<c.frames;f++){
      let buf=frameBuffers.get(`${sourceDir}_${f}`);if(mirror)buf=await sharp(buf).flop().png().toBuffer();const m=await sharp(buf).metadata();const left=f*W+Math.round((W-m.width)/2),top=BASE-m.height;const name=`wayfarer_${c.move}_${directions[di]}_${f}`;
      packed.push({input:buf,left,top:(di*H)+top});frames[name]={frame:{x:f*W,y:di*H,w:W,h:H},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:W,h:H},sourceSize:{w:W,h:H}};keyframes.push(name)
    }animations[directions[di]]=keyframes
  }
  await sharp({create:{width:W*c.frames,height:H*directions.length,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(packed).png().toFile(`${out}/${c.move}.png`);
  const json={frames,animations,meta:{app:'EMBERWICK Original Sprite Pipeline',version:'1.0',image:`${c.move}.png`,format:'RGBA8888',size:{w:W*c.frames,h:H*directions.length},scale:'1',frameSize:{w:W,h:H},anchor:{x:.5,y:.92},fps:c.fps,loop:c.loop,directions,mirrored:{SW:'SE',W:'E',NW:'NE'},padding:12,contentHeight:CONTENT_H}};
  await fs.writeFile(`${out}/${c.move}.json`,JSON.stringify(json,null,2));console.log(`${c.move}: ${directions.length} directions × ${c.frames} padded painted frames`)
}
