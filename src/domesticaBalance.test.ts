import {describe,it,expect} from 'vitest';
import {createFloor} from './floors';
import {domesticaReport,sampleDomestic,bossPressure,stressBuild} from './domesticaBalance';
import {itemOrder} from './items';
describe('Domestica balance',()=>{
 it('keeps guaranteed key close and entry difficulty below tier three on 600 floors',()=>{for(let floor=1;floor<=3;floor++)for(let seed=0;seed<200;seed++){const rooms=createFloor(seed,floor,[],'domestica'),combat=rooms.filter(r=>r.kind==='combat'),key=combat.find(r=>r.key)!;expect(key.depth).toBe(Math.min(...combat.map(r=>r.depth!)));expect(combat.filter(r=>r.depth===1).every(r=>r.encounter!.tier<=Math.min(2,floor))).toBe(true);}});
 it('tracks deterministic legal resource transactions and relics for two route policies',()=>{for(let seed=0;seed<50;seed++){const a=sampleDomestic(seed,'direct'),b=sampleDomestic(seed,'explore');expect(a).toEqual(sampleDomestic(seed,'direct'));for(let i=0;i<3;i++){expect(a[i].relics).toBe(i+1);expect(b[i].relics).toBeGreaterThanOrEqual(a[i].relics);for(const x of [a[i],b[i]]){expect(new Set(x.items).size).toBe(x.items.length);expect(Math.min(x.coins,x.keys,x.bombs)).toBeGreaterThanOrEqual(0);}}}});
 it('reports 2000 route samples, 240 measured builds and all boss phases',()=>{const r=domesticaReport(1000,40);console.log('DOMESTICA_BALANCE '+JSON.stringify(r));expect(r.routes).toHaveLength(2);expect(r.singles).toHaveLength(18);expect(r.pressure).toHaveLength(9);expect(r.pressure.every(p=>p.peak<=256&&p.attacks>0)).toBe(true);expect(r.stress).toBeLessThanOrEqual(512);expect(r.routes.every(r=>r.floors.every(f=>f.dpsMedian>0&&f.dpsP10>0))).toBe(true);},60000);
});
