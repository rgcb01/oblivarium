import {createFloor,floorSeed,eliteSlot} from './floors';
import {buildFloorGeometry} from './floorGeometry';
import {expandedLineup} from './encounters';
import {spawn,stepActor,stepBullets,type Bullet} from './enemies';
import {advanceBossArena,arenaZones,arenaStatus} from './bossArena';
import {compileAttack,catalog,itemOrder,quality,type Item} from './items';
import {transformations} from './transformations';
import {collectResource,openChest,type Wallet,type Drop} from './economy';
import {useShop,vendPrice} from './shop';
import {useSpecial} from './specialRooms';
import {adjacent,connected,random,type Room} from './dungeon';
import {measureDps,forwardDps,percentile} from './balance';
import {chapterFloor} from './chapters';
import {makeShot,stepShots,type Shot} from './projectiles';
import {MAX_BULLETS} from './bulletHell';
export type Route='direct'|'explore';
const round=(n:number)=>Math.round(n*100)/100;
const mean=(a:number[])=>round(a.reduce((x,y)=>x+y,0)/Math.max(1,a.length));
function routeTo(rooms:Room[],target:Room){const q=[rooms[0]],prev=new Map<Room,Room|null>([[rooms[0],null]]);for(let i=0;i<q.length;i++){const r=q[i];if(r===target)break;for(const n of rooms)if(!prev.has(n)&&!n.hidden&&!n.locked&&connected(r,n)){prev.set(n,r);q.push(n);}}const result:Room[]=[];for(let r:Room|null=target;prev.has(r);){result.push(r);r=prev.get(r)??null;if(!r)break;}return result;}
export function sampleDomestic(seed:number,route:Route){
 const owned=new Set<Item>(),w:Wallet={hp:6,coins:0,bombs:1,keys:0},rows=[];
 for(let floor=1;floor<=3;floor++){
  const rooms=createFloor(seed,floor,owned,'domestica'),plan=buildFloorGeometry(rooms,floorSeed(seed,floor),floor,true,true),boss=rooms.find(r=>r.boss)!,treasures=rooms.filter(r=>r.kind==='treasure'&&r.reward),free=treasures.find(r=>!r.locked);
  const accessible=route==='explore'?rooms.filter(r=>!r.hidden&&!r.locked):[...new Set([...routeTo(rooms,boss),...(free?routeTo(rooms,free):[])])],combat=accessible.filter(r=>r.kind==='combat');
  let healing=0,hp=0,enemies=0,hazards=0,large=0;
  const take=(d:Drop)=>{if(d.kind==='heart'||d.kind==='halfHeart')healing+=d.amount*(d.kind==='heart'?2:1);else collectResource(d,w);};
  if(free&&accessible.includes(free))owned.add(free.reward!);
  for(const r of combat){const g=plan.rooms.find(g=>g.id===r.x+','+r.y),line=expandedLineup(r.encounter?.enemies??['dustMite'],g?.cells.length??1,floor,floorSeed(seed,floor)^Math.imul(r.x,73856093)^Math.imul(r.y,19349663));large+=+(line.length>(r.encounter?.enemies.length??1));enemies+=line.length;hp+=line.reduce((sum,k,i)=>sum+spawn(k,0,0,floor,eliteSlot(floor,r.depth??1,i)).maxHp,0);hazards+=(r.hazards??[]).filter(h=>h.kind!=='puddle').length;if(r.key)w.keys++;for(const d of r.drops??[])take(d);}
  for(const r of accessible.filter(r=>r.kind==='puzzle'))for(const d of r.drops??[])take(d);
  const locked=treasures.filter(r=>r.locked);
  for(const r of combat){const c=r.chest;if(!c)continue;if(c.kind==='normal')openChest(c,w).forEach(take);else if(route==='explore'&&c.kind==='reinforced'&&w.bombs>1){w.bombs--;openChest(c,w,true).forEach(take);}else if(c.kind==='locked'&&w.keys>locked.length)openChest(c,w).forEach(take);}
  if(route==='explore'){
   for(const r of accessible){if(w.keys>=locked.length)break;if(r.kind==='exchange'&&w.bombs>1)useSpecial(r,w,1);if(r.kind==='vault'){for(const i of r.special?.sequence??[])useSpecial(r,w,i);for(const d of r.drops??[])take(d);}}
   const shop=accessible.find(r=>r.kind==='shop');if(shop){const stock=[...(shop.drops??[])].filter(d=>d.kind==='key').sort((a,b)=>(a.price??0)/a.amount-(b.price??0)/b.amount);for(const d of stock)if(w.keys<locked.length)collectResource(d,w);while(w.keys<locked.length&&shop.shop?.dispenser==='key'&&useShop(shop,w,'vend')){}}
   for(const r of locked)if(w.keys>0){w.keys--;owned.add(r.reward!);}
  }
  rows.push({floor,items:[...owned],relics:owned.size,caretaker:transformations(owned).includes('Domestica'),treasures:treasures.length,missed:treasures.filter(r=>!owned.has(r.reward!)).length,combat:combat.length,enemies,hp,hazards,large,healing,coins:w.coins,keys:w.keys,bombs:w.bombs,dps:forwardDps(compileAttack(owned)),bossHp:spawn(chapterFloor('domestica',floor).boss,0,0).maxHp});
 }
 return rows;
}
// Fixed-phase stress, a moving dummy target. No damage or dodge/win rate estimates.
export function bossPressure(floor:number,phase:number){
 const kind=chapterFloor('domestica',floor).boss,e=spawn(kind,480,330,floor),ratio=phase===1?1:phase===2?.5:.2;e.hp=e.maxHp*ratio;e.phase=phase;
 const a={kind,elapsed:0,cycle:0,phase},dt=1/60;let bullets:Bullet[]=[],peak=0,sum=0,active=0,attacks=0;const ticks=3600;
 for(let i=0;i<ticks;i++){const t=i*dt,x=480+Math.cos(t*.8)*280,y=330+Math.sin(t*.8)*160,prior=e.state;stepActor(e,x,y,dt,[],bullets);if(prior!=='attack'&&e.state==='attack')attacks++;bullets=stepBullets(bullets,dt,[],x,y).bullets;advanceBossArena(a,dt,phase);if(arenaStatus(a)==='active')active++;peak=Math.max(peak,bullets.length);sum+=bullets.length;if(!bullets.every(b=>Number.isFinite(b.x+b.y+b.vx+b.vy+b.life)))throw Error('Nonfinite hostile projectile');}
 return {floor,phase,peak,mean:round(sum/ticks),activePct:round(100*active/ticks),zones:arenaZones(a).length,attacks};
}
export function stressBuild(items:Item[],seconds=8){
 const a=compileAttack(items),targets=Array.from({length:6},(_,i)=>({x:650+i%3*60,y:230+Math.floor(i/3)*200,hp:1e9,boss:false}));let shots:Shot[]=[],next=0,peak=0;const echoes:number[]=[];const dt=1/60;
 for(let i=0;i<seconds*60;i++){const t=i*dt,fire=()=>{for(const offset of a.offsets)if(shots.length<512)shots.push(makeShot(480,330,offset,a));};if(t+1e-8>=next){fire();next+=a.cooldown/1000;for(let j=1;j<=a.echo;j++)echoes.push(t+j*.09);}for(let j=echoes.length-1;j>=0;j--)if(echoes[j]<=t){fire();echoes.splice(j,1);}shots=stepShots(shots,targets,dt);peak=Math.max(peak,shots.length);if(!shots.every(s=>Number.isFinite(s.x+s.y+s.vx+s.vy+s.life)))throw Error('Nonfinite friendly projectile');}
 return peak;
}
export function domesticaReport(count=1000,physical=40){
 const routes=(['direct','explore'] as const).map(route=>{const runs=Array.from({length:count},(_,i)=>sampleDomestic(i,route));return {route,floors:[1,2,3].map(floor=>{const xs=runs.map(r=>r[floor-1]),dps=xs.slice(0,physical).map(s=>measureDps(s.items));return {floor,relicsP10:percentile(xs.map(s=>s.relics),.1),relicsMedian:percentile(xs.map(s=>s.relics),.5),relicsP90:percentile(xs.map(s=>s.relics),.9),caretakerPct:mean(xs.map(s=>s.caretaker?100:0)),missedMean:mean(xs.map(s=>s.missed)),combatMean:mean(xs.map(s=>s.combat)),enemyMean:mean(xs.map(s=>s.enemies/Math.max(1,s.combat))),hpPerRoom:mean(xs.map(s=>s.hp/Math.max(1,s.combat))),hazardsMean:mean(xs.map(s=>s.hazards)),healingMean:mean(xs.map(s=>s.healing)),coinsMean:mean(xs.map(s=>s.coins)),keysMean:mean(xs.map(s=>s.keys)),bombsMean:mean(xs.map(s=>s.bombs)),dpsMedian:round(percentile(dps,.5)),dpsP10:round(percentile(dps,.1)),bossSecondsMedian:round(percentile(dps.filter(d=>d>0).map(d=>xs[0].bossHp/d),.5))};})};});
 const singles=itemOrder.filter(id=>catalog[id].collection==='Domestica').map(id=>({id,quality:quality[id],near:round(measureDps([id],100)),far:round(measureDps([id],220))}));
 const pressure=[1,2,3].flatMap(f=>[1,2,3].map(p=>bossPressure(f,p)));
 const stress=stressBuild(itemOrder);return {count,physical,routes,singles,pressure,stress,hostileCap:MAX_BULLETS};
}
