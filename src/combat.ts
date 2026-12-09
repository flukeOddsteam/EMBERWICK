import {BASE_STATS as CHARACTER_BASE_STATS} from './save';
export type StatKey='STR'|'AGI'|'VIT'|'INT'|'DEX'|'LUK';
export type SkillId='shield'|'rally'|'guard'|'spin';
export type EquipmentBonus={attack?:number;defense?:number;maxHp?:number;maxSp?:number};
export type Stats=Record<StatKey,number>;
export const BASE_STATS:Stats=CHARACTER_BASE_STATS;
export const SKILLS:Record<SkillId,{labelTh:string;labelEn:string;cost:number;cooldown:number;range:number}>={
 shield:{labelTh:'โล่กระแทก',labelEn:'Shield Bash',cost:18,cooldown:5000,range:142},
 rally:{labelTh:'แสงนำทาง',labelEn:'Rallying Light',cost:22,cooldown:14000,range:0},
 guard:{labelTh:'ตั้งรับ',labelEn:'Guard',cost:12,cooldown:9000,range:0},
 spin:{labelTh:'ฟันกวาด',labelEn:'Spin Slash',cost:25,cooldown:8000,range:170},
};
export const ITEMS:Record<string,{nameTh:string;nameEn:string;kind:'weapon'|'armor'|'food'|'material'|'charm';attack?:number;defense?:number;maxHp?:number;heal?:number}>={
 'field-bread':{nameTh:'ขนมปังเดินทาง',nameEn:'Field Bread',kind:'food',heal:28},
 'scout-blade':{nameTh:'ดาบใบไม้',nameEn:'Leafsteel Sword',kind:'weapon',attack:5},
 'reed-vest':{nameTh:'เสื้อเกราะกก',nameEn:'Reedweave Vest',kind:'armor',defense:3,maxHp:12},
 'moss-seed':{nameTh:'เมล็ดมอส',nameEn:'Moss Seed',kind:'material'},
 'cap-spore':{nameTh:'สปอร์สีทอง',nameEn:'Golden Spore',kind:'material'},
 'moon-bristle':{nameTh:'เขี้ยวจันทร์',nameEn:'Moonbristle Charm',kind:'charm',attack:2,defense:2,maxHp:15},
};
export function deriveStats(stats:Partial<Stats>|undefined,weapon?:EquipmentBonus,armor?:EquipmentBonus){const s={...BASE_STATS,...stats};return {maxHp:100+s.VIT*8+(weapon?.maxHp||0)+(armor?.maxHp||0),maxSp:40+s.INT*6+(weapon?.maxSp||0)+(armor?.maxSp||0),attack:8+s.STR*2+(weapon?.attack||0)+(armor?.attack||0),defense:Math.floor(s.VIT/2)+(weapon?.defense||0)+(armor?.defense||0),critChance:Math.min(.5,.04+s.LUK*.01),hit:80+s.DEX*2,evasion:Math.floor(s.AGI/2)}}
export function skillDamage(id:SkillId,attack:number,rank=1){const base=id==='shield'?22:id==='spin'?16:0;return Math.max(1,Math.round((base+attack*.75)*(1+Math.max(0,rank-1)*.12)))}
export function mitigateDamage(amount:number,defense:number,guarded=false){return Math.max(1,Math.round(Math.max(0,amount-defense)*(guarded ? .5 : 1)))}
export function canUseSkill(id:SkillId,sp:number,now:number,readyAt:number){if(sp<SKILLS[id].cost)return {ok:false as const,reason:'sp' as const};if(now<readyAt)return {ok:false as const,reason:'cooldown' as const};return {ok:true as const}}
export function gainLevels(level:number,exp:number,amount:number){let gained=0;exp+=Math.max(0,amount);while(level<15&&exp>=level*100){exp-=level*100;level++;gained++}if(level>=15)exp=Math.min(exp,level*100-1);return {level,exp,gained,statPoints:gained*3,skillPoints:gained}}
export function hotHeal(hp:number,maxHp:number,ticks:number,perTick:number){return Math.min(maxHp,hp+Math.max(0,ticks)*Math.max(0,perTick))}
