import {describe,it,expect} from 'vitest';
import {generateDungeon,layout,blocked,moveWithWalls,blastObstacles} from './dungeon';
import {itemOrder} from './items';
describe('dungeon engine',()=>{
 it('reproduces the same dungeon for the same seed',()=>expect(generateDungeon(42,itemOrder)).toEqual(generateDungeon(42,itemOrder)));
 it('generates connected unique rooms and optional leaf rooms',()=>{
  for(let seed=0;seed<200;seed++){
   const rooms=generateDungeon(seed,itemOrder);
   expect(new Set(rooms.map(r=>r.x+','+r.y)).size).toBe(rooms.length);
   expect(rooms.filter(r=>r.boss)).toHaveLength(1);
   expect(rooms.filter(r=>r.key)).toHaveLength(1);
   const main=rooms.filter(r=>r.kind==='start'||r.kind==='combat'||r.kind==='boss');
   const visited=new Set([main[0]]);
   for(let i=0;i<main.length;i++)for(const r of main)if([...visited].some(p=>Math.abs(p.x-r.x)+Math.abs(p.y-r.y)===1))visited.add(r);
   expect(visited.size).toBe(main.length);
   for(const r of rooms.filter(r=>r.kind==='treasure'||r.kind==='secret'))expect(rooms.filter(p=>Math.abs(p.x-r.x)+Math.abs(p.y-r.y)===1)).toHaveLength(1);
  }
 });
 it('blocks movement and allows free movement',()=>{const o=layout(1);expect(blocked(310,230,13,o)).toBe(true);expect(moveWithWalls(270,230,20,0,13,o).x).toBe(270);expect(moveWithWalls(480,330,10,0,13,o).x).toBe(490);});
 it('destroys only nearby breakable obstacles',()=>{const o=layout(1);blastObstacles(310,230,110,o);expect(o[0].destroyed).toBe(true);expect(o[1].destroyed).toBeUndefined();expect(blocked(310,230,13,o)).toBe(false);});
});
