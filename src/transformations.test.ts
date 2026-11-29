import {describe,it,expect} from 'vitest';
import {transformations,anatomy} from './transformations';
import {itemOrder} from './items';
describe('metamorphosis',()=>{
 it('requires three different relics',()=>{expect(transformations(['battery','battery','clock'])).toEqual([]);expect(transformations(['battery','clock','compass'])).toEqual(['Mechanica']);});
 it('combines multiple collections',()=>{const a=anatomy(['battery','clock','compass','bell','feather','star']);expect(a.metal&&a.wings).toBe(true);expect(a.active).toEqual(['Mechanica','Sacra']);});
 it('works independently of pickup order',()=>expect(anatomy(itemOrder)).toEqual(anatomy([...itemOrder].reverse())));
 it('supports individual anatomical changes without a complete collection',()=>{const a=anatomy(['eye','scissors','fang']);expect(a.active).toEqual([]);expect(a.glassEye&&a.claw&&a.fang).toBe(true);});
 it('resets to neutral anatomy',()=>expect(anatomy([]).active).toEqual([]));
});
