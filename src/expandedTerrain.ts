import {arenaCells,type ArenaOffsets} from './arena';
import {random,type Room} from './dungeon';
// Keep the central cross of every additional cell clear. Persistent real obstacles.
export function decorateExpansion(room:Room,a:ArenaOffsets,seed:number,domestic:boolean){
 if(room.kind!=='combat'||room.expandedDecorated)return;
 const cells=arenaCells(a).filter(c=>c.x||c.y);if(!cells.length)return;
 const rng=random(seed^Math.imul(room.x,73856093)^Math.imul(room.y,19349663));
 for(const c of cells){const layouts=[[[240,210],[720,450]],[[240,450],[720,210]],[[300,210],[660,450]],[[300,450],[660,210]]],spots=layouts[Math.floor(rng()*layouts.length)];
  for(const [x,y] of spots){const breakable=rng()<.6,w=rng()<.35?60:48,h=rng()<.35?36:48;room.obstacles.push({x:x+c.x,y:y+c.y,w,h,breakable,...(domestic?{furniture:breakable?'pot' as const:'cupboard' as const,...(breakable?{hp:2}:{})}:{})});}
 }
 if(room.environment)room.environment.rocks=room.obstacles;room.expandedDecorated=true;
}
