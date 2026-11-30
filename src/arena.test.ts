import {describe,it,expect} from 'vitest';
import {arenaOffsets,arenaCells,cameraScroll,clampArena,standardArena} from './arena';
import {buildFloorGeometry} from './floorGeometry';
import {enemySpawnPoints,type Room} from './dungeon';
import {compileAttack} from './items';
import {makeShot,stepShots} from './projectiles';
import {spawn,stepActor,stepBullets,type Bullet} from './enemies';
const a={left:-780,right:0,top:0,bottom:420};
describe('physical multicell arena',()=>{
 it('keeps the original anchor and covers every cell with continuous movement',()=>{expect(arenaCells(a)).toEqual([{x:-780,y:0},{x:0,y:0},{x:-780,y:420},{x:0,y:420}]);expect(clampArena(-400,800,a)).toEqual({x:-400,y:800});expect(clampArena(-999,2000,a)).toEqual({x:-725,y:985});expect(cameraScroll(-400,800,a)).toEqual({x:-780,y:420});expect(cameraScroll(480,330,standardArena)).toEqual({x:0,y:0});});
 it('allows friendly and hostile shots beyond the old boundary',()=>{const shot=makeShot(900,330,0,compileAttack([]));expect(stepShots([shot],[],.1,undefined,[],undefined,{left:0,right:780,top:0,bottom:0})[0].x).toBeGreaterThan(915);const b:Bullet={x:900,y:330,vx:150,vy:0,life:2};expect(stepBullets([b],.2,[],1200,400,{left:0,right:780,top:0,bottom:0}).bullets[0].x).toBeGreaterThan(920);});
 it('spawns and moves enemies in the additional cells',()=>{const r:Room={x:1,y:1,kind:'combat',cleared:false,depth:2,obstacles:[]};const points=enemySpawnPoints(r,42,480,330,6,a);expect(points).toHaveLength(6);expect(points.some(p=>p.x<55||p.y>565)).toBe(true);const e=spawn('doll',-300,330);stepActor(e,-200,330,.1,[],[],1,a);expect(e.x).toBeLessThan(55);});
 it('derives stable arena offsets from planned geometry',()=>{const rooms:Room[]=[{x:0,y:0,kind:'start',cleared:true,obstacles:[]},{x:1,y:0,kind:'combat',cleared:true,obstacles:[]},{x:2,y:0,kind:'boss',cleared:true,boss:true,obstacles:[]},{x:1,y:1,kind:'combat',cleared:true,depth:2,obstacles:[]}];const g=buildFloorGeometry(rooms,42,3).rooms[3],offsets=arenaOffsets(g);expect(g.cells.length).toBeGreaterThan(1);expect(arenaCells(offsets)).toHaveLength(g.cells.length);expect(arenaCells(offsets)).toContainEqual({x:0,y:0});});
});
