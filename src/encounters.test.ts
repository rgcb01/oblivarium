import {describe,it,expect} from 'vitest';
import {encounters,chooseEncounter,encounterTier,attackDelay} from './encounters';
import {generateDungeon,enemySpawnPoints} from './dungeon';
import {itemOrder} from './items';
import {roomLibrary} from './roomGrid';
describe('Infantia encounters',()=>{
 it('has twelve authored encounters and staggered opening attacks',()=>{expect(encounters).toHaveLength(12);expect(new Set(encounters.map(e=>e.id)).size).toBe(12);expect(attackDelay(3)).toBeGreaterThan(attackDelay(0));});
 it('scales by distance rather than player power',()=>{expect(encounterTier(1,6)).toBe(1);expect(encounterTier(3,6)).toBe(2);expect(encounterTier(5,6)).toBe(3);});
 it('avoids dense ranged patterns in cramped layouts',()=>{const e=chooseEncounter(5,6,['PPPPPP','RRRRRR'],new Set(),()=>0);expect(e.arena).toBe('any');});
 it('assigns safe deterministic lineups across 200 seeds',()=>{for(let seed=0;seed<200;seed++){const rooms=generateDungeon(seed,itemOrder);expect(rooms).toEqual(generateDungeon(seed,itemOrder));for(const r of rooms.filter(r=>r.kind==='combat')){const e=r.encounter!;expect(e).toBeDefined();expect(e.enemies.length).toBeLessThanOrEqual(4);expect(roomLibrary.some(t=>t.id===r.templateId)).toBe(true);if(r.depth===1){expect(e.tier).toBe(1);expect(e.enemies.length).toBeLessThanOrEqual(2);expect(r.trap).toBeUndefined();}for(const [x,y] of [[80,330],[880,330],[480,120],[480,540]])expect(enemySpawnPoints(r,seed,x,y,e.enemies.length)).toHaveLength(e.enemies.length);}}});
});
