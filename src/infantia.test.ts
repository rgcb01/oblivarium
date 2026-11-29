import {describe,it,expect} from 'vitest';
import {generateDungeon,blocked,enemySpawnPoints} from './dungeon';
import {compileAttack,itemOrder} from './items';
import {makeShot,stepShots,type Enemy} from './projectiles';
import {spawn,stepActor,type Bullet} from './enemies';
import {visibleMap,mapLayout} from './hud';
describe('Infantia integration invariants',()=>{
 it('generates 500 connected unique dungeons with a reachable boss and key',()=>{
 for(let seed=0;seed<500;seed++){const rooms=generateDungeon(seed,itemOrder),start=rooms[0],seen=new Set([start]),queue=[start];
 for(let i=0;i<queue.length;i++)for(const r of rooms)if(!seen.has(r)&&!r.hidden&&!r.locked&&Math.abs(r.x-queue[i].x)+Math.abs(r.y-queue[i].y)===1){seen.add(r);queue.push(r);}
 expect(new Set(rooms.map(r=>r.x+','+r.y)).size).toBe(rooms.length);
 expect(rooms.filter(r=>r.boss)).toHaveLength(1);expect(queue.some(r=>r.boss)).toBe(true);expect(queue.some(r=>r.key)).toBe(true);
 expect(new Set(rooms.filter(r=>r.templateId).map(r=>r.templateId)).size).toBe(rooms.filter(r=>r.kind==='combat').length);
 for(const r of rooms.filter(r=>r.kind==='combat')){const obs=[...r.obstacles,...(r.environment?.pits??[])];for(const [x,y] of [[80,330],[880,330],[480,120],[480,540],[480,330],[480,280]])expect(blocked(x,y,13,obs)).toBe(false);}
 }
 });
 it('keeps undiscovered secrets out of the map and fits every layout',()=>{for(let seed=0;seed<100;seed++){const rooms=generateDungeon(seed,itemOrder);for(const r of rooms)r.visited=!r.hidden;expect(visibleMap(rooms,rooms[0]).every(r=>!r.hidden)).toBe(true);const m=mapLayout(rooms,rooms[0]);for(const r of m.visible){expect(m.x+r.x*m.step).toBeGreaterThanOrEqual(804);expect(m.x+r.x*m.step).toBeLessThanOrEqual(936);expect(m.y+r.y*m.step).toBeGreaterThanOrEqual(4);expect(m.y+r.y*m.step).toBeLessThanOrEqual(68);}}});
 it('all relics compile in a deterministic order and shots remain finite and bounded',()=>{const a=compileAttack(itemOrder);expect(compileAttack([...itemOrder].reverse())).toEqual(a);const enemies:Enemy[]=Array.from({length:12},(_,i)=>({x:450+i*8,y:330,hp:100,boss:false}));let shots=Array.from({length:600},()=>makeShot(400,330,0,a));for(let i=0;i<80;i++){shots=stepShots(shots,enemies,.016);expect(shots.length).toBeLessThanOrEqual(512);expect(shots.every(s=>Number.isFinite(s.x+s.y+s.vx+s.vy+s.life))).toBe(true);expect(shots.every(s=>s.depth<=1)).toBe(true);}});
 it('boss reaches the intended three phases and emits finite bullets',()=>{const boss=spawn('lastFriend',480,330),bullets:Bullet[]=[];for(const [ratio,phase] of [[1,1],[.5,2],[.2,3]]){boss.hp=boss.maxHp*ratio;boss.cooldown=0;stepActor(boss,700,330,.016,[],bullets);expect(boss.phase).toBe(phase);}expect(bullets.length).toBe(24);expect(bullets.every(b=>Number.isFinite(b.vx+b.vy))).toBe(true);});
});

it('finds four safe separated enemies from all four doorways',()=>{for(let seed=0;seed<100;seed++)for(const r of generateDungeon(seed,itemOrder).filter(r=>!r.cleared)){for(const [x,y] of [[80,330],[880,330],[480,120],[480,540]]){const points=enemySpawnPoints(r,seed,x,y,r.boss?1:4);expect(points).toHaveLength(r.boss?1:4);for(const p of points){expect(blocked(p.x,p.y,r.boss?32:16,[...r.obstacles,...(r.environment?.pits??[])])).toBe(false);expect(Math.hypot(p.x-x,p.y-y)).toBeGreaterThan(100);}}}});
