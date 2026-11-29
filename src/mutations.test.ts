import {describe,it,expect} from 'vitest';
import {itemOrder} from './items';
import {visualLayers,mutationCatalog} from './mutations';
describe('visual mutations',()=>{
 it('covers every relic',()=>{expect(Object.keys(mutationCatalog).sort()).toEqual([...itemOrder].sort());});
 it('retains all unique collected mutations',()=>{expect(visualLayers([...itemOrder,...itemOrder])).toHaveLength(itemOrder.length);});
 it('is independent of collection order',()=>{expect(visualLayers(itemOrder)).toEqual(visualLayers([...itemOrder].reverse()));});
 it('resets with an empty inventory',()=>{expect(visualLayers([])).toEqual([]);});
});
