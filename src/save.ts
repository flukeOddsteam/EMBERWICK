export type Character={id:string;name:string;level:number;exp:number;hp:number;sp:number;map:string;hair:number;hairColor?:number;skin:number;tint:string;gender:string;quest:number;potions:number;created:number};
export type SaveData={account:string;passwordHash?:string;characters:Character[];activeId:string|null;position:{x:number;y:number};inventory:string[]};
const KEY='emberwick.save.v1';
export interface SaveService{load():SaveData|null;save(data:SaveData):void;}
export const localSave:SaveService={load(){try{const raw=localStorage.getItem(KEY);return raw?JSON.parse(raw) as SaveData:null}catch{return null}},save(data){localStorage.setItem(KEY,JSON.stringify(data))}};
export async function saltedHash(value:string){const salt='wickhollow-local-v1';const bytes=new TextEncoder().encode(`${salt}:${value}`);if(globalThis.crypto?.subtle){const hash=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('')}return btoa(value).replace(/=/g,'')}
export function validName(name:string){const value=name.trim();const count=[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(value)].length;return count>=2&&count<=16&&/^[\p{L}\p{M}\p{N} _-]+$/u.test(value)}
export function nextLevel(level:number,exp:number){const threshold=level*100;return exp>=threshold?{level:Math.min(15,level+1),exp:exp-threshold,leveled:true}:{level,exp,leveled:false}}
