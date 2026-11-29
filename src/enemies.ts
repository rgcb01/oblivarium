import {moveWithWalls,blocked,type Obstacle} from './dungeon';
import type {Enemy} from './projectiles';
import {emitPattern,advanceBullet,splitBullet,segmentDistance,MAX_BULLETS,sequence,stepSequence,type Sequence,type Bullet} from './bulletHell';
export type {Bullet} from './bulletHell';
export type Kind='doll'|'soldier'|'jack'|'friend'|'lastFriend';
export type Actor=Enemy & {kind:Kind;maxHp:number;age:number;cooldown:number;phase:number;pattern?:Sequence};
export const kinds:Kind[]=['doll','soldier','jack','friend'];
export const stats:Record<Kind,{hp:number;color:number}>={doll:{hp:3,color:0xb77d88},soldier:{hp:3,color:0x859b75},jack:{hp:4,color:0xc39a5c},friend:{hp:3,color:0xaaa0d2},lastFriend:{hp:48,color:0x923a65}};
export function spawn(kind:Kind,x:number,y:number):Actor{const hp=stats[kind].hp;return {kind,x,y,hp,maxHp:hp,boss:kind==='lastFriend',age:0,cooldown:1.2,phase:1};}
export function bossPhase(hp:number,maxHp:number){return hp/maxHp>2/3?1:hp/maxHp>1/3?2:3;}
export function stepActor(e:Actor,x:number,y:number,dt:number,obstacles:Obstacle[],bullets:Bullet[]){
 if(e.hp<=0)return;
 e.age+=dt;e.cooldown-=dt;
 const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy)||1,angle=Math.atan2(dy,dx);
 if(e.pattern&&stepSequence(e.pattern,dt,bullets,e.x,e.y))delete e.pattern;
 const fan=(count:number,spread:number,speed:number)=>emitPattern(bullets,e.x,e.y,{kind:'fan',count,spread,speed,angle});
 const ring=(count:number,speed:number,rotation:number)=>emitPattern(bullets,e.x,e.y,{kind:'ring',count,speed,angle:rotation});
 let speed=100;
 switch(e.kind){
 case 'doll':speed=110;break;
 case 'soldier':speed=d>260?75:d<150?-60:0;if(e.cooldown<=0){fan(3,.4,155);e.cooldown=2.1;}break;
 case 'jack':speed=e.age%3<1.8?0:240;if(e.cooldown<=0&&!e.pattern){e.pattern=sequence({kind:'spiral',count:3,speed:125,angle,rotation:.24},4,.16);stepSequence(e.pattern,0,bullets,e.x,e.y);e.cooldown=3.4;}break;
 case 'friend':speed=e.age%2.8<1.1?0:135;if(e.cooldown<=0){ring(6,110,e.age*.6);e.cooldown=3.2;}break;
 case 'lastFriend':
  e.phase=bossPhase(e.hp,e.maxHp);speed=e.phase===1?70:e.phase===2?95:135;
  if(e.cooldown<=0){if(e.phase===1){fan(5,.96,180);}else if(e.phase===2){ring(14,145,e.age);}else{ring(20,160,e.age);fan(3,.32,235);}e.cooldown=e.phase===1?2:e.phase===2?1.8:1.45;}break;
 }
 const p=moveWithWalls(e.x,e.y,dx/d*speed*dt,dy/d*speed*dt,e.boss?32:16,obstacles);
 e.x=Math.max(57,Math.min(903,p.x));e.y=Math.max(97,Math.min(563,p.y));
}
export function stepBullets(bullets:Bullet[],dt:number,obstacles:Obstacle[],x:number,y:number){
 let hit=false;const children:Bullet[]=[];
 const alive=bullets.filter(b=>{const ox=b.x,oy=b.y;advanceBullet(b,dt);if(b.life<=0||b.x<40||b.x>920||b.y<80||b.y>580||blocked(b.x,b.y,5,obstacles))return false;if(segmentDistance(ox,oy,b.x,b.y,x,y)<11){hit=true;return false;}return !splitBullet(b,children);});
 return {bullets:alive.concat(children).slice(0,MAX_BULLETS),hit};
}
