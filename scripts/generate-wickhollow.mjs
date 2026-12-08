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
  if(river<128+noise){mat='water';a=Math.min(31,Math.max(2,Math.round((128-river+noise+18)/7)))}
  else if(river<208+noise){mat='sand';a=Math.min(27,Math.max(1,Math.round((208-river+noise)/8)))}
  if(trail<104+noise){mat='dirt';a=Math.max(a,Math.min(31,Math.max(2,Math.round((104-trail+noise+18)/5))))}
  if(trail<54+noise&&x<2500){mat='cobble';a=Math.max(a,Math.min(31,Math.max(3,Math.round((54-trail+noise+12)/3))))}
  if(villageCobble<360&&y>1690&&y<2230){mat='flagstone';a=Math.max(a,Math.min(24,Math.round((360-villageCobble)/17)))}
  const aq=Math.min(31,Math.max(0,a));row+=ids[mat]+level[aq];
 }
 grid.push(row);
}
let seed=0x51b17;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const props=[];
const blockRadius=(id)=>/^(oak|pine|tree-)/.test(id)?38:/house|cottage|windmill/.test(id)?92:id==='well'?32:['crate','crate-stack','barrel'].includes(id)?24:0;
const add=(prop,x,y,flip=false)=>{x=Math.round(x);y=Math.round(y);const r=blockRadius(prop);if(r&&props.some(p=>blockRadius(p.prop)&&Math.hypot(x-p.x,y-p.y)<(r+blockRadius(p.prop))*.86))return false;props.push({prop,x,y,flip});return true};
// Architectural anchors and utility objects use hand-authored coordinates.
for(const p of [['elder-house',670,1920],['shop-cottage',1210,1960],['windmill-house',2090,1960],['flower-cottage',1820,1830],['well',1460,1980],['notice-board',1040,1900]])add(...p);
for(const [x,y] of [[330,1590],[1020,1630],[1620,1610],[2110,1860],[3030,1900],[3730,1760],[4700,2110]])add('lantern-post',x,y);
for(let i=0;i<8;i++)add(i%2?'fence-rail':'fence-woven',400+i*95,1960);
for(let i=0;i<8;i++)add(i%2?'fence-woven':'fence-rail',1590+i*96,1965);
for(let i=0;i<8;i++)add(i%2?'fence-straight':'fence-corner',550+i*76,1760);
add('bridge',3000,1900);add('shop-awning',1210,1895);add('crate-stack',1435,2030);add('barrel',1495,2050);add('crate',1580,2040);add('stone-edging',900,2060);add('stone-edging',970,2060);
const treeIds=['oak-medium','oak-large','pine-medium','pine-large','tree-apple','tree-blossom','tree-fruit','tree-willow'];
const plantIds=['grass-tuft','grass-tall','grass-yellow-flowers','clover','daisies-small','daisies-large','fern','reeds','cattails','mushrooms','bush-small','bush-medium','bush-large','bush-flowering','flower-planter','flower-barrel','meadow-flowers','bluebell-patch'];
// A tree line frames the meadow and irregular orchard glades.
for(let x=150;x<W-80;x+=170+rand()*90){for(const y of [260+rand()*220,H-300-rand()*240])add(treeIds[Math.floor(rand()*treeIds.length)],x+(rand()-.5)*90,y,rand()<.5)}
for(let y=600;y<H-400;y+=250+rand()*130){for(const x of [180+rand()*220,W-240-rand()*220])add(treeIds[Math.floor(rand()*treeIds.length)],x,y+(rand()-.5)*80,rand()<.5)}
// Streamside reeds, rushes and wetland flowers in naturally spaced clumps.
for(let y=360;y<H-280;y+=170+rand()*120){const x=1880+y*.56+135*Math.sin(y/570);for(const side of [-1,1]){const n=1+Math.floor(rand()*3);for(let k=0;k<n;k++)add(rand()<.48?'reeds':'cattails',x+side*(170+rand()*95)+(rand()-.5)*90,y+(rand()-.5)*120,rand()<.5)}}
// Meadow flower/grass clusters of 3–7 sprites with gaps for readable paths.
const clusters=[];for(let y=2300;y<3650;y+=170)for(let x=170;x<W-160;x+=235)clusters.push([x+(rand()-.5)*90,y+(rand()-.5)*70]);
for(let i=clusters.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[clusters[i],clusters[j]]=[clusters[j],clusters[i]]}
for(const [x,y] of clusters){if(props.length>=535)break;const trail=Math.abs(y-(2130-.075*x+112*Math.sin(x/720))),river=Math.abs(x-(1880+y*.56+135*Math.sin(y/570)));if(trail<175||river<260)continue;
 const n=3+Math.floor(rand()*5),base=['grass-tuft','clover','daisies-small','fern','mushrooms'][Math.floor(rand()*5)];
 for(let k=0;k<n&&props.length<535;k++){const mix=['grass-tuft','grass-tall','grass-yellow-flowers','clover','daisies-small','daisies-large','fern','mushrooms'];const id=rand()<.3?base:mix[Math.floor(rand()*mix.length)],xx=x+(rand()-.5)*125,yy=y+(rand()-.5)*110;if(Math.abs(yy-(2130-.075*xx+112*Math.sin(xx/720)))<155)continue;add(id,xx,yy,rand()<.5)}
}
const map={id:'wickhollow',width:W,height:H,cellSize:C,base:'grass',materials:['grass','dirt-path','cobblestone','flagstone','riverbank-sand','mud','water'],grid:{encoding:'material-index:1-char-alpha:base36-1-char',columns:COLS,rows:ROWS,rowsData:grid},spawn:{x:1080,y:2100},props};
await fs.mkdir('public/world/maps',{recursive:true});await fs.writeFile('public/world/maps/wickhollow.json',JSON.stringify(map));
console.log(`Wickhollow paint grid ${COLS}×${ROWS} at ${C}px/cell; ${props.length} manifest-backed props`);
