import {compileAttack,itemOrder,quality,type Item,type Attack} from './items';
import {createFloor,FLOOR_COUNT,eliteSlot} from './floors';
import {floorBoss} from './boss';
import {spawn} from './enemies';
import {collectResource,openChest,type Drop,type Wallet} from './economy';
import {makeShot,stepShots,type Shot,type Enemy} from './projectiles';
import {random,type Room} from './dungeon';

export type FloorSample={floor:number;relics:Item[];treasures:number;lockedMissed:number;combatRooms:number;roomHp:number;bossHp:number;coins:number;keys:number;bombs:number;healing:number;emptyRooms:number;potentialDps:number};
export type ExpeditionSample={seed:number;floors:FloorSample[]};
export function forwardDps(a:Attack,distance=220,radius=37){
 const hits=a.offsets.filter(o=>Math.cos(o)>0&&Math.abs(Math.sin(o))*distance<=radius+a.size*9).length;
 return hits*a.damage*(1+a.echo)*1000/a.cooldown;
}
export function measureDps(items:Iterable<Item>,distance=220,seconds=6){
 const a=compileAttack(items),target:Enemy={x:480+distance,y:330,hp:1e8,boss:true};
 let shots:Shot[]=[],next=0;const echoes:number[]=[];const dt=1/60;
 for(let tick=0;tick<Math.round(seconds/dt);tick++){
  const t=tick*dt;
  const fire=()=>{for(const offset of a.offsets)if(shots.length<512)shots.push(makeShot(480,330,offset,a));};
  if(t+1e-9>=next){fire();next+=a.cooldown/1000;for(let i=1;i<=a.echo;i++)echoes.push(t+i*.09);}
  for(let i=echoes.length-1;i>=0;i--)if(echoes[i]<=t+1e-9){fire();echoes.splice(i,1);}
  shots=stepShots(shots,[target],dt);
 }
 return (1e8-target.hp)/seconds;
}
// Exploration benchmark, not a survival bot: clear all accessible combat rooms,
// solve puzzles, collect available drops, reserve keys for relics and buy keys.
export function sampleExpedition(seed:number):ExpeditionSample{
 const owned=new Set<Item>(),w:Wallet={hp:6,coins:0,bombs:1,keys:0},floors:FloorSample[]=[];
 for(let floor=1;floor<=FLOOR_COUNT;floor++){
  const rooms=createFloor(seed,floor,owned);
  const treasures=rooms.filter(r=>r.kind==='treasure'&&r.reward);
  const combat=rooms.filter(r=>r.kind==='combat');
  let healing=0,roomHp=0,emptyRooms=0;
  const take=(d:Drop)=>{if(d.kind==='heart'||d.kind==='halfHeart')healing+=d.amount*(d.kind==='heart'?2:1);else collectResource(d,w);};
  for(const r of treasures.filter(r=>!r.locked))owned.add(r.reward!);
  for(const r of combat){
   const line=r.encounter?.enemies??['doll','soldier'];
   roomHp+=line.reduce((n,k,i)=>n+spawn(k,480,330,floor,eliteSlot(floor,r.depth??1,i)).maxHp,0);
   if(!r.drops?.length&&!r.chest&&!r.key)emptyRooms++;
   if(r.key)w.keys++;
   for(const d of r.drops??[])take(d);
  }
  for(const r of rooms.filter(r=>r.kind==='puzzle'))for(const d of r.drops??[])take(d);
  // Secrets omitted deliberately; normal chests and reinforced chests are optional.
  for(const r of combat){const c=r.chest;if(!c)continue;
   if(c.kind==='normal')openChest(c,w).forEach(take);
   if(c.kind==='reinforced'&&w.bombs>0){w.bombs--;openChest(c,w,true).forEach(take);}
   if(c.kind==='locked'&&w.keys>treasures.filter(t=>t.locked).length)openChest(c,w).forEach(take);
  }
  const shop=rooms.find(r=>r.kind==='shop'),key=shop?.drops?.find(d=>d.kind==='key');
  const locked=treasures.filter(r=>r.locked);
  if(key&&w.keys<locked.length)collectResource(key,w);
  let lockedMissed=0;
  for(const r of locked){if(w.keys>0){w.keys--;owned.add(r.reward!);}else lockedMissed++;}
  floors.push({floor,relics:[...owned],treasures:treasures.length,lockedMissed,combatRooms:combat.length,roomHp,bossHp:spawn(floorBoss(floor),480,330).maxHp,coins:w.coins,keys:w.keys,bombs:w.bombs,healing,emptyRooms,potentialDps:forwardDps(compileAttack(owned))});
 }
 return {seed,floors};
}
export function percentile(xs:readonly number[],p:number){if(!xs.length)return 0;const a=[...xs].sort((a,b)=>a-b);return a[Math.round((a.length-1)*Math.max(0,Math.min(1,p)))];}
const round=(n:number)=>Math.round(n*100)/100;
const mean=(xs:number[])=>round(xs.reduce((a,b)=>a+b,0)/Math.max(1,xs.length));
export function balanceReport(count=1000,physicsSamples=40){
 const expeditions=Array.from({length:count},(_,seed)=>sampleExpedition(seed));
 const rows=Array.from({length:FLOOR_COUNT},(_,i)=>{
  const samples=expeditions.map(e=>e.floors[i]),physical=samples.slice(0,physicsSamples).map(s=>({...s,dps:measureDps(s.relics)}));
  const dps=physical.map(s=>s.dps),bossSeconds=physical.filter(s=>s.dps>0).map(s=>s.bossHp/s.dps);
  return {floor:i+1,relicsP10:percentile(samples.map(s=>s.relics.length),.1),relicsMedian:percentile(samples.map(s=>s.relics.length),.5),relicsP90:percentile(samples.map(s=>s.relics.length),.9),lockedMissedPct:round(100*samples.filter(s=>s.lockedMissed>0).length/count),healingMean:mean(samples.map(s=>s.healing)),coinsMean:mean(samples.map(s=>s.coins)),emptyCombatPct:round(100*samples.reduce((n,s)=>n+s.emptyRooms,0)/samples.reduce((n,s)=>n+s.combatRooms,0)),potentialDpsMedian:round(percentile(samples.map(s=>s.potentialDps),.5)),measuredDpsP10:round(percentile(dps,.1)),measuredDpsMedian:round(percentile(dps,.5)),measuredDpsP90:round(percentile(dps,.9)),bossSecondsMedian:round(percentile(bossSeconds,.5)),roomSecondsMedian:round(percentile(physical.filter(s=>s.dps>0).map(s=>s.roomHp/Math.max(1,s.combatRooms)/s.dps),.5))};
 });
 const baseline=measureDps([]);
 const singles=itemOrder.map(id=>({id,tier:quality[id],near:round(measureDps([id],100)),far:round(measureDps([id],220))}));
 // Independently sample build combinations at 1–9 relics (without replacement).
 const rng=random(0x0b11),builds=Array.from({length:3000},(_,i)=>{const pool=[...itemOrder],ids:Item[]=[];for(let n=0;n<=i%9;n++)ids.push(pool.splice(Math.floor(rng()*pool.length),1)[0]);return forwardDps(compileAttack(ids));});
 return {count,physicsSamples,baseline:round(baseline),rows,singles,randomBuilds:{count:builds.length,p50:round(percentile(builds,.5)),p90:round(percentile(builds,.9)),max:round(Math.max(...builds))}};
}
