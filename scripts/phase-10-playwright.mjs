import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';

const base='http://127.0.0.1:3000';
let server;
const ready=async()=>{try{return (await fetch(base)).ok}catch{return false}};
if(!await ready()){
  server=spawn('npm',['run','dev','--','--host','127.0.0.1','--port','3000'],{stdio:'ignore'});
  for(let i=0;i<80&&!await ready();i++)await new Promise(r=>setTimeout(r,250));
  assert(await ready(),'Vite did not start');
}
const launchOptions={headless:true,args:['--no-sandbox','--use-gl=swiftshader']};const chromiumPath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||'/usr/bin/chromium';try{await fs.access(chromiumPath);launchOptions.executablePath=chromiumPath}catch{}const browser=await chromium.launch(launchOptions);
const out='docs/screenshots/phase-10/after';await fs.mkdir(out,{recursive:true});
const demo={account:'Nida',characters:[{id:'phase10',name:'Nida',level:3,exp:24,hp:170,sp:90,map:'Wickhollow',hair:1,hairColor:2,skin:1,tint:'#65754b',gender:'หญิง',quest:0,questAccepted:false,questProgress:0,elderTalked:false,questClaimed:false,potions:4,created:Date.now(),stats:{STR:8,AGI:5,VIT:7,INT:3,DEX:6,LUK:4},statPoints:0,skillPoints:0,skillRanks:{shield:1,rally:1,guard:1,spin:1},weapon:'scout-blade',armor:'reed-vest'}],activeId:'phase10',position:{x:3430,y:2800},inventory:['field-bread','scout-blade','reed-vest','moss-seed','cap-spore'],worldMinutes:422,worldClockUpdatedAt:Date.now()-30000};
async function context(width,height,lang='en',save=demo){const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600});await ctx.addInitScript(({save,lang})=>{localStorage.setItem('emberwick.save.v1',JSON.stringify(save));localStorage.setItem('emberwick.lang',lang)}, {save,lang});return ctx}
async function gamePage(width=1280,height=720,lang='en'){const ctx=await context(width,height,lang);const page=await ctx.newPage();await page.goto(`${base}/?backdrop`);await page.waitForSelector('#hud .h2-menu',{timeout:90000});await page.waitForFunction(()=>!!window.__emberwick?.mapData,{timeout:40000});await page.waitForTimeout(500);return {ctx,page}}
try{
  // 1, 4, 13, 14: hero occlusion, English localization, saved clock, and readable EXP.
  const {ctx,page}=await gamePage();
  await page.screenshot({path:`${out}/desktop-village-en.png`,animations:'disabled'});
  const englishHud=await page.locator('.hud2').innerText();assert(!/[\u0E00-\u0E7F]/.test(englishHud),'English HUD contains Thai text');
  const hudNames=await page.evaluate(()=>window.__emberwick.monsters.map(m=>m.plate.children[0]?.text));assert(hudNames.some(n=>n==='Mossling'),'English monster nameplate is not localized');
  assert.equal(await page.locator('.h2-expline span').count(),0,'tiny EXP text remains above hotbar');
  await page.evaluate(()=>{const g=window.__emberwick,p=g.modelMotions.find(p=>p.sprite.texture.height*p.baseScale>180);if(!p)throw Error('No tall prop available');p.x=g.pos.x;p.y=g.pos.y+100;p.sprite.alpha=1;g.animateModels(performance.now())});
  const fade=await page.evaluate(()=>{const g=window.__emberwick,p=g.modelMotions.find(p=>p.sprite.texture.height*p.baseScale>180&&Math.abs(p.x-g.pos.x)<1);return p.sprite.alpha});assert(fade<.98&&fade>.4,`covering prop did not fade smoothly (${fade})`);
  const clockBefore=await page.evaluate(()=>Number(JSON.parse(localStorage.getItem('emberwick.save.v1')).worldMinutes));
  await page.waitForTimeout(1500);const clockAfter=await page.evaluate(()=>Number(JSON.parse(localStorage.getItem('emberwick.save.v1')).worldMinutes));assert(clockAfter>=clockBefore,'world clock moved backwards in the active session');
  // 2 and 3: modal close, scrim close, panel switching, parchment styling, readable inventory.
  await page.locator('[data-ui=inventory]').click();await page.waitForSelector('.inventory-grid');
  assert.match(await page.locator('.dialog-card').evaluate(el=>getComputedStyle(el).backgroundImage),/linear-gradient/);
  assert((await page.locator('.inventory-slot small').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)))>=12,'inventory names are too small');
  await page.screenshot({path:`${out}/desktop-inventory.png`,animations:'disabled'});
  const closeRect=await page.locator('.dialog-x').boundingBox();assert(closeRect&&closeRect.y+closeRect.height<=720,'modal close button is cut off at 1280x720');
  await page.locator('[data-ui=character]').click();await page.waitForSelector('.stat-grid');assert.equal(await page.locator('.inventory-grid').count(),0,'HUD button did not switch panels');
  await page.screenshot({path:`${out}/desktop-character-panel.png`,animations:'disabled'});
  await page.keyboard.press('Escape');assert.equal(await page.locator('.dialog-card').count(),0,'Escape did not close the open panel');
  await page.keyboard.press('Escape');await page.waitForSelector('.dialog-card h3');assert.match(await page.locator('.dialog-card h3').innerText(),/Menu/,'Escape with no panel did not open Menu');
  await page.locator('.dialog-x').click();await page.locator('[data-ui=skills]').click();await page.waitForSelector('.dialog-card h3');await page.screenshot({path:`${out}/desktop-skills-panel.png`,animations:'disabled'});
  await page.locator('.dialog-scrim').click({position:{x:8,y:8}});assert.equal(await page.locator('.dialog-card').count(),0,'scrim click did not close panel');
  await page.keyboard.press('k');await page.waitForSelector('.dialog-card h3');assert.match(await page.locator('.dialog-card h3').innerText(),/Skills/,'K did not open skills');await page.keyboard.press('Escape');await page.keyboard.press('m');await page.waitForSelector('.h2-bigview');assert.match(await page.locator('.dialog-card h3').innerText(),/Map/,'M did not open map');await page.screenshot({path:`${out}/desktop-map-panel.png`,animations:'disabled'});await page.keyboard.press('Escape');await page.keyboard.press('j');await page.waitForSelector('.dialog-card h3');assert.match(await page.locator('.dialog-card h3').innerText(),/Errand|Lights/,'J did not open quests');await page.keyboard.press('Escape');
  await page.locator('[data-ui=menu]').click();await page.screenshot({path:`${out}/desktop-menu-panel.png`,animations:'disabled'});await page.keyboard.press('Escape');
  // 6, 7, 8, 9: quest criteria/reward, actual combat log, loot click, larger moving target and chase.
  await page.evaluate(()=>{const g=window.__emberwick,c=g.data.characters[0];c.questAccepted=true;c.questProgress=0;c.elderTalked=false;c.questClaimed=false;const mushroom=g.monsters.find(m=>m.kind===1&&m.alive);g.killMob(mushroom);if(c.questProgress!==0)throw Error('non-Mossling counted for quest');for(let i=0;i<3;i++){const m=g.monsters.find(m=>m.kind===0&&m.alive);g.killMob(m)}if(c.questProgress!==3)throw Error(`Mossling progress ${c.questProgress}`);g.dialog('quest',false)});
  assert.equal(await page.locator('[data-reward]').count(),0,'quest is claimable before talking to Elder');
  await page.evaluate(()=>window.__emberwick.dialog('quest',true));await page.screenshot({path:`${out}/desktop-quest-panel.png`,animations:'disabled'});assert.equal(await page.locator('[data-reward]').count(),1,'quest reward not claimable after Elder conversation');
  const potionsBefore=await page.evaluate(()=>window.__emberwick.data.characters[0].potions);await page.locator('[data-reward]').click();assert.equal(await page.evaluate(()=>window.__emberwick.data.characters[0].potions),potionsBefore+3,'quest reward was not granted');
  await page.evaluate(()=>{const g=window.__emberwick,m=g.monsters.find(x=>x.kind===2&&x.alive);g.strike(m)});assert.match(await page.evaluate(()=>window.__emberwick.message),/You hit Bramble Boar for \d+/,'combat log does not report target and damage');
  await page.evaluate(()=>{const g=window.__emberwick;g.dropItem('moss-seed',g.pos.x+150,g.pos.y+15);const d=g.drops.at(-1);d.x=g.pos.x+150;d.y=g.pos.y+15;d.icon.position.set(d.x,d.y-22);d.label.position.set(d.x,d.y-52)});
  const invCount=await page.evaluate(()=>window.__emberwick.data.inventory.length);await page.evaluate(()=>{const g=window.__emberwick,d=g.drops.at(-1),sx=d.x*g.world.scale.x+g.world.x,sy=d.y*g.world.scale.y+g.world.y;window.__phase10LootPoint={x:sx,y:sy}});const lootPt=await page.evaluate(()=>window.__phase10LootPoint);await page.mouse.click(lootPt.x,lootPt.y);await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>window.__emberwick.data.inventory.length),invCount+1,'clicking loot did not add it to inventory');assert.match(await page.evaluate(()=>window.__emberwick.message),/Picked up Moss Seed/);const clickCount=await page.evaluate(()=>window.__emberwick.data.inventory.length);await page.evaluate(()=>{const g=window.__emberwick;g.dropItem('cap-spore',g.pos.x+150,g.pos.y);const d=g.drops.at(-1);g.pos.x+=105;g.collectDrops()});assert.equal(await page.evaluate(()=>window.__emberwick.data.inventory.length),clickCount+1,'walking over loot did not auto-pick it up');
  const clickTarget=await page.evaluate(()=>{const g=window.__emberwick,m=g.monsters.find(x=>x.alive);m.x=g.pos.x+500;m.y=g.pos.y+10;m.sprite.position.set(m.x,m.y);return {kind:m.kind,sx:(m.x+80)*g.world.scale.x+g.world.x,sy:m.y*g.world.scale.y+g.world.y,id:g.monsters.indexOf(m),playerX:g.pos.x}});await page.mouse.click(clickTarget.sx,clickTarget.sy);assert.equal(await page.evaluate(()=>window.__emberwick.monsters.indexOf(window.__emberwick.target)),clickTarget.id,'padded monster click missed');await page.waitForTimeout(350);assert(await page.evaluate((before)=>window.__emberwick.pos.x>before,clickTarget.playerX),'target click did not start a chase');
  // 10: arrows still move; A/S/D no longer conflict with QWER skills.
  await page.evaluate(()=>{const g=window.__emberwick;g.target=null;g.pos={x:3300,y:3200};g.dest={...g.pos};g.route=[]});const destBefore=await page.evaluate(()=>({...window.__emberwick.dest}));await page.keyboard.press('d');await page.waitForTimeout(250);assert.deepEqual(await page.evaluate(()=>({...window.__emberwick.dest})),destBefore,'D still acts as movement');const spBefore=await page.evaluate(()=>window.__emberwick.data.characters[0].sp);await page.keyboard.press('w');await page.waitForTimeout(50);assert(await page.evaluate((before)=>window.__emberwick.data.characters[0].sp<before,spBefore),'W did not cast Rallying Light');await page.keyboard.press('ArrowRight');assert(await page.waitForFunction(()=>window.__emberwick.dest.x>window.__emberwick.pos.x,{timeout:1000}));
  // 11, 13: reload offers Continue and resumes from a monotonically saved game time.
  await page.waitForTimeout(1300);const savedMinutes=await page.evaluate(()=>Number(JSON.parse(localStorage.getItem('emberwick.save.v1')).worldMinutes));await page.goto(base);await page.waitForSelector('[data-action=continue]',{timeout:10000});await page.screenshot({path:`${out}/desktop-login-continue.png`,animations:'disabled'});await page.waitForTimeout(1500);await page.locator('[data-action=continue]').click();await page.waitForSelector('#hud .h2-menu');const resumedMinutes=await page.evaluate(()=>Number(window.__emberwick.data.worldMinutes));assert(resumedMinutes>=savedMinutes,'world clock regressed after reload');
  assert.equal(await page.locator('.h2-key[data-skill=rally] kbd').innerText(),'W');
  // Thai language has a separate single-language pass.
  await ctx.close();
  const th=await gamePage(1280,720,'th');const thText=await th.page.locator('.hud2').innerText();assert(!/Inventory|Character|Skills|Quests|System|Local|Mossling|Mushcap|Bramble Boar/.test(thText),'Thai HUD contains English fallback text');await th.page.screenshot({path:`${out}/desktop-village-th.png`,animations:'disabled'});await th.ctx.close();
  const phoneGame=await gamePage(390,844,'en');await phoneGame.page.screenshot({path:`${out}/phone-village-en.png`,animations:'disabled'});await phoneGame.page.locator('[data-ui=inventory]').click();await phoneGame.page.waitForSelector('.inventory-grid');const phoneX=await phoneGame.page.locator('.dialog-x').boundingBox();assert(phoneX&&phoneX.y+phoneX.height<=844,'phone panel close control is clipped');await phoneGame.page.screenshot({path:`${out}/phone-inventory.png`,animations:'disabled'});await phoneGame.ctx.close();
  // 5, 12: create/select stat agreement and reachable create form on desktop and phone.
  for(const [width,height,prefix] of [[1280,720,'desktop'],[390,844,'phone']]){
    const empty={account:'',characters:[],activeId:null,position:{x:1500,y:2235},inventory:[]};const c=await context(width,height,'en',empty);const p=await c.newPage();await p.goto(base);await p.waitForSelector('[data-action=guest]',{timeout:10000});await p.locator('[data-action=guest]').click();await p.locator('[data-action=world-go]').waitFor();await p.locator('[data-action=world-go]').click();await p.waitForSelector('.mk-create');
    await p.waitForTimeout(300);await p.screenshot({path:`${out}/${prefix}-character-create.png`,animations:'disabled'});
    const values=await p.locator('.mk-stats strong').allTextContents();assert.deepEqual(values,['8','5','7','3','6','4'],'create screen starter stats changed');
    await p.locator('#charname').fill('Nida');await p.locator('#create-form button[type=submit]').scrollIntoViewIfNeeded();const rect=await p.locator('#create-form button[type=submit]').boundingBox();assert(rect&&rect.y+rect.height<=height&&rect.y>=0,`${prefix} create button cannot be brought into view`);
    if(width<600)await p.screenshot({path:`${out}/phone-character-create-details.png`,animations:'disabled'});else await p.screenshot({path:`${out}/desktop-character-create-details.png`,animations:'disabled'});
    await p.locator('#create-form button[type=submit]').click();await p.locator('.mk-statgrid').waitFor({state:'attached'});const selectedStats=await p.locator('.mk-statgrid b').allTextContents();assert.deepEqual(selectedStats,values,'create and select stat blocks differ');await p.screenshot({path:`${out}/${prefix}-character-select.png`,animations:'disabled'});await c.close();
  }
  console.log('Phase 10 Playwright scenarios passed (1–14).');
}finally{await browser.close();server?.kill()}
