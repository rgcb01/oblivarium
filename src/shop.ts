import {random,type Room} from './dungeon';
import {collectResource,resourceNames,type Drop,type Wallet} from './economy';
export type ShopKind='kiosk'|'supply'|'emporium';
export type ShopState={kind:ShopKind;seed:number;floor:number;revision:number;vends:number;dispenser:'halfHeart'|'bomb'|'key'};
export const shopNames:Record<ShopKind,string>={kiosk:'The Pocket Stall',supply:'The Supply Cabinet',emporium:'The Curator’s Emporium'};
export const shopSlots:Record<ShopKind,number>={kiosk:3,supply:4,emporium:6};
export const restockLimit=(s:ShopState)=>s.floor>=3?2:1;
export const restockPrice=(s:ShopState)=>2+s.revision*2;
export const vendPrice=(s:ShopState)=>s.dispenser==='key'?3:s.dispenser==='bomb'?2:1;
export function makeShop(seed:number,floor:number):ShopState{
 const rng=random(seed),n=rng(),kind:ShopKind=floor<=1?(n<.55?'kiosk':'supply'):floor===2?(n<.7?'supply':'emporium'):(n<.4?'supply':'emporium');
 const dispenser=(['halfHeart','bomb','key'] as const)[Math.floor(rng()*3)];
 return {kind,seed:seed>>>0,floor,revision:0,vends:0,dispenser};
}
export function shopPositions(kind:ShopKind){const count=shopSlots[kind];return Array.from({length:count},(_,i)=>({x:480+(i-(count-1)/2)*104,y:330}));}
export function generateStock(s:ShopState):Drop[]{
 const rng=random((s.seed^Math.imul(s.revision+1,0x9e3779b9))>>>0),count=shopSlots[s.kind];
 const goods:Omit<Drop,'x'|'y'>[]=[{kind:rng()<.75?'heart':'halfHeart',amount:1,price:3},{kind:'bomb',amount:1,price:3},{kind:'key',amount:1,price:4}];
 if(goods[0].kind==='halfHeart')goods[0].price=2;
 while(goods.length<count){const kind=(['heart','halfHeart','bomb','key'] as const)[Math.floor(rng()*4)],amount=s.floor>=2&&rng()<.35?2:1,unit=kind==='key'?4:kind==='halfHeart'?2:3;goods.push({kind,amount,price:unit*amount-(amount>1?1:0)});}
 for(let i=goods.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[goods[i],goods[j]]=[goods[j],goods[i]];}
 const sale=goods[Math.floor(rng()*goods.length)];sale.originalPrice=sale.price;sale.price=Math.max(1,sale.price!-1);
 return goods.map((d,i)=>({...d,...shopPositions(s.kind)[i]}));
}
export function prepareShop(room:Room,seed:number,floor:number){
 if(room.kind!=='shop'||room.shop)return;room.shop=makeShop(seed,floor);room.drops=generateStock(room.shop);
}
export function shopActions(room:Room,w:Wallet){
 const s=room.shop;if(room.kind!=='shop'||!s)return [];
 const restock=s.revision<restockLimit(s),vend=s.vends<2;
 return [{id:'restock' as const,x:300,y:465,label:restock?'Refresh stock · '+restockPrice(s)+' coins':'Refresh exhausted',available:restock&&w.coins>=restockPrice(s)},
 {id:'vend' as const,x:660,y:465,label:vend?resourceNames[s.dispenser]+' · '+vendPrice(s)+' coins ('+(2-s.vends)+' left)':'Dispenser empty',available:vend&&w.coins>=vendPrice(s)&&(s.dispenser!=='halfHeart'||w.hp<6)}];
}
export function useShop(room:Room,w:Wallet,id:'restock'|'vend'){
 const s=room.shop;if(!s||room.kind!=='shop'||!shopActions(room,w).find(a=>a.id===id)?.available)return false;
 if(id==='restock'){w.coins-=restockPrice(s);s.revision++;room.drops=generateStock(s);}
 else {if(!collectResource({kind:s.dispenser,x:660,y:465,amount:1,price:vendPrice(s)},w))return false;s.vends++;}
 return true;
}
