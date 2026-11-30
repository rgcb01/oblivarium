import {clipArenaSegment,circleEntry} from './sweep';
import {arenaWaypoint,standardArena,clampArena,type ArenaOffsets} from './arena';
import {moveWithWalls,blocked,type Obstacle} from './dungeon';
import type {Enemy} from './projectiles';
import {emitPattern,advanceBullet,splitBullet,segmentDistance,MAX_BULLETS,sequence,stepSequence,type Sequence,type Bullet} from './bulletHell';
import {bossPatterns,bossMove,bossSequence,stepBossSequence,type BossAttack,type BossKind} from './boss';
export type {Bullet} from './bulletHell';
export type Kind='doll'|'soldier'|'jack'|'friend'|'dustMite'|'kettle'|'coat'|'portrait'|'vacuum'|'lamp'|BossKind;
export type Actor=Enemy & {kind:Kind;maxHp:number;age:number;cooldown:number;phase:number;pattern?:Sequence;state:'approach'|'windup'|'attack'|'recover';stateTime:number;aim:number;cycle:number;bossAttack?:BossAttack;elite:boolean;floor:number};
export const kinds:Kind[]=['doll','soldier','jack','friend','dustMite','kettle','coat','portrait','vacuum','lamp'];
export const stats:Record<Kind,{hp:number;color:number}>={doll:{hp:3,color:0xb77d88},soldier:{hp:3,color:0x859b75},jack:{hp:4,color:0xc39a5c},friend:{hp:3,color:0xaaa0d2},nurseryWarden:{hp:26,color:0xb77d88},clockworkKing:{hp:40,color:0xc39a5c},lastFriend:{hp:66,color:0x923a65},dustMite:{hp:3,color:0xa79a86},kettle:{hp:4,color:0x8b9fa5},hollowHearth:{hp:32,color:0xc47750},coat:{hp:4,color:0x687d91},portrait:{hp:5,color:0xa697bc},mirrorKeeper:{hp:48,color:0x95b8c4},vacuum:{hp:5,color:0x7e8772},lamp:{hp:4,color:0xd3b878},emptyHost:{hp:72,color:0x9e889b}};
export function spawn(kind:Kind,x:number,y:number,floor=1,elite=false):Actor{const boss=!kinds.includes(kind),hp=stats[kind].hp+(elite&&!boss?1:0);return {kind,x,y,hp,maxHp:hp,boss,elite:elite&&!boss,floor,age:0,cooldown:1.2,phase:1,state:'approach',stateTime:0,aim:0,cycle:0};}
export function bossPhase(hp:number,maxHp:number){return hp/maxHp>2/3?1:hp/maxHp>1/3?2:3;}
export function stepActor(e:Actor,x:number,y:number,dt:number,obstacles:Obstacle[],bullets:Bullet[],movementScale=1,arena:ArenaOffsets=standardArena){
 if(e.hp<=0)return;
 e.age+=dt;e.cooldown-=dt;const slowed=(e.slowUntil??0)>0;e.slowUntil=Math.max(0,(e.slowUntil??0)-dt);
 const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy)||1,angle=Math.atan2(dy,dx);
 if(!e.boss&&e.pattern&&stepSequence(e.pattern,dt,bullets,e.x,e.y))delete e.pattern;
 const fan=(count:number,spread:number,speed:number)=>emitPattern(bullets,e.x,e.y,{kind:'fan',count,spread,speed,angle:e.boss?angle:e.aim});
 const ring=(count:number,speed:number,rotation:number)=>emitPattern(bullets,e.x,e.y,{kind:'ring',count,speed,angle:rotation});
 let speed=0,moveAngle=angle;
 if(!e.boss){
  e.stateTime=Math.max(0,e.stateTime-dt);
  if(e.state==='approach'){
   speed=e.kind==='vacuum'?95:e.kind==='lamp'?(d>250?65:d<140?-40:0):e.kind==='coat'?115:e.kind==='portrait'?(d>270?45:d<160?-50:0):e.kind==='dustMite'?125:e.kind==='kettle'?(d>260?55:d<150?-60:0):e.kind==='doll'?105:e.kind==='soldier'?(d>290?65:d<180?-75:0):e.kind==='friend'?(d>240?85:0):0;
   if(e.cooldown<=0&&((e.kind!=='doll'&&e.kind!=='dustMite'&&e.kind!=='coat'&&e.kind!=='vacuum')||d<175)){e.state='windup';e.stateTime=e.kind==='vacuum'?.8:e.kind==='jack'?.65:e.kind==='friend'||e.kind==='kettle'||e.kind==='portrait'||e.kind==='lamp'?.6:.45;e.aim=angle;speed=0;}
  }else if(e.state==='windup'){
   if(e.stateTime<=0){e.state='attack';e.stateTime=e.kind==='vacuum'?.5:e.kind==='jack'?.55:e.kind==='doll'||e.kind==='dustMite'||e.kind==='coat'?.32:e.kind==='friend'||e.kind==='kettle'||e.kind==='portrait'||e.kind==='lamp'?.65:.25;e.cycle++;
    if(e.kind==='dustMite')fan(2,.65,105);
    if(e.kind==='coat')fan(3,.55,120);
    if(e.kind==='vacuum')fan(e.elite?5:3,.8,135);
    if(e.kind==='lamp'){e.pattern=sequence({kind:'gap',count:e.elite?12:9,gap:3,speed:110,angle:e.aim,rotation:.4,turn:.25},2,.35);stepSequence(e.pattern,0,bullets,e.x,e.y);}
    if(e.kind==='portrait'){e.pattern=sequence({kind:'fan',count:e.elite?5:3,spread:.7,speed:145,angle:e.aim,bounces:1,life:4.5},2,.3);stepSequence(e.pattern,0,bullets,e.x,e.y);}
    if(e.kind==='kettle'){e.pattern=sequence({kind:'fan',count:e.elite?5:3,speed:140,angle:e.aim,spread:.65,accel:30},3,.2);stepSequence(e.pattern,0,bullets,e.x,e.y);}
    if(e.kind==='soldier')fan(e.elite?5:3,e.elite?.75:.42,e.elite?190:170);
    if(e.kind==='friend'){e.pattern=sequence({kind:'ring',count:e.elite?10:8,speed:e.elite?125:105,angle:e.aim,rotation:.39},e.elite?3:2,e.elite?.26:.32);stepSequence(e.pattern,0,bullets,e.x,e.y);}
    if(e.kind==='jack'){e.pattern=sequence({kind:'spiral',count:e.elite?4:3,speed:e.elite?135:115,angle:e.aim,rotation:.35},4,.14);stepSequence(e.pattern,0,bullets,e.x,e.y);}
   }
  }else if(e.state==='attack'){
   if(e.kind==='doll'||e.kind==='jack'||e.kind==='dustMite'||e.kind==='coat'||e.kind==='vacuum'){speed=e.kind==='vacuum'?280:e.kind==='coat'?245:e.kind==='dustMite'?255:e.kind==='jack'?(e.elite?300:270):(e.elite?245:210);moveAngle=e.aim;}
   if(e.stateTime<=0){e.state='recover';e.stateTime=e.kind==='vacuum'?1.1:e.kind==='jack'?.95:e.kind==='doll'||e.kind==='dustMite'||e.kind==='coat'?.65:.85;speed=0;}
  }else if(e.stateTime<=0){e.state='approach';e.cooldown=e.kind==='soldier'?.65:e.kind==='friend'||e.kind==='kettle'||e.kind==='portrait'||e.kind==='lamp'?1.0:e.kind==='jack'?.75:.5;}
 }else{
  const phase=bossPhase(e.hp,e.maxHp);
  if(phase!==e.phase){e.phase=phase;e.cycle=0;e.state='recover';e.stateTime=.9;delete e.pattern;delete e.bossAttack;bullets.length=0;}
  e.stateTime=Math.max(0,e.stateTime-dt);
  if(e.state==='approach'){speed=d>230?65:0;if(e.cooldown<=0){const ids=bossPatterns(e.kind as BossKind,e.phase);e.bossAttack=ids[e.cycle%ids.length];e.aim=angle;e.state='windup';e.stateTime=bossMove(e.bossAttack,e.aim).windup;speed=0;}}
  else if(e.state==='windup'&&e.stateTime<=0&&e.bossAttack){const move=bossMove(e.bossAttack,e.aim);e.state='attack';e.stateTime=move.duration;e.pattern=bossSequence(move);stepBossSequence(e.pattern,move,0,bullets,e.x,e.y);}
  else if(e.state==='attack'&&e.bossAttack){const move=bossMove(e.bossAttack,e.aim);if(e.pattern&&stepBossSequence(e.pattern,move,dt,bullets,e.x,e.y))delete e.pattern;if(move.charge){speed=move.charge;moveAngle=e.aim;}if(e.stateTime<=0){e.state='recover';e.stateTime=move.recover;e.cycle++;delete e.pattern;speed=0;}}
  else if(e.state==='recover'&&e.stateTime<=0){e.state='approach';e.cooldown=.2;delete e.bossAttack;}
 }
 if(e.elite&&e.state==='approach')speed*=1.12;
 if(!e.boss&&e.state==='approach'&&speed>0){const target=arenaWaypoint(arena,e.x,e.y,x,y);moveAngle=Math.atan2(target.y-e.y,target.x-e.x);}
 if(slowed)speed*=1-Math.min(.65,e.slowAmount??.4);else e.slowAmount=0;
 const p=moveWithWalls(e.x,e.y,Math.cos(moveAngle)*speed*dt*movementScale,Math.sin(moveAngle)*speed*dt*movementScale,e.boss?32:16,obstacles);
 const pos=clampArena(p.x,p.y,arena,2);e.x=pos.x;e.y=pos.y;
}
export function stepBullets(bullets:Bullet[],dt:number,obstacles:Obstacle[],x:number,y:number,arena:ArenaOffsets=standardArena){
 let hit=false;let impact:{x:number;y:number}|undefined;const children:Bullet[]=[];const cover=obstacles.filter(o=>!o.destroyed);
 const alive=bullets.filter(b=>{const ox=b.x,oy=b.y;advanceBullet(b,dt);if(b.life<=0)return false;
 const edge=clipArenaSegment(ox,oy,b.x,b.y,40+arena.left,920+arena.right,80+arena.top,580+arena.bottom);b.x=edge.x;b.y=edge.y;
 const steps=Math.max(1,Math.ceil(Math.hypot(b.x-ox,b.y-oy)/4));let wall=false;
 if(cover.length)for(let i=1;i<=steps;i++){const xx=ox+(b.x-ox)*i/steps,yy=oy+(b.y-oy)*i/steps;if(blocked(xx,yy,5,cover)){b.x=xx;b.y=yy;wall=true;break;}}
 const u=circleEntry(ox,oy,b.x,b.y,x,y,10);if(u!==undefined&&(!wall||u<1-1e-7)){hit=true;impact={x:ox+(b.x-ox)*u,y:oy+(b.y-oy)*u};return false;}
 if(wall)return false;
 if(edge.hit){if(!(b.bounces&&b.bounces>0))return false;b.bounces--;if(edge.flipX)b.vx*=-1;if(edge.flipY)b.vy*=-1;}
 return !splitBullet(b,children);
 });
 return {bullets:alive.concat(children).slice(0,MAX_BULLETS),hit,impact};
}

export function enemyWindup(e:Actor){return e.state==='windup';}
export function enemyAttacking(e:Actor){return e.state==='attack';}
export function enemyContact(e:Actor){return e.state==='attack'&&(e.kind==='doll'||e.kind==='jack'||e.kind==='dustMite'||e.kind==='coat'||e.kind==='vacuum'||(e.boss&&(e.bossAttack==='farewell'||e.bossAttack==='rockingCharge'||e.bossAttack==='welcomeHome')));}
