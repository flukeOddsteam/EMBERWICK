import fs from 'node:fs/promises';
import sharp from 'sharp';
const source='public/art/ui/source/painted-item-icons.png',out='public/art/ui';
const names=['field-bread','scout-blade','reed-vest','moonbristle-charm','healing-potion','generic-loot'];
const meta=await sharp(source).metadata(), cellW=Math.floor(meta.width/3),cellH=Math.floor(meta.height/2),size=96,padding=8,composites=[],frames={};
for(let i=0;i<names.length;i++){
 const row=Math.floor(i/3),col=i%3,left=col*cellW,top=row*cellH;
 const {data,info}=await sharp(source).extract({left,top,width:cellW,height:cellH}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 let x0=info.width,y0=info.height,x1=-1,y1=-1;
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>12){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
 if(x1<0)throw new Error(`No painted icon: ${names[i]}`);
 const icon=await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).resize(size-2*padding,size-2*padding,{fit:'inside'}).png().toBuffer();
 const m=await sharp(icon).metadata();
 const x=col*size+Math.round((size-m.width)/2),y=row*size+Math.round((size-m.height)/2);
 composites.push({input:icon,left:x,top:y});frames[names[i]]={frame:{x:col*size,y:row*size,w:size,h:size},rotated:false,trimmed:false,spriteSourceSize:{x:0,y:0,w:size,h:size},sourceSize:{w:size,h:size}};
}
await sharp({create:{width:size*3,height:size*2,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite(composites).png().toFile(`${out}/items.png`);
await fs.writeFile(`${out}/items.json`,JSON.stringify({frames,meta:{app:'EMBERWICK Original UI Icon Pipeline',version:'1.0',image:'items.png',format:'RGBA8888',size:{w:size*3,h:size*2},scale:'1'}},null,2));
console.log(`Packed ${names.length} painted item icons into ${out}/items.png`);
