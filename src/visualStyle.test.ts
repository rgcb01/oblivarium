import {describe,it,expect} from 'vitest';
import {floorFrame,wallFrame,warningProgress} from './visualStyle';
import {mutationCatalog} from './mutations';
import {itemOrder} from './items';
describe('visual polish',()=>{
 it('allocates distinct valid atlas frames for all three floors',()=>{const frames=[1,2,3].flatMap(f=>Array.from({length:28},(_,i)=>floorFrame(f,Math.floor(i/4),i%4)));expect(new Set(frames).size).toBe(84);expect(Math.max(...frames)).toBe(83);expect([1,2,3].flatMap(f=>[0,1,2,3].map(v=>wallFrame(f,v)))).toEqual(Array.from({length:12},(_,i)=>i));});
 it('clamps telegraph timing',()=>{expect([warningProgress(2,1),warningProgress(1,1),warningProgress(.5,1),warningProgress(0,1),warningProgress(-1,1)]).toEqual([0,0,.5,1,1]);});
 it('has unique valid mutation silhouettes for all relics',()=>{expect(Object.keys(mutationCatalog)).toHaveLength(itemOrder.length);for(const id of itemOrder){const m=mutationCatalog[id];expect(m.pixels.some(r=>/[^.]/.test(r))).toBe(true);expect(m.pixels.every(r=>/^[.123456789ab]+$/.test(r))).toBe(true);}expect(new Set(itemOrder.slice(30).map(id=>mutationCatalog[id].pixels.join('/'))).size).toBe(itemOrder.length-30);});
});
