import {describe,it,expect} from 'vitest';
import {createFloor,floorSeed} from './floors';
import {buildFloorGeometry,potentialLink,opposite,type FloorGeometry} from './floorGeometry';
import {doorPlane,doorArrival,doorHit,liveDoors} from './roomDoors';
import {arenaOffsets,arenaWalls,clampArena} from './arena';
import {decorateExpansion} from './expandedTerrain';
import {expandedLineup} from './encounters';
import {adjacent,blocked,roomKey,enemySpawnPoints,type Room} from './dungeon';
import {visibleMap} from './hud';
function reachable(a:ReturnType<typeof arenaOffsets>,r:Room,start:{x:number;y:number},end:{x:number;y:number}){
 const walls=[...r.obstacles,...(r.environment?.pits??[]),...arenaWalls(a)],q=[start],seen=new Set<string>([start.x+','+start.y]);
 if(blocked(start.x,start.y,13,walls)||blocked(end.x,end.y,13,walls))return false;
 for(let i=0;i<q.length;i++){const p=q[i];if(Math.hypot(p.x-end.x,p.y-end.y)<32&&!Array.from({length:5},(_,j)=>blocked(p.x+(end.x-p.x)*j/4,p.y+(end.y-p.y)*j/4,13,walls)).some(Boolean))return true;
  for(const [dx,dy] of [[30,0],[-30,0],[0,30],[0,-30]]){const x=p.x+dx,y=p.y+dy,k=x+','+y,c=clampArena(x,y,a);if(seen.has(k)||c.x!==x||c.y!==y||blocked(x,y,13,walls)||blocked(p.x+dx/2,p.y+dy/2,13,walls))continue;seen.add(k);q.push({x,y});}
 }return false;
}
describe('floor topology and physical doors',()=>{
 it('preserves mandatory graph and terminal entrances across 1200 generated floors',()=>{let added=0,large=0,concave=0;for(const [chapter,floor] of [['infantia',1],['infantia',2],['infantia',3],['domestica',1]] as const)for(let seed=0;seed<300;seed++){
  const rooms=createFloor(seed,floor,[],chapter),plan=buildFloorGeometry(rooms,floorSeed(seed,floor),floor,true,true),old=buildFloorGeometry(rooms,floorSeed(seed,floor),floor,true,false);
  expect(plan.rooms.map(g=>g.cells)).toEqual(old.rooms.map(g=>g.cells));
  for(const g of plan.rooms){const r=rooms.find(r=>roomKey(r)===g.id)!;if(g.cells.length>1)large++;
   if(!['start','combat','secret','archive','corridor'].includes(r.kind))expect(g.ports).toHaveLength(1);
   for(const p of g.ports){const other=plan.rooms.find(n=>n.id===p.to)!,target=rooms.find(n=>roomKey(n)===p.to)!,reverse=other.ports.find(n=>n.to===g.id)!;expect(reverse.side).toBe(opposite[p.side]);expect(g.boundary.some(b=>b.port===p.id)).toBe(true);if(!potentialLink(r,target)){added++;expect(r.kind).toBe('combat');expect(target.kind).toBe('combat');expect(Math.abs(p.cell.x-reverse.cell.x)+Math.abs(p.cell.y-reverse.cell.y)).toBe(1);}
    const d=doorPlane(g,p),arrival=doorArrival(g,p),a=arenaOffsets(g);expect(blocked(arrival.x,arrival.y,13,arenaWalls(a))).toBe(false);if(a.void&&(d.x!==55+a.left&&d.x!==905+a.right&&d.dx!==0||d.y!==95+a.top&&d.y!==565+a.bottom&&d.dy!==0))concave++;
   }
  }
 }console.log('PERIMETER_REPORT '+JSON.stringify({floors:1200,large,extraDoorEnds:added,concave}));expect(large).toBeGreaterThan(100);expect(added).toBeGreaterThan(0);},30000);
 it('checks expanded-room paths from every live door to anchor and safe spawn',()=>{let checked=0;for(let seed=0;seed<120;seed++){const rooms=createFloor(seed,3,[]),plan=buildFloorGeometry(rooms,floorSeed(seed,3),3,true,true);for(const g of plan.rooms.filter(g=>g.cells.length>1)){const r=rooms.find(r=>roomKey(r)===g.id)!,a=arenaOffsets(g);decorateExpansion(r,a,seed,false);for(const d of liveDoors(rooms,r,plan)){const p={x:d.x-d.dx*25,y:d.y-d.dy*25};expect(doorHit(d,d.x-d.dx*15,d.y-d.dy*15,d.dx,d.dy)).toBe(true);expect(doorHit(d,d.x-d.dx*15,d.y-d.dy*15,-d.dx,-d.dy)).toBe(false);expect(reachable(a,r,p,{x:480,y:330}),JSON.stringify({seed,id:g.id,shape:g.shape,side:d.side,p})).toBe(true);expect(enemySpawnPoints(r,seed,p.x,p.y,6,a)).toHaveLength(6);checked++;}}}console.log('DOOR_PATH_REPORT '+JSON.stringify({checked}));expect(checked).toBeGreaterThan(50);},30000);
 it('keeps hidden passages invisible and reveals real additional connections',()=>{let found=false;for(let seed=0;seed<300;seed++){const rooms=createFloor(seed,3,[]),plan=buildFloorGeometry(rooms,floorSeed(seed,3),3,true,true);for(const g of plan.rooms){const r=rooms.find(r=>roomKey(r)===g.id)!;expect(liveDoors(rooms,r,plan).every(d=>!d.to.hidden)).toBe(true);const extra=g.ports.find(p=>!potentialLink(r,rooms.find(n=>roomKey(n)===p.to)!));if(extra){found=true;expect(visibleMap(rooms,r,plan).some(n=>roomKey(n)===extra.to)).toBe(true);}}}expect(found).toBe(true);});
 it('caps extra ranged pressure while preserving the original lineup and collection',()=>{for(let seed=0;seed<100;seed++){const a=expandedLineup(['soldier','friend','doll'],4,2,seed);expect(a).toHaveLength(5);expect(a.slice(3)).toEqual(['doll','doll']);expect(expandedLineup(['kettle','dustMite'],3,3,seed).every(k=>k==='kettle'||k==='dustMite')).toBe(true);expect(expandedLineup(['jack'],1,1,seed)).toEqual(['jack']);}});
});
