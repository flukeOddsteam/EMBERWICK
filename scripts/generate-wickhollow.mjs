import fs from 'node:fs/promises';
const W=5760,H=3840,C=8,COLS=W/C,ROWS=H/C;
const ids={grass:'0',dirt:'1',cobble:'2',flagstone:'3',sand:'4',mud:'5',water:'6'};
const level='0123456789abcdefghijklmnopqrstuv';
const hash=(x,y)=>{let n=Math.imul(x+0x9e3779b9,y+0x85ebca6b);n^=n>>>16;n=Math.imul(n,0x7feb352d);n^=n>>>15;return (n>>>0)/4294967295};
const distance=(x,y,cx,cy)=>Math.hypot(x-cx,y-cy);
const grid=[];
for(let gy=0;gy<ROWS;gy++){
 let row='';const y=gy*C+C/2;
 for(let gx=0;gx<COLS;gx++){
  const x=gx*C+C/2;let mat='grass',a=0,noise=(hash(gx,gy)-.5)*28;
  const river=Math.abs(x-(1880+y*.56+135*Math.sin(y/570)));
  const trail=Math.abs(y-(2130-.075*x+112*Math.sin(x/720)));
  const villageCobble=distance(x,y,1310,1950);
  if(river<128+noise){mat='water';a=river<88?31:Math.min(31,Math.max(2,Math.round((128-river+noise+18)/7)))}
  else if(river<208+noise){mat='sand';a=Math.min(27,Math.max(1,Math.round((208-river+noise)/8)))}
  if(trail<104+noise){mat='dirt';a=Math.max(a,trail<72?31:Math.min(31,Math.max(2,Math.round((104-trail+noise+18)/5))))}
  if(trail<54+noise&&x<2500){mat='cobble';a=Math.max(a,trail<35?31:Math.min(31,Math.max(3,Math.round((54-trail+noise+12)/3))))}
  if(villageCobble<360&&y>1690&&y<2230){mat='flagstone';a=Math.max(a,villageCobble<285?31:Math.min(31,Math.round((360-villageCobble)/9)))}
  const aq=Math.min(31,Math.max(0,a));row+=ids[mat]+level[aq];
 }
 grid.push(row);
}
let seed=0x51b17;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const pick=a=>a[Math.floor(rand()*a.length)];
const trailY=x=>2130-.075*x+112*Math.sin(x/720), riverX=y=>1880+y*.56+135*Math.sin(y/570);
const onTrail=(x,y,pad=0)=>Math.abs(y-trailY(x))<110+pad, onRiver=(x,y,pad=0)=>Math.abs(x-riverX(y))<215+pad;
const plaza={x:1310,y:1950,r:380};
const props=[];
// Spacing radius per category keeps the composition close to the reference: trees and houses never overlap,
// small plants keep ~100-160 px apart instead of forming a carpet.
const spacing=id=>/house|cottage/.test(id)?170:/^(oak|pine|tree-)/.test(id)?46:/^bush/.test(id)?30:/fence/.test(id)?0:['well','notice-board','crate-stack','shop-awning','lantern-post','lantern-curve','bridge'].includes(id)?36:/^(crate|barrel|flower-)/.test(id)?18:14;
const near=(x,y,r)=>props.some(p=>Math.hypot(x-p.x,y-p.y)<r+spacing(p.prop));
const add=(prop,x,y,flip=rand()<.5,force=false)=>{x=Math.round(x);y=Math.round(y);if(x<40||y<60||x>W-40||y>H-20)return false;if(!force&&near(x,y,spacing(prop)))return false;props.push({prop,x,y,flip});return true};
const free=(x,y,pad=0)=>!onTrail(x,y,pad)&&!onRiver(x,y,pad)&&Math.hypot(x-plaza.x,y-plaza.y)>plaza.r+pad;
// 1. Village: four 360 px cottages around the flagstone plaza, set back from the road, each with a small yard.
const houses=[['elder-house',600,1880,false],['shop-cottage',1190,1700,false],['flower-cottage',1780,1840,true],['windmill-house',2380,1880,false]];
for(const [id,x,y,f] of houses)add(id,x,y,f,true);
add('shop-awning',1330,1750,false,true);add('crate-stack',1400,1790,false,true);add('barrel',1460,1800,false,true);add('crate',1060,1760,true,true);
add('well',1310,2010,false,true);add('notice-board',980,1985,false,true);
for(const [x,y] of [[860,2040],[1660,2050],[1010,1870],[1610,1880],[2100,2000],[2760,1990],[3260,1880],[4300,1810],[5200,1700]])add(rand()<.5?'lantern-post':'lantern-curve',x,y,false,true);
// Yard fences: continuous runs (segment width ~160 px at 80 px tall) closed with corner posts.
const fenceRun=(x0,y,count,kind='fence-rail')=>{add('fence-corner',x0-70,y,false,true);for(let i=0;i<count;i++)add(kind,x0+i*150,y,false,true);add('fence-corner',x0+count*150-80,y,true,true)};
fenceRun(370,1990,3);fenceRun(2170,1990,3,'fence-woven');fenceRun(1640,1600,2,'fence-straight');
add('flower-planter',740,1915);add('flower-barrel',1880,1880);add('flower-planter',2290,1925);add('flower-barrel',520,1915);
add('bridge',3000,1905,false,true);
// 2. Forest border: a 2-3 deep tree belt on every edge, the strongest framing device in the reference maps.
const trees=['oak-medium','oak-medium','oak-large','pine-large','pine-medium','tree-willow','tree-apple'];
for(let x=60;x<W;x+=135+rand()*60){for(const [y0,dy] of [[150,1],[H-40,-1]]){for(let row=0;row<3;row++){const y=y0+dy*(row*130+rand()*70);if(row===2&&rand()<.75)continue;add(pick(trees),x+(rand()-.5)*60,y)}}}
for(let y=260;y<H-120;y+=135+rand()*60){for(const [x0,dx] of [[70,1],[W-70,-1]]){for(let row=0;row<3;row++){const x=x0+dx*(row*130+rand()*70);if(row===2&&rand()<.75)continue;if(!onTrail(x,y,-40))add(pick(trees),x,y+(rand()-.5)*50)}}}
// 3. Interior tree groves (2-5 trees) breaking up the meadow, away from road, water and village.
for(let g=0;g<18;g++){const cx=520+rand()*(W-1040),cy=560+rand()*(H-1100);if(!free(cx,cy,140)||(cx<2700&&Math.abs(cy-1900)<420))continue;const n=2+Math.floor(rand()*4);for(let k=0;k<n;k++){const x=cx+(rand()-.5)*260,y=cy+(rand()-.5)*170;if(free(x,y,60))add(pick(trees),x,y)}}
for(const [id,x,y] of [['tree-blossom',300,1700],['oak-medium',900,1620],['tree-fruit',1590,1560],['oak-large',2050,1590],['tree-willow',2660,2260],['tree-apple',380,2330]])add(id,x,y);
// 4. Bushes hug the tree belt, groves, houses and fences.
const anchors=props.filter(p=>/^(oak|pine|tree-)|house|cottage|fence/.test(p.prop)).map(p=>[p.x,p.y]);
for(let i=0;i<500&&props.filter(p=>/^bush/.test(p.prop)).length<95;i++){const [ax,ay]=pick(anchors),a=rand()*Math.PI*2,d=60+rand()*90,x=ax+Math.cos(a)*d,y=ay+Math.sin(a)*d*.55+30;if(free(x,y,20))add(pick(['bush-small','bush-small','bush-medium','bush-large','bush-flowering']),x,y)}
// 5. Waterside reeds and cattails in small clumps along both banks.
for(let y=380;y<H-220;y+=150+rand()*110){const rx=riverX(y);for(const side of [-1,1]){if(rand()<.25)continue;const n=1+Math.floor(rand()*3);for(let k=0;k<n;k++)add(rand()<.55?'reeds':'cattails',rx+side*(150+rand()*70),y+(rand()-.5)*90)}}
// 6. Small plants: Poisson-spaced pairs/triples (~100-160 px apart), never on the road, water or plaza.
const small=['grass-tuft','grass-tuft','grass-tuft','grass-tall','grass-yellow-flowers','clover','clover','daisies-small','daisies-large','fern','mushrooms','meadow-flowers','bluebell-patch'];
let tries=0;while(props.filter(p=>small.includes(p.prop)).length<215&&tries++<20000){const x=140+rand()*(W-280),y=320+rand()*(H-560);if(!free(x,y,10))continue;if(near(x,y,70))continue;const base=pick(small),n=1+Math.floor(rand()*3);for(let k=0;k<n;k++){const id=k===0||rand()<.5?base:pick(small);add(id,x+(rand()-.5)*70,y+(rand()-.5)*45)}}
// Village dressing: a few plants against walls and fences (not in the plaza).
for(const [hx,hy] of houses.map(h=>[h[1],h[2]]))for(let k=0;k<4;k++)add(pick(['grass-tuft','daisies-small','fern','bush-small','clover']),hx+(rand()-.5)*240,hy+10+rand()*40);
const map={id:'wickhollow',width:W,height:H,cellSize:C,base:'grass',materials:['grass','dirt-path','cobblestone','flagstone','riverbank-sand','mud','water'],grid:{encoding:'material-index:1-char-alpha:base36-1-char',columns:COLS,rows:ROWS,rowsData:grid},spawn:{x:1150,y:2080},props};
await fs.mkdir('public/world/maps',{recursive:true});await fs.writeFile('public/world/maps/wickhollow.json',JSON.stringify(map));
console.log(`Wickhollow paint grid ${COLS}×${ROWS} at ${C}px/cell; ${props.length} manifest-backed props`);
