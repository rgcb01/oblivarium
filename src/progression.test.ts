import {describe,it,expect} from 'vitest';
import {floorBoss,bossPatterns,bossMove} from './boss';
import {eliteSlot,createFloor} from './floors';
import {spawn,stepActor,type Bullet} from './enemies';
import {chooseEncounter} from './encounters';
describe('Infantia progression',()=>{
 it('assigns three different bosses',()=>{expect([1,2,3].map(floorBoss)).toEqual(['nurseryWarden','clockworkKing','lastFriend']);expect([1,2,3].map(f=>spawn(floorBoss(f),480,330).maxHp)).toEqual([26,40,66]);});
 it('gives every boss a valid telegraphed attack in every phase',()=>{for(const floor of [1,2,3])for(const phase of [1,2,3])for(const id of bossPatterns(floorBoss(floor),phase)){const m=bossMove(id,0);expect(m.windup).toBeGreaterThanOrEqual(.65);expect(m.recover).toBeGreaterThan(0);expect(m.duration).toBeGreaterThanOrEqual((m.waves-1)*m.interval);}});
 it('increases encounter tier in open rooms',()=>{const rows=Array(7).fill('.'.repeat(13));expect([1,2,3].map(f=>chooseEncounter(1,6,rows,new Set(),()=>0,f).tier)).toEqual([1,2,3]);});
 it('introduces at most one elite per room after floor one',()=>{expect(eliteSlot(1,9,0)).toBe(false);expect(eliteSlot(2,1,0)).toBe(false);expect(eliteSlot(2,3,0)).toBe(true);expect(eliteSlot(3,1,0)).toBe(true);expect(eliteSlot(3,5,1)).toBe(false);});
 it('elite soldier fires five bullets after telegraph, not immediately',()=>{const e=spawn('soldier',200,200,2,true),b:Bullet[]=[];e.cooldown=0;stepActor(e,400,200,.1,[],b);expect(b).toHaveLength(0);stepActor(e,400,200,.5,[],b);expect(b).toHaveLength(5);});
 it('keeps later floor generation reproducible',()=>{for(let seed=0;seed<50;seed++)for(const floor of [2,3])expect(createFloor(seed,floor,[])).toEqual(createFloor(seed,floor,[]));});
});
