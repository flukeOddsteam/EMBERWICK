import {describe,it,expect} from 'vitest';
import {BASE_STATS,canUseSkill,deriveStats,gainLevels,hotHeal,mitigateDamage,skillDamage} from '../src/combat';

describe('Wayfarer combat and progression formulas',()=>{
 it('derives equipment-aware health, attack and defense',()=>{expect(deriveStats(BASE_STATS,{attack:5},{defense:3,maxHp:12})).toMatchObject({maxHp:168,maxSp:58,attack:29,defense:6})});
 it('charges skill cost and respects cooldown timestamps',()=>{expect(canUseSkill('shield',17,1000,0)).toEqual({ok:false,reason:'sp'});expect(canUseSkill('shield',40,4000,5000)).toEqual({ok:false,reason:'cooldown'});expect(canUseSkill('shield',40,5000,5000)).toEqual({ok:true})});
 it('calculates rank-scaled skill damage and guard mitigation',()=>{expect(skillDamage('shield',20,2)).toBe(41);expect(mitigateDamage(30,8)).toBe(22);expect(mitigateDamage(30,8,true)).toBe(11)});
 it('grants stat and skill points per level and caps at fifteen',()=>{expect(gainLevels(1,0,300)).toMatchObject({level:3,exp:0,gained:2,statPoints:6,skillPoints:2});expect(gainLevels(15,1490,500)).toMatchObject({level:15,exp:1499,gained:0})});
 it('heals over time without exceeding maximum HP',()=>expect(hotHeal(70,100,5,8)).toBe(100));
});
