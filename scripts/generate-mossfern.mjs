// Deterministic Mossfern Fields map, using Wickhollow's 8 px material grid.
import fs from 'node:fs/promises';
const W=5760,H=3840,C=8,cols=W/C,rows=H/C,ids={grass:'0',dirt:'1',cobble:'2',flagstone:'3',sand:'4',mud:'5',water:'6'},level='0123456789abcdefghijklmnopqrstuv';
let seed=0x6d05f3;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
const pathY=x=>1900+230*Math.sin(x/730)+95*Math.sin(x/280),pond={x:3880,y:1120,rx:310,ry:205};
const segDist=(x,y,a,b)=>{const vx=b.x-a.x,vy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*vx+(y-a.y)*vy)/(vx*vx+vy*vy||1)));return Math.hypot(x-a.x-vx*t,y-a.y-vy*t)};
const pathDist=(x,y)=>{let d=1e9;for(let i=0;i<W;i+=32)d=Math.min(d,segDist(x,y,{x:i,y:pathY(i)},{x:Math.min(W,i+32),y:pathY(Math.min(W,i+32))}));return d};
const pd=pathDist;
const rowsData=[];
for(let gy=0;gy<rows;gy++){let row='';const y=gy*C+C/2;for(let gx=0;gx<cols;gx++){const x=gx*C+C/2,d=pd(x,y),pe=((x-pond.x)/(pond.rx))**2+((y-pond.y)/(pond.ry))**2;let m='grass',a=0;if(pe<1){m=pe<.76?'water':'sand';a=31}else if(pe<1.35){m='sand';a=25}else if(d<54){m='dirt';a=d<39?31:Math.max(2,Math.round((54-d)/.5))}else if(d<76){m='dirt';a=Math.max(1,Math.round((76-d)/1.4))}row+=ids[m]+level[Math.min(31,a)]}rowsData.push(row)}
const props=[],spacing=id=>/^(oak|pine|tree-)/.test(id)?132:id.startsWith('bush-')?60:/rock/.test(id)?78:14;
const add=(prop,x,y,flip=rand()<.5)=>{x=Math.round(x);y=Math.round(y);if(x<40||x>W-40||y<60||y>H-20||pd(x,y)<84||((x-pond.x)/(pond.rx+100))**2+((y-pond.y)/(pond.ry+100))**2<1)return false;const s=spacing(prop);if(props.some(p=>Math.hypot(x-p.x,(y-p.y)*1.25)<s+spacing(p.prop)))return false;props.push({prop,x,y,flip});return true};
// Clear west arrival and east/south woods; a tree-framed field edge surrounds the winding path.
const tree=(x,y)=>pick(['oak-medium','pine-medium','pine-large','tree-apple','tree-blossom','tree-willow']);
for(let y=100;y<H;y+=168)for(const x of [80+rand()*100,W-80-rand()*100])add(tree(x,y),x,y);
for(let x=260;x<W-160;x+=220){if(x<700)continue;const yn=220+rand()*180,ys=H-240-rand()*180;add(tree(x,yn),x,yn);add(tree(x,ys),x,ys)}
// Shaded tree clusters on the north/east forest edge and a few islands of trees.
for(const [cx,cy,r] of [[1220,690,420],[2330,2980,440],[4720,2600,520],[5050,790,470],[3150,560,350]])for(let i=0;i<95;i++){const a=rand()*Math.PI*2,d=Math.sqrt(rand())*r;add(tree(cx+Math.cos(a)*d,cy+Math.sin(a)*d),cx+Math.cos(a)*d,cy+Math.sin(a)*d)}
// Pond-side boulders and lush perimeter plants.
for(let i=0;i<30;i++){const a=i/30*Math.PI*2;add(i%3===0?'moss-rock':'reeds',pond.x+Math.cos(a)*(pond.rx+40),pond.y+Math.sin(a)*(pond.ry+32))}
const plant=['grass-tuft','grass-tall','grass-yellow-flowers','clover','daisies-small','daisies-large','fern','mushrooms','meadow-flowers','bluebell-patch','bush-small','bush-medium','bush-flowering'];
// Clustered carpets, denser beside woods and the pond; the road keeps a generous clear shoulder.
for(let cy=270;cy<H-180;cy+=300)for(let cx=260;cx<W-160;cx+=330){if(cx<550&&cy<2150)continue;const nearWater=((cx-pond.x)/(pond.rx+350))**2+((cy-pond.y)/(pond.ry+350))**2<1,nearPath=pd(cx,cy)<190,edge=Math.min(cx,W-cx,cy,H-cy)<600;if(nearPath&&!nearWater&&!edge&&rand()<.62)continue;const n=3+Math.floor(rand()*4);for(let j=0;j<n;j++){const x=cx+(rand()-.5)*(nearWater?130:155),y=cy+(rand()-.5)*(nearWater?110:145);if(pd(x,y)<94)continue;let id=pick(plant);if(nearWater&&rand()<.45)id=pick(['reeds','cattails','fern','mushrooms']);add(id,x,y)}}
// Mossy boulders around a distant glade and small flower/bush clusters by the arrival meadow.
for(const [x,y] of [[3180,850],[3320,790],[3440,910],[3200,1030],[3500,760],[3070,1160]])add('moss-rock',x,y);
for(const [cx,cy,kinds] of [[900,1810,['daisies-large','bluebell-patch','grass-tuft','bush-flowering','fern']],[1120,2380,['mushrooms','clover','grass-yellow-flowers','bush-small','daisies-small']],[1800,1660,['meadow-flowers','daisies-large','fern','bush-medium','mushrooms']],[2680,2490,['bluebell-patch','clover','grass-tall','bush-flowering','mushrooms']]])for(let i=0;i<kinds.length;i++){const a=i*2.399,d=24+(i%3)*28;add(kinds[i],cx+Math.cos(a)*d,cy+Math.sin(a)*d)}
const map={id:'mossfern',name:{th:'ทุ่งมอสเฟิร์น',en:'Mossfern Fields'},width:W,height:H,cellSize:C,base:'grass',materials:['grass','dirt-path','cobblestone','flagstone','riverbank-sand','mud','water'],grid:{columns:cols,rows,rowsData},spawn:{x:600,y:2200},layout:{pond},portals:[{id:'west-gate',x:380,y:2070,radius:82,targetMap:'wickhollow',target:{x:5400,y:1940}}],props};
await fs.mkdir('public/world/maps',{recursive:true});await fs.writeFile('public/world/maps/mossfern.json',JSON.stringify(map));console.log(`Generated Mossfern: ${props.length} props, ${W}x${H}`);
