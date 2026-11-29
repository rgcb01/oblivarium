import {describe,it,expect} from 'vitest';
import {rollReward,shopStock,collectResource,openChest,type Wallet,type Chest} from './economy';
import {placeChestLoot} from './economy';
const wallet=():Wallet=>({hp:4,coins:5,bombs:1,keys:1});
describe('economy',()=>{
 it('respects loot distribution thresholds',()=>{for(const [n,kind] of [[.1,undefined],[.4,'coin'],[.6,'halfHeart'],[.75,'key'],[.9,'bomb'],[.97,'normal']] as const){let first=true;expect(rollReward(()=>{if(first){first=false;return n;}return 0;})?.kind).toBe(kind);}});
 it('does not charge for healing at full health or unaffordable purchases',()=>{const w=wallet();w.hp=6;expect(collectResource(shopStock()[0],w)).toBe(false);expect(w.coins).toBe(5);w.coins=0;expect(collectResource(shopStock()[1],w)).toBe(false);expect(w.bombs).toBe(1);});
 it('purchases and clamps healing',()=>{const w=wallet();w.hp=5;expect(collectResource(shopStock()[0],w)).toBe(true);expect(w.hp).toBe(6);expect(w.coins).toBe(2);});
 it('opens a locked chest once and spends exactly one key',()=>{const w=wallet(),c:Chest={kind:'locked',x:480,y:330,opened:false,loot:['coin','bomb']};expect(openChest(c,w)).toHaveLength(2);expect(w.keys).toBe(0);expect(openChest(c,w)).toEqual([]);});
 it('reinforced chest requires a blast',()=>{const w=wallet(),c:Chest={kind:'reinforced',x:480,y:330,opened:false,loot:['key']};expect(openChest(c,w)).toEqual([]);expect(openChest(c,w,true)).toHaveLength(1);expect(w.keys).toBe(1);});
});

it('relocates chest loot away from blocked positions while retaining amounts',()=>{const chest={kind:'normal' as const,x:480,y:330,opened:true,loot:['coin','key'] as const};const drops=[{kind:'coin' as const,x:460,y:370,amount:3},{kind:'key' as const,x:500,y:370,amount:1}];const blocked=(x:number,y:number)=>y>=350;const placed=placeChestLoot(drops,{...chest,loot:[...chest.loot]},blocked);expect(placed.every(d=>!blocked(d.x,d.y))).toBe(true);expect(placed.map(d=>[d.kind,d.amount])).toEqual([['coin',3],['key',1]]);expect(placed[0].x+','+placed[0].y).not.toBe(placed[1].x+','+placed[1].y);});
