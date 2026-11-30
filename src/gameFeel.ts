import {cameraScroll,type ArenaOffsets} from './arena';
import {blocked,type Obstacle} from './dungeon';
export const PLAYER_SPEED=220,SHOT_BUFFER_MS=110;
export type Vec={x:number;y:number};
export function movementVector(x:number,y:number,wet=1){const length=Math.max(1,Math.hypot(x,y));return {x:x/length*PLAYER_SPEED*wet,y:y/length*PLAYER_SPEED*wet};}
// Preserve immediate input, but stop at the actual contact instead of losing an entire movement step.
export function movePlayer(x:number,y:number,dx:number,dy:number,walls:readonly Obstacle[],radius=13){
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));
 const slide=(x:number,y:number,dx:number,dy:number)=>{if(!blocked(x+dx,y+dy,radius,walls))return {x:x+dx,y:y+dy};let lo=0,hi=1;for(let i=0;i<8;i++){const mid=(lo+hi)/2;if(blocked(x+dx*mid,y+dy*mid,radius,walls))hi=mid;else lo=mid;}return {x:x+dx*lo,y:y+dy*lo};};
 for(let i=0;i<steps;i++){const a=slide(x,y,dx/steps,0),b=slide(a.x,a.y,0,dy/steps);x=b.x;y=b.y;}
 return {x,y};
}
export function smoothCamera(current:Vec,x:number,y:number,arena:ArenaOffsets,dt:number,snap=false):Vec{
 const target=cameraScroll(x,y,arena);if(snap)return target;
 const k=1-Math.exp(-Math.max(0,dt)*12),axis=(v:number,t:number,min:number,max:number)=>Math.max(min,Math.min(max,t+Math.max(-45,Math.min(45,(v-t)*(1-k)))));
 return {x:axis(current.x,target.x,arena.left,arena.right),y:axis(current.y,target.y,arena.top,arena.bottom)};
}
export function aimVector(key:Vec,pointer?:Vec):Vec|null{
 const p=pointer&&Math.hypot(pointer.x,pointer.y)>=8?pointer:key;return Math.hypot(p.x,p.y)>0?{x:p.x,y:p.y}:null;
}
export class ShotInput{
 private queued:{angle:number;until:number}|null=null;private held=false;
 reset(){this.queued=null;this.held=false;}
 sample(aim:Vec|null,t:number,next:number,cooldown:number):{angle:number;next:number}|null{
  const wasHeld=this.held;this.held=!!aim;
  if(aim)this.queued={angle:Math.atan2(aim.y,aim.x),until:t+SHOT_BUFFER_MS};
  if(!this.queued||this.queued.until<t){this.queued=null;return null;}
  if(t<next)return null;
  const angle=this.queued.angle;this.queued=null;
  // Recover only small frame quantization loss in a held burst, never backlog shots.
  const carry=aim&&wasHeld?Math.min(40,Math.max(0,t-next)):0;
  return {angle,next:t+cooldown-carry};
 }
}
export function recoilDistance(t:number,until:number,reduced:boolean){return reduced?0:4*Math.pow(Math.max(0,Math.min(1,(until-t)/100)),2);}
