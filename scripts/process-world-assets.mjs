import fs from 'node:fs/promises';
import sharp from 'sharp';

const tileNames=['grass','dirt-path','cobblestone','flagstone','riverbank-sand','mud','water','grass-mossy','dirt-worn'];
const vegNames=['grass-tuft','grass-tall','grass-yellow-flowers','clover','daisies-small','daisies-large','fern','reeds','cattails','mushrooms','bush-small','bush-medium','bush-large','bush-flowering','oak-medium','oak-large','pine-medium','pine-large','flower-planter','flower-barrel'];
const villageNames=['bridge','fence-straight','fence-corner','stone-edging','crate','barrel','shop-awning','crate-stack'];
const legacyNames=['elder-house','shop-cottage','windmill-house','flower-cottage','tree-apple','tree-blossom','tree-fruit','tree-willow','fence-rail','fence-woven','notice-board','well','lantern-post','lantern-curve','meadow-flowers','bluebell-patch'];
const root='public/world';
await fs.mkdir(`${root}/tiles`,{recursive:true});await fs.mkdir(`${root}/props`,{recursive:true});
async function grid(source,cols,rows,names,dir,maxDim=512,removeWhite=false){
 const meta=await sharp(source).metadata();
 for(let i=0;i<names.length;i++){
  const col=i%cols,row=Math.floor(i/cols),left=Math.round(col*meta.width/cols),top=Math.round(row*meta.height/rows),right=Math.round((col+1)*meta.width/cols),bottom=Math.round((row+1)*meta.height/rows);
  let im=sharp(source).extract({left,top,width:right-left,height:bottom-top});
  const {data,info}=await im.ensureAlpha().raw().toBuffer({resolveWithObject:true});
  if(removeWhite){const seen=new Uint8Array(info.width*info.height),queue=new Int32Array(info.width*info.height);let head=0,tail=0;const matte=i=>{const q=i*4,r=data[q],g=data[q+1],b=data[q+2];return data[q+3]>12&&Math.min(r,g,b)>190&&Math.max(r,g,b)-Math.min(r,g,b)<46};const seed=i=>{if(!seen[i]&&matte(i)){seen[i]=1;queue[tail++]=i}};for(let x=0;x<info.width;x++){seed(x);seed((info.height-1)*info.width+x)}for(let y=0;y<info.height;y++){seed(y*info.width);seed(y*info.width+info.width-1)}while(head<tail){const i=queue[head++],x=i%info.width,y=(i/info.width)|0;data[i*4+3]=0;if(x)seed(i-1);if(x+1<info.width)seed(i+1);if(y)seed(i-info.width);if(y+1<info.height)seed(i+info.width)}for(let i=0;i<data.length;i+=4){const r=data[i],g=data[i+1],b=data[i+2];if(Math.min(r,g,b)>218&&Math.max(r,g,b)-Math.min(r,g,b)<30)data[i+3]=0}}
  let x0=info.width,y0=info.height,x1=-1,y1=-1;
  for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>14){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  if(x1<0)throw new Error(`empty source cell ${names[i]}`);
  const w=x1-x0+1,h=y1-y0+1,scale=Math.min(maxDim/w,maxDim/h,1),ow=Math.max(1,Math.round(w*scale)),oh=Math.max(1,Math.round(h*scale));
  await sharp(data,{raw:{width:info.width,height:info.height,channels:4}}).extract({left:x0,top:y0,width:w,height:h}).resize(ow,oh).png().toFile(`${root}/${dir}/${names[i]}.png`);
 }
}
// The generated nine-material sheet is scaled onto an exact 3×3 grid, then the opposing edge bands are cross-faded to hide seams.
const terrain='public/art/maps/wickhollow/ground-materials-source.png';
const tileSize=512;
for(let i=0;i<tileNames.length;i++){
 const col=i%3,row=Math.floor(i/3),source=await sharp(terrain).resize(1536,1536,{fit:'fill'}).extract({left:col*512,top:row*512,width:512,height:512}).removeAlpha().raw().toBuffer();
 const out=Buffer.from(source),band=44;
 for(let y=0;y<tileSize;y++)for(let x=0;x<tileSize;x++){
  const wx=Math.min(1,x/band,(tileSize-1-x)/band),wy=Math.min(1,y/band,(tileSize-1-y)/band);
  const mix=(a,b,t)=>Math.round(a*(1-t)+b*t),p=(y*tileSize+x)*3,px=((y*tileSize+(tileSize-1-x))*3),py=(((tileSize-1-y)*tileSize+x)*3),pc=(((tileSize-1-y)*tileSize+(tileSize-1-x))*3);
  // Pull edge pixels toward their opposite edge while leaving the center painted texture untouched.
  const tx=Math.max(0,Math.min(1,.5+(x/tileSize-.5)*2));const ty=Math.max(0,Math.min(1,.5+(y/tileSize-.5)*2));
  for(let c=0;c<3;c++){const horizontal=mix(source[p+c],source[px+c],tx),vertical=mix(source[p+c],source[py+c],ty),opposite=mix(source[pc+c],source[p+c],.5);out[p+c]=Math.max(0,Math.min(255,mix(mix(horizontal,vertical,.5),opposite,(1-Math.min(wx,wy))*.28)))}
 }
 await sharp(out,{raw:{width:512,height:512,channels:3}}).png().toFile(`${root}/tiles/${tileNames[i]}.png`);
}
await grid('public/art/world/sources/vegetation-atlas.png',4,5,vegNames,'props',512);
await grid('public/art/world/sources/village-props-atlas.png',4,2,villageNames,'props',512,true);
// Preserve the existing painted architecture/utility set as individually loadable models.
for(let i=0;i<legacyNames.length;i++)await sharp('public/art/maps/wickhollow/props.png').extract({left:i*512,top:0,width:512,height:512}).png().toFile(`${root}/props/${legacyNames[i]}.png`);
const all=[...vegNames,...villageNames,...legacyNames];
const cfg=id=>{
 const tree=/^(oak|pine|tree-)/.test(id),large=/large|house|cottage|windmill|shop/.test(id),building=/house|cottage|windmill/.test(id),grass=/grass|clover|dais|flower|fern|reed|cattail|mushroom/.test(id),interact=id.includes('mushroom')?{type:'squash',radius:72,strength:.28,duration:900}:grass||id.includes('bush')?{type:'shake',radius:96,strength:.7,duration:900}:null;
 const anchor=id.includes('house')||id.includes('cottage')||id.includes('windmill')?[.5,.98]:[.5,.94];
 return {file:`/world/props/${id}.png`,height:building?350:tree?(large?300:230):id.includes('grass-tall')||id==='reeds'||id==='cattails'?120:grass?84:160,anchor,footprint:{rx:tree?38:building?98:grass?14:28,ry:tree?17:building?45:grass?8:14,dy:0},blocks:tree?[{rx:18,ry:18,dy:-12}]:building?[{rx:92,ry:34,dy:-12}]:id.startsWith('well')?[{rx:32,ry:20,dy:-8}]:id==='barrel'||id==='crate'||id==='crate-stack'?[{rx:24,ry:18,dy:-8}]:[],sway:grass?(id==='grass-tall'||id==='reeds'||id==='cattails'?4:2):tree?1:id.includes('bush')?1:0,interact};
};
const manifest={version:1,style:'Original Wickhollow storybook gouache',props:Object.fromEntries(all.map(id=>[id,cfg(id)]))};
await fs.writeFile(`${root}/manifest.json`,JSON.stringify(manifest,null,2));
console.log(`Wrote ${tileNames.length} 512px terrain tiles and ${all.length} individual prop models`);
