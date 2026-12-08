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
await fs.mkdir(`${root}/decals`,{recursive:true});
const grassSvg=`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="64" viewBox="0 0 128 64"><g fill="none" stroke-linecap="round"><path d="M4 62Q12 39 10 20M10 61Q27 44 27 18M19 63Q35 40 43 27M36 62Q42 39 39 13M48 62Q64 43 67 24M61 64Q72 42 88 34M78 62Q82 39 79 18M94 64Q109 47 118 25M109 63Q118 44 125 37" stroke="#426140" stroke-width="5" opacity=".8"/><path d="M4 62Q12 39 10 20M19 63Q35 40 43 27M48 62Q64 43 67 24M78 62Q82 39 79 18M109 63Q118 44 125 37" stroke="#a7bb70" stroke-width="2.3"/><path d="M27 18l-8 4m8-4-1-8M43 27l-9 1m9-1 4-8M67 24l-8 2m8-2 2-8M88 34l-9-1m9 1 5-8M118 25l-8 1m8-1 2-8" stroke="#d6ca82" stroke-width="2"/><circle cx="32" cy="35" r="2" fill="#efcf83"/><circle cx="74" cy="45" r="2" fill="#f1df9a"/><circle cx="115" cy="46" r="2" fill="#e6bd6e"/></g></svg>`;
const pebbleSvg=`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="64" viewBox="0 0 128 64"><g stroke-linejoin="round"><path d="M6 47q2-10 13-9 9 1 11 9-4 8-14 7-8 0-10-7Z" fill="#777563" stroke="#4f5347" stroke-width="2"/><path d="M29 55q1-9 10-11 11 0 13 9-4 8-13 8-8 0-10-6Z" fill="#afa38a" stroke="#756d59" stroke-width="2"/><path d="M54 46q3-11 13-10 10 2 12 10-3 8-14 8-9 0-11-8Z" fill="#8a8777" stroke="#626355" stroke-width="2"/><path d="M81 54q1-10 11-11 10 1 12 9-3 9-13 9-9 0-10-7Z" fill="#b8ab90" stroke="#736c59" stroke-width="2"/><path d="M104 45q3-9 11-8 9 1 10 9-3 7-11 7-8 0-10-8Z" fill="#777768" stroke="#55594d" stroke-width="2"/><g fill="#e0d6bd" opacity=".62"><ellipse cx="15" cy="42" rx="3" ry="1.4"/><ellipse cx="38" cy="47" rx="3" ry="1.3"/><ellipse cx="62" cy="41" rx="3" ry="1.3"/><ellipse cx="90" cy="47" rx="3" ry="1.4"/><ellipse cx="112" cy="42" rx="2.7" ry="1.2"/></g></g></svg>`;
for(const [name,svg] of [['grass-fringe',grassSvg],['pebble-scatter',pebbleSvg]])await sharp(Buffer.from(svg)).png().toFile(`${root}/decals/${name}.png`);
// Preserve the existing painted architecture/utility set as individually loadable models.
for(let i=0;i<legacyNames.length;i++)await sharp('public/art/maps/wickhollow/props.png').extract({left:i*512,top:0,width:512,height:512}).png().toFile(`${root}/props/${legacyNames[i]}.png`);
const all=[...vegNames,...villageNames,...legacyNames];
const cfg=id=>{
 const tree=/^(oak|pine|tree-)/.test(id),building=/house|cottage|windmill/.test(id),bush=id.startsWith('bush-'),grass=/grass|clover|dais|flower|fern|reed|cattail|mushroom/.test(id),interact=id.includes('mushroom')?{type:'squash',radius:72,strength:.28,duration:900}:grass||bush?{type:'shake',radius:96,strength:.7,duration:900}:null;
 const height=building?230:tree?(id.endsWith('large')?300:210):bush?(id==='bush-small'?55:id==='bush-medium'?72:88):id==='grass-tuft'||id==='clover'?26:id==='grass-yellow-flowers'||id.startsWith('daisies')||id==='mushrooms'?30:id==='fern'?38:id==='grass-tall'?48:id==='reeds'||id==='cattails'?72:id==='flower-planter'||id==='flower-barrel'?44:id==='meadow-flowers'?30:id==='bluebell-patch'?36:id==='bridge'?78:id.startsWith('fence-')?42:id==='stone-edging'?18:id==='crate'?45:id==='barrel'?55:id==='crate-stack'?72:id==='shop-awning'?62:id==='notice-board'?76:id==='well'?72:id.startsWith('lantern-')?92:tree?210:70;
 const anchor=id.includes('house')||id.includes('cottage')||id.includes('windmill')?[.5,.98]:[.5,.94];
 return {file:`/world/props/${id}.png`,height,anchor,footprint:{rx:tree?34:building?66:bush?Math.round(height*.34):grass?Math.max(7,Math.round(height*.28)):Math.max(8,Math.round(height*.3)),ry:tree?16:building?34:bush?15:grass?8:Math.max(6,Math.round(height*.16)),dy:0},blocks:tree?[{rx:16,ry:16,dy:-10}]:building?[{rx:62,ry:28,dy:-10}]:id==='well'?[{rx:22,ry:15,dy:-6}]:id==='barrel'||id==='crate'||id==='crate-stack'?[{rx:Math.round(height*.25),ry:Math.round(height*.18),dy:-5}]:[],sway:grass?(id==='grass-tall'||id==='reeds'||id==='cattails'?4:2):tree?1:bush?1:0,interact};
};
const manifest={version:1,style:'Original Wickhollow storybook gouache',decals:[{kind:'grass-fringe',file:'/world/decals/grass-fringe.png'},{kind:'pebble-scatter',file:'/world/decals/pebble-scatter.png'}],props:Object.fromEntries(all.map(id=>[id,cfg(id)]))};
await fs.writeFile(`${root}/manifest.json`,JSON.stringify(manifest,null,2));
console.log(`Wrote ${tileNames.length} 512px terrain tiles and ${all.length} individual prop models`);
