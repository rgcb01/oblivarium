import {describe,it,expect} from 'vitest';
import {compileAttack} from './items';
import {makeShot,stepShots,type Enemy} from './projectiles';
const enemy=(x:number,y:number,hp=5):Enemy=>({x,y,hp,boss:false});
describe('projectile simulation',()=>{
 it('bounces and spends a charge',()=>{const s=makeShot(910,200,0,compileAttack(['mirror']));expect(stepShots([s],[],.04)).toHaveLength(1);expect(s.vx).toBeLessThan(0);expect(s.bounces).toBe(1);});
 it('expires at a wall without bounce',()=>{expect(stepShots([makeShot(910,200,0,compileAttack([]))],[],.04)).toHaveLength(0);});
 it('pierces without hitting the same enemy twice',()=>{const e=enemy(110,200),s=makeShot(100,200,0,compileAttack(['fang']));stepShots([s],[e],.01);stepShots([s],[e],.01);expect(e.hp).toBe(4);expect(s.pierce).toBe(1);});
 it('steers toward living targets',()=>{const s=makeShot(100,200,0,compileAttack(['eye']));stepShots([s],[enemy(160,270)],.04);expect(s.vy).toBeGreaterThan(0);});
 it('splits once and preserves attack modifiers',()=>{const a=compileAttack(['kaleidoscope','eye','battery']),e=enemy(110,200),shots=stepShots([makeShot(100,200,0,a)],[e],.03);expect(shots).toHaveLength(2);expect(shots.every(s=>s.depth===1&&s.attack===a&&s.hit.has(e))).toBe(true);});
 it('explodes near the impact',()=>{const a=enemy(110,200),b=enemy(150,200);stepShots([makeShot(100,200,0,compileAttack(['firecracker']))],[a,b],.03);expect([a.hp,b.hp]).toEqual([4,4]);});
 it('propagates death bursts through nearby enemies',()=>{const a=enemy(110,200,1),b=enemy(180,200,1),c=enemy(250,200,2);stepShots([makeShot(100,200,0,compileAttack(['bell']))],[a,b,c],.03);expect([a.hp,b.hp,c.hp]).toEqual([0,0,1]);});
 it('caps active projectiles',()=>{const a=compileAttack([]);expect(stepShots(Array.from({length:600},()=>makeShot(100,200,0,a)),[],.01)).toHaveLength(512);});
});
