import type {Room} from './dungeon';
import type {Wallet,Drop} from './economy';
import type {CombatKind} from './encounters';
export type SpecialKind='exchange'|'restoration'|'trial'|'donation'|'shrine'|'quarantine'|'curator'|'vault'|'broken';
export type SpecialState={used:boolean;donated?:number;event?:number;anomaly?:'rush'|'crossfire';sequence?:number[];progress?:number;wave?:number;lineup?:CombatKind[]};
export const specialNames:Record<SpecialKind,string>={exchange:'The Lost & Found',restoration:'Conservation Lab',trial:'The Examination',donation:'The Donation Box',shrine:'Forgotten Shrine',quarantine:'Quarantine Chamber',curator:"Curator's Office",vault:'Preservation Vault',broken:'Broken Exhibition'};
export const isSpecial=(kind:Room['kind']):kind is SpecialKind=>kind==='exchange'||kind==='restoration'||kind==='trial'||kind==='donation'||kind==='shrine'||kind==='quarantine'||kind==='curator'||kind==='vault'||kind==='broken';
export const combatSpecial=(kind:Room['kind'])=>kind==='trial'||kind==='quarantine'||kind==='broken';
export function anomalyScales(room:Room){
 const active=room.kind==='broken'&&!room.cleared&&room.special?.wave===1;
 return {actors:active&&room.special?.anomaly==='rush'?1.25:1,bullets:active&&room.special?.anomaly==='crossfire'?1.3:1};
}
export function anomalyName(room:Room){return room.special?.anomaly==='rush'?'FRENZY — enemies act 25% faster':'CROSSFIRE — hostile shots 30% faster';}
export const curatorEvents=[
 [{label:'Catalog the evidence — 2 coins',cost:2,coins:0,keys:1,bombs:1},{label:'Return the exhibit — free',cost:0,coins:2,keys:0,bombs:0}],
 [{label:'Repair the display — 1 bomb',cost:0,spendBomb:1,coins:4,keys:1,bombs:0},{label:'File a report — free',cost:0,coins:1,keys:0,bombs:0}],
 [{label:'Open the dossier — 1 key',cost:0,spendKey:1,coins:5,keys:0,bombs:1},{label:'Leave it sealed — free',cost:0,coins:0,keys:0,bombs:1}]
] as const;
export function specialActions(room:Room,w:Wallet){
 if(!room.special||room.special.used)return [];
 if(room.kind==='exchange')return [{x:400,y:330,label:'1 KEY → 2 BOMBS',available:w.keys>=1},{x:560,y:330,label:'1 BOMB → 1 KEY',available:w.bombs>=1}];
 if(room.kind==='restoration')return [{x:480,y:330,label:'3 COINS → 2 HP',available:w.coins>=3&&w.hp<6}];
 if(room.kind==='donation'){const n=room.special.donated??0;const goal=n<2?2:n<5?5:9;return [{x:480,y:330,label:'Donate 1 coin · '+n+'/'+goal,available:w.coins>=1}];}
 if(room.kind==='shrine')return [{x:400,y:330,label:'2 HP → 2 KEYS',available:w.hp>2},{x:560,y:330,label:'2 HP → 3 BOMBS',available:w.hp>2}];
 if(room.kind==='curator'){const event=curatorEvents[room.special.event??0]??curatorEvents[0];return event.map((e,i)=>({x:i?560:400,y:330,label:e.label,available:w.coins>=e.cost&&w.bombs>=('spendBomb' in e?e.spendBomb:0)&&w.keys>=('spendKey' in e?e.spendKey:0)}));}
 if(room.kind==='vault')return [0,1,2].map((n)=>({x:360+n*120,y:330,label:['Circle','Square','Triangle'][n]+' [ '+(room.special?.progress??0)+'/4 ]',available:true}));
 if(room.kind==='broken'&&room.cleared)return [{x:480,y:330,label:'Activate anomaly: '+anomalyName(room),available:true}];
 if(room.kind==='quarantine'&&room.cleared)return [{x:480,y:330,label:'Release elite specimens — 1 wave',available:true}];
 if(room.kind==='trial'&&room.cleared)return [{x:480,y:330,label:'Begin examination — 2 waves',available:true}];
 return [];
}
export function useSpecial(room:Room,w:Wallet,index:number):boolean{
 const action=specialActions(room,w)[index];if(!action?.available||!room.special)return false;
 if(room.kind==='exchange'){if(index===0){w.keys--;w.bombs+=2;}else{w.bombs--;w.keys++;}}
 else if(room.kind==='restoration'){w.coins-=3;w.hp=Math.min(6,w.hp+2);}
 else if(room.kind==='donation'){w.coins--;const n=(room.special.donated??0)+1;room.special.donated=n;if(n===2)w.bombs++;if(n===5)w.keys++;if(n===9){(room.drops??=[]).push({kind:'heart',x:550,y:330,amount:1});room.special.used=true;}return true;}
 else if(room.kind==='shrine'){w.hp-=2;if(index===0)w.keys+=2;else w.bombs+=3;}
 else if(room.kind==='curator'){const e=(curatorEvents[room.special.event??0]??curatorEvents[0])[index];w.coins+=e.coins-e.cost;w.bombs+=e.bombs-('spendBomb' in e?e.spendBomb:0);w.keys+=e.keys-('spendKey' in e?e.spendKey:0);}
 else if(room.kind==='vault'){const seq=room.special.sequence??[0,1,2,0];const p=room.special.progress??0;room.special.progress=index===seq[p]?p+1:index===seq[0]?1:0;if(room.special.progress===seq.length){room.special.used=true;room.drops=[{kind:'coin',x:420,y:420,amount:3},{kind:'bomb',x:480,y:420,amount:1},{kind:'key',x:540,y:420,amount:1}];}return true;}
 else if(combatSpecial(room.kind)){room.special.wave=1;room.cleared=false;}
 else return false;
 room.special.used=true;return true;
}
export function trialLineup(room:Room):CombatKind[]{const list=room.special?.lineup??['doll','soldier'];return room.special?.wave===2||room.kind==='broken'?[...list,list[0]]:[...list];}
export function finishTrialWave(room:Room):'next'|'complete'{
 if(room.kind==='broken'&&room.special?.wave===1){room.special.wave=3;room.drops=[{kind:'coin',x:410,y:330,amount:5},{kind:'bomb',x:480,y:330,amount:1},{kind:'heart',x:550,y:330,amount:1}];return 'complete';}
 if(room.kind==='quarantine'&&room.special?.wave===1){room.special.wave=3;room.drops=[{kind:'coin',x:410,y:330,amount:6},{kind:'key',x:480,y:330,amount:1},{kind:'bomb',x:550,y:330,amount:2}];return 'complete';}
 if(room.kind!=='trial'||room.special?.wave!==1&&room.special?.wave!==2)return 'complete';
 if(room.special.wave===1){room.special.wave=2;return 'next';}
 room.special.wave=3;room.drops=trialReward();return 'complete';
}
export function trialReward():Drop[]{return [{kind:'coin',x:410,y:330,amount:5},{kind:'key',x:480,y:330,amount:1},{kind:'heart',x:550,y:330,amount:1}];}
