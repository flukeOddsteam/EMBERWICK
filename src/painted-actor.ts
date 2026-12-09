import {AnimatedSprite,Assets,type Spritesheet,Texture} from 'pixi.js';
export type ActorFacing='S'|'SE'|'E'|'NE'|'N'|'NW'|'W'|'SW';
export type ActorMove='idle'|'walk'|'attack'|'hit'|'stun'|'die'|'talk';
const dirs:ActorFacing[]=['S','SE','E','NE','N','NW','W','SW'];
const fps:Record<ActorMove,number>={idle:5,walk:10,attack:12,hit:10,stun:6,die:7,talk:6};
const loaded=new Map<string,Promise<Partial<Record<ActorMove,Spritesheet>>>>();
export async function loadPaintedActor(id:string){let p=loaded.get(id);if(!p){p=(async()=>{const npc=id==='elder'||id==='shopkeeper',moves:ActorMove[]=npc?['idle','talk']:['idle','walk','attack','hit','die'];const pairs=await Promise.all(moves.map(async move=>[move,await Assets.load(`/art/actors/${id}/${move}.json`) as Spritesheet] as const));return Object.fromEntries(pairs)})().catch(e=>{loaded.delete(id);throw e});loaded.set(id,p)}return p}
export class PaintedActor extends AnimatedSprite{
 move:ActorMove='idle';facing:ActorFacing='S';private sheets:Partial<Record<ActorMove,Spritesheet>>;
 private constructor(sheets:Partial<Record<ActorMove,Spritesheet>>,move:ActorMove,facing:ActorFacing,scale:number){const sheet=sheets[move]||sheets.idle!;super((sheet.animations[facing]||sheet.animations.S) as Texture[]);this.sheets=sheets;this.anchor.set(.5,.92);this.scale.set(scale);this.animationSpeed=fps[move]/60;this.loop=['idle','walk','stun','sit','talk'].includes(move);this.play()}
 static async create(id:string,scale:number,move:ActorMove='idle',facing:ActorFacing='S'){return new PaintedActor(await loadPaintedActor(id),move,facing,scale)}
 private sheetFor(move:ActorMove){return this.sheets[move]||this.sheets[move==='stun'?'hit':'idle']!}
 setFacing(facing:ActorFacing){if(facing===this.facing)return;this.facing=facing;const sheet=this.sheetFor(this.move);const frame=this.currentFrame,wasPlaying=this.playing;this.textures=(sheet.animations[facing]||sheet.animations.S) as Texture[];const keep=Math.min(frame,this.textures.length-1);if(wasPlaying)this.gotoAndPlay(keep);else this.gotoAndStop(keep)}
 setMove(move:ActorMove){if(move===this.move&&this.playing)return;const sheet=this.sheetFor(move);this.move=move;this.textures=(sheet.animations[this.facing]||sheet.animations.S) as Texture[];this.animationSpeed=fps[move]/60;this.loop=['idle','walk','stun','sit','talk'].includes(move);this.onComplete=this.loop?undefined:()=>{if(move!=='die')this.setMove('idle')};this.gotoAndPlay(0)}
}
export {dirs as actorFacings};
