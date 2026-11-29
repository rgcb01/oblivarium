import {moveWithWalls,blocked,type Obstacle} from './dungeon';
import type {Enemy} from './projectiles';
export type Kind='doll'|'soldier'|'jack'|'friend'|'lastFriend';
export type Actor=Enemy & {kind:Kind;maxHp:number;age:number;cooldown:number;phase:number};
export type Bullet={x:number;y:number;vx:number;vy:number;life:number};
export const kinds:Kind[]=['doll','soldier','jack','friend'];
export const stats:Record<Kind,{hp:number;color:number}>={doll:{hp:3,color:0xb77d88},soldier:{hp:3,color:0x859b75},jack:{hp:4,color:0xc39a5c},friend:{hp:3,color:0xaaa0d2},lastFriend:{hp:48,color:0x923a65}};
export function spawn(kind:Kind,x:number,y:number):Actor{const hp=stats[kind].hp;return {kind,x,y,hp,maxHp:hp,boss:kind==='lastFriend',age:0,cooldown:1.2,phase:1};}
export function bossPhase(hp:number,maxHp:number){return hp/maxHp>2/3?1:hp/maxHp>1/3?2:3;}
export function stepActor(e:Actor,x:number,y:number,dt:number,obstacles:Obstacle[],bullets:Bullet[]){
 if(e.hp<=0)return;
 e.age+=dt;e.cooldown-=dt;
 const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy)||1,angle=Math.atan2(dy,dx);
 const fire=(a:number,speed=180)=>bullets.push({x:e.x,y:e.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:4});
 let speed=100;
 switch(e.kind){
 case 'doll':speed=110;break;
 case 'soldier':speed=d>260?75:d<150?-60:0;if(e.cooldown<=0){for(const off of [-.20,0,.20])fire(angle+off,155);e.cooldown=2.1;}break;
 case 'jack':speed=e.age%3<1.8?0:240;break;
 case 'friend':speed=e.age%2.8<1.1?0:135;if(e.cooldown<=0){for(let i=0;i<6;i++)fire(i*Math.PI/3+e.age*.6,110);e.cooldown=3.2;}break;
 case 'lastFriend':
  e.phase=bossPhase(e.hp,e.maxHp);speed=e.phase===1?70:e.phase===2?95:135;
  if(e.cooldown<=0){if(e.phase===1){for(const off of [-.48,-.24,0,.24,.48])fire(angle+off);}else if(e.phase===2){for(let i=0;i<14;i++)fire(i*Math.PI/7+e.age,145);}else{for(let i=0;i<20;i++)fire(i*Math.PI/10+e.age,160);for(const off of [-.16,0,.16])fire(angle+off,235);}e.cooldown=e.phase===1?2:e.phase===2?1.8:1.45;}break;
 }
 const p=moveWithWalls(e.x,e.y,dx/d*speed*dt,dy/d*speed*dt,e.boss?32:16,obstacles);
 e.x=Math.max(57,Math.min(903,p.x));e.y=Math.max(97,Math.min(563,p.y));
}
export function stepBullets(bullets:Bullet[],dt:number,obstacles:Obstacle[],x:number,y:number){
 let hit=false;
 const alive=bullets.filter(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.life<=0||b.x<40||b.x>920||b.y<80||b.y>580||blocked(b.x,b.y,5,obstacles))return false;if(Math.hypot(b.x-x,b.y-y)<11){hit=true;return false;}return true;});
 return {bullets:alive.slice(0,256),hit};
}
