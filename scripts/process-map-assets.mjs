import fs from 'node:fs/promises';
import sharp from 'sharp';
const root='public/art/maps/wickhollow';
const terrain=`${root}/painted-ground-reference.png`;
await sharp(terrain).resize(5760,3840,{fit:'fill',kernel:'lanczos3'}).jpeg({quality:91,mozjpeg:true}).toFile(`${root}/ground.jpg`);
const source=`${root}/painted-props-source.png`,meta=await sharp(source).metadata(),cellCols=4,cellRows=4,W=512,H=512,BASE=478;
const names=['elder-house','shop-cottage','windmill-house','flower-cottage','tree-apple','tree-blossom','tree-fruit','tree-willow','fence-rail','fence-woven','notice-board','well','lantern-post','lantern-curve','meadow-flowers','bluebell-patch'];
const list=[];
function bounds(raw,w,h){let x0=w,y0=h,x1=-1,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(raw[(y*w+x)*4+3]>25){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}return {left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}}
for(let i=0;i<names.length;i++){
 const col=i%4,row=Math.floor(i/4),left=Math.round(col*meta.width/4),right=Math.round((col+1)*meta.width/4),top=Math.round(row*meta.height/4),bottom=Math.round((row+1)*meta.height/4);
 let {data,info}=await sharp(source).extract({left,top,width:right-left,height:bottom-top}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 for(let p=0;p<data.length;p+=4){const [r,g,b]=data.subarray(p,p+3);if(r>175&&r>g*1.62&&r>b*1.52&&g<125)data[p+3]=0}
 const box=bounds(data,info.width,info.height),scale=Math.min(450/box.width,450/box.height),buf=await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).extract(box).resize({width:Math.round(box.width*scale),height:Math.round(box.height*scale),fit:'fill'}).png().toBuffer();
 const pmeta=await sharp(buf).metadata();list.push({name:names[i],buf,width:pmeta.width,height:pmeta.height});
}
const frames={},animations={},composites=[];
for(let i=0;i<list.length;i++){
 const o=list[i],x=i*W+Math.round((W-o.width)/2),y=BASE-o.height;composites.push({input:o.buf,left:x,top:y});frames[o.name]={frame:{x:i*W,y:0,w:W,h:H},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:W,h:H},sourceSize:{w:W,h:H}};animations[o.name]=[o.name]
}
await sharp({create:{width:W*list.length,height:H,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(composites).png().toFile(`${root}/props.png`);
await fs.writeFile(`${root}/props.json`,JSON.stringify({frames,animations,meta:{image:'props.png',format:'RGBA8888',size:{w:W*list.length,h:H},scale:'1',cellSize:{w:W,h:H},anchor:{x:.5,y:BASE/H}}},null,2));
console.log('Painted map ground 5760×3840; 16 prop sprites packed at 512px cells');
