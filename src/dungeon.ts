import {arenaWalls,standardArena,type ArenaOffsets} from './arena';
import {floorPolicy,specialDepth,weightedSpecial,terrainLoad,terrainBudget} from './floorPolicy';
import type {BossArena} from './bossArena';
import type {SpecialState,SpecialKind} from './specialRooms';
import {prepareShop,type ShopState} from './shop';
import {rollReward,shopStock,type Drop,type Chest} from './economy';
import {chooseEncounter,encounters,type Encounter} from './encounters';
import type {DomesticHazard,Furniture} from './domestic';
import type {Environment} from './environment';
import {roomLibrary,materializeRoom,type Fire} from './roomGrid';
import {rollRelic,type Item} from './items';
export type Obstacle={x:number;y:number;w:number;h:number;breakable:boolean;destroyed?:boolean;movable?:boolean;furniture?:Furniture;hp?:number};
export type Room={x:number;y:number;cleared:boolean;reward?:Item;drops?:Drop[];chest?:Chest;boss?:boolean;kind:'start'|'combat'|'treasure'|'secret'|'archive'|'boss'|'shop'|'puzzle'|'corridor'|SpecialKind;locked?:boolean;hidden?:boolean;visited?:boolean;key?:boolean;coins?:number;puzzle?:{x:number;y:number;solved:boolean};trap?:{x:number;y:number;phase:number};obstacles:Obstacle[];environment?:Environment;templateId?:string;encounter?:Encounter;depth?:number;fires?:Fire[];hazards?:DomesticHazard[];secretDoors?:string[];special?:SpecialState;expandedDecorated?:boolean;bossArena?:BossArena;shop?:ShopState};
export function random(seed:number){let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let t=n;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
export const roomKey=(r:{x:number;y:number})=>r.x+','+r.y;
export const adjacent=(a:Room,b:Room)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1;
export const isHiddenRoom=(r:Room)=>r.kind==='secret'||r.kind==='archive';
export function connected(a:Room,b:Room){if(!adjacent(a,b))return false;const secret=isHiddenRoom(a)?a:isHiddenRoom(b)?b:undefined;if(!secret)return true;const other=secret===a?b:a;if(other.kind!=='start'&&other.kind!=='combat')return false;return !secret.hidden&&(secret.secretDoors===undefined||secret.secretDoors.includes(roomKey(other)));}
export function blastSecretWalls(rooms:readonly Room[],current:Room,x:number,y:number,radius:number){let opened=0;for(const [dx,dy,px,py] of [[-1,0,55,330],[1,0,905,330],[0,-1,480,95],[0,1,480,565]]){if(Math.hypot(x-px,y-py)>radius)continue;const n=rooms.find(r=>r.x===current.x+dx&&r.y===current.y+dy);if(!n||connected(current,n))continue;const secret=isHiddenRoom(current)?current:isHiddenRoom(n)?n:undefined;if(!secret)continue;const other=secret===current?n:current;if(other.kind!=='start'&&other.kind!=='combat')continue;secret.secretDoors??=[];secret.secretDoors.push(roomKey(other));secret.hidden=false;opened++;}return opened;}
function positionSecret(rooms:Room[],seed:number){const secret=rooms.find(r=>r.kind==='secret');if(!secret)return;const normal=rooms.filter(r=>r!==secret),candidates=new Map<string,{x:number;y:number;n:number}>();for(const r of normal.filter(r=>r.kind==='start'||r.kind==='combat'))for(const [dx,dy] of dirs){const x=r.x+dx,y=r.y+dy;if(normal.some(n=>n.x===x&&n.y===y))continue;const near=normal.filter(n=>Math.abs(n.x-x)+Math.abs(n.y-y)===1);if(near.some(n=>n.kind!=='start'&&n.kind!=='combat'))continue;candidates.set(roomKey({x,y}),{x,y,n:near.length});}const best=Math.max(0,...[...candidates.values()].map(p=>p.n)),pool=[...candidates.values()].filter(p=>p.n===best);const rng=random(seed^0x53454352);if(pool.length){const p=pool[Math.floor(rng()*pool.length)];secret.x=p.x;secret.y=p.y;}secret.hidden=true;secret.secretDoors=[];
// Different caches, always consumables; relics remain exclusive to treasure rooms.
const roll=rng();secret.drops=roll<.34?[{kind:'coin',x:420,y:330,amount:3},{kind:'coin',x:540,y:330,amount:3}]:roll<.67?[{kind:'bomb',x:420,y:330,amount:1},{kind:'key',x:540,y:330,amount:1}]:[{kind:'heart',x:420,y:330,amount:1},{kind:'bomb',x:540,y:330,amount:1}];}

export function layout(index:number):Obstacle[]{
 const blocks=[[],[[310,230],[650,430]],[[310,430],[650,230]],[[300,330],[660,330]],[[350,200],[610,460],[350,460],[610,200]],[[240,220],[720,440]],[[240,440],[720,220]],[[320,180],[640,180]],[[320,480],[640,480]],[[240,330],[720,330]],[[360,230],[600,430]],[[360,430],[600,230]],[[220,190],[740,190],[220,470],[740,470]],[[380,180],[580,480]],[[580,180],[380,480]],[[280,250],[680,250],[480,440]],[[280,410],[680,410],[480,210]],[[230,270],[730,390],[480,180]],[[230,390],[730,270],[480,480]],[[320,220],[640,220],[320,440],[640,440]]];
 return blocks[index%blocks.length].map(([x,y],i)=>({x,y,w:48,h:48,breakable:i%2===0}));
}
export function generateDungeon(seed:number,items:readonly Item[],floor=1,library:readonly Encounter[]=encounters,preferredCollection?:string):Room[]{
 const rng=random(seed),rooms:Room[]=[{x:0,y:0,kind:'start',cleared:true,visited:true,obstacles:[]}];
 const pick=<T>(xs:readonly T[])=>xs[Math.floor(rng()*xs.length)];
 const free=(x:number,y:number)=>!rooms.some(r=>r.x===x&&r.y===y);
 const policy=floorPolicy(floor),target=policy.mainMin+Math.floor(rng()*(policy.mainMax-policy.mainMin+1));
 // Grow an Isaac-like branching tree with occasional adjacent connections.
 while(rooms.length<target){const frontier=rooms.flatMap(p=>dirs.map(([dx,dy])=>({x:p.x+dx,y:p.y+dy}))).filter(p=>free(p.x,p.y)&&rooms.filter(q=>Math.abs(q.x-p.x)+Math.abs(q.y-p.y)===1).length===1);if(!frontier.length)break;const p=pick(frontier);rooms.push({...p,kind:'combat',cleared:false,obstacles:[]});}
 const degree=(r:Room)=>rooms.filter(q=>Math.abs(q.x-r.x)+Math.abs(q.y-r.y)===1).length;
 const distances=new Map<Room,number>([[rooms[0],0]]),queue=[rooms[0]];
 for(let i=0;i<queue.length;i++){const p=queue[i];for(const q of rooms)if(!distances.has(q)&&Math.abs(q.x-p.x)+Math.abs(q.y-p.y)===1){distances.set(q,distances.get(p)!+1);queue.push(q);}}
 const ordered=rooms.slice(1).sort((a,b)=>distances.get(b)!-distances.get(a)!);
 const boss=ordered.find(r=>degree(r)===1)??ordered[0];boss.boss=true;boss.kind='boss';
 const combat=ordered.filter(r=>r!==boss);
 const rewards=[...items];for(let i=rewards.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[rewards[i],rewards[j]]=[rewards[j],rewards[i]];}

 const addLeaf=(kind:'treasure'|'secret'|'shop'|'puzzle')=>{const candidates=rooms.filter(r=>r.kind==='combat'||r.kind==='start').flatMap(p=>dirs.map(([dx,dy])=>({x:p.x+dx,y:p.y+dy}))).filter(p=>free(p.x,p.y)&&rooms.filter(r=>Math.abs(r.x-p.x)+Math.abs(r.y-p.y)===1).length===1);if(!candidates.length)return;const firstTreasure=kind==='treasure'&&!rooms.some(r=>r.kind==='treasure');const depth=(p:{x:number;y:number})=>Math.min(...rooms.filter(r=>distances.has(r)&&Math.abs(r.x-p.x)+Math.abs(r.y-p.y)===1).map(r=>distances.get(r)!));const nearest=firstTreasure?Math.min(...candidates.map(depth)):0;const p=pick(firstTreasure?candidates.filter(p=>depth(p)===nearest):candidates);rooms.push({...p,kind,cleared:true,locked:kind==='treasure'&&rooms.some(r=>r.kind==='treasure'),hidden:kind==='secret',reward:kind==='treasure'?rollRelic(rewards.filter(id=>!rooms.some(r=>r.reward===id)),rng,preferredCollection):undefined,drops:kind==='shop'?shopStock():kind==='secret'?[{kind:'bomb',x:450,y:330,amount:1},{kind:'coin',x:510,y:330,amount:3}]:kind==='puzzle'?[{kind:'key',x:480,y:330,amount:1}]:[],obstacles:[]});};
 addLeaf('treasure');addLeaf('treasure');addLeaf('treasure');addLeaf('secret');addLeaf('shop');addLeaf('puzzle');
 for(const r of rooms){if(r.kind==='puzzle'){r.puzzle={x:600,y:330,solved:false};r.obstacles=[{x:420,y:330,w:48,h:48,breakable:false,movable:true}];}if(r.kind==='combat'&&rng()<policy.trapChance)r.trap={x:480,y:210,phase:rng()*3};}
 for(const r of ordered)if(r.kind==='combat'){const reward=rollReward(rng);r.drops=[];if(reward){if('loot' in reward)r.chest=reward;else r.drops.push(reward);}}
 // Domestica's guaranteed key is available after the first accessible combat, not at the far end.
 const guaranteedKey=preferredCollection==='Domestica'?[...combat].sort((a,b)=>(distances.get(a)??1)-(distances.get(b)??1))[0]:combat[combat.length-1];if(guaranteedKey)guaranteedKey.key=true;
 const available=[...roomLibrary],used=new Set<string>(),maxDepth=distances.get(boss)??3;
 for(const r of [...combat].reverse()){
  r.depth=distances.get(r)??1;
  const budget=terrainBudget(floor,r.depth),fits=available.filter(t=>terrainLoad(t.rows)<=budget),pool=fits.length?fits:available;const chosen=pick(pool),template=available.splice(available.indexOf(chosen),1)[0];
  const built=materializeRoom(template);r.templateId=template.id;r.environment=built.environment;r.fires=built.fires;r.obstacles=built.environment.rocks;
  r.encounter=chooseEncounter(r.depth,maxDepth,template.rows,used,rng,preferredCollection==='Domestica'&&r.depth===1?Math.min(2,floor):floor,library);used.add(r.encounter.id);
  if(r.depth===1||r.encounter.enemies.length>=4||r.encounter.enemies.filter(k=>k==='friend').length>=2||terrainLoad(template.rows)>terrainBudget(floor,r.depth)*.65)delete r.trap;
 }
 positionSecret(rooms,seed);
 // Independent RNG keeps the established combat/treasure layouts stable.
 const specialRng=random(seed^0x53504543),types:SpecialKind[]=['exchange','restoration','trial','donation','shrine','quarantine','curator','vault','broken'];
 const count=policy.specialMin+(specialRng()<policy.extraChance?1:0);
 const locations=(kind:SpecialKind)=>rooms.filter(r=>r.kind==='combat'&&(r.depth??0)>=specialDepth(kind,maxDepth)).flatMap(p=>dirs.map(([dx,dy])=>({x:p.x+dx,y:p.y+dy,depth:(p.depth??1)+1}))).filter(p=>free(p.x,p.y)&&rooms.filter(r=>Math.abs(r.x-p.x)+Math.abs(r.y-p.y)===1).length===1);
 for(let i=0;i<count;i++){
  const kind=weightedSpecial(types.filter(k=>locations(k).length>0),policy,specialRng);if(!kind)break;types.splice(types.indexOf(kind),1);
  const candidates=locations(kind);
  // Service rooms are biased toward the entrance; combat rooms stay deeper.
  const service=kind==='exchange'||kind==='restoration'||kind==='donation'||kind==='curator';
  const nearest=Math.min(...candidates.map(p=>p.depth)),pool=service?candidates.filter(p=>p.depth<=nearest+1):candidates;
  const p=pool[Math.floor(specialRng()*pool.length)];
  const lineup=library.some(e=>e.enemies.includes('vacuum'))?['vacuum','lamp'] as const:library.some(e=>e.enemies.includes('portrait'))?['coat','portrait'] as const:library.some(e=>e.enemies.includes('kettle'))?['dustMite','kettle'] as const:kind==='quarantine'?['soldier','jack'] as const:kind==='broken'?['friend','jack'] as const:['doll','soldier'] as const;
  rooms.push({...p,kind,cleared:true,obstacles:[],drops:[],special:{used:false,...(kind==='donation'?{donated:0}:{}),...(kind==='trial'||kind==='quarantine'||kind==='broken'?{wave:0,lineup:[...lineup]}:{}),...(kind==='broken'?{anomaly:specialRng()<.5?'rush':'crossfire'}:{}),...(kind==='curator'?{event:Math.floor(specialRng()*3)}:{}),...(kind==='vault'?{sequence:Array.from({length:4},()=>Math.floor(specialRng()*3)),progress:0}:{})}});
 }
 // Restricted archive: rare, exactly one bombable wall, deep on the main route.
 const archiveRng=random(seed^0x41524348);
 if(archiveRng()<policy.archiveChance){
  const candidates=combat.filter(r=>(r.depth??0)>=Math.max(2,maxDepth-2)).flatMap(r=>dirs.map(([dx,dy])=>({x:r.x+dx,y:r.y+dy}))).filter(p=>free(p.x,p.y)&&rooms.filter(r=>Math.abs(r.x-p.x)+Math.abs(r.y-p.y)===1).length===1);
  if(candidates.length){const p=candidates[Math.floor(archiveRng()*candidates.length)];rooms.push({...p,kind:'archive',hidden:true,secretDoors:[],cleared:true,obstacles:[],drops:[{kind:'coin',x:410,y:330,amount:5},{kind:'key',x:480,y:330,amount:1},{kind:'bomb',x:550,y:330,amount:2}]});}
 }
 // A visible optional shortcut linking two nonadjacent normal rooms.
 // All other special rooms retain their original degree and secrets their walls.
 const corridorRng=random(seed^0x434f5252);
 if(corridorRng()<policy.corridorChance){
  const choices=new Map<string,{x:number;y:number;distance:number}>();
  for(const a of combat)for(const [dx,dy] of dirs){const x=a.x+dx,y=a.y+dy;if(!free(x,y))continue;
   const near=rooms.filter(r=>Math.abs(r.x-x)+Math.abs(r.y-y)===1);
   if(near.length!==2||near.some(r=>r.kind!=='combat'))continue;
   // Tree distance, not Manhattan distance or depth difference.
   const from=near[0],to=near[1],seen=new Map<Room,number>([[from,0]]),queue=[from];
   for(let i=0;i<queue.length&&!seen.has(to);i++)for(const n of rooms)if((n.kind==='combat'||n.kind==='start')&&!seen.has(n)&&adjacent(queue[i],n)){seen.set(n,seen.get(queue[i])!+1);queue.push(n);}
   const distance=seen.get(to)??0;if(distance>=4)choices.set(roomKey({x,y}),{x,y,distance});
  }
  const best=Math.max(0,...[...choices.values()].map(c=>c.distance)),pool=[...choices.values()].filter(c=>c.distance===best);
  if(pool.length){const {x,y}=pool[Math.floor(corridorRng()*pool.length)];rooms.push({x,y,kind:'corridor',cleared:true,locked:true,obstacles:[],drops:[]});}
 }
 for(const room of rooms)if(room.kind==='shop')prepareShop(room,(seed^Math.imul(room.x,73856093)^Math.imul(room.y,19349663)^0x53484f50)>>>0,floor);
 return rooms;
}
export function blocked(x:number,y:number,radius:number,obstacles:readonly Obstacle[]){return obstacles.some(o=>!o.destroyed&&Math.hypot(x-Math.max(o.x-o.w/2,Math.min(o.x+o.w/2,x)),y-Math.max(o.y-o.h/2,Math.min(o.y+o.h/2,y)))<radius);}
export function moveWithWalls(x:number,y:number,dx:number,dy:number,radius:number,obstacles:readonly Obstacle[]){if(!blocked(x+dx,y,radius,obstacles))x+=dx;if(!blocked(x,y+dy,radius,obstacles))y+=dy;return {x,y};}
export function blastObstacles(x:number,y:number,radius:number,obstacles:Obstacle[]){for(const o of obstacles)if(o.breakable&&Math.hypot(o.x-x,o.y-y)<=radius)o.destroyed=true;}

export function pushBlock(room:Room,x:number,y:number,dx:number,dy:number,dt:number){
 if(!room.puzzle||room.puzzle.solved||(!dx&&!dy))return false;
 const o=room.obstacles.find(o=>o.movable&&!o.destroyed);if(!o)return false;
 const horizontal=Math.abs(dx)>=Math.abs(dy),vx=horizontal?Math.sign(dx):0,vy=horizontal?0:Math.sign(dy);
 if(Math.hypot(x-o.x,y-o.y)>44||(o.x-x)*vx+(o.y-y)*vy<0)return false;
 const nx=o.x+vx*130*dt,ny=o.y+vy*130*dt;
 if(nx<90||nx>870||ny<130||ny>530||blocked(nx,ny,34,room.obstacles.filter(b=>b!==o)))return false;
 o.x=nx;o.y=ny;
 if(Math.hypot(o.x-room.puzzle.x,o.y-room.puzzle.y)<18){o.x=room.puzzle.x;o.y=room.puzzle.y;room.puzzle.solved=true;}
 return true;
}
export function trapState(time:number,phase:number):'idle'|'warning'|'active'{const p=((time/1000+phase)%3+3)%3;return p<1.8?'idle':p<2.4?'warning':'active';}

export function enemySpawnPoints(room:Room,seed:number,playerX:number,playerY:number,count:number,arena:ArenaOffsets=standardArena){
 const rng=random(seed),obs=[...room.obstacles,...(room.environment?.pits??[])],radius=room.boss?32:16;obs.push(...arenaWalls(arena));
 const candidates:{x:number;y:number}[]=[];
 for(let y=150+arena.top;y<=510+arena.bottom;y+=30)for(let x=150+arena.left;x<=810+arena.right;x+=30)if(!blocked(x,y,radius,obs)&&Math.hypot(x-playerX,y-playerY)>100&&!(room.fires??[]).some(f=>f.hp>0&&Math.hypot(x-f.x,y-f.y)<40))candidates.push({x,y});
 for(let i=candidates.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
 const points:{x:number;y:number}[]=[];
 for(const p of candidates){if(points.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>64))points.push(p);if(points.length===count)break;}
 return points;
}
