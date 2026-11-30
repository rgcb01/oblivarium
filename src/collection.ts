import {itemOrder,type Item} from './items';
import {forms,type Collection} from './transformations';
import type {Kind} from './enemies';
export const enemyIds:readonly Kind[]=['doll','soldier','jack','friend','nurseryWarden','clockworkKing','lastFriend','dustMite','kettle','hollowHearth','coat','portrait','mirrorKeeper','vacuum','lamp','emptyHost'];
export const formIds=Object.keys(forms) as Collection[];
export type CollectionRecord={relics:Item[];seen:Kind[];defeated:Kind[];forms:Collection[];expeditions:number;victories:number};
export const collectionKey='oblivarium.collection.v1';
export const emptyCollection=():CollectionRecord=>({relics:[],seen:[],defeated:[],forms:[],expeditions:0,victories:0});
export function decodeCollection(raw:string|null):CollectionRecord{
 try{const v=JSON.parse(raw??'null');if(!v||typeof v!=='object')return emptyCollection();
 const valid=<T extends string>(value:unknown,ids:readonly T[]):T[]=>Array.isArray(value)?ids.filter(id=>value.includes(id)):[];
 const count=(n:unknown)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0?n:0;
 const defeated=valid(v.defeated,enemyIds),seen=valid(v.seen,enemyIds);
 const expeditions=count(v.expeditions);
 return {relics:valid(v.relics,itemOrder),seen:enemyIds.filter(id=>seen.includes(id)||defeated.includes(id)),defeated,forms:valid(v.forms,formIds),expeditions,victories:Math.min(expeditions,count(v.victories))};
 }catch{return emptyCollection();}
}
export function loadCollection():CollectionRecord{try{return decodeCollection(localStorage.getItem(collectionKey));}catch{return emptyCollection();}}
let record=loadCollection();
function save(){try{localStorage.setItem(collectionKey,JSON.stringify(record));}catch{/* keep discoveries in memory for this session */}}
function add<T>(list:T[],id:T){if(list.includes(id))return false;list.push(id);return true;}
export const museumCollection={
 snapshot():CollectionRecord{return {relics:[...record.relics],seen:[...record.seen],defeated:[...record.defeated],forms:[...record.forms],expeditions:record.expeditions,victories:record.victories};},
 relic(id:Item){if(add(record.relics,id))save();},
 encounter(id:Kind){if(add(record.seen,id))save();},
 defeat(id:Kind){const a=add(record.seen,id),b=add(record.defeated,id);if(a||b)save();},
 form(id:Collection){if(add(record.forms,id))save();},
 finish(won:boolean){record.expeditions++;if(won)record.victories++;save();}
};
