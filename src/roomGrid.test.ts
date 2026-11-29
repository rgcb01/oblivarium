import {describe,it,expect} from 'vitest';
import {roomLibrary,validTemplate,materializeRoom,COLS,ROWS} from './roomGrid';
import {generateDungeon} from './dungeon';
import {itemOrder} from './items';
describe('room tile library',()=>{
 it('contains many unique valid templates',()=>{expect(roomLibrary.length).toBeGreaterThan(40);expect(new Set(roomLibrary.map(r=>r.rows.join('/'))).size).toBe(roomLibrary.length);for(const r of roomLibrary){expect(validTemplate(r.rows)).toBe(true);expect(r.rows.length).toBe(ROWS);expect(r.rows.every(s=>s.length===COLS)).toBe(true);}});
 it('materializes independent mutable room state',()=>{const template=roomLibrary.find(r=>r.rows.some(s=>s.includes('F')))!;const a=materializeRoom(template),b=materializeRoom(template);expect(a).toEqual(b);a.fires[0].hp=0;expect(b.fires[0].hp).toBe(2);});
 it('selects different templates within a floor',()=>{for(let seed=0;seed<50;seed++){const rooms=generateDungeon(seed,itemOrder),combat=rooms.filter(r=>r.kind==='combat');expect(combat.length).toBeGreaterThanOrEqual(8);expect(combat.every(r=>r.templateId)).toBe(true);expect(new Set(combat.map(r=>r.templateId)).size).toBe(combat.length);}});
});
