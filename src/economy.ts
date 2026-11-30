export type Resource='halfHeart'|'heart'|'coin'|'bomb'|'key';
export type Drop={kind:Resource;x:number;y:number;amount:number;price?:number;originalPrice?:number};
export type Chest={kind:'normal'|'locked'|'reinforced';x:number;y:number;opened:boolean;loot:Resource[]};
export type Wallet={hp:number;coins:number;bombs:number;keys:number};
export const resourceNames:Record<Resource,string>={halfHeart:'Half heart',heart:'Heart',coin:'Coins',bomb:'Bomb',key:'Key'};
export function rollReward(rng:()=>number):Drop|Chest|undefined{
 const n=rng(),x=480,y=330;
 if(n<.30)return;
 if(n<.55)return {kind:'coin',x,y,amount:2+Math.floor(rng()*3)};
 if(n<.70)return {kind:rng()<.6?'halfHeart':'heart',x,y,amount:1};
 if(n<.82)return {kind:'key',x,y,amount:1};
 if(n<.94)return {kind:'bomb',x,y,amount:1};
 const type=rng(),pool:Resource[]=['halfHeart','heart','coin','bomb','key'];
 return {kind:type<.5?'normal':type<.8?'locked':'reinforced',x,y,opened:false,loot:[pool[Math.floor(rng()*5)],pool[Math.floor(rng()*5)],...(type<.5?[]:['coin' as const])]};
}
export function shopStock():Drop[]{return [{kind:'heart',x:300,y:330,amount:1,price:3},{kind:'bomb',x:420,y:330,amount:1,price:3},{kind:'key',x:540,y:330,amount:1,price:4},{kind:'halfHeart',x:660,y:330,amount:1,price:2}];}
export function collectResource(d:Drop,w:Wallet,maxHp=6):boolean{
 if((d.kind==='heart'||d.kind==='halfHeart')&&w.hp>=maxHp)return false;
 if(w.coins<(d.price??0))return false;
 w.coins-=d.price??0;
 switch(d.kind){case 'heart':w.hp=Math.min(maxHp,w.hp+2*d.amount);break;case 'halfHeart':w.hp=Math.min(maxHp,w.hp+d.amount);break;case 'coin':w.coins+=d.amount;break;case 'bomb':w.bombs+=d.amount;break;case 'key':w.keys+=d.amount;break;}
 return true;
}
export function openChest(chest:Chest,w:Wallet,blast=false):Drop[]{
 if(chest.opened||(!blast&&chest.kind==='reinforced')||(blast&&chest.kind!=='reinforced')||(chest.kind==='locked'&&w.keys<=0))return [];
 if(chest.kind==='locked')w.keys--;
 chest.opened=true;
 return chest.loot.map((kind,i)=>({kind,x:chest.x+(i-(chest.loot.length-1)/2)*38,y:chest.y+40,amount:kind==='coin'?3:1}));
}

// Loot may be displaced into solid terrain by chest fan-out. The room centre is
// guaranteed accessible by the dungeon generator, including its approaches.
export function placeChestLoot(drops:Drop[],chest:Chest,blocked:(x:number,y:number)=>boolean):Drop[]{
 const used:{x:number;y:number}[]=[];
 return drops.map(d=>{const points=[{x:d.x,y:d.y},...[[0,-40],[-40,0],[40,0],[0,40],[-28,-28],[28,-28],[-28,28],[28,28],[0,0]].map(([dx,dy])=>({x:chest.x+dx,y:chest.y+dy}))];const pos=points.find(p=>!blocked(p.x,p.y)&&used.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=20))??points.find(p=>!blocked(p.x,p.y))??{x:chest.x,y:chest.y};used.push(pos);return {...d,...pos};});
}
