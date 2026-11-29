import {describe,it,expect} from 'vitest';
import {occluded,sampleLight,collectLights,type Light} from './lighting';
import {makeAtmosphere} from './atmosphere';
import type {Room} from './dungeon';
const light:Light={x:100,y:100,radius:200,power:1,color:0xffcc88};
const rock={x:150,y:100,w:20,h:40,breakable:true};
describe('lighting',()=>{
 it('attenuates with distance and ends at radius',()=>{expect(sampleLight(100,100,[light],[]).illumination).toBe(1);expect(sampleLight(200,100,[light],[]).illumination).toBeLessThan(1);expect(sampleLight(300,100,[light],[]).illumination).toBe(0);});
 it('casts shadows behind solid objects and not destroyed ones',()=>{expect(occluded(light,200,100,[rock])).toBe(true);expect(occluded(light,200,100,[{...rock,destroyed:true}])).toBe(false);expect(sampleLight(200,100,[light],[rock]).illumination).toBeLessThan(sampleLight(200,100,[light],[]).illumination);});
 it('does not shadow a target inside its own obstacle',()=>expect(occluded(light,150,100,[rock])).toBe(false));
 it('extinguished fires no longer emit light',()=>{const room:Room={x:0,y:0,kind:'combat',cleared:false,obstacles:[],fires:[{x:200,y:200,hp:2}]};const a=makeAtmosphere(1,'combat');const before=collectLights(room,a,480,330,0,[],false);room.fires![0].hp=0;expect(collectLights(room,a,480,330,0,[],false).length).toBe(before.length-1);});
});
