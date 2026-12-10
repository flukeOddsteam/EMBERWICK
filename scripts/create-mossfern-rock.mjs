import fs from 'node:fs/promises';
import sharp from 'sharp';
const assets={
 'moss-rock':`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="154" viewBox="0 0 220 154"><g stroke="#2b2118" stroke-width="8" stroke-linejoin="round"><path fill="#52634e" d="M13 115 28 82 60 62 80 30 115 22 137 44 171 49 202 84 206 119 184 137 38 139Z"/><path fill="#7d8d62" d="m29 82 31-20 20-32 35-8 22 22-10 28-42 12-38 28-34 3Z"/><path fill="#9ba875" d="m80 30 35-8 22 22-10 28-29 6 7-24-26 4Z"/><path fill="#647653" d="m137 44 34 5 31 35-28 7-22-18-27-1Z"/><path fill="#414f40" d="m38 112 34-12 40 8 30-15 39-7 25 8 0 25-22 18-146 2-24-24Z"/></g><path d="M51 76 71 67M91 41l24-5m40 26 21 9m-94 31 25-4" fill="none" stroke="#c1c78d" stroke-width="5" stroke-linecap="round"/></svg>`,
 'moss-log':`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="124" viewBox="0 0 240 124"><g stroke="#2b2118" stroke-width="8" stroke-linejoin="round"><path fill="#80502f" d="M22 43 188 27q18-2 27 11l7 38q2 14-14 17L44 105q-19 2-26-13L12 60q-3-13 10-17Z"/><path fill="#b5743e" d="m28 47 159-14q14-1 18 12l4 23-171 22q-13 1-17-10l-4-22q-1-9 11-11Z"/><path fill="#d89a52" d="m29 47 77-7-2 22-78 9-5-15q-1-6 8-9Z"/><path fill="#70452c" d="m34 81 171-22 4 21q2 10-11 12L45 105q-15 1-19-10Z"/><ellipse fill="#d8a363" cx="199" cy="71" rx="19" ry="25"/><ellipse fill="#97613a" cx="201" cy="71" rx="10" ry="16"/><ellipse fill="#d7a36b" cx="202" cy="71" rx="3" ry="7"/></g><path d="M63 47q12 8 8 20m38-27q12 9 6 22m34-27q11 7 7 20" fill="none" stroke="#e1b66f" stroke-width="5" stroke-linecap="round"/></svg>`
};
await fs.mkdir('public/world/sources/painted-props',{recursive:true});
for(const [id,svg] of Object.entries(assets)){await fs.writeFile(`public/world/sources/painted-props/${id}.svg`,svg);await sharp(Buffer.from(svg)).png().toFile(`public/world/props/${id}.png`)}
const defs={
 'moss-rock':{file:'/world/props/moss-rock.png',height:88,anchor:[.5,.96],footprint:{rx:25,ry:15,dy:0},blocks:[{rx:20,ry:13,dy:-4}],sway:0,interact:{type:'squash',radius:42,strength:.08,duration:650}},
 'moss-log':{file:'/world/props/moss-log.png',height:74,anchor:[.5,.96],footprint:{rx:36,ry:14,dy:0},blocks:[{rx:28,ry:10,dy:-3}],sway:0,interact:{type:'squash',radius:40,strength:.05,duration:550}}
};
for(const file of ['public/world/manifest.json','public/world/sources/manifest-painted.json']){const m=JSON.parse(await fs.readFile(file,'utf8'));Object.assign(m.props,defs);await fs.writeFile(file,JSON.stringify(m,null,2)+'\n')}
console.log('Created original cartoon Mossfern rocks and fallen log models');
