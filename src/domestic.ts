import {blocked,random,type Obstacle,type Room} from './dungeon';
import {floorPolicy} from './floorPolicy';
import {anchors} from './environment';
export type Furniture='pot'|'table'|'cupboard';
export type DomesticHazard={kind:'puddle'|'steam'|'glass'|'spark';x:number;y:number;radius:number;phase:number;disabled?:boolean};
export function furnishRooms(rooms:Room[],seed:number,floor=1){
 for(const room of rooms){
  if(room.kind!=='combat')continue;
  const rng=random((seed+Math.imul(room.x,73856093)+Math.imul(room.y,19349663))>>>0);
  // Preserve validated obstacle footprints, entrances and reward positions.
  for(const o of room.obstacles){o.furniture=o.breakable?(rng()<.55?'pot':'table'):'cupboard';if(o.breakable)o.hp=o.furniture==='pot'?2:4;}
  const cover=[...room.obstacles,...(room.environment?.pits??[])];
  const candidates:{x:number;y:number}[]=[];
  for(const x of [240,300,360,600,660,720])for(const y of [210,450]){
   if(blocked(x,y,floor>=3?44:42,cover)||anchors.some(([a,b])=>Math.hypot(x-a,y-b)<95)||(room.fires??[]).some(f=>Math.hypot(x-f.x,y-f.y)<85))continue;
   candidates.push({x,y});
  }
  room.hazards=[];
  const add=(kind:DomesticHazard['kind'])=>{if(!candidates.length)return;const p=candidates.splice(Math.floor(rng()*candidates.length),1)[0];room.hazards!.push({...p,kind,radius:kind==='steam'?36:kind==='glass'?38:kind==='spark'?44:40,phase:rng()*3});for(let i=candidates.length-1;i>=0;i--)if(Math.hypot(p.x-candidates[i].x,p.y-candidates[i].y)<110)candidates.splice(i,1);};
  add('puddle');if((room.depth??1)>1&&rng()<floorPolicy(floor).steamChance)add(floor>=3?'spark':floor===2?'glass':'steam');if(floor>=3&&(room.depth??1)>=3&&rng()<.35)add('glass');
  // Do not stack the original spike trap with kitchen hazards.
  delete room.trap;
 }
 return rooms;
}
export function hitFurniture(o:Obstacle,damage:number){
 if(!o.furniture||!o.breakable||o.destroyed||!Number.isFinite(damage)||damage<=0)return false;
 o.hp=Math.max(0,(o.hp??(o.furniture==='pot'?2:4))-damage);
 if(o.hp===0){o.destroyed=true;return true;}return false;
}
export function hazardState(h:DomesticHazard,t:number):'idle'|'warning'|'active'{
 if(h.disabled||h.kind==='puddle')return 'idle';
 const p=((t/1000+h.phase)%3.6+3.6)%3.6;
 return p<2?'idle':p<2.7?'warning':'active';
}
export function wetSpeed(hazards:readonly DomesticHazard[],x:number,y:number){return hazards.some(h=>h.kind==='puddle'&&!h.disabled&&Math.hypot(x-h.x,y-h.y)<h.radius)?.7:1;}
export function steamAt(hazards:readonly DomesticHazard[],x:number,y:number,t:number){return hazards.find(h=>h.kind!=='puddle'&&hazardState(h,t)==='active'&&Math.hypot(x-h.x,y-h.y)<h.radius);}
export function disableSteam(hazards:readonly DomesticHazard[],x:number,y:number,radius:number){let count=0;for(const h of hazards)if((h.kind==='steam'||h.kind==='glass'||h.kind==='spark')&&!h.disabled&&Math.hypot(x-h.x,y-h.y)<=radius){h.disabled=true;count++;}return count;}
