import {describe,it,expect} from 'vitest';
import {FLOOR_COUNT,createFloor,floorSeed,canDescend,floorProgress} from './floors';
import type {Item} from './items';
describe('multi-floor expeditions',()=>{
 it('preserves original seed on floor one and derives distinct deterministic later seeds',()=>{for(let seed=0;seed<100;seed++){expect(floorSeed(seed,1)).toBe(seed);const seeds=Array.from({length:FLOOR_COUNT},(_,i)=>floorSeed(seed,i+1));expect(new Set(seeds).size).toBe(FLOOR_COUNT);expect(createFloor(seed,2,[])).toEqual(createFloor(seed,2,[]));}});
 it('excludes already collected relics across floors',()=>{for(let seed=0;seed<100;seed++){const owned=new Set<Item>();for(let floor=1;floor<=FLOOR_COUNT;floor++){const rooms=createFloor(seed,floor,owned);expect(rooms.filter(r=>r.boss)).toHaveLength(1);for(const room of rooms)if(room.reward){expect(owned.has(room.reward)).toBe(false);owned.add(room.reward);}}}});
 it('only opens descent after a non-final boss is cleared',()=>{const rooms=createFloor(42,1,[]),boss=rooms.find(r=>r.boss)!;expect(canDescend(rooms[0],1)).toBe(false);expect(canDescend(boss,1)).toBe(false);boss.cleared=true;expect(canDescend(boss,1)).toBe(true);expect(canDescend(boss,FLOOR_COUNT)).toBe(false);expect(floorProgress(rooms).visited).toBe(1);});
});
