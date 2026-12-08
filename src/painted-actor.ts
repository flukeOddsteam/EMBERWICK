import {AnimatedSprite,Assets,type Spritesheet,Texture} from 'pixi.js';
export type ActorFacing='S'|'SE'|'E'|'NE'|'N'|'NW'|'W'|'SW';
export type ActorMove='idle'|'walk'|'hit'|'die';
const dirs:ActorFacing[]=['S','SE','E','NE','N','NW','W','SW'];
const fps:Record<ActorMove,number>={idle:6,walk:9,hit:12,die:8};
const loaded=new Map<string,Promise<Partial<Record<ActorMove,Spritesheet>>>>();
export async function loadPaintedActor(id:string){let p=loaded.get(id);if(!p){p=(async()=>{const moves:ActorMove[]=id==='elder'||id==='shopkeeper'?['idle']:['idle','walk','hit','die'];const pairs=await Promise.all(moves.map(async move=>[move,await Assets.load(`/art/actors/${id}/${move}.json`) as Spritesheet] as const));return Object.fromEntries(pairs)})().catch(e=>{loaded.delete(id);throw e});loaded.set(id,p)}return p}
export class PaintedActor extends AnimatedSprite{
 move:ActorMove='idle';facing:ActorFacing='S';private sheets:Partial<Record<ActorMove,Spritesheet>>;
 private constructor(sheets:Partial<Record<ActorMove,Spritesheet>>,move:ActorMove,facing:ActorFacing,scale:number){const sheet=sheets[move]!;super((sheet.animations[facing]||sheet.animations.S) as Texture[]);this.sheets=sheets;this.anchor.set(.5,.92);this.scale.set(scale);this.animationSpeed=fps[move]/60;this.loop=move!=='die';this.play()}
 static async create(id:string,scale:number,move:ActorMove='idle',facing:ActorFacing='S'){return new PaintedActor(await loadPaintedActor(id),move,facing,scale)}
 setFacing(facing:ActorFacing){if(facing===this.facing)return;this.facing=facing;const sheet=this.sheets[this.move]||this.sheets.idle!;this.textures=(sheet.animations[facing]||sheet.animations.S) as Texture[];this.gotoAndPlay(0)}
 setMove(move:ActorMove){if(move===this.move&&this.playing)return;const sheet=this.sheets[move]||this.sheets.idle!;this.move=move;this.textures=(sheet.animations[this.facing]||sheet.animations.S) as Texture[];this.animationSpeed=fps[move]/60;this.loop=move!=='die';this.gotoAndPlay(0)}
}
export {dirs as actorFacings};
