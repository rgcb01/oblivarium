import {describe,it,expect} from 'vitest';
import {generateDungeon,layout,blocked,moveWithWalls,blastObstacles,pushBlock,trapState} from './dungeon';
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
   for(const r of rooms.filter(r=>r.kind==='treasure'||r.kind==='secret'||r.kind==='shop'||r.kind==='puzzle'))expect(rooms.filter(p=>Math.abs(p.x-r.x)+Math.abs(p.y-r.y)===1)).toHaveLength(1);
  }
 });
 it('places physical resources and keeps relics exclusive to treasures',()=>{
  for(let seed=0;seed<200;seed++){
   const rooms=generateDungeon(seed,itemOrder);
   expect(rooms.filter(r=>r.kind==='combat').every(r=>(r.drops?.length??0)<=1)).toBe(true);
   expect(rooms.filter(r=>r.kind==='shop').length).toBeLessThanOrEqual(1);
   for(const shop of rooms.filter(r=>r.kind==='shop')){expect(shop.cleared).toBe(true);expect(!!shop.locked).toBe(false);expect(shop.drops).toHaveLength(4);expect(shop.drops?.every(d=>(d.price??0)>0)).toBe(true);}
   expect(rooms.filter(r=>r.reward).every(r=>r.kind==='treasure')).toBe(true);
   const rewards=rooms.flatMap(r=>r.reward?[r.reward]:[]);
   expect(new Set(rewards).size).toBe(rewards.length);
  }
 });
 it('blocks movement and allows free movement',()=>{const o=layout(1);expect(blocked(310,230,13,o)).toBe(true);expect(moveWithWalls(270,230,20,0,13,o).x).toBe(270);expect(moveWithWalls(480,330,10,0,13,o).x).toBe(490);});
 it('destroys only nearby breakable obstacles',()=>{const o=layout(1);blastObstacles(310,230,110,o);expect(o[0].destroyed).toBe(true);expect(o[1].destroyed).toBeUndefined();expect(blocked(310,230,13,o)).toBe(false);});
});

describe('environmental puzzles',()=>{
 it('allows a block to activate a plate and persists the solution',()=>{
  const room=generateDungeon(42,itemOrder).find(r=>r.kind==='puzzle');
  expect(room).toBeDefined();if(!room)return;
  const block=room.obstacles[0];
  for(let i=0;i<100&&!room.puzzle?.solved;i++)pushBlock(room,block.x-38,block.y,1,0,.04);
  expect(room.puzzle?.solved).toBe(true);expect(block.x).toBe(600);
  expect(pushBlock(room,562,330,1,0,.04)).toBe(false);
 });
 it('telegraphs traps before activating',()=>{expect(trapState(0,0)).toBe('idle');expect(trapState(2000,0)).toBe('warning');expect(trapState(2600,0)).toBe('active');expect(trapState(3000,0)).toBe('idle');});
});
