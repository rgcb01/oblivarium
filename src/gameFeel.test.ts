import {describe,it,expect} from 'vitest';
import {movementVector,movePlayer,smoothCamera,aimVector,ShotInput,recoilDistance} from './gameFeel';
import {standardArena} from './arena';
import {compileAttack} from './items';
import {makeShot,stepShots} from './projectiles';
import {stepBullets} from './enemies';
import {circleEntry,clipArenaSegment} from './sweep';
describe('game feel',()=>{
 it('keeps normalized speed, immediate start and stop, and wet slowdown',()=>{expect(Math.hypot(...Object.values(movementVector(1,1)))).toBeCloseTo(220);expect(movementVector(0,0)).toEqual({x:0,y:0});expect(movementVector(-1,0,.7).x).toBeCloseTo(-154);});
 it('slides along walls and stops at contact even with a long step',()=>{const wall={x:150,y:200,w:6,h:100,breakable:false},p=movePlayer(100,200,100,20,[wall]);expect(p.x).toBeCloseTo(134,1);expect(p.y).toBeCloseTo(220);expect(movePlayer(100,200,0,0,[wall])).toEqual({x:100,y:200});});
 it('buffers brief presses without double-firing and preserves held cadence',()=>{const q=new ShotInput();expect(q.sample({x:1,y:0},100,180,400)).toBeNull();expect(q.sample(null,180,180,400)).toEqual({angle:0,next:580});expect(q.sample(null,580,580,400)).toBeNull();expect(q.sample({x:0,y:1},600,580,400)?.next).toBe(1000);expect(q.sample({x:0,y:1},1016,1000,400)?.next).toBe(1400);q.reset();expect(q.sample(null,1400,1400,400)).toBeNull();});
 it('ignores tiny mouse aim and preserves keyboard fallback',()=>{expect(aimVector({x:1,y:0},{x:1,y:1})).toEqual({x:1,y:0});expect(aimVector({x:0,y:0},{x:2,y:2})).toBeNull();expect(aimVector({x:1,y:0},{x:0,y:100})).toEqual({x:0,y:100});});
 it('smooths only large rooms, bounds lag, and supports reduced motion',()=>{const a={left:0,right:780,top:0,bottom:420};expect(smoothCamera({x:0,y:0},1000,600,a,.016)).toEqual({x:475,y:225});expect(smoothCamera({x:475,y:225},1000,600,a,.016).x).toBeGreaterThan(475);expect(smoothCamera({x:0,y:0},1000,600,a,.016,true)).toEqual({x:520,y:270});expect(smoothCamera({x:100,y:100},500,400,standardArena,.016)).toEqual({x:0,y:0});expect(recoilDistance(0,100,true)).toBe(0);});
 it('hits targets before leaving the boundary and clips diagonals at the first wall',()=>{const enemy={x:905,y:200,hp:5,boss:false};stepShots([makeShot(850,200,0,compileAttack([]))],[enemy],.2);expect(enemy.hp).toBe(4);const b=stepBullets([{x:850,y:200,vx:500,vy:0,life:2}],.2,[],905,200);expect(b.hit).toBe(true);const c=clipArenaSegment(900,500,940,580,45,915,85,575);expect(c.x).toBe(915);expect(c.y).toBe(530);expect(c.flipX).toBe(true);expect(c.flipY).toBe(false);expect(circleEntry(0,0,100,0,50,0,10)).toBeCloseTo(.4);});
 it('checks player contact before cover but not behind it',()=>{const wall={x:150,y:200,w:6,h:50,breakable:false},b=()=>({x:100,y:200,vx:500,vy:0,life:2});expect(stepBullets([b()],.2,[wall],120,200).hit).toBe(true);expect(stepBullets([b()],.2,[wall],190,200).hit).toBe(false);});
});
