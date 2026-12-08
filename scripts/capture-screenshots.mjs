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
async function capture(name,width,height){
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600});
  await ctx.addInitScript(()=>localStorage.setItem('emberwick.save.v1',JSON.stringify({account:'Nida',characters:[{id:'phase-11-demo',name:'Nida',level:2,exp:24,hp:100,sp:52,map:'Wickhollow',hair:1,hairColor:2,skin:1,tint:'#65754b',gender:'หญิง',quest:1,potions:4,created:1}],activeId:'phase-11-demo',position:{x:1735,y:2070},inventory:['field-bread','scout-blade','reed-vest','moss-seed','cap-spore']})));
  const page=await ctx.newPage();
  page.on('console',m=>{if(m.type()==='error')console.error('console',m.text())});
  page.on('pageerror',e=>console.error('pageerror',e.stack||e.message));
  await page.goto(base);await page.waitForTimeout(250);await page.screenshot({path:`docs/screenshots/phase-1/${name}-01-boot.png`});
  await page.waitForTimeout(900);await page.screenshot({path:`docs/screenshots/phase-1/${name}-02-title.png`});
  await page.getByRole('button',{name:/แตะเพื่อเริ่ม|Tap anywhere/i}).click();await page.waitForTimeout(250);await page.screenshot({path:`docs/screenshots/phase-1/${name}-03-login.png`});
  await page.locator('[name=username]').fill('Nida');await page.locator('#login-form button[type=submit]').click();await page.waitForSelector('#select-preview canvas');await page.waitForTimeout(900);await page.screenshot({path:`docs/screenshots/phase-1/${name}-04-character-select.png`});
  await page.locator('[data-action=create]').first().click();await page.waitForSelector('#create-preview canvas');await page.waitForTimeout(900);await page.screenshot({path:`docs/screenshots/phase-1/${name}-05-character-create.png`});
  await page.locator('[name=charname]').fill('Nida');await page.locator('#create-form button[type=submit]').click();await page.waitForSelector('#pixi canvas',{timeout:20000});await page.waitForSelector('#hud .hud-top',{timeout:30000});await page.waitForSelector('.zone-banner',{timeout:30000});await page.waitForTimeout(400);await page.screenshot({path:`docs/screenshots/phase-1/${name}-06-wickhollow.png`});await page.locator('[data-ui=inventory]').evaluate(el=>el.click());await page.waitForSelector('.inventory-grid');await page.screenshot({path:`docs/screenshots/phase-1/${name}-07-inventory.png`});await page.locator('[data-close]').evaluate(el=>el.click());await page.locator('[data-ui=character]').evaluate(el=>el.click());await page.waitForSelector('.stat-grid');await page.screenshot({path:`docs/screenshots/phase-1/${name}-08-character-panel.png`});await page.locator('[data-close]').evaluate(el=>el.click());await page.locator('[data-skill=shield]').evaluate(el=>el.click());await page.locator('#hud .system-log p').filter({hasText:'1.5s stun'}).waitFor({timeout:18000});await page.waitForTimeout(120);await page.screenshot({path:`docs/screenshots/phase-1/${name}-09-combat-skill.png`});await ctx.close();
}
try{await fs.mkdir('docs/screenshots/phase-1',{recursive:true});await capture('desktop',1920,1080);await capture('phone',390,844)}finally{await browser.close();if(server)server.kill()}
