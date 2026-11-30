import {describe,it,expect} from 'vitest';
import {createFloor} from './floors';
import {spawn} from './enemies';
import {compileAttack} from './items';
import {makeShot} from './projectiles';
import {encodeRun,decodeRun,packShots,unpackShots,type RunSave} from './runSave';
function fixture():RunSave{const rooms=createFloor(42,2,['prism']),roomIndex=rooms.findIndex(r=>r.kind==='combat'),e=spawn('soldier',600,330,2,true);rooms[roomIndex].visited=true;e.hp=2;e.state='windup';e.stateTime=.25;const shot=makeShot(480,330,0,compileAttack(['prism']));shot.hit.add(e);return {seed:42,floor:2,clock:12345,past:{visited:8,total:17,cleared:5},kills:8,rooms,roomIndex,items:['prism'],wallet:{hp:3,coins:7,bombs:1,keys:2},x:470,y:310,nextShot:12400,hurtUntil:12500,lastAim:0,moveAim:1,knockX:0,knockY:0,enemies:[e],bullets:[{x:350,y:250,vx:100,vy:0,life:1}],shots:packShots([shot],[e]),echoes:[],planted:[{x:470,y:310,at:12600}],remains:[]};}
describe('expedition save',()=>{
 it('round-trips combat and timers, preserving hit identity and shared rocks',()=>{const a=fixture(),b=decodeRun(encodeRun(a))!;expect(b).toEqual(a);expect(unpackShots(b.shots,b.enemies)[0].hit.has(b.enemies[0])).toBe(true);for(const r of b.rooms)if(r.environment)expect(r.environment.rocks).toBe(r.obstacles);});
 it('rejects missing, corrupt, incompatible or altered data',()=>{const raw=encodeRun(fixture());expect(decodeRun(null)).toBeNull();expect(decodeRun('bad')).toBeNull();expect(decodeRun(raw.replace('"version":1','"version":2'))).toBeNull();expect(decodeRun(raw.replace('12345','99999'))).toBeNull();});
 it('rejects invalid state even with a valid checksum',()=>{const a=fixture();a.roomIndex=999;expect(decodeRun(encodeRun(a))).toBeNull();const b=fixture();b.wallet.hp=0;expect(decodeRun(encodeRun(b))).toBeNull();const c=fixture();c.items=['prism','prism'];expect(decodeRun(encodeRun(c))).toBeNull();});
 it('preserves consumed rewards, unlocked doors and destroyed obstacles',()=>{const a=fixture(),r=a.rooms.find(r=>r.kind==='treasure')!;r.locked=false;delete r.reward;r.visited=true;const rock=a.rooms.flatMap(r=>r.obstacles)[0];if(rock)rock.destroyed=true;const b=decodeRun(encodeRun(a))!;expect(b.rooms).toEqual(a.rooms);});
});

it('preserves domestic furniture health and disabled steam, while rejecting invalid hazard data',()=>{const a=fixture();a.chapter='domestica';a.floor=1;delete a.rooms.find(r=>r.boss)!.bossArena;for(const r of a.rooms)delete r.shop;const r=a.rooms[a.roomIndex];r.obstacles[0]={x:240,y:210,w:48,h:48,breakable:true,furniture:'pot',hp:1};if(r.environment)r.environment.rocks=r.obstacles;r.hazards=[{kind:'steam',x:660,y:450,radius:36,phase:1,disabled:true}];const b=decodeRun(encodeRun(a))!;expect(b.rooms[b.roomIndex].obstacles[0].hp).toBe(1);expect(b.rooms[b.roomIndex].hazards).toEqual(r.hazards);r.hazards[0].radius=-1;expect(decodeRun(encodeRun(a))).toBeNull();});

it('persists each opened secret wall and rejects impossible connections',()=>{const a=fixture(),secret=a.rooms.find(r=>r.kind==='secret')!,n=a.rooms.find(r=>(r.kind==='start'||r.kind==='combat')&&Math.abs(r.x-secret.x)+Math.abs(r.y-secret.y)===1)!;secret.hidden=false;secret.secretDoors=[n.x+','+n.y];expect(decodeRun(encodeRun(a))?.rooms.find(r=>r.kind==='secret')?.secretDoors).toEqual(secret.secretDoors);secret.secretDoors=['999,999'];expect(decodeRun(encodeRun(a))).toBeNull();});

it('retains special-room consumption and trial wave progress',()=>{const a=fixture(),r=a.rooms.find(r=>r.kind==='combat'&&r!==a.rooms[a.roomIndex])!;r.kind='trial';r.special={used:true,wave:3,lineup:['doll','soldier']};r.cleared=true;expect(decodeRun(encodeRun(a))?.rooms.find(n=>n===r||n.kind==='trial')?.special).toEqual(r.special);r.special.wave=9;expect(decodeRun(encodeRun(a))).toBeNull();});

it('persists boss arena warning progress and rejects invalid arena phase',()=>{const a=fixture(),r=a.rooms.find(r=>r.boss)!;r.bossArena={kind:'clockworkKing',elapsed:4.1,cycle:2,phase:2};expect(decodeRun(encodeRun(a))?.rooms.find(r=>r.boss)?.bossArena).toEqual(r.bossArena);r.bossArena.elapsed=99;expect(decodeRun(encodeRun(a))).toBeNull();});

it('preserves stock sales, restocks and dispenser state without regenerating sold slots',()=>{const a=fixture(),r=a.rooms.find(r=>r.kind==='shop')!;if(!r)return;r.shop!.revision=1;r.shop!.vends=1;r.drops=r.drops!.slice(1);const b=decodeRun(encodeRun(a));expect(b?.rooms.find(r=>r.kind==='shop')).toEqual(r);r.shop!.vends=3;expect(decodeRun(encodeRun(a))).toBeNull();});
