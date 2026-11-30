import {arenaCells,type ArenaOffsets} from './arena';
import {random,type Room} from './dungeon';
// Keep the central cross of every additional cell clear. Persistent real obstacles.
export function decorateExpansion(room:Room,a:ArenaOffsets,seed:number,domestic:boolean){
 if(room.kind!=='combat'||room.expandedDecorated)return;
 const cells=arenaCells(a).filter(c=>c.x||c.y);if(!cells.length)return;
 const rng=random(seed^Math.imul(room.x,73856093)^Math.imul(room.y,19349663));
 for(const c of cells){const spots=[[240,210],[720,450],[240,450],[720,210]],flip=rng()<.5?0:2;
  for(const [x,y] of spots.slice(flip,flip+2)){const breakable=rng()<.6;room.obstacles.push({x:x+c.x,y:y+c.y,w:48,h:48,breakable,...(domestic?{furniture:breakable?'pot' as const:'cupboard' as const,...(breakable?{hp:2}:{})}:{})});}
 }
 if(room.environment)room.environment.rocks=room.obstacles;room.expandedDecorated=true;
}
