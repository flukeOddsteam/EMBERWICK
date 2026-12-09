import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';

const base=process.env.EMBERWICK_BASE_URL||'http://127.0.0.1:3000';
let server=null;
async function isReady(){try{return (await fetch(base)).ok}catch{return false}}
if(!await isReady()){
  server=spawn(process.platform==='win32'?'npm.cmd':'npm',['run','dev','--','--host','127.0.0.1','--port','3000'],{stdio:'ignore'});
  for(let attempt=0;attempt<60&&!await isReady();attempt++)await new Promise(resolve=>setTimeout(resolve,250));
  if(!await isReady()){server.kill();throw new Error(`Vite did not start at ${base}`)}
}
const executable=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||'/usr/bin/chromium';
const launchOptions={headless:true,args:['--no-sandbox']};
try{await fs.access(executable);launchOptions.executablePath=executable}catch{}
const browser=await chromium.launch(launchOptions);
const allErrors=[];

async function capture(prefix,width,height){
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600});
  await ctx.addInitScript(()=>localStorage.setItem('emberwick.save.v1',JSON.stringify({account:'Nida',characters:[{id:'phase-5-demo',name:'Nida',level:2,exp:24,hp:100,sp:52,map:'Wickhollow',hair:1,hairColor:2,skin:1,tint:'#65754b',gender:'หญิง',quest:1,potions:4,created:Date.now()-86400000}],activeId:'phase-5-demo',position:{x:1735,y:2070},inventory:['field-bread','scout-blade','reed-vest','moss-seed','cap-spore']})));
  const page=await ctx.newPage();
  page.on('console',m=>{if(m.type()==='error'){const item=`${prefix} console: ${m.text()}`;allErrors.push(item);console.error(item)}});
  page.on('pageerror',e=>{const item=`${prefix} pageerror: ${e.stack||e.message}`;allErrors.push(item);console.error(item)});
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.waitForTimeout(380);
  await page.screenshot({animations:'disabled',timeout:120000,path:`docs/screenshots/phase-1/${prefix}-01-boot.png`});
  await page.locator('[data-action=lang-ok]').waitFor({timeout:10000});
  await page.waitForTimeout(350);
  await page.screenshot({animations:'disabled',timeout:120000,path:`docs/screenshots/phase-1/${prefix}-02-language.png`});
  await page.locator('[data-action=lang-ok]').click();
  await page.locator('#login-form').waitFor();
  await page.waitForSelector('#login-preview canvas[data-ready=true]',{timeout:15000});
  await page.waitForTimeout(350);
  await page.screenshot({animations:'disabled',timeout:120000,path:`docs/screenshots/phase-1/${prefix}-03-login.png`});
  await page.locator('[name=username]').fill('Nida');
  await page.locator('#login-form button[type=submit]').click();
  await page.locator('[data-action=world-go]').waitFor();
  await page.waitForTimeout(350);
  await page.screenshot({animations:'disabled',timeout:120000,path:`docs/screenshots/phase-1/${prefix}-04-world.png`});
  await page.locator('[data-action=world-go]').click();
  await page.waitForSelector('#select-preview canvas[data-ready=true]');
  await page.waitForTimeout(550);
  await page.screenshot({animations:'disabled',timeout:120000,path:`docs/screenshots/phase-1/${prefix}-05-character-select.png`});
  await page.evaluate(()=>document.querySelector('[data-action=create]')?.click());
  await page.waitForSelector('.mk-create');
  await page.waitForSelector('#create-preview canvas[data-ready=true]');
  await page.waitForTimeout(500);
  await page.screenshot({animations:'disabled',timeout:120000,path:`docs/screenshots/phase-1/${prefix}-06-character-create.png`});
  if(width<600){await page.locator('#charname').scrollIntoViewIfNeeded();await page.waitForTimeout(150);await page.screenshot({animations:'disabled',timeout:120000,path:`docs/screenshots/phase-1/${prefix}-06b-character-create-details.png`});await page.locator('.mk-stagewrap').evaluate(el=>el.scrollTop=0)}
  if(process.env.EMBERWICK_MENUS_ONLY){await ctx.close();return}
  await page.locator('[name=charname]').fill('NidaAlt');
  await page.locator('#create-form button[type=submit]').click();
  await page.waitForSelector('#select-preview canvas[data-ready=true]');
  await page.locator('.mk-center [data-action=enter]').click();
  await page.waitForSelector('#pixi canvas',{timeout:30000});
  try{await page.waitForSelector('#hud .h2-bar',{timeout:30000})}catch(e){
    console.error(`${prefix} game startup`,await page.locator('#app').innerText().catch(()=>''));
    console.error(`${prefix} debug`,await page.evaluate(()=>({progress:window.__emberwickProgress,screen:document.querySelector('#app')?.innerHTML.slice(-1000),game:!!window.__emberwick,errors:performance.getEntriesByType('resource').filter(x=>x.name.includes('/art/')).map(x=>x.name)})));
    throw e;
  }
  await page.waitForSelector('.zone-banner',{timeout:30000});
  await page.waitForTimeout(600);

  const scene=await page.evaluate(()=>{
    const g=window.__emberwick,w=g.world.children;
    return {props:g.paintedProps.length,visibleProps:g.paintedProps.filter(p=>p.visible).length,meshes:g.modelMotions.filter(p=>!!p.mesh).length,actors:g.actors.children.length,
      layers:w.map(c=>c===g.actors?'actors':c===g.skyLayer?'sky':c===g.cloudLayer?'clouds':c===g.lighting?'lighting':c===g.shadows?'shadows':c===g.water?'water':'ground'),
      batchedShadowLayers:g.shadows.children.filter(c=>c===g.propShadowLayer).length,skyOnTop:w.at(-1)===g.skyLayer,position:{...g.pos},fps:g.app.ticker.FPS};
  });
  if(scene.props<800)throw new Error(`${prefix}: expected merged Wickhollow prop field, found ${scene.props}`);
  if(!scene.skyOnTop)throw new Error(`${prefix}: sky layer is not the top scene layer (${scene.layers.join(', ')})`);
  await page.screenshot({animations:'disabled',timeout:120000,path:`docs/screenshots/phase-1/${prefix}-07-wickhollow.png`});

  const before=await page.evaluate(()=>({...window.__emberwick.pos}));
  await page.keyboard.press('d');
  await page.waitForTimeout(900);
  const after=await page.evaluate(()=>({...window.__emberwick.pos}));
  const movement=Math.hypot(after.x-before.x,after.y-before.y);
  if(movement<20)throw new Error(`${prefix}: hero did not move on D key (${movement.toFixed(1)} px)`);

  let frames=0;
  const perf=await page.evaluate(()=>new Promise(resolve=>{
    const gaps=[];let last=performance.now(),start=last;
    const tick=now=>{gaps.push(now-last);last=now;if(now-start<4000)requestAnimationFrame(tick);else{gaps.sort((a,b)=>a-b);resolve({meanFps:Math.round(1000/(gaps.reduce((a,b)=>a+b,0)/gaps.length)),p95FrameMs:Number(gaps[Math.floor(gaps.length*.95)].toFixed(1)),samples:gaps.length})}};
    requestAnimationFrame(tick);
  }));
  frames=perf.meanFps;
  console.log(`${prefix} playtest`,JSON.stringify({...scene,movementPx:Number(movement.toFixed(1)),...perf}));
  if(frames<24)console.warn(`${prefix}: headless frame rate was ${frames} FPS in merged Wickhollow scene`);

  await page.locator('[data-ui=inventory]').click();
  await page.waitForSelector('.inventory-grid');
  await page.waitForTimeout(250);
  await page.screenshot({animations:'disabled',timeout:120000,path:`docs/screenshots/phase-1/${prefix}-08-inventory.png`});
  await page.locator('[data-close]').click();
  await page.locator('[data-ui=character]').click();
  await page.waitForSelector('.stat-grid');
  await page.waitForTimeout(250);
  await page.screenshot({animations:'disabled',timeout:120000,path:`docs/screenshots/phase-1/${prefix}-09-character-panel.png`});
  await page.locator('[data-close]').click();
  await page.locator('[data-skill=shield]').click();
  await page.waitForTimeout(500);
  await page.screenshot({animations:'disabled',timeout:120000,path:`docs/screenshots/phase-1/${prefix}-10-combat-skill.png`});
  await ctx.close();
}

try{
  await fs.mkdir('docs/screenshots/phase-1',{recursive:true});
  await capture('desktop',1920,1080);
  await capture('phone',390,844);
  if(allErrors.length)throw new Error(`Playwright observed ${allErrors.length} browser errors`);
}finally{await browser.close();if(server)server.kill()}
