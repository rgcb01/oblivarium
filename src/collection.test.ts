import {describe,it,expect} from 'vitest';
import {decodeCollection,emptyCollection} from './collection';
describe('museum archive',()=>{
 it('starts empty and tolerates corrupt storage',()=>{for(const v of [null,'bad','{}','null'])expect(decodeCollection(v)).toEqual(emptyCollection());});
 it('validates and deduplicates relics, enemies and forms',()=>{expect(decodeCollection(JSON.stringify({relics:['prism','prism','bad'],seen:['doll'],defeated:['lastFriend','bad'],forms:['Infantia','Infantia'],expeditions:4,victories:2}))).toEqual({relics:['prism'],seen:['doll','lastFriend'],defeated:['lastFriend'],forms:['Infantia'],expeditions:4,victories:2});});
 it('rejects invalid counters and clamps victories',()=>{expect(decodeCollection('{"expeditions":3,"victories":100}').victories).toBe(3);expect(decodeCollection('{"expeditions":-1,"victories":"3"}')).toEqual(emptyCollection());});
});
