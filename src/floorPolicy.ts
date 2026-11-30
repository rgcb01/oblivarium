import type {SpecialKind} from './specialRooms';
export type FloorPolicy={mainMin:number;mainMax:number;specialMin:number;extraChance:number;archiveChance:number;corridorChance:number;trapChance:number;steamChance:number;weights:Record<SpecialKind,number>};
const policies:readonly FloorPolicy[]=[
 {mainMin:10,mainMax:11,specialMin:1,extraChance:.25,archiveChance:.32,corridorChance:.65,trapChance:.25,steamChance:.45,weights:{exchange:24,restoration:24,trial:10,donation:16,shrine:6,quarantine:0,curator:14,vault:6,broken:0}},
 {mainMin:11,mainMax:12,specialMin:1,extraChance:.65,archiveChance:.48,corridorChance:.65,trapChance:.4,steamChance:.6,weights:{exchange:14,restoration:16,trial:16,donation:10,shrine:9,quarantine:12,curator:10,vault:13,broken:0}},
 {mainMin:12,mainMax:13,specialMin:2,extraChance:.35,archiveChance:.65,corridorChance:.8,trapChance:.55,steamChance:.7,weights:{exchange:8,restoration:15,trial:14,donation:6,shrine:10,quarantine:16,curator:6,vault:9,broken:16}}
];
export function floorPolicy(floor:number){return policies[Math.max(0,Math.min(2,Math.floor(floor)-1))]??policies[0];}
export function specialDepth(kind:SpecialKind,maxDepth:number){
 if(kind==='broken')return Math.max(3,Math.ceil(maxDepth*.65));
 if(kind==='quarantine')return Math.max(3,Math.ceil(maxDepth*.5));
 if(kind==='trial'||kind==='shrine'||kind==='vault')return 2;
 return 1;
}
export function weightedSpecial<T extends SpecialKind>(types:readonly T[],policy:FloorPolicy,rng:()=>number):T|undefined{
 const available=types.filter(k=>policy.weights[k]>0);const total=available.reduce((n,k)=>n+policy.weights[k],0);if(!total)return;
 let value=rng()*total;for(const k of available){value-=policy.weights[k];if(value<0)return k;}return available[available.length-1];
}
export function terrainLoad(rows:readonly string[]){const t=rows.join('');return (t.match(/P/g)??[]).length*2+(t.match(/F/g)??[]).length*2+(t.match(/[Rr]/g)??[]).length;}
export function terrainBudget(floor:number,depth:number){return depth<=1?floor===1?4:floor===2?6:8:floor===1?10:floor===2?13:16;}
export function openingDelay(floor:number,depth:number,index:number){return (floor===1&&depth<=1?1.7:1.2)+index*(floor===1?.55:floor===2?.48:.42);}
