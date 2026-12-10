import fs from 'node:fs/promises';
import sharp from 'sharp';
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="154" viewBox="0 0 220 154"><g stroke="#2b2118" stroke-width="8" stroke-linejoin="round"><path fill="#52634e" d="M13 115 28 82 60 62 80 30 115 22 137 44 171 49 202 84 206 119 184 137 38 139Z"/><path fill="#7d8d62" d="m29 82 31-20 20-32 35-8 22 22-10 28-42 12-38 28-34 3Z"/><path fill="#9ba875" d="m80 30 35-8 22 22-10 28-29 6 7-24-26 4Z"/><path fill="#647653" d="m137 44 34 5 31 35-28 7-22-18-27-1Z"/><path fill="#414f40" d="m38 112 34-12 40 8 30-15 39-7 25 8 0 25-22 18-146 2-24-24Z"/></g><path d="M51 76 71 67M91 41l24-5m40 26 21 9m-94 31 25-4" fill="none" stroke="#c1c78d" stroke-width="5" stroke-linecap="round"/></svg>`;
await fs.mkdir('public/world/sources/painted-props',{recursive:true});
await fs.writeFile('public/world/sources/painted-props/moss-rock.svg',svg);
await sharp(Buffer.from(svg)).png().toFile('public/world/props/moss-rock.png');
for(const file of ['public/world/manifest.json','public/world/sources/manifest-painted.json']){const m=JSON.parse(await fs.readFile(file,'utf8'));m.props['moss-rock']={file:'/world/props/moss-rock.png',height:88,anchor:[.5,.96],footprint:{rx:25,ry:15,dy:0},blocks:[{rx:20,ry:13,dy:-4}],sway:0,interact:{type:'squash',radius:42,strength:.08,duration:650}};await fs.writeFile(file,JSON.stringify(m,null,2)+'\n')}
console.log('Created original Mossfern field rock model and manifest entry');
