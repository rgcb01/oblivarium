import {describe,it,expect} from 'vitest';
import {compileAttack,applyHit,itemOrder} from './items';
describe('item engine',()=>{
 it('preserves the baseline',()=>{expect(compileAttack([])).toMatchObject({damage:1,offsets:[0],speed:440,cooldown:400,splashDamage:0});});
 it('combines spread, damage and electric splash',()=>{expect(compileAttack(['prism','battery','mushroom'])).toMatchObject({damage:2,offsets:[-.24,0,.24],splashDamage:1,splashRadius:120});});
 it('is independent of collection order',()=>{expect(compileAttack(itemOrder)).toEqual(compileAttack([...itemOrder].reverse()));});
 it('ignores duplicate unique items',()=>{expect(compileAttack(['prism','prism'])).toEqual(compileAttack(['prism']));});
 it('does not mutate previously compiled attacks',()=>{const base=compileAttack([]);compileAttack(itemOrder);expect(base.offsets).toEqual([0]);});
 it('damages nearby living enemies once',()=>{const a={x:0,y:0,hp:5},b={x:50,y:0,hp:5},c={x:130,y:0,hp:5};applyHit(compileAttack(['battery','mushroom']),a,[a,b,c]);expect([a.hp,b.hp,c.hp]).toEqual([3,4,5]);});
 it('combines all six modifiers',()=>{const a=compileAttack(['prism','battery','mushroom','spring','metronome','needle']);expect(a.damage).toBeCloseTo(2.6);expect(a.speed).toBeCloseTo(594);expect(a.cooldown).toBe(300);});
 it('contains sixty unique relics',()=>{expect(itemOrder).toHaveLength(60);expect(new Set(itemOrder).size).toBe(60);});
 it('combines duplicate spread and rear fire',()=>{expect(compileAttack(['prism','dice','star']).offsets).toHaveLength(7);});
 it('combines lifetime modifiers',()=>{expect(compileAttack(['clock','spool','hourglass']).lifetime).toBeCloseTo(3.6);});
});

it('limits extreme combinations',()=>{const a=compileAttack(itemOrder);expect(a.damage).toBeGreaterThanOrEqual(.1);expect(a.offsets.length).toBeLessThanOrEqual(24);expect(a.echo).toBeLessThanOrEqual(3);});
