import type {Room} from './dungeon';
import type {Wallet,Drop} from './economy';
import type {CombatKind} from './encounters';
export type SpecialKind='exchange'|'restoration'|'trial'|'donation'|'shrine';
export type SpecialState={used:boolean;donated?:number;wave?:number;lineup?:CombatKind[]};
export const specialNames:Record<SpecialKind,string>={exchange:'The Lost & Found',restoration:'Conservation Lab',trial:'The Examination',donation:'The Donation Box',shrine:'Forgotten Shrine'};
export const isSpecial=(kind:Room['kind']):kind is SpecialKind=>kind==='exchange'||kind==='restoration'||kind==='trial'||kind==='donation'||kind==='shrine';
export function specialActions(room:Room,w:Wallet){
 if(!room.special||room.special.used)return [];
 if(room.kind==='exchange')return [{x:400,y:330,label:'1 KEY → 2 BOMBS',available:w.keys>=1},{x:560,y:330,label:'1 BOMB → 1 KEY',available:w.bombs>=1}];
 if(room.kind==='restoration')return [{x:480,y:330,label:'3 COINS → 2 HP',available:w.coins>=3&&w.hp<6}];
 if(room.kind==='donation'){const n=room.special.donated??0;const goal=n<2?2:n<5?5:9;return [{x:480,y:330,label:'Donate 1 coin · '+n+'/'+goal,available:w.coins>=1}];}
 if(room.kind==='shrine')return [{x:400,y:330,label:'2 HP → 2 KEYS',available:w.hp>2},{x:560,y:330,label:'2 HP → 3 BOMBS',available:w.hp>2}];
 if(room.kind==='trial'&&room.cleared)return [{x:480,y:330,label:'Begin examination — 2 waves',available:true}];
 return [];
}
export function useSpecial(room:Room,w:Wallet,index:number):boolean{
 const action=specialActions(room,w)[index];if(!action?.available||!room.special)return false;
 if(room.kind==='exchange'){if(index===0){w.keys--;w.bombs+=2;}else{w.bombs--;w.keys++;}}
 else if(room.kind==='restoration'){w.coins-=3;w.hp=Math.min(6,w.hp+2);}
 else if(room.kind==='donation'){w.coins--;const n=(room.special.donated??0)+1;room.special.donated=n;if(n===2)w.bombs++;if(n===5)w.keys++;if(n===9){(room.drops??=[]).push({kind:'heart',x:550,y:330,amount:1});room.special.used=true;}return true;}
 else if(room.kind==='shrine'){w.hp-=2;if(index===0)w.keys+=2;else w.bombs+=3;}
 else if(room.kind==='trial'){room.special.wave=1;room.cleared=false;}
 else return false;
 room.special.used=true;return true;
}
export function trialLineup(room:Room):CombatKind[]{const list=room.special?.lineup??['doll','soldier'];return room.special?.wave===2?[...list,list[0]]:[...list];}
export function finishTrialWave(room:Room):'next'|'complete'{
 if(room.kind!=='trial'||room.special?.wave!==1&&room.special?.wave!==2)return 'complete';
 if(room.special.wave===1){room.special.wave=2;return 'next';}
 room.special.wave=3;room.drops=trialReward();return 'complete';
}
export function trialReward():Drop[]{return [{kind:'coin',x:410,y:330,amount:5},{kind:'key',x:480,y:330,amount:1},{kind:'heart',x:550,y:330,amount:1}];}
