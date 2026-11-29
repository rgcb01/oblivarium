import {describe,it,expect} from 'vitest';
import {spawn,bossPhase,stepActor,stepBullets,type Bullet} from './enemies';
describe('Infantia enemies',()=>{
 it('chases the player',()=>{const e=spawn('doll',200,200);stepActor(e,400,200,.1,[],[]);expect(e.x).toBeGreaterThan(200);});
 it('soldier retreats at close range and shoots',()=>{const e=spawn('soldier',200,200),b:Bullet[]=[];e.cooldown=0;stepActor(e,250,200,.1,[],b);expect(e.x).toBeLessThan(200);expect(b).toHaveLength(3);});
 it('jack alternates waiting and charging',()=>{const e=spawn('jack',200,200);stepActor(e,400,200,.1,[],[]);expect(e.x).toBe(200);e.age=2;stepActor(e,400,200,.1,[],[]);expect(e.x).toBeGreaterThan(200);});
 it('friend alternates resting and pursuing',()=>{const e=spawn('friend',200,200);stepActor(e,400,200,.1,[],[]);expect(e.x).toBe(200);e.age=1.5;stepActor(e,400,200,.1,[],[]);expect(e.x).toBeGreaterThan(200);});
 it('uses three boss health phases',()=>{expect([bossPhase(48,48),bossPhase(32,48),bossPhase(16,48)]).toEqual([1,2,3]);});
 it('changes boss bullet patterns by phase',()=>{for(const [hp,count] of [[48,5],[30,14],[10,23]]){const e=spawn('lastFriend',200,200),b:Bullet[]=[];e.hp=hp;e.cooldown=0;stepActor(e,400,200,.1,[],b);expect(b).toHaveLength(count);}});
 it('consumes hostile bullets on contact',()=>{const result=stepBullets([{x:100,y:200,vx:100,vy:0,life:1}],.1,[],110,200);expect(result.hit).toBe(true);expect(result.bullets).toHaveLength(0);});
 it('removes bullets outside the arena',()=>{expect(stepBullets([{x:919,y:200,vx:100,vy:0,life:1}],.1,[],200,200).bullets).toHaveLength(0);});
});
