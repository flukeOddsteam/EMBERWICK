// Renders the real Wickhollow map (no hero, no HUD) to a still used behind the menu screens.
// Needs the dev server running: npm run dev -- --host 127.0.0.1 --port 3000
import {chromium} from 'playwright';
import sharp from 'sharp';

const base=process.env.BASE||'http://127.0.0.1:3000';
const [cx,cy]=(process.env.CENTER||'1480,2010').split(',').map(Number);
const W=2560,H=1440;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const page=await (await browser.newContext({viewport:{width:W,height:H}})).newPage();page.on('console',m=>console.log('page:',m.text()));
const save={account:'Backdrop',characters:[{id:'bd',name:'bd',level:1,exp:0,hp:100,sp:50,map:'Wickhollow',hair:0,skin:0,tint:'#65754b',gender:'หญิง',quest:0,potions:3,created:0}],activeId:'bd',position:{x:cx,y:cy},inventory:[]};
await page.addInitScript(s=>{localStorage.setItem('emberwick.save.v1',s);localStorage.setItem('emberwick.lang','th');sessionStorage.setItem('emberwick.backdrop','1')},JSON.stringify(save));
await page.goto(base+'/?backdrop=1');
await page.waitForFunction(()=>!!window.__emberwick,null,{timeout:60000});
await page.evaluate(([x,y])=>{const g=window.__emberwick;g.hero.visible=false;g.heroShadow.visible=false;g.heroPlate.visible=false;g.pos.x=x;g.pos.y=y+60;g.camX=x;g.camY=y;g.lighting.alpha=0;for(const m of g.monsters){m.sprite.visible=false;m.plate.visible=false;m.shadow.visible=false}const counts={};for(const c of g.actors.children){const n=c.constructor.name;counts[n]=(counts[n]||0)+1;if(n!=='Sprite'&&n!=='Graphics')c.visible=false}console.log(JSON.stringify(counts));document.querySelectorAll('#hud,#dialog-root,.zone-banner').forEach(e=>e.style.display='none')},[cx,cy]);
await page.waitForTimeout(4000);
const png=await page.locator('#pixi canvas').screenshot();
await sharp(png).resize(W,H).jpeg({quality:80,mozjpeg:true}).toFile('public/art/ui/menu-backdrop.jpg');
console.log('wrote public/art/ui/menu-backdrop.jpg');
await browser.close();
