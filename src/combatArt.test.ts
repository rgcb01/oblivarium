import {describe,it,expect} from 'vitest';
import {compileAttack} from './items';
import {projectileTraits} from './combatArt';
import {makeShot,stepShots,type Enemy} from './projectiles';
describe('combat effects',()=>{
 it('keeps base attacks visually simple',()=>expect(Object.values(projectileTraits(compileAttack([]))).every(v=>!v)).toBe(true));
 it('composes simultaneous traits',()=>{const v=projectileTraits(compileAttack(['fang','mirror','eye','battery','firecracker','apple','kaleidoscope','ribbon']));expect(v).toMatchObject({needle:true,crystal:true,homing:true,charged:true,explosive:true,gravity:true,split:true,wave:false});});
 it('keeps ribbon as a size bonus without altering trajectory',()=>{const a=compileAttack(['ribbon']);expect(a.size).toBeGreaterThan(0);expect(projectileTraits(a).wave).toBe(false);});
 it('reports a hit with nearby splash targets',()=>{const a=compileAttack(['battery']);const e:Enemy={x:110,y:200,hp:10,boss:false},q:Enemy={x:110,y:260,hp:10,boss:false};const hits:Enemy[][]=[];stepShots([makeShot(100,200,0,a)],[e,q],.02,(_s,target,affected)=>{expect(target).toBe(e);hits.push(affected);});expect(hits).toEqual([[q]]);expect(e.hp).toBeLessThan(10);expect(q.hp).toBeLessThan(10);});
});
