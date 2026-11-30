import {describe,it,expect} from 'vitest';
import {catalog,compileAttack,itemOrder,quality,rollRelic,type Item} from './items';
import {anatomy,transformations} from './transformations';
import {createFloor} from './floors';
import {itemInfo} from './itemInfo';
import {mutationCatalog} from './mutations';
import {random} from './dungeon';
const newIds=itemOrder.slice(60);
describe('Domestica relics',()=>{
 it('adds twelve distinct relics and full metadata',()=>{expect(newIds).toHaveLength(12);for(const id of newIds){expect(catalog[id].collection).toBe('Domestica');expect(itemInfo[id].every(Boolean)).toBe(true);expect(mutationCatalog[id].pixels.length).toBeGreaterThan(0);}expect(newIds.map(id=>quality[id]).sort()).toEqual(['A','A','A','A','B','B','B','B','C','C','S','S']);});
 it('awakens Caretaker at three distinct domestic relics and grants the advertised bonus',()=>{expect(transformations(['teacup','teacup','doormat'])).not.toContain('Domestica');expect(anatomy(['teacup','doormat','spoon']).caretaker).toBe(true);const a=compileAttack(['teacup','doormat','spoon']);expect(a.damage).toBeCloseTo(1.12*1.12*1.15+.2);expect(a.cooldown).toBe(360);});
 it('combines named pairs without dependence on collection order',()=>{const a=compileAttack(['fuse','chandelier']);expect(a.splashRadius).toBe(195);expect(a.splashDamage).toBeCloseTo(1.8);expect(compileAttack(['familyPhoto','houseKey']).echo).toBe(2);expect(compileAttack(['spoon','teacup'])).toEqual(compileAttack(['teacup','spoon']));});
 it('weights domestic relics within quality bands and keeps treasure rewards unique',()=>{let base=0,preferred=0;const a=random(42),b=random(42);for(let i=0;i<6000;i++){const x=rollRelic(itemOrder,a)!,y=rollRelic(itemOrder,b,'Domestica')!;expect(quality[x]).toBe(quality[y]);base+=+(catalog[x].collection==='Domestica');preferred+=+(catalog[y].collection==='Domestica');}expect(preferred).toBeGreaterThan(base);let domestic=0,total=0;for(let seed=0;seed<250;seed++){const rooms=createFloor(seed,3,['teacup'],'domestica'),ids=rooms.flatMap(r=>r.reward?[r.reward]:[]);expect(new Set(ids).size).toBe(ids.length);expect(ids).not.toContain('teacup');expect(rooms.filter(r=>r.reward).every(r=>r.kind==='treasure')).toBe(true);domestic+=ids.filter(id=>catalog[id].collection==='Domestica').length;total+=ids.length;}console.log('RELIC_REPORT '+JSON.stringify({base,preferred,draws:6000,domestic,total}));});
});
