import type {BossKind} from './boss';
import type {Room} from './dungeon';
export type BossArena={kind:BossKind;elapsed:number;cycle:number;phase:number};
export type ArenaZone={x:number;y:number;radius:number;w?:number;h?:number;kind:'gear'|'fracture'|'steam'|'glass'|'spark'};
export const ARENA_PERIOD=6.4,WARNING_START=3.5,ACTIVE_START=4.8,ACTIVE_END=5.5;
export function prepareBossArena(room:Room,kind:BossKind){
 if(!room.boss||room.bossArena)return;
 room.bossArena={kind,elapsed:0,cycle:0,phase:1};
 if(kind==='nurseryWarden')for(const [x,y] of [[250,210],[710,210],[250,450],[710,450]])room.obstacles.push({x,y,w:48,h:48,breakable:true});
}
export function advanceBossArena(a:BossArena,dt:number,phase:number){
 if(a.kind==='nurseryWarden')return;
 a.elapsed+=Math.max(0,Math.min(.1,dt));
 while(a.elapsed>=ARENA_PERIOD){a.elapsed-=ARENA_PERIOD;a.cycle++;a.phase=Math.max(1,Math.min(3,phase));}
}
export function arenaStatus(a:BossArena):'idle'|'warning'|'active'{
 return a.elapsed<WARNING_START||a.elapsed>=ACTIVE_END?'idle':a.elapsed<ACTIVE_START?'warning':'active';
}
export function arenaZones(a:BossArena):ArenaZone[]{
 const parity=a.cycle%2;
 if(a.kind==='nurseryWarden')return [];
 if(a.kind==='clockworkKing'){
  const z:ArenaZone[]=[{x:parity?660:300,y:parity?220:440,radius:48,kind:'gear'}];
  if(a.phase>=2)z.push({x:parity?300:660,y:parity?440:220,radius:48,kind:'gear'});
  return z;
 }
 if(a.kind==='lastFriend'){
  const z:ArenaZone[]=[{x:480,y:parity?440:220,w:500,h:48,radius:0,kind:'fracture'}];
  if(a.phase===3)z.push({x:480,y:parity?220:440,w:500,h:48,radius:0,kind:'fracture'});
  return z;
 }
 if(a.kind==='emptyHost'){const z:ArenaZone[]=[{x:parity?650:310,y:220,radius:52,kind:'spark'},{x:parity?310:650,y:440,radius:52,kind:'spark'}];if(a.phase>=2)z.push({x:parity?310:650,y:220,radius:44,kind:'spark'});if(a.phase===3)z.push({x:parity?650:310,y:440,radius:44,kind:'spark'});return z;}
 if(a.kind==='mirrorKeeper'){const z:ArenaZone[]=[{x:parity?680:280,y:220,radius:48,kind:'glass'}];if(a.phase>=2)z.push({x:parity?280:680,y:440,radius:48,kind:'glass'});if(a.phase===3)z.push({x:parity?280:680,y:220,radius:44,kind:'glass'});return z;}
 const z:ArenaZone[]=[{x:parity?720:240,y:210,radius:42,kind:'steam'},{x:parity?240:720,y:450,radius:42,kind:'steam'}];
 if(a.phase===3)z.push({x:parity?240:720,y:210,radius:42,kind:'steam'});
 return z;
}
export function zoneContains(z:ArenaZone,x:number,y:number){return z.w!==undefined&&z.h!==undefined?Math.abs(x-z.x)<z.w/2&&Math.abs(y-z.y)<z.h/2:Math.hypot(x-z.x,y-z.y)<z.radius;}
export function arenaHit(room:Room,x:number,y:number){const a=room.bossArena;if(room.cleared||!a||arenaStatus(a)!=='active')return undefined;return arenaZones(a).find(z=>zoneContains(z,x,y));}
