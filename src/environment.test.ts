import {describe,it,expect} from 'vitest';
import {generateEnvironment,navigable,terrainBlocked,anchors} from './environment';
import {random,layout} from './dungeon';
describe('environment generation',()=>{
 it('is deterministic',()=>expect(generateEnvironment(random(123),layout(2))).toEqual(generateEnvironment(random(123),layout(2))));
 it('preserves connected walking space over 100 seeds',()=>{for(let seed=0;seed<100;seed++){const base=layout(seed%19+1),e=generateEnvironment(random(seed),base),objects=[...base,...e.pits,...e.rocks];expect(navigable(objects)).toBe(true);for(const [x,y] of anchors)expect(terrainBlocked(x,y,13,objects)).toBe(false);}});
 it('produces terrain and decorative variety',()=>{const all=Array.from({length:30},(_,i)=>generateEnvironment(random(i),[]));expect(all.some(e=>e.pits.length>0)).toBe(true);expect(all.some(e=>e.bridges.length>0)).toBe(true);expect(all.some(e=>e.rocks.some(r=>r.breakable))).toBe(true);expect(all.some(e=>e.decor.length>0)).toBe(true);});
 it('rejects a barrier separating exits',()=>expect(navigable([{x:380,y:330,w:80,h:500,breakable:false}])).toBe(false));
});
