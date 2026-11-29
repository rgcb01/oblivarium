import {describe,it,expect} from 'vitest';
import {makeAtmosphere} from './atmosphere';
describe('room atmosphere',()=>{
 it('is deterministic',()=>expect(makeAtmosphere(42,'combat')).toEqual(makeAtmosphere(42,'combat')));
 it('varies between seeds',()=>expect(makeAtmosphere(42,'combat')).not.toEqual(makeAtmosphere(43,'combat')));
 it('keeps lamps clear of central doors',()=>{for(const l of makeAtmosphere(42,'combat').lamps)expect(Math.abs(l.x-480)).toBeGreaterThan(100);});
 it('keeps dust within room bounds',()=>{for(const d of makeAtmosphere(42,'combat').dust){expect(d.x).toBeGreaterThanOrEqual(80);expect(d.x).toBeLessThan(880);expect(d.y).toBeGreaterThanOrEqual(110);expect(d.y).toBeLessThan(550);}});
});
