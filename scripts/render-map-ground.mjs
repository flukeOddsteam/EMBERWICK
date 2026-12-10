import fs from 'node:fs/promises';
import sharp from 'sharp';

const tileNames=['grass','dirt-path','cobblestone','flagstone','riverbank-sand','mud','water','grass-mossy','dirt-worn'];
const decode36=s=>Number.parseInt(s,36);
const resizedTiles=new Map();
const tiledMaterial=async(name,w,h)=>{
  const paved=name==='cobblestone'||name==='flagstone',tw=paved?215:512,th=paved?159:399,key=`${name}:${tw}:${th}`;
  let tile=resizedTiles.get(key);if(!tile){const decoded=await sharp(`public/world/tiles/${name}.png`).resize(tw,th).ensureAlpha().raw().toBuffer({resolveWithObject:true});tile={data:decoded.data,width:tw,height:th};resizedTiles.set(key,tile)}
  const out=Buffer.alloc(w*h*4),rowBytes=tw*4;for(let y=0;y<h;y++){const source=(y%th)*rowBytes,dest=y*w*4;for(let x=0;x<w;x+=tw){const count=Math.min(tw,w-x)*4;tile.data.copy(out,dest+x*4,source,source+count)}}
  return sharp(out,{raw:{width:w,height:h,channels:4}}).png().toBuffer();
};
for(const id of ['wickhollow','mossfern']){
  const map=JSON.parse(await fs.readFile(`public/world/maps/${id}.json`,'utf8')),manifest=JSON.parse(await fs.readFile('public/world/manifest.json','utf8')).props;
  const {columns,rowsData}=map.grid,rows=rowsData.length,w=map.width,h=map.height;
  let image=await tiledMaterial('grass',w,h);
  const layers=[],used=new Set();for(const row of rowsData)for(let x=0;x<row.length;x+=2)used.add(decode36(row[x]));
  for(const name of tileNames.slice(1)){
    const index=map.materials.indexOf(name);if(index<0||!used.has(index))continue;
    const raw=Buffer.alloc(columns*rows*4);
    for(let gy=0;gy<rows;gy++){const row=rowsData[gy];for(let gx=0;gx<columns;gx++){
      const i=(gy*columns+gx)*4,mat=decode36(row[gx*2]),cover=decode36(row[gx*2+1]);let a=mat===index?cover/31:0;
      if(a>0&&a<1){let n=(Math.sin((gx+17)*12.9898+(gy+29)*78.233)*43758.5453)%1;a=Math.max(0,Math.min(1,a+(n-.5)*.16))}
      raw[i]=raw[i+1]=raw[i+2]=255;raw[i+3]=Math.round(a*255);
    }}
    const mask=await sharp(raw,{raw:{width:columns,height:rows,channels:4}}).resize(w,h,{kernel:'lanczos3'}).blur(name==='cobblestone'||name==='flagstone'?2.5:18).png().toBuffer();
    const patterned=await tiledMaterial(name,w,h);
    const layer=await sharp(patterned).composite([{input:mask,blend:'dest-in'}]).png().toBuffer();
    layers.push({input:layer});
  }
  // Soft oval contact shadows use each model's ground footprint instead of image silhouettes.
  const shadows=map.props.flatMap(p=>{const d=manifest[p.prop];if(!d||d.height<55)return[];const f=d.footprint;return[`<ellipse cx="${p.x}" cy="${p.y+(f.dy||0)+3}" rx="${Math.max(10,f.rx*1.12)}" ry="${Math.max(5,f.ry*.78)}" fill="#27321f" opacity=".2"/>`] }).join('');
  const shadowSvg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs><g filter="url(#s)">${shadows}</g></svg>`);
  image=await sharp(image).composite([...layers,{input:shadowSvg}]).webp({quality:94,effort:3}).toBuffer();
  const out=`public/world/maps/${id}-ground.webp`;await fs.writeFile(out,image);console.log(`${out}: ${(image.length/1024/1024).toFixed(1)} MiB`);
}
