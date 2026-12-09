import './style.css';
import './menu.css';
import './hud.css';
import {localSave,saltedHash,validName,BASE_STATS,type CharacterProgress,type SaveData,type StatKey} from './save';
import {WayfarerPreview} from './wayfarer-preview';
import {hairColors} from './wayfarer-art';
import {GameWorld} from './game-world';
import {gameLanguage} from './locale';

type Screen='boot'|'language'|'login'|'world'|'select'|'create'|'game';
const LANG_KEY='emberwick.lang';
let screen:Screen='boot';
let english=readLang()==='en';
let data:SaveData=localSave.load()||{account:'',characters:[],activeId:null,position:{x:1500,y:2235},inventory:['field-bread','scout-blade','reed-vest']};
let selected=data.activeId||data.characters[0]?.id||'';
let game:GameWorld|null=null;
let previewRig:WayfarerPreview|null=null;
let stageTimer=0;
let creation={gender:'หญิง',hair:0,hairColor:undefined as number|undefined,skin:0,tint:'#65754b'};
let pendingLang:'th'|'en'=english?'en':'th';

const app=document.querySelector<HTMLDivElement>('#app')!;
const t=(th:string,en:string)=>english?en:th;
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
function readLang(){try{return localStorage.getItem(LANG_KEY)}catch{return null}}
function writeLang(v:string){try{localStorage.setItem(LANG_KEY,v)}catch{/* private mode */}}
function save(){localSave.save(data)}
// Menus and HUD are authored on a 1920x1080 canvas and scaled to fit, so proportions match on every desktop size.
function applyUiScale(){const k=innerWidth<=620?1:Math.max(.42,Math.min(1.3,innerWidth/1920,innerHeight/1080));document.documentElement.style.setProperty('--ui',k.toFixed(4))}
applyUiScale();addEventListener('resize',applyUiScale);

