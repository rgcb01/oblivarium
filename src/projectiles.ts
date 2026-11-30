import {standardArena,type ArenaOffsets} from './arena';
import {segmentDistance} from './bulletHell';
import {blocked,type Obstacle} from './dungeon';
import {applyHit,type Attack,type Target} from './items';
export type Enemy=Target & {boss:boolean;slowUntil?:number;slowAmount?:number};
export type Shot={x:number;y:number;vx:number;vy:number;life:number;attack:Attack;bounces:number;pierce:number;depth:number;hit:Set<Enemy>;originX:number;originY:number;angle:number;elapsed:number;reversed:boolean};
export function makeShot(x:number,y:number,angle:number,attack:Attack,depth=0,hit=new Set<Enemy>()):Shot{
 return {x,y,vx:Math.cos(angle)*attack.speed,vy:Math.sin(angle)*attack.speed,life:attack.lifetime,attack,bounces:attack.bounces,pierce:attack.pierce,depth,hit,originX:x,originY:y,angle,elapsed:0,reversed:false};
}
export function stepShots(shots:Shot[],enemies:Enemy[],dt:number,onHit?:(shot:Shot,target:Enemy,affected:Enemy[])=>void,obstacles:readonly Obstacle[]=[],onWall?:(shot:Shot,obstacle:Obstacle)=>void,arena:ArenaOffsets=standardArena):Shot[]{
 const children:Shot[]=[];const cover=obstacles.filter(o=>!o.destroyed);
 for(const s of shots){
  if(s.life<=0)continue;
  s.life-=dt;
  const a=s.attack;s.elapsed+=dt;
  if(s.life<=0){if(a.expireBurst)for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-s.x,e.y-s.y)<=a.expireBurst)e.hp-=a.damage;continue;}
  if(a.returning&&!s.reversed&&s.life<=a.lifetime/2){s.vx*=-1;s.vy*=-1;s.reversed=true;}

  if(a.homing){
   let nearest:Enemy|undefined, distance=300;
   for(const e of enemies){const d=Math.hypot(e.x-s.x,e.y-s.y);if(e.hp>0&&!s.hit.has(e)&&d<distance){nearest=e;distance=d;}}
   if(nearest){const angle=Math.atan2(s.vy,s.vx),desired=Math.atan2(nearest.y-s.y,nearest.x-s.x),diff=Math.atan2(Math.sin(desired-angle),Math.cos(desired-angle)),next=angle+Math.max(-a.homing*dt,Math.min(a.homing*dt,diff));const speed=Math.hypot(s.vx,s.vy);s.vx=Math.cos(next)*speed;s.vy=Math.sin(next)*speed;}
  }
  if(a.wave){const angle=Math.atan2(s.vy,s.vx)+Math.sin((a.lifetime-s.life)*12)*a.wave*dt;const speed=Math.hypot(s.vx,s.vy);s.vx=Math.cos(angle)*speed;s.vy=Math.sin(angle)*speed;}
  if(a.spin||a.accel){const angle=Math.atan2(s.vy,s.vx)+a.spin*dt,speed=Math.min(950,Math.max(70,Math.hypot(s.vx,s.vy)+a.accel*dt));s.vx=Math.cos(angle)*speed;s.vy=Math.sin(angle)*speed;}
  const ox=s.x,oy=s.y;if(a.orbit&&s.elapsed<.32){const q=s.angle+s.elapsed*19.635;s.x=s.originX+Math.cos(q)*35;s.y=s.originY+Math.sin(q)*35;}else{s.x+=s.vx*dt;s.y+=s.vy*dt;}
  if(a.gravity)for(const e of enemies){const dx=e.x-s.x,dy=e.y-s.y,d=Math.hypot(dx,dy);if(e.hp>0&&d>5&&d<a.gravity){const angle=Math.atan2(s.vy,s.vx),desired=Math.atan2(dy,dx),diff=Math.atan2(Math.sin(desired-angle),Math.cos(desired-angle));const next=angle+diff*Math.min(1,dt*2);const speed=Math.hypot(s.vx,s.vy);s.vx=Math.cos(next)*speed;s.vy=Math.sin(next)*speed;break;}}
  const wx=s.x<45+arena.left||s.x>915+arena.right,wy=s.y<85+arena.top||s.y>575+arena.bottom;
  if(wx||wy){if(s.bounces<=0){s.life=0;continue;}s.bounces--;if(wx)s.vx*=-1;if(wy)s.vy*=-1;s.x=Math.max(45+arena.left,Math.min(915+arena.right,s.x));s.y=Math.max(85+arena.top,Math.min(575+arena.bottom,s.y));}
  // Sweep the actual trajectory after steering; cover cannot be tunneled through.
  const distance=Math.hypot(s.x-ox,s.y-oy),steps=Math.max(1,Math.ceil(distance/4));let wall:Obstacle|undefined;
  if(cover.length)for(let i=1;i<=steps;i++){const x=ox+(s.x-ox)*i/steps,y=oy+(s.y-oy)*i/steps;const obstacle=cover.find(o=>blocked(x,y,5+a.size*4,[o]));if(obstacle){s.x=x;s.y=y;wall=obstacle;break;}}
  const dx=s.x-ox,dy=s.y-oy,len=dx*dx+dy*dy;
  const ordered:{e:Enemy;u:number}[]=[];
  for(const e of enemies){if(e.hp<=0||s.hit.has(e))continue;const u=len?Math.max(0,Math.min(1,((e.x-ox)*dx+(e.y-oy)*dy)/len)):0;const rx=e.x-ox-u*dx,ry=e.y-oy-u*dy,r=(e.boss?37:21)+a.size*9;if(rx*rx+ry*ry<=r*r)ordered.push({e,u});}
  if(ordered.length>1)ordered.sort((a,b)=>a.u-b.u);
  for(const {e} of ordered){
   if(e.hp<=0||s.hit.has(e))continue;
   const living=a.deathBurst||onHit&&a.splashRadius?enemies.filter(q=>q.hp>0):[];onHit?.(s,e,a.splashRadius?living.filter(q=>q!==e&&Math.hypot(q.x-e.x,q.y-e.y)<a.splashRadius):[]);s.hit.add(e);applyHit(a,e,enemies);if(a.slow){e.slowUntil=Math.max(e.slowUntil??0,1.2);e.slowAmount=Math.max(e.slowAmount??0,a.slow);}
   if(a.blast)for(const q of enemies)if(q!==e&&q.hp>0&&Math.hypot(q.x-e.x,q.y-e.y)<=a.blast)q.hp-=a.damage;
   if(a.deathBurst){const pending=living.filter(q=>q.hp<=0),processed=new Set<Enemy>();for(let i=0;i<pending.length;i++){const dead=pending[i];if(processed.has(dead))continue;processed.add(dead);for(const q of living)if(q.hp>0&&Math.hypot(q.x-dead.x,q.y-dead.y)<=a.deathBurst){q.hp-=1;if(q.hp<=0)pending.push(q);}}}
   if(a.split&&s.depth===0){const angle=Math.atan2(s.vy,s.vx);for(let i=0;i<a.split&&children.length<512;i++){const off=(i-(a.split-1)/2)*.8;children.push(makeShot(e.x,e.y,angle+off,a,1,new Set(s.hit)));}}
   if(s.pierce<=0){s.life=0;break;}s.pierce--;
  }
  if(wall&&s.life>0){onWall?.(s,wall);s.life=0;}
 }
 return shots.filter(s=>s.life>0).concat(children).slice(0,512);
}
