import { AnimatedSprite, Assets, Texture, type Spritesheet } from 'pixi.js';
import type { Character } from './save';

export type WayfarerMove='idle'|'walk'|'attack'|'skill'|'hit'|'die'|'sit';
export type Facing='S'|'SE'|'E'|'NE'|'N'|'NW'|'W'|'SW';
export type WayfarerLook=Pick<Character,'hair'|'hairColor'|'skin'|'tint'>;
type AtlasSet=Record<WayfarerMove,Spritesheet>;
const ROOT='/art/characters/wayfarer/standard';
const FPS:Record<WayfarerMove,number>={idle:5,walk:12,attack:14,skill:14,hit:12,die:8,sit:10};
let atlasPromise:Promise<AtlasSet>|null=null;
const styledFrames=new Map<string,Texture>();
const hairColors=['#50382d','#9c5d38','#d9aa55','#59656b','#b35f52','#372f40'];
const skinColors=['#f0c49c','#d99e72','#ad7152'];
export function getLookColors(look:WayfarerLook){return {hair:hairColors[look.hairColor??look.hair],skin:skinColors[look.skin],cloak:look.tint}}
const SOURCE:Record<WayfarerMove,WayfarerMove>={idle:'idle',walk:'walk',attack:'attack',skill:'skill',hit:'hit',die:'die',sit:'sit'};
async function atlases(){return atlasPromise??=(async()=>{const loaded=await Promise.all((Object.keys(SOURCE) as WayfarerMove[]).map(async move=>[move,await Assets.load(`${ROOT}/${move}.json`) as Spritesheet] as const));return Object.fromEntries(loaded) as AtlasSet})()}
function rgb(hex:string){const n=parseInt(hex.replace('#',''),16);return[(n>>16)&255,(n>>8)&255,n&255]}
function recolor(frame:Texture,look:WayfarerLook){const colors=getLookColors(look),key=`${frame.source.uid}:${frame.frame.x}:${frame.frame.y}:${colors.hair}:${colors.skin}:${colors.cloak}`;const cache=styledFrames.get(key);if(cache)return cache;
 const source=frame.source.resource as CanvasImageSource;const canvas=document.createElement('canvas');canvas.width=frame.frame.width;canvas.height=frame.frame.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return frame;ctx.drawImage(source,frame.frame.x,frame.frame.y,frame.frame.width,frame.frame.height,0,0,canvas.width,canvas.height);const image=ctx.getImageData(0,0,canvas.width,canvas.height),d=image.data;
 const sets=[{name:'hair',base:rgb('#634633'),to:rgb(colors.hair)},{name:'skin',base:rgb('#e8bd97'),to:rgb(colors.skin)},{name:'cloak',base:rgb('#687a4b'),to:rgb(colors.cloak)}];
 for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){const i=(y*canvas.width+x)*4,a=d[i+3];if(a<16)continue;const r=d[i],g=d[i+1],b=d[i+2],lum=(r+g+b)/3,yn=y/canvas.height;let set:number|undefined;
  // Restrict palette matching to the corresponding part of the body. This keeps
  // warm shield/leather pixels and the eyes out of hair/skin recolouring.
  const sideHair=yn>.26&&yn<.44&&(x<canvas.width*.38||x>canvas.width*.62),fringe=yn>.22&&yn<.30&&x>canvas.width*.38&&x<canvas.width*.62;
  if((sideHair||fringe)&&r>g*1.3&&g>b*1.12&&r<150&&g<115&&b<90&&lum<125)set=0;
  else if(yn>.24&&yn<.39&&x>canvas.width*.40&&x<canvas.width*.60&&r>g*1.08&&g>b*1.12&&r-g>12&&g-b>20&&r>175&&g>130&&b>105&&lum>145)set=1;
  else if(yn>.40&&yn<.91&&g>r*1.08&&g>b*.98&&g>55)set=2;
  if(set===undefined)continue;const {base,to}=sets[set],l0=(base[0]+base[1]+base[2])/3,lp=Math.max(.58,Math.min(1.3,lum/l0));for(let c=0;c<3;c++)d[i+c]=Math.min(255,Math.round(to[c]*lp))}
 ctx.putImageData(image,0,0);const result=Texture.from(canvas);styledFrames.set(key,result);return result}
export class WayfarerSprite extends AnimatedSprite{
 private atlases:AtlasSet;look:WayfarerLook;facing:Facing='S';move:WayfarerMove='idle';
 private constructor(atlases:AtlasSet,look:WayfarerLook,facing:Facing,scale:number){const frames=atlases.idle.animations[facing] as Texture[];super(frames.map(f=>recolor(f,look)));this.atlases=atlases;this.look={...look};this.facing=facing;this.anchor.set(.5,.92);this.scale.set(scale);this.animationSpeed=FPS.idle/60;this.play()}
 static async create(look:WayfarerLook,facing:Facing='S',scale=.5){return new WayfarerSprite(await atlases(),look,facing,scale)}
 setLook(look:WayfarerLook){this.look={...look};this.textures=(this.atlases[this.move].animations[this.facing] as Texture[]).map(f=>recolor(f,this.look));const frame=Math.min(this.currentFrame,this.textures.length-1);if(this.playing)this.gotoAndPlay(frame);else this.gotoAndStop(frame)}
 setFacing(facing:Facing){if(facing===this.facing&&this.textures.length)return;const frame=this.currentFrame,wasPlaying=this.playing;this.facing=facing;this.textures=(this.atlases[this.move].animations[facing] as Texture[]).map(f=>recolor(f,this.look));const keep=Math.min(frame,this.textures.length-1);if(wasPlaying)this.gotoAndPlay(keep);else this.gotoAndStop(keep)}
 setMove(move:WayfarerMove){if(this.move===move&&this.playing)return;this.move=move;this.textures=(this.atlases[move].animations[this.facing] as Texture[]).map(f=>recolor(f,this.look));this.animationSpeed=FPS[move]/60;this.loop=move==='idle'||move==='walk'||move==='sit';this.onComplete=this.loop?undefined:()=>{if(move!=='die')this.setMove('idle')};this.gotoAndPlay(0)}
}
export async function createWayfarer(look:WayfarerLook,facing:Facing='S',scale=.5){return WayfarerSprite.create(look,facing,scale)}
export {hairColors,skinColors};
