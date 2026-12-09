import {Application} from 'pixi.js';
import {createWayfarer,type Facing,type WayfarerLook,type WayfarerMove,type WayfarerSprite} from './wayfarer-art';
const facings:Facing[]=['S','SE','E','NE','N','NW','W','SW'];
export class WayfarerPreview{
 private app=new Application();private sprite!:WayfarerSprite;private turn=0;private timer=0;private move:WayfarerMove='idle';private destroyed=false;
 private constructor(private host:HTMLElement,private autoRotate:boolean){}
 static async mount(host:HTMLElement,look:WayfarerLook,scale=.82,autoRotate=true){const preview=new WayfarerPreview(host,autoRotate);await preview.init(look,scale);return preview}
 private async init(look:WayfarerLook,scale:number){await this.app.init({resizeTo:this.host,backgroundAlpha:0,antialias:true,autoDensity:true,resolution:Math.min(devicePixelRatio||1,2)});this.host.appendChild(this.app.canvas);this.app.canvas.className='preview-atlas-canvas';this.sprite=await createWayfarer(look,'S',scale);this.sprite.eventMode='none';this.app.stage.addChild(this.sprite);this.layout();this.app.ticker.add(this.layout);this.app.canvas.dataset.ready='true';this.timer=window.setInterval(()=>{if(!this.autoRotate||this.destroyed)return;this.turn=(this.turn+1)%facings.length;this.sprite.setFacing(facings[this.turn])},1550);let start=0;this.app.canvas.addEventListener('pointerdown',e=>{start=e.clientX});this.app.canvas.addEventListener('pointerup',e=>{const dx=e.clientX-start;if(Math.abs(dx)>20){this.turn=(this.turn+(dx<0?1:7))%8;this.sprite.setFacing(facings[this.turn])}})}
 private layout=()=>{if(this.destroyed||!this.sprite)return;const onPedestal=this.host.closest('.mk-pedestal')!==null,onSelectStage=this.host.closest('.character-stage')!==null,fraction=onPedestal?0.84:onSelectStage?0.70:this.app.screen.height<260?0.74:0.79;this.sprite.position.set(this.app.screen.width/2,this.app.screen.height*fraction)};
 turnBy(step:number){if(!this.sprite)return;this.turn=(this.turn+(step>0?1:7))%8;this.sprite.setFacing(facings[this.turn])}
 setLook(look:WayfarerLook){this.sprite?.setLook(look)}
 setMove(move:WayfarerMove){this.move=move;this.sprite?.setMove(move)}
 destroy(){this.destroyed=true;clearInterval(this.timer);this.app.ticker.remove(this.layout);this.app.destroy(true,{children:true});this.host.replaceChildren()}
}
