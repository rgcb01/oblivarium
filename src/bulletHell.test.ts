import {describe,it,expect} from 'vitest';
import {emitPattern,sequence,stepSequence,advanceBullet,splitBullet,segmentDistance,MAX_BULLETS,type Bullet} from './bulletHell';
describe('bullet hell engine',()=>{
 it('emits centered fans',()=>{const b:Bullet[]=[];emitPattern(b,0,0,{kind:'fan',count:5,angle:0,spread:1,speed:100});expect(b).toHaveLength(5);expect(b[2].vx).toBeCloseTo(100);expect(b[0].vy).toBeCloseTo(-b[4].vy);});
 it('creates radial gaps and curtain lanes',()=>{const b:Bullet[]=[];emitPattern(b,0,0,{kind:'gap',count:12,gap:3,angle:0,speed:100});expect(b).toHaveLength(9);const c:Bullet[]=[];emitPattern(c,0,0,{kind:'curtain',count:7,gap:1,spacing:24,angle:0,speed:100});expect(c).toHaveLength(6);expect(c.every(v=>v.y!==0)).toBe(true);});
 it('schedules rotating waves without duplicating emissions',()=>{const b:Bullet[]=[];const s=sequence({kind:'spiral',count:3,angle:0,rotation:.25,speed:100},4,.2);expect(stepSequence(s,0,b,0,0)).toBe(false);expect(b).toHaveLength(3);expect(stepSequence(s,.6,b,0,0)).toBe(true);expect(b).toHaveLength(12);expect(b[3].vy).toBeGreaterThan(0);stepSequence(s,1,b,0,0);expect(b).toHaveLength(12);});
 it('accelerates and curves with bounded speed',()=>{const b:Bullet={x:0,y:0,vx:100,vy:0,life:4,accel:100,turn:1};advanceBullet(b,.1);expect(Math.hypot(b.vx,b.vy)).toBeCloseTo(110);expect(b.y).toBeGreaterThan(0);advanceBullet(b,10);expect(Math.hypot(b.vx,b.vy)).toBeCloseTo(600);});
 it('splits only once',()=>{const parent:Bullet={x:100,y:100,vx:100,vy:0,life:1,splitAt:1,splitCount:3},b:Bullet[]=[];expect(splitBullet(parent,b)).toBe(true);expect(b).toHaveLength(3);expect(b.every(v=>v.splitAt===undefined)).toBe(true);});
 it('caps emissions and detects swept collision',()=>{const b:Bullet[]=[];for(let i=0;i<10;i++)emitPattern(b,0,0,{kind:'ring',count:64,angle:0,speed:100});expect(b).toHaveLength(MAX_BULLETS);expect(segmentDistance(0,0,100,0,50,3)).toBeCloseTo(3);});
});
