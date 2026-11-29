import {describe,it,expect} from 'vitest';
import {balanceReport,measureDps,sampleExpedition,forwardDps} from './balance';
import {compileAttack,itemOrder} from './items';
describe('balance benchmark',()=>{
 it('measures baseline and positive damage bonuses using the real projectile engine',()=>{expect(measureDps([])).toBeGreaterThan(2);expect(measureDps(['mushroom'])).toBeCloseTo(measureDps([])*2);expect(forwardDps(compileAttack(['keyhole']))).toBeGreaterThan(forwardDps(compileAttack([])));});
 it('reproduces route and never repeats relics or spends negative resources',()=>{for(let seed=0;seed<50;seed++){const a=sampleExpedition(seed);expect(a).toEqual(sampleExpedition(seed));for(const s of a.floors){expect(new Set(s.relics).size).toBe(s.relics.length);expect(s.coins).toBeGreaterThanOrEqual(0);expect(s.keys).toBeGreaterThanOrEqual(0);expect(s.bombs).toBeGreaterThanOrEqual(0);expect(s.relics.length).toBeGreaterThanOrEqual(s.floor);}}});
 it('reports 1000 expeditions and 3000 independently sampled builds',()=>{const r=balanceReport(1000,40);console.log('BALANCE_REPORT '+JSON.stringify(r));expect(r.rows).toHaveLength(3);expect(r.singles).toHaveLength(itemOrder.length);expect(r.randomBuilds.count).toBe(3000);expect(r.rows.every(s=>Number.isFinite(s.measuredDpsMedian)&&s.measuredDpsP10>0)).toBe(true);},30000);
});
