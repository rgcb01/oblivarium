import {describe,it,expect} from 'vitest';
import {spawn,bossPhase,stepActor,stepBullets,enemyWindup,enemyContact,type Bullet} from './enemies';
describe('Infantia enemies',()=>{
 it('chases the player',()=>{const e=spawn('doll',200,200);stepActor(e,400,200,.1,[],[]);expect(e.x).toBeGreaterThan(200);});
 it('soldier warns before firing and locks its aim',()=>{const e=spawn('soldier',200,200),b:Bullet[]=[];e.cooldown=0;stepActor(e,400,200,.1,[],b);expect(enemyWindup(e)).toBe(true);expect(b).toHaveLength(0);stepActor(e,200,400,.5,[],b);expect(b).toHaveLength(3);expect(b[1].vx).toBeGreaterThan(0);expect(b[1].vy).toBeCloseTo(0);});
 it('jack charges along its telegraphed direction then recovers',()=>{const e=spawn('jack',200,200),b:Bullet[]=[];e.cooldown=0;stepActor(e,400,200,.1,[],b);expect(enemyWindup(e)).toBe(true);expect(enemyContact(e)).toBe(false);stepActor(e,400,200,.7,[],b);expect(e.state).toBe('attack');stepActor(e,200,400,.1,[],b);expect(e.x).toBeGreaterThan(200);expect(e.y).toBeCloseTo(200);expect(enemyContact(e)).toBe(true);stepActor(e,200,400,.6,[],b);expect(e.state).toBe('recover');expect(enemyContact(e)).toBe(false);});
 it('friend releases two staggered radial waves',()=>{const e=spawn('friend',200,200),b:Bullet[]=[];e.cooldown=0;stepActor(e,400,200,.1,[],b);expect(b).toHaveLength(0);stepActor(e,400,200,.65,[],b);expect(b).toHaveLength(8);stepActor(e,400,200,.33,[],b);expect(b).toHaveLength(16);expect(enemyContact(e)).toBe(false);});
 it('doll lunges only after a warning and stops to recover',()=>{const e=spawn('doll',200,200);e.cooldown=0;stepActor(e,300,200,.1,[],[]);expect(e.state).toBe('windup');stepActor(e,300,200,.5,[],[]);expect(enemyContact(e)).toBe(true);stepActor(e,300,200,.4,[],[]);expect(e.state).toBe('recover');});
 it('uses three boss health phases',()=>{expect([bossPhase(48,48),bossPhase(32,48),bossPhase(16,48)]).toEqual([1,2,3]);});
 it('telegraphs each boss phase before emitting and resets old patterns',()=>{for(const [hp,phase,count] of [[48,1,5],[30,2,5],[10,3,10]]){const e=spawn('lastFriend',200,200),b:Bullet[]=[];e.hp=hp;e.phase=phase;e.cooldown=0;stepActor(e,400,200,.1,[],b);expect(e.state).toBe('windup');expect(b).toHaveLength(0);stepActor(e,400,200,1,[],b);expect(e.state).toBe('attack');expect(b).toHaveLength(count);}});
 it('consumes hostile bullets on contact',()=>{const result=stepBullets([{x:100,y:200,vx:100,vy:0,life:1}],.1,[],110,200);expect(result.hit).toBe(true);expect(result.bullets).toHaveLength(0);});
 it('removes bullets outside the arena',()=>{expect(stepBullets([{x:919,y:200,vx:100,vy:0,life:1}],.1,[],200,200).bullets).toHaveLength(0);});
});

it('hostile bullets cannot tunnel through cover',()=>{const result=stepBullets([{x:100,y:200,vx:500,vy:0,life:2}],.2,[{x:140,y:200,w:6,h:50,breakable:false}],190,200);expect(result.hit).toBe(false);expect(result.bullets).toHaveLength(0);});
