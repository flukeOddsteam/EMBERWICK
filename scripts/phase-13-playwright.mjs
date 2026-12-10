import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';

const base='http://127.0.0.1:3000';let server;
const ready=async()=>{try{return(await fetch(base)).ok}catch{return false}};
if(!await ready()){server=spawn('npm',['run','dev','--','--host','127.0.0.1','--port','3000'],{stdio:'ignore'});for(let i=0;i<100&&!await ready();i++)await new Promise(r=>setTimeout(r,250));assert(await ready(),'Vite did not start')}
const opts={headless:true,args:['--no-sandbox','--use-gl=swiftshader']};try{await fs.access('/usr/bin/chromium');opts.executablePath='/usr/bin/chromium'}catch{}
const browser=await chromium.launch(opts),out='docs/screenshots/phase-13';await fs.mkdir(out,{recursive:true});
const demo={account:'Phase13',characters:[{id:'phase13',name:'Ploy',level:1,exp:0,hp:160,sp:90,map:'Wickhollow',hair:0,hairColor:0,skin:0,tint:'#65754b',gender:'หญิง',quest:0,questAccepted:false,questProgress:0,elderTalked:false,questClaimed:false,potions:3,created:Date.now(),stats:{STR:8,AGI:5,VIT:7,INT:3,DEX:6,LUK:4},statPoints:0,skillPoints:0,skillRanks:{shield:1,rally:1,guard:1,spin:1},weapon:'scout-blade',armor:'reed-vest'}],activeId:'phase13',position:{x:1660,y:2180},inventory:[],worldMinutes:422,worldClockUpdatedAt:Date.now()};
try{
 const ctx=await browser.newContext({viewport:{width:1280,height:720}});
 await ctx.addInitScript(save=>{if(!localStorage.getItem('phase13-seeded')){localStorage.setItem('emberwick.save.v1',JSON.stringify(save));localStorage.setItem('emberwick.lang','en');localStorage.setItem('phase13-seeded','1')}},demo);
 const page=await ctx.newPage();page.on('pageerror',e=>console.error('PAGEERROR',e.message));page.on('console',m=>{if(m.type()==='error')console.error('BROWSER',m.text())});
 await page.goto(`${base}/?backdrop`);await page.waitForSelector('#hud .h2-menu',{timeout:90000});
 await page.waitForFunction(()=>window.__emberwick?.readyMapId==='wickhollow',{timeout:45000});await page.evaluate(()=>window.__phase13Canvas=window.__emberwick.app.canvas);
 const prepare=async(map,side)=>page.evaluate(({map,side})=>{const g=window.__emberwick,p=g.mapData.portals[0];if(g.mapData.id!==map)throw Error(`Expected ${map}, got ${g.mapData.id}`);g.arrivalLock=null;g.arrivalGoal=null;g.route=[];g.target=null;g.vel={x:0,y:0};g.pos={x:p.x+(side==='west'?-100:100),y:p.y+(side==='west'?0:20)};g.dest={...g.pos};g.camX=g.pos.x;g.camY=g.pos.y;g.camAt=0;g.camera();return true},{map,side});
 const actualClickPortal=async()=>{await page.waitForTimeout(220);const point=await page.evaluate(()=>{const g=window.__emberwick,p=g.mapData.portals[0],q=g.world.toGlobal({x:p.x,y:p.y}),r=g.app.canvas.getBoundingClientRect();return{x:r.left+q.x,y:r.top+q.y}});await page.mouse.click(point.x,point.y);return point};
 const assertWorld=async(map,start)=>{await page.waitForFunction(id=>window.__emberwick?.readyMapId===id&&document.querySelector('#hud .h2-menu')&&getComputedStyle(document.querySelector('#hud .h2-menu')).display!=='none'&&!document.querySelector('.mk-login'),map,{timeout:2000});const elapsed=Date.now()-start;assert(elapsed<2000,`${map} travel took ${elapsed}ms`);const state=await page.evaluate(()=>({map:window.__emberwick.readyMapId,login:!!document.querySelector('.mk-login'),hud:!!document.querySelector('#hud .h2-menu'),shell:!!document.querySelector('.game-shell')}));assert.deepEqual(state,{map,login:false,hud:true,shell:true});return elapsed};
 await prepare('wickhollow','west');await page.waitForTimeout(250);await page.screenshot({path:`${out}/wickhollow-east-portal.png`});
 // Delay only the target JSON request so the real in-place loader can be captured.
 await page.route('**/world/maps/mossfern.json',async route=>{await new Promise(r=>setTimeout(r,350));await route.continue()});
 const eastClick=await actualClickPortal();await page.waitForSelector('.map-transition.active',{timeout:3000});const firstStart=Date.now();await page.screenshot({path:`${out}/loading-fade-banner.png`});const eastMs=await assertWorld('mossfern',firstStart);await page.unroute('**/world/maps/mossfern.json');
 await page.screenshot({path:`${out}/mossfern-fields.png`});
 await page.evaluate(()=>{const g=window.__emberwick;g.arrivalLock=null;g.arrivalGoal=null;g.route=[];g.target=null;g.vel={x:0,y:0};g.pos={x:3880,y:1480};g.dest={...g.pos};g.camX=g.pos.x;g.camY=g.pos.y;g.camAt=0;g.camera()});await page.waitForTimeout(280);await page.screenshot({path:`${out}/mossfern-pond-grove.png`});
 await prepare('mossfern','east');await page.waitForTimeout(250);await page.screenshot({path:`${out}/mossfern-west-portal.png`});
 const westClick=await actualClickPortal();await page.waitForSelector('.map-transition.active',{timeout:3000});const returnStart=Date.now();const westMs=await assertWorld('wickhollow',returnStart);
 assert.equal(await page.evaluate(()=>window.__emberwick.app.canvas===window.__phase13Canvas),true,'Pixi canvas should be reused for both map swaps');
 console.log('Phase 13 real-click warp passed both ways',{eastClick,westClick,eastMs,westMs});
 await ctx.close();
}finally{await browser.close();if(server)server.kill()}
