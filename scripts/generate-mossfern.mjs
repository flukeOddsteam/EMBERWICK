// Deterministic Mossfern Fields map, using Wickhollow's 8 px material grid.
import fs from 'node:fs/promises';
const W=5760,H=3840,C=8,cols=W/C,rows=H/C,ids={grass:'0',dirt:'1',cobble:'2',flagstone:'3',sand:'4',mud:'5',water:'6',moss:'7',worn:'8'},level='0123456789abcdefghijklmnopqrstuv';
let seed=0x6d05f3;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)];
const pathY=x=>1900+230*Math.sin(x/730)+95*Math.sin(x/280),pond={x:3880,y:1120,rx:430,ry:285};
const segDist=(x,y,a,b)=>{const vx=b.x-a.x,vy=b.y-a.y,t=Math.max(0,Math.min(1,((x-a.x)*vx+(y-a.y)*vy)/(vx*vx+vy*vy||1)));return Math.hypot(x-a.x-vx*t,y-a.y-vy*t)};
const pathDist=(x,y)=>{let d=1e9;for(let i=0;i<W;i+=32)d=Math.min(d,segDist(x,y,{x:i,y:pathY(i)},{x:Math.min(W,i+32),y:pathY(Math.min(W,i+32))}));return d};
const pd=pathDist;
const mossPatches=[[760,1070,420,300],[1100,2570,450,300],[900,1770,380,250],[2230,730,440,300],[2760,2850,460,340],[3250,1500,390,290],[4450,2250,520,340],[5050,1540,430,330],[1740,1360,330,250]],soilPatches=[[1180,830,260,170],[2520,1490,310,180],[3410,2200,330,190],[4570,1300,290,200]];
const ellipseScore=(x,y,p)=>((x-p[0])/p[2])**2+((y-p[1])/p[3])**2;
const rowsData=[];
for(let gy=0;gy<rows;gy++){let row='';const y=gy*C+C/2;for(let gx=0;gx<cols;gx++){const x=gx*C+C/2,d=pd(x,y),pe=((x-pond.x)/(pond.rx))**2+((y-pond.y)/(pond.ry))**2;let m='grass',a=0;if(pe<1){m=pe<.78?'water':'sand';a=31}else if(pe<1.34){m='sand';a=27}else if(d<54){m='dirt';a=d<39?31:Math.max(2,Math.round((54-d)/.5))}else if(d<76){m='dirt';a=Math.max(1,Math.round((76-d)/1.4))}else{let moss=2,soil=2;for(const patch of mossPatches)moss=Math.min(moss,ellipseScore(x,y,patch));for(const patch of soilPatches)soil=Math.min(soil,ellipseScore(x,y,patch));if(moss<1.05){m='moss';a=31}else if(moss<1.36){m='moss';a=Math.max(2,Math.round((1.36-moss)*82))}if(soil<1.0){m='worn';a=31}else if(soil<1.32&&m==='grass'){m='worn';a=Math.max(2,Math.round((1.32-soil)*97))}}row+=ids[m]+level[Math.min(31,a)]}rowsData.push(row)}
const props=[],spacing=id=>/^(oak|pine|tree-)/.test(id)?132:id.startsWith('bush-')?60:/rock|log/.test(id)?78:id==='notice-board'?36:/fence/.test(id)?0:14;
const add=(prop,x,y,flip=rand()<.5)=>{x=Math.round(x);y=Math.round(y);if(x<40||x>W-40||y<60||y>H-20||pd(x,y)<84||((x-pond.x)/(pond.rx+100))**2+((y-pond.y)/(pond.ry+100))**2<1)return false;const s=spacing(prop);if(props.some(p=>Math.hypot(x-p.x,(y-p.y)*1.25)<s+spacing(p.prop)))return false;props.push({prop,x,y,flip});return true};
// Clear west arrival and east/south woods; a tree-framed field edge surrounds the winding path.
const tree=(x,y)=>pick(['oak-medium','pine-medium','pine-large','tree-apple','tree-blossom','tree-willow']);
for(let y=100;y<H;y+=168)for(const x of [80+rand()*100,W-80-rand()*100])add(tree(x,y),x,y);
for(let x=260;x<W-160;x+=220){if(x<700)continue;const yn=220+rand()*180,ys=H-240-rand()*180;add(tree(x,yn),x,yn);add(tree(x,ys),x,ys)}
// Shaded tree clusters on the north/east forest edge and a few islands of trees.
for(const [cx,cy,r] of [[1220,690,420],[2330,2980,440],[4720,2600,520],[5050,790,470],[3150,560,350],[1320,1440,310],[2550,2260,370],[3600,1740,340],[4230,780,360],[5200,2390,400]])for(let i=0;i<155;i++){const a=rand()*Math.PI*2,d=Math.sqrt(rand())*r;add(tree(cx+Math.cos(a)*d,cy+Math.sin(a)*d),cx+Math.cos(a)*d,cy+Math.sin(a)*d)}
// Pond-side boulders and lush perimeter plants.
for(let i=0;i<32;i++){const a=i/32*Math.PI*2;add(i%4===0?'cattails':'reeds',pond.x+Math.cos(a)*(pond.rx+150),pond.y+Math.sin(a)*(pond.ry+115))}
// A handful of larger shore stones and driftwood sit just outside the bank, clear of the forest blockers.
for(const [prop,x,y] of [['moss-rock',4610,1120],['moss-log',4396,1495],['moss-rock',3364,1495],['moss-log',3207,1451]])add(prop,x,y);
const plant=['grass-tuft','grass-tall','grass-yellow-flowers','clover','daisies-small','daisies-large','fern','mushrooms','meadow-flowers','bluebell-patch','bush-small','bush-medium','bush-flowering'];
// Clustered carpets, denser beside woods and the pond; the road keeps a generous clear shoulder.
for(let cy=270;cy<H-180;cy+=270)for(let cx=260;cx<W-160;cx+=285){if(cx<550&&cy<2150)continue;const nearWater=((cx-pond.x)/(pond.rx+350))**2+((cy-pond.y)/(pond.ry+350))**2<1,nearPath=pd(cx,cy)<190,edge=Math.min(cx,W-cx,cy,H-cy)<600;if(nearPath&&!nearWater&&!edge&&rand()<.4)continue;const n=3+Math.floor(rand()*4);for(let j=0;j<n;j++){const x=cx+(rand()-.5)*(nearWater?130:155),y=cy+(rand()-.5)*(nearWater?110:145);if(pd(x,y)<94)continue;let id=pick(plant);if(nearWater&&rand()<.45)id=pick(['reeds','cattails','fern','mushrooms']);add(id,x,y)}}
// Mossy boulders around a distant glade and small flower/bush clusters by the arrival meadow.
for(const [x,y] of [[3180,850],[3320,790],[3440,910],[3200,1030],[3500,760],[3070,1160],[3600,850],[3650,1430],[3360,1420],[4100,1510]])add('moss-rock',x,y);
for(const [x,y] of [[890,2000],[1050,2110],[1600,1900],[1880,2200],[2680,1910],[3090,2200],[3450,1840],[4230,1990]])add('moss-log',x,y);
// Short broken fence lines and low stone edging create an old field boundary without sealing the path.
for(const [x,y] of [[2360,940],[2510,940],[2660,940]])add('fence-woven',x,y);add('fence-corner',2280,940);add('fence-corner',2735,940,true);
for(const [x,y] of [[2840,1370],[2890,1382],[2940,1392],[2990,1402],[3040,1410]])add('stone-edging',x,y);
for(const [cx,cy,kinds] of [[900,1810,['daisies-large','bluebell-patch','grass-tuft','bush-flowering','fern']],[1120,2380,['mushrooms','clover','grass-yellow-flowers','bush-small','daisies-small']],[1800,1660,['meadow-flowers','daisies-large','fern','bush-medium','mushrooms']],[2680,2490,['bluebell-patch','clover','grass-tall','bush-flowering','mushrooms']]])for(let i=0;i<kinds.length;i++){const a=i*2.399,d=24+(i%3)*28;add(kinds[i],cx+Math.cos(a)*d,cy+Math.sin(a)*d)}
// Landmark clusters at the west-gate meadow keep the playable arrival area from reading as an empty lawn.
for(const [cx,cy,kinds] of [[780,1730,['bush-medium','daisies-large','fern','bush-flowering','meadow-flowers']],[1240,1760,['bush-large','bluebell-patch','mushrooms','bush-small','grass-yellow-flowers']],[810,2550,['bush-flowering','daisies-large','moss-rock','fern','clover']],[1450,2590,['bush-medium','moss-log','meadow-flowers','bush-large','mushrooms']]])for(let i=0;i<kinds.length;i++){const a=i*2.399,d=34+(i%3)*30;add(kinds[i],cx+Math.cos(a)*d,cy+Math.sin(a)*d)}
const portalSign={x:540,y:2115};add('notice-board',portalSign.x,portalSign.y);
const map={id:'mossfern',name:{th:'ทุ่งมอสเฟิร์น',en:'Mossfern Fields'},width:W,height:H,cellSize:C,base:'grass',materials:['grass','dirt-path','cobblestone','flagstone','riverbank-sand','mud','water','grass-mossy','dirt-worn'],grid:{columns:cols,rows,rowsData},spawn:{x:600,y:2200},layout:{pond,portalSign},portals:[{id:'west-gate',x:380,y:2070,radius:82,targetMap:'wickhollow',target:{x:5400,y:1940}}],props};
await fs.mkdir('public/world/maps',{recursive:true});await fs.writeFile('public/world/maps/mossfern.json',JSON.stringify(map));console.log(`Generated Mossfern: ${props.length} props, ${W}x${H}`);