/* ---------- small original icon set ---------- */
const ICON:Record<string,string>={
  back:'<svg viewBox="0 0 20 20"><path d="M12.5 4 6.5 10l6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next:'<svg viewBox="0 0 20 20"><path d="M7.5 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  user:'<svg viewBox="0 0 20 20"><circle cx="10" cy="6.5" r="3.6" fill="currentColor"/><path d="M3 18c.6-4 3.4-6 7-6s6.4 2 7 6z" fill="currentColor"/></svg>',
  mail:'<svg viewBox="0 0 20 20"><rect x="2.5" y="4.5" width="15" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m3.5 6 6.5 5 6.5-5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  lock:'<svg viewBox="0 0 20 20"><rect x="4" y="9" width="12" height="8.5" rx="2" fill="currentColor"/><path d="M6.5 9V6.8a3.5 3.5 0 0 1 7 0V9" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  dice:'<svg viewBox="0 0 20 20"><rect x="3" y="3" width="14" height="14" rx="3.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="7" cy="7" r="1.4" fill="currentColor"/><circle cx="13" cy="13" r="1.4" fill="currentColor"/><circle cx="10" cy="10" r="1.4" fill="currentColor"/><circle cx="13" cy="7" r="1.4" fill="currentColor"/><circle cx="7" cy="13" r="1.4" fill="currentColor"/></svg>',
  pin:'<svg viewBox="0 0 20 20"><path d="M10 18s-5.5-5.6-5.5-9.5a5.5 5.5 0 0 1 11 0C15.5 12.4 10 18 10 18z" fill="currentColor"/><circle cx="10" cy="8.5" r="2" fill="#fbf3df"/></svg>',
  pen:'<svg viewBox="0 0 20 20"><path d="M3.5 16.5 4.4 12 13 3.4l3.6 3.6L8 15.6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  trash:'<svg viewBox="0 0 20 20"><path d="M4 6h12M8 6V4h4v2M5.5 6l.8 11h7.4l.8-11" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  globe:'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2.8 10h14.4M10 2.8c2.4 2.2 2.4 12.2 0 14.4M10 2.8c-2.4 2.2-2.4 12.2 0 14.4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  out:'<svg viewBox="0 0 20 20"><path d="M8 4H4.5v12H8M12 6.5 15.5 10 12 13.5M15 10H8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plus:'<svg viewBox="0 0 20 20"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  sword:'<svg viewBox="0 0 20 20"><path d="m4 16 2-2M5 13l2 2M7 13l9-9v3l-7.5 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  shield:'<svg viewBox="0 0 20 20"><path d="M10 2.5 16 5v4.5c0 4-2.7 6.6-6 8-3.3-1.4-6-4-6-8V5z" fill="currentColor"/></svg>',
  sun:'<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="3.6" fill="currentColor"/><path d="M10 2v2.4M10 15.6V18M2 10h2.4M15.6 10H18M4.3 4.3l1.7 1.7M14 14l1.7 1.7M4.3 15.7 6 14M14 6l1.7-1.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  grid:'<svg viewBox="0 0 20 20"><rect x="3" y="3" width="6" height="6" rx="1.4" fill="currentColor"/><rect x="11" y="3" width="6" height="6" rx="1.4" fill="currentColor"/><rect x="3" y="11" width="6" height="6" rx="1.4" fill="currentColor"/><rect x="11" y="11" width="6" height="6" rx="1.4" fill="currentColor"/></svg>',
  check:'<svg viewBox="0 0 20 20"><path d="m4.5 10.5 3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const LANTERN=`<svg class="mk-lantern" viewBox="0 0 44 64" aria-hidden="true"><path d="M22 2c-4 0-6 3-6 6h3c0-2 1-3 3-3s3 1 3 3h3c0-3-2-6-6-6z" fill="#4a3220"/><rect x="11" y="10" width="22" height="6" rx="2" fill="#5b3d22" stroke="#2a1a0c" stroke-width="2"/><rect x="12" y="16" width="20" height="32" rx="4" fill="#ffcf66" stroke="#2a1a0c" stroke-width="2.5"/><path d="M22 22c4 5 5 9 2 13-1 1-3 1-4 0-3-4-2-8 2-13z" fill="#f08a1c"/><path d="M22 28c2 3 2 5 1 7h-2c-1-2-1-4 1-7z" fill="#fff3c2"/><path d="M17 16v32M27 16v32" stroke="#7a5230" stroke-width="2"/><rect x="9" y="48" width="26" height="7" rx="2" fill="#5b3d22" stroke="#2a1a0c" stroke-width="2"/><path d="M8 20c-4 2-5 6-3 9 2-2 4-3 6-3zM36 40c4 1 6 5 4 8-2-1-4-3-5-5z" fill="#6f9a4a" stroke="#2a1a0c" stroke-width="1.5"/></svg>`;
const BULB=LANTERN.replace('class="mk-lantern"','class="bulb"');
const FLAME='<svg class="flame" viewBox="0 0 34 44" aria-hidden="true"><path d="M17 2c8 9 13 17 11 26-1 8-6 13-11 13S7 36 6 28C4 19 9 11 17 2z" fill="#f08a1c" stroke="#4a2f17" stroke-width="2.5"/><path d="M17 16c4 5 6 9 5 13-1 4-3 6-5 6s-4-2-5-6c-1-4 1-8 5-13z" fill="#ffe29a"/></svg>';
const icon=(n:string)=>ICON[n]||'';
const btn=(label:string,action:string,cls='',lead='')=>`<button type="button" class="mk-btn ${cls}" data-action="${action}">${lead?`<span class="lead">${icon(lead)}</span>`:''}${label}</button>`;
const header=(title:string,sub='',extra='',cls='')=>`<div class="mk-header ${cls}">${LANTERN}<div class="mk-heading"><h2>${title}</h2>${sub?`<p>${sub}</p>`:''}</div>${extra}</div>`;
const motes=()=>`<div class="mk-motes" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div>`;
const scene=(inner:string,cls='')=>`<div class="mk-scene"><div class="mk-world" aria-hidden="true"></div>${motes()}<div class="mk-ui ${cls}"><div class="mk-layer">${inner}</div></div></div>`;
const logo=(sm=false)=>`<div class="mk-logo ${sm?'sm':''}">${sm?'':FLAME}EMBERWICK<small>${t('เอมเบอร์วิก','A LANTERN TALE')}</small></div>`;
const langBtn=()=>`<button type="button" class="mk-btn sm" data-action="language">${icon('globe')}${english?'English':'ไทย'}</button>`;
function face(cls=''){return `<span class="mk-face ${cls}" aria-hidden="true"></span>`}

/* ---------- screens ---------- */
const TIPS=[
  ['แตะหรือคลิกที่พื้นเพื่อเดิน ใช้ WASD ก็ได้','Click the ground to walk, or use WASD.'],
  ['คลิกมอนสเตอร์หนึ่งครั้ง ผู้พเนจรจะเดินไปสู้เอง','Click a monster once and your Wayfarer walks over to fight.'],
  ['ตะเกียงริมทางช่วยบอกทางกลับหมู่บ้าน','Roadside lanterns always point back to the village.'],
];
function bootMarkup(){const tip=TIPS[Math.floor(Math.random()*TIPS.length)];return scene(`${logo()}<section class="mk-panel mk-loadcard">${BULB}<div class="col"><strong>${t('กำลังจุดตะเกียง…','Lighting the lanterns…')}</strong><div class="mk-progress sweep"><i></i></div><small>${t('รอสักครู่นะ','Just a moment')}</small></div></section><div class="mk-tip">💡 ${t(tip[0],tip[1])}</div>`,'mk-boot')}
function languageMarkup(){const opt=(v:'th'|'en',name:string,sub:string)=>`<button type="button" class="mk-lang-opt ${pendingLang===v?'on':''}" data-lang="${v}">${name}<small>${sub}</small></button>`;return scene(`${logo()}<section class="mk-panel mk-lang"><h2>${pendingLang==='en'?'Choose your language':'เลือกภาษา'}</h2><p>เลือกภาษา · Choose your language</p><div class="mk-lang-grid">${opt('th','ไทย','Thai')}${opt('en','English','อังกฤษ')}</div><div class="mk-lang-foot"><span>${pendingLang==='en'?'♪ You can switch language any time from the top corner.':'♪ เปลี่ยนภาษาได้ตลอดจากมุมบนของหน้าจอ'}</span>${btn(pendingLang==='en'?'Start':'เริ่ม','lang-ok','primary')}</div></section>`)}
function loginMarkup(){const canContinue=!!data.activeId&&data.characters.some(c=>c.id===data.activeId);return scene(`<div class="mk-topbar"><span class="spacer"></span>${langBtn()}</div>${logo()}<section class="mk-panel mk-login"><div class="mk-login-intro"><div class="mk-login-copy">${header(t('ยินดีต้อนรับสู่ Wickhollow','Welcome to Wickhollow'),t('ตะเกียงดวงแรกรอคุณอยู่','The first lantern is waiting for you'))}</div><div id="login-preview" class="atlas-preview mk-login-preview" aria-label="${t('ผู้พเนจร','Wayfarer')} preview"></div></div>
${canContinue?`<button type="button" class="mk-btn primary wide" data-action="continue">${t('เดินทางต่อ','Continue')} · ${esc(data.characters.find(c=>c.id===data.activeId)!.name)}</button>`:''}
<button type="button" class="mk-btn wide" data-action="guest"><span class="lead">${icon('user')}</span>${t('เล่นแบบผู้มาเยือน','Play as a guest')}</button>
<p class="mk-fine">${t('ความคืบหน้าบันทึกไว้ในเบราว์เซอร์นี้ ตั้งชื่อบัญชีด้านล่างเพื่อแยกเซฟของแต่ละคน','Progress is saved in this browser. Name an account below to keep saves apart.')}</p>
<div class="mk-divider">${t('หรือตั้งชื่อบัญชี','or name an account')}</div>
<form id="login-form" novalidate>
<label class="mk-label">${t('ชื่อบัญชี','Account name')}<span class="mk-field">${icon('user')}<input name="username" autocomplete="username" placeholder="${t('เช่น littlelantern','e.g. littlelantern')}" value="${esc(data.account)}" maxlength="16"></span></label>
<label class="mk-label">${t('รหัสผ่าน (ไม่บังคับ)','Password (optional)')}<span class="mk-field">${icon('lock')}<input name="password" type="password" autocomplete="current-password" placeholder="${t('เก็บไว้ในเครื่องนี้เท่านั้น','Kept on this device only')}"></span></label>
<div id="login-error" class="mk-error" role="alert"></div>
<button class="mk-btn primary wide" type="submit">${t('เข้าสู่ระบบ','Sign in')}</button>
</form>
<div class="mk-links"><span>${t('ไม่มีการส่งข้อมูลออกจากเครื่อง','Nothing leaves this device')}</span></div></section>`)}
function worldMarkup(){const n=data.characters.length;return scene(`<div class="mk-topbar">${btn(t('ย้อนกลับ','Back'),'back','sm','')}<span class="spacer"></span>${langBtn()}</div>${logo(true)}<section class="mk-panel mk-world-panel">${header(t('เลือกโลกของคุณ','Choose your world'),t('ตอนนี้มีหนึ่งโลก เล่นได้ในเครื่อง','One world for now, played on this device'))}
<div class="mk-world-card"><span class="thumb"></span><div><h3>Wickhollow</h3><p>${t('หมู่บ้านตะเกียงริมลำธาร','A lantern village by the stream')} · ${t(`ตัวละครของคุณ ${n}`,`Your characters: ${n}`)}</p></div></div>
<table class="mk-table"><thead><tr><th>${t('เซิร์ฟเวอร์','Server')}</th><th>${t('สถานะ','Status')}</th><th>${t('ตัวละคร','Characters')}</th><th></th></tr></thead><tbody><tr class="on"><td><b>${t('เครื่องนี้','This device')}</b><span class="mk-tag">${t('แนะนำ','Suggested')}</span></td><td class="mk-ping">● ${t('พร้อม','Ready')}</td><td>${n} / 3</td><td style="text-align:right">${btn(`${t('เริ่มที่นี่','Start here')} ${icon('next')}`,'world-go','sm primary')}</td></tr></tbody></table>
<div class="mk-panel-foot">${btn(t('บัญชี','Account'),'back','sm','')}${btn(`${icon('out')}${t('ออกจากระบบ','Sign out')}`,'signout','sm')}</div></section>`)}

const STAT_KEYS:StatKey[]=['STR','AGI','VIT','INT','DEX','LUK'];
function radar(stats:Record<StatKey,number>){const max=Math.max(10,...Object.values(stats)),cx=60,cy=60,r=48;const pt=(i:number,v:number)=>{const a=-Math.PI/2+i*Math.PI/3;return `${(cx+Math.cos(a)*r*v).toFixed(1)},${(cy+Math.sin(a)*r*v).toFixed(1)}`};const ring=(v:number)=>STAT_KEYS.map((_,i)=>pt(i,v)).join(' ');return `<svg viewBox="0 0 120 120" aria-hidden="true">${[1,.66,.33].map(v=>`<polygon points="${ring(v)}" fill="${v===1?'#f6e7c4':'none'}" stroke="#b49d74" stroke-width="1.5"/>`).join('')}${STAT_KEYS.map((_,i)=>`<line x1="60" y1="60" x2="${pt(i,1).split(',')[0]}" y2="${pt(i,1).split(',')[1]}" stroke="#cdb98f" stroke-width="1"/>`).join('')}<polygon points="${STAT_KEYS.map((k,i)=>pt(i,Math.max(.08,stats[k]/max))).join(' ')}" fill="rgba(240,160,36,.55)" stroke="#a86a12" stroke-width="2"/>${STAT_KEYS.map((k,i)=>{const [x,y]=pt(i,1.2).split(',');return `<text x="${x}" y="${Number(y)+3}" text-anchor="middle" font-size="9" font-weight="800" fill="#302c24">${k}</text>`}).join('')}</svg>`}
function statsOf(c:CharacterProgress){const s={...BASE_STATS,...(c.stats||{})} as Record<StatKey,number>;return s}
function selectMarkup(){const chars=data.characters;const c=chars.find(x=>x.id===selected)||chars[0];if(c)selected=c.id;
const slots=[0,1,2].map(i=>{const ch=chars[i];if(ch)return `<button type="button" class="mk-slot ${c?.id===ch.id?'on':''}" data-action="pick" data-id="${ch.id}">${face()}<span class="grow"><strong>${esc(ch.name)}</strong><small>${t('ผู้พเนจร','Wayfarer')} · Lv. ${ch.level}</small><small>${icon('pin').replace('<svg','<svg width="10" height="10"')} ${ch.map}</small></span>${c?.id===ch.id?`<span class="check">${icon('check')}</span>`:''}</button>`;return i===chars.length?`<button type="button" class="mk-slot add" data-action="create"><span class="plus">${icon('plus')}</span><span class="grow"><strong>${t('สร้างผู้พเนจร','Create a Wayfarer')}</strong><small>${t('ช่องว่าง','Empty slot')}</small></span></button>`:`<div class="mk-slot locked"><span class="plus" style="width:44px;text-align:center">${icon('lock')}</span><span class="grow"><strong>${t('ช่องว่าง','Empty slot')}</strong><small>${t('สร้างตัวละครก่อนหน้าก่อน','Fill the slot above first')}</small></span></div>`}).join('');
const st=c?statsOf(c):BASE_STATS,need=c?c.level*100:100;
const detail=c?`${header(esc(c.name),'','','center')}<div class="mk-id">${face('lg')}<div><h3>${esc(c.name)}</h3><p>${icon('shield').replace('<svg','<svg width="11" height="11"')} ${t('ผู้พเนจร · ดาบและโล่','Wayfarer · Sword & shield')}</p></div></div>
<div class="mk-lv"><span>${t('เลเวล','Level')} ${c.level}</span><span></span><span>${Math.floor(100*c.exp/need)}%</span><div class="mk-bar"><i style="width:${Math.min(100,100*c.exp/need)}%"></i></div></div>
<div class="mk-lv"><span>${t('ภารกิจ','Quest')}</span><span></span><span>${Math.min(3,c.quest)} / 3</span><div class="mk-bar green"><i style="width:${Math.min(100,c.quest*33.4)}%"></i></div></div>
<div class="mk-radar">${radar(st)}<div class="mk-statgrid">${STAT_KEYS.map(k=>`<span>${k}<b>${st[k]}</b></span>`).join('')}</div></div>
<div class="mk-meta"><div class="full">${icon('pin').replace('<svg','<svg width="14" height="14"')} <b>${c.map}</b></div><div>${t('ยาฟื้นฟู','Tonics')}<b>${c.potions}</b></div><div>${t('สร้างเมื่อ','Created')}<b>${new Date(c.created).toLocaleDateString(english?'en-GB':'th-TH')}</b></div></div>
<div class="mk-panel-foot">${btn(`${icon('pen')}${t('เปลี่ยนชื่อ','Rename')}`,'rename','sm')}<span class="spacer"></span>${btn(`${icon('trash')}${t('ลบ','Delete')}`,'delete','sm danger')}</div>`:'';
return scene(`<div class="mk-topbar">${btn(`${icon('back')}${t('ย้อนกลับ','Back')}`,'back','sm')}<span class="mk-plate">${t('โลก','World')}: Wickhollow · ${t('เครื่องนี้','This device')} ${btn(t('เปลี่ยนโลก','Change'),'to-world','sm')}</span><span class="spacer"></span>${langBtn()}</div>
<div class="mk-stagewrap" style="--left:460px;--right:470px"><section class="mk-panel mk-side">${header(t('ผู้พเนจรของคุณ','Your Wayfarers'),'',`<span class="count">${chars.length} / 3</span>`)}${slots}</section>
<div class="mk-center">${c?`<div class="mk-pedestal"><div id="select-preview" class="atlas-preview"></div><div class="mk-plinth"><i class="l"></i><i class="r"></i></div><button type="button" class="mk-round mk-turn l" data-turn="-1" aria-label="${t('หมุนซ้าย','Turn left')}">${icon('back')}</button><button type="button" class="mk-round mk-turn r" data-turn="1" aria-label="${t('หมุนขวา','Turn right')}">${icon('next')}</button></div><div class="mk-nameplate">${icon('sun')} ${esc(c.name)} · ${t('ผู้พเนจร','Wayfarer')}</div>${btn(`${t('เข้าสู่โลก','Enter world')} ${icon('next')}`,'enter','primary')}`:''}</div>
<section class="mk-panel mk-side">${detail}</section></div>`,'mk-select')}

const CLASSES=[
  {id:'wayfarer',th:'ผู้พเนจร',en:'Wayfarer',open:true},
  {id:'warden',th:'ผู้เฝ้าป่า',en:'Grovewarden'},{id:'tinker',th:'ช่างกลไก',en:'Tinker'},{id:'lamplighter',th:'คนจุดตะเกียง',en:'Lamplighter'},
  {id:'brewer',th:'นักปรุงยา',en:'Brewer'},{id:'bard',th:'นักกวีพเนจร',en:'Roadbard'},{id:'ranger',th:'พรานทุ่ง',en:'Meadow ranger'},{id:'mystic',th:'ผู้อ่านดาว',en:'Starreader'},
];
const NAMES=['Pipwick','Marlo','Fennow','Tansy','Bramlet','Wrenna','Ollie','Juniper','Corkle','Sorrel','Thimble','Hazel','ใบเตย','ฟ้าใส','น้ำผึ้ง','ตะวัน'];
function createMarkup(){const look=`<div class="mk-look">
<div class="mk-look-row"><span>${t('ทรงผม','Hair')}</span><div class="opts">${[0,1,2,3].map(i=>`<button type="button" class="mk-sw txt ${creation.hair===i?'on':''}" data-opt="hair:${i}">${i+1}</button>`).join('')}</div></div>
<div class="mk-look-row"><span>${t('สีผม','Hair colour')}</span><div class="opts">${hairColors.map((v,i)=>`<button type="button" class="mk-sw ${(creation.hairColor??creation.hair)===i?'on':''}" style="--swatch:${v}" data-opt="hairColor:${i}" aria-label="${t('สีผม','Hair colour')} ${i+1}"></button>`).join('')}</div></div>
<div class="mk-look-row"><span>${t('สีผิว','Skin')}</span><div class="opts">${['#f0c49c','#d99e72','#ad7152'].map((v,i)=>`<button type="button" class="mk-sw ${creation.skin===i?'on':''}" style="--swatch:${v}" data-opt="skin:${i}" aria-label="${t('สีผิว','Skin')} ${i+1}"></button>`).join('')}</div></div>
<div class="mk-look-row"><span>${t('ผ้าคลุม','Cloak')}</span><div class="opts">${['#65754b','#8d6648','#5e7682','#b46b48','#7d687e','#c49b54'].map(v=>`<button type="button" class="mk-sw ${creation.tint===v?'on':''}" style="--swatch:${v}" data-opt="tint:${v}" aria-label="${v}"></button>`).join('')}</div></div></div>`;
return scene(`<div class="mk-topbar">${btn(`${icon('back')}${t('ย้อนกลับ','Back')}`,'back','sm')}<span class="spacer"></span>${langBtn()}</div>
<div class="mk-title-plate"><h1>${t('สร้างผู้พเนจร','Create your Wayfarer')}</h1><p>${t('เลือกอาชีพและหน้าตา ชื่อนี้จะอยู่กับคุณตลอดการเดินทาง','Pick a calling and a look — this name travels with you')}</p></div>
<div class="mk-stagewrap" style="--left:640px;--right:480px"><section class="mk-panel mk-side">${header(t('อาชีพ','Calling'))}<div class="mk-filters"><button type="button" class="mk-chip on">${icon('grid')}${t('ทั้งหมด','All')}</button><button type="button" class="mk-chip">${icon('shield')}${t('แนวหน้า','Vanguard')}</button><button type="button" class="mk-chip">${icon('sword')}${t('ประชิด','Melee')}</button></div>
<div class="mk-classgrid">${CLASSES.map(k=>`<div class="mk-class ${k.open?'on':'locked'}" title="${k.open?'':t('เร็ว ๆ นี้','Coming soon')}">${face()}<span>${t(k.th,k.en)}</span>${k.open?'':`<small style="opacity:.7">${t('เร็ว ๆ นี้','Soon')}</small>`}</div>`).join('')}</div></section>
<div class="mk-center"><div class="mk-pedestal"><div id="create-preview" class="atlas-preview"></div><div class="mk-plinth"><i class="l"></i><i class="r"></i></div><button type="button" class="mk-round mk-turn l" data-turn="-1" aria-label="${t('หมุนซ้าย','Turn left')}">${icon('back')}</button><button type="button" class="mk-round mk-turn r" data-turn="1" aria-label="${t('หมุนขวา','Turn right')}">${icon('next')}</button></div>
<div class="mk-toggle" role="group">${['หญิง','ชาย'].map(g=>`<button type="button" class="${creation.gender===g?'on':''}" data-opt="gender:${g}">${g==='หญิง'?t('หญิง','She'):t('ชาย','He')}</button>`).join('')}</div>
<div class="mk-toggle" role="group" style="margin-top:8px">${[['idle','ยืน','Idle'],['walk','เดิน','Walk'],['attack','ฟัน','Strike']].map(([m,th,en],i)=>`<button type="button" class="${i===0?'on':''}" data-preview-move="${m}">${t(th,en)}</button>`).join('')}</div></div>
<section class="mk-panel mk-side">${header(t('ผู้พเนจร','Wayfarer'))}
<div class="mk-tags"><span class="mk-pill">${icon('shield')}${t('แนวหน้า','Vanguard')}</span><span class="mk-pill">${icon('sword')}${t('ประชิด','Melee')}</span><span class="mk-diff">${t('ความยาก','Difficulty')} <i class="on"></i><i></i><i></i></span></div>
<p class="mk-desc">${t('ใจมั่นคงระหว่างบ้านกับดินแดนที่ไม่รู้จัก ถือโล่ไว้ป้องกันเพื่อน และดาบสั้นไว้เปิดทาง','A steady heart between home and the unknown — a shield for friends, a short blade to clear the road.')}</p>
<div class="mk-boxes"><div><small>${t('อาวุธ','Weapon')}</small>${t('ดาบและโล่','Sword & shield')}</div><div><small>${t('ธาตุ','Element')}</small>${t('แสงตะเกียง','Lanternlight')}</div><div><small>${t('บ้านเกิด','Home')}</small>Wickhollow</div></div>
<div class="mk-sub">${t('เส้นทางอาชีพ','Calling path')}</div><div class="mk-path"><span>${t('ผู้พเนจร','Wayfarer')}</span><b>›</b><span>${t('ผู้คุ้มทาง','Roadwarden')}</span><b>›</b><span>${t('อัศวินตะเกียง','Lantern knight')}</span></div>
<div class="mk-stats">${STAT_KEYS.map(k=>`<div><span>${k}</span><span class="mk-bar"><i style="width:${BASE_STATS[k]*10}%"></i></span><strong>${BASE_STATS[k]}</strong></div>`).join('')}</div>
${look}
<form id="create-form" novalidate><div class="mk-namebox"><label class="mk-label">${t('ชื่อตัวละคร','Character name')}<span class="mk-field">${icon('user')}<input name="charname" id="charname" placeholder="${t('2–16 ตัวอักษร','2–16 characters')}" maxlength="16"></span></label><button type="button" class="mk-round" data-action="dice" aria-label="${t('สุ่มชื่อ','Random name')}">${icon('dice')}</button></div><div class="mk-error" id="create-error" role="alert"></div><button class="mk-btn primary wide" type="submit">${t('สร้างผู้พเนจร','Create Wayfarer')} ${icon('next')}</button></form></section></div>`,'mk-create')}

/* ---------- flow ---------- */
function setScreen(next:Screen){screen=next;if(previewRig){previewRig.destroy();previewRig=null}if(next!=='game'&&game){game.destroy();game=null}render()}
function toast(message:string,bad=false){document.querySelector('.mk-toast')?.remove();const el=document.createElement('div');el.className=`mk-toast ${bad?'bad':''}`;el.textContent=message;document.body.appendChild(el);setTimeout(()=>el.remove(),2200)}
function lookFor(c:any){return {hair:c.hair??0,hairColor:c.hairColor,skin:c.skin??0,tint:c.tint??'#65754b'}}
async function showPreview(id:string,look:any,scale=.92){const host=document.getElementById(id);if(!host)return;const liveScale=host.closest('.mk-pedestal')&&innerWidth<=620?Math.min(scale,.48):scale;previewRig=await WayfarerPreview.mount(host,look,liveScale,false)}
function render(){
  clearTimeout(stageTimer);
  if(screen==='boot'){app.innerHTML=bootMarkup();stageTimer=window.setTimeout(()=>setScreen(readLang()?'login':'language'),1400);return}
  if(screen==='game'){app.innerHTML=`<div class="game-shell"><div class="game-stage" id="pixi"></div><div class="game-hud" id="hud"></div><div id="dialog-root"></div></div>`;void startGame();return}
  app.innerHTML=screen==='language'?languageMarkup():screen==='login'?loginMarkup():screen==='world'?worldMarkup():screen==='select'?selectMarkup():createMarkup();
  if(screen==='login'){const saved=data.characters[0];void showPreview('login-preview',saved?lookFor(saved):creation,.58)}
  if(screen==='create')void showPreview('create-preview',creation);
  if(screen==='select'){const c=data.characters.find(x=>x.id===selected)||data.characters[0];if(c)void showPreview('select-preview',lookFor(c))}
}
async function startGame(){if(!data.characters.length){setScreen('create');return}game=new GameWorld(data,save,{onCharacterSelect:()=>setScreen('select'),onSignOut:()=>{data.activeId=null;save();setScreen('login')},onLanguageChange:()=>{const next=gameLanguage()==='en'?'th':'en';writeLang(next);english=next==='en';if(game){data.position={x:Math.round(game.pos.x),y:Math.round(game.pos.y)};data.worldMinutes=game.currentWorldMinutes()}save();sessionStorage.setItem('emberwick.resume-world','1');location.reload()}});await game.init()}
function afterLogin(){selected=data.activeId||data.characters[0]?.id||'';setScreen('world')}

app.addEventListener('click',async e=>{
  const el=e.target as HTMLElement;
  const lang=el.closest<HTMLElement>('[data-lang]');if(lang){pendingLang=lang.dataset.lang as 'th'|'en';render();return}
  const turn=el.closest<HTMLElement>('[data-turn]');if(turn){previewRig?.turnBy(Number(turn.dataset.turn));return}
  const move=el.closest<HTMLElement>('[data-preview-move]');if(move){previewRig?.setMove(move.dataset.previewMove as any);move.parentElement?.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===move));return}
  const opt=el.closest<HTMLElement>('[data-opt]');if(opt){const [key,val]=opt.dataset.opt!.split(':');(creation as any)[key]=['hair','hairColor','skin'].includes(key)?Number(val):val;const group=opt.parentElement!;group.querySelectorAll('[data-opt]').forEach(b=>b.classList.toggle('on',b===opt));previewRig?.setLook(creation);return}
  const target=el.closest<HTMLElement>('[data-action]');if(!target)return;
  switch(target.dataset.action){
    case 'language':english=!english;pendingLang=english?'en':'th';writeLang(pendingLang);render();break;
    case 'lang-ok':english=pendingLang==='en';writeLang(pendingLang);setScreen('login');break;
    case 'guest':{if(!validName(data.account||''))data.account=`Guest${Math.floor(1000+Math.random()*9000)}`;data.passwordHash=await saltedHash('guest');save();afterLogin();break}
    case 'continue':{const c=data.characters.find(x=>x.id===data.activeId);if(c){selected=c.id;setScreen('game')}break}
    case 'world-go':setScreen(data.characters.length?'select':'create');break;
    case 'to-world':setScreen('world');break;
    case 'signout':setScreen('login');break;
    case 'back':setScreen(screen==='create'?(data.characters.length?'select':'world'):screen==='select'?'world':'login');break;
    case 'create':creation={gender:'หญิง',hair:0,hairColor:undefined,skin:0,tint:'#65754b'};setScreen('create');break;
    case 'pick':selected=target.dataset.id||'';data.activeId=selected;save();render();break;
    case 'dice':{const input=document.querySelector<HTMLInputElement>('#charname');if(input){const taken=new Set(data.characters.map(c=>c.name));let n='';for(let i=0;i<20&&(!n||taken.has(n));i++)n=NAMES[Math.floor(Math.random()*NAMES.length)];input.value=n;input.focus()}break}
    case 'enter':if(data.characters.length){data.activeId=(data.characters.find(c=>c.id===selected)||data.characters[0]).id;save();setScreen('game')}break;
    case 'rename':{const c=data.characters.find(x=>x.id===selected);if(!c)break;const name=prompt(t('ชื่อใหม่ (2–16 ตัวอักษร)','New name (2–16 characters)'),c.name)?.trim();if(!name)break;if(!validName(name)){toast(t('ชื่อต้องมี 2–16 ตัวอักษร','Names need 2–16 characters'),true);break}if(data.characters.some(x=>x.id!==c.id&&x.name===name)){toast(t('ชื่อนี้มีตัวละครใช้แล้ว','Another Wayfarer already has that name'),true);break}c.name=name;save();render();toast(t('เปลี่ยนชื่อแล้ว','Renamed'));break}
    case 'delete':if(confirm(t('ลบผู้พเนจรตัวนี้? ลบแล้วกู้คืนไม่ได้','Delete this Wayfarer? This cannot be undone.'))){data.characters=data.characters.filter(c=>c.id!==selected);selected=data.characters[0]?.id||'';if(data.activeId&&!data.characters.some(c=>c.id===data.activeId))data.activeId=selected||null;save();if(data.characters.length)render();else setScreen('create')}break;
  }
});
app.addEventListener('submit',async e=>{
  e.preventDefault();const form=e.target as HTMLFormElement;
  if(form.id==='login-form'){const fd=new FormData(form),username=String(fd.get('username')||'').trim();if(!validName(username)){document.querySelector('#login-error')!.textContent=t('ชื่อบัญชีต้องมี 2–16 ตัวอักษร ไทยหรืออังกฤษ','Use 2–16 Thai or English letters/numbers');return}data.account=username;data.passwordHash=await saltedHash(String(fd.get('password')||'guest'));save();afterLogin()}
  if(form.id==='create-form'){const name=String(new FormData(form).get('charname')||'').trim(),err=document.querySelector('#create-error')!;
    if(!validName(name)){err.textContent=t('ชื่อต้องมี 2–16 ตัวอักษร ใช้ได้ทั้งไทยและอังกฤษ','Use 2–16 Thai or English characters');return}
    if(data.characters.some(c=>c.name===name)){err.textContent=t('มีผู้พเนจรชื่อนี้แล้ว','A Wayfarer already has this name');return}
    if(data.characters.length>=3){err.textContent=t('ช่องตัวละครเต็มแล้ว','All three slots are full');return}
    const c:CharacterProgress={id:crypto.randomUUID(),name,level:1,exp:0,hp:99999,sp:99999,map:'Wickhollow',hair:creation.hair,hairColor:creation.hairColor,skin:creation.skin,tint:creation.tint,gender:creation.gender,quest:0,questAccepted:false,questProgress:0,elderTalked:false,questClaimed:false,potions:3,created:Date.now(),stats:{...BASE_STATS},statPoints:0,skillPoints:0,skillRanks:{shield:1,rally:1,guard:1,spin:1},weapon:'scout-blade',armor:'reed-vest'};
    data.characters.push(c);data.activeId=c.id;selected=c.id;save();setScreen('select');toast(t('สร้างผู้พเนจรแล้ว','Wayfarer created'))}
});

if(sessionStorage.getItem('emberwick.resume-world')==='1'){sessionStorage.removeItem('emberwick.resume-world');setScreen('game')}else if(import.meta.env.DEV&&new URLSearchParams(location.search).has('backdrop'))setScreen('game');else setScreen('boot');
