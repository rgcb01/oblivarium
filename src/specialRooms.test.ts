import {describe,it,expect} from 'vitest';
import {createFloor} from './floors';
import {adjacent,type Room} from './dungeon';
import {specialActions,useSpecial,finishTrialWave,trialLineup,isSpecial} from './specialRooms';
import type {Wallet} from './economy';
const room=(kind:Room['kind']):Room=>({x:0,y:0,kind,cleared:true,obstacles:[],special:{used:false,...(kind==='trial'?{wave:0,lineup:['doll','soldier'] as const as ['doll','soldier']}:{})}});
const wallet=():Wallet=>({hp:3,coins:5,bombs:1,keys:1});
describe('unique museum rooms',()=>{
 it('adds optional terminal rooms with no relics or secret connections across 300 seeds',()=>{const seen=new Set<string>();for(const chapter of ['infantia','domestica'] as const)for(let seed=0;seed<150;seed++){const rooms=createFloor(seed,1,[],chapter),special=rooms.filter(r=>isSpecial(r.kind));expect(special.length).toBeLessThanOrEqual(2);expect(new Set(special.map(r=>r.kind)).size).toBe(special.length);for(const r of special){seen.add(r.kind);const near=rooms.filter(n=>adjacent(n,r));expect(near).toHaveLength(1);expect(near[0].kind).toBe('combat');expect(r.reward).toBeUndefined();expect(r.cleared).toBe(true);if(r.kind==='trial')expect(trialLineup(r)).toEqual(chapter==='domestica'?['dustMite','kettle']:['doll','soldier']);}}expect(seen.size).toBe(5);},30000);
 it('exchanges only once and does not spend unavailable resources',()=>{const r=room('exchange'),w=wallet();w.keys=0;expect(useSpecial(r,w,0)).toBe(false);expect(w.bombs).toBe(1);expect(useSpecial(r,w,1)).toBe(true);expect(w.keys).toBe(1);expect(w.bombs).toBe(0);expect(useSpecial(r,w,0)).toBe(false);});
 it('restores health without charging at full health or exceeding maximum HP',()=>{const r=room('restoration'),w=wallet();w.hp=6;expect(useSpecial(r,w,0)).toBe(false);expect(w.coins).toBe(5);w.hp=5;expect(useSpecial(r,w,0)).toBe(true);expect(w.hp).toBe(6);expect(w.coins).toBe(2);expect(specialActions(r,w)).toEqual([]);});
 it('starts a trial only by interaction, requires both waves and pays consumables once',()=>{const r=room('trial'),w=wallet();expect(r.cleared).toBe(true);expect(useSpecial(r,w,0)).toBe(true);expect(r.cleared).toBe(false);expect(trialLineup(r)).toHaveLength(2);expect(finishTrialWave(r)).toBe('next');expect(trialLineup(r)).toHaveLength(3);expect(r.drops).toBeUndefined();expect(finishTrialWave(r)).toBe('complete');expect(r.drops?.map(d=>d.kind)).toEqual(['coin','key','heart']);expect(r.special?.wave).toBe(3);expect(useSpecial(r,w,0)).toBe(false);});
});

it('donation milestones pay once and stop at nine coins',()=>{const r=room('donation'),w=wallet();w.coins=10;r.special!.donated=0;for(let i=0;i<9;i++)expect(useSpecial(r,w,0)).toBe(true);expect(w.coins).toBe(1);expect(w.bombs).toBe(2);expect(w.keys).toBe(2);expect(r.drops).toEqual([{kind:'heart',x:550,y:330,amount:1}]);expect(r.special?.donated).toBe(9);expect(useSpecial(r,w,0)).toBe(false);});
it('shrine is optional, nonlethal and pays once',()=>{const r=room('shrine'),w=wallet();w.hp=2;expect(useSpecial(r,w,0)).toBe(false);expect(w.keys).toBe(1);w.hp=3;expect(useSpecial(r,w,0)).toBe(true);expect(w.hp).toBe(1);expect(w.keys).toBe(3);expect(useSpecial(r,w,1)).toBe(false);});
