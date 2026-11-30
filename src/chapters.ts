import type {BossKind} from './boss';
export type ChapterId='infantia'|'domestica';
export type Chapter={id:ChapterId;name:string;number:string;preview:boolean;floors:readonly {name:string;boss:BossKind;style:number}[]};
export const chapters:Record<ChapterId,Chapter>={
 infantia:{id:'infantia',name:'Infantia',number:'I',preview:false,floors:[{name:'Forgotten Nursery',boss:'nurseryWarden',style:1},{name:'Abandoned Playroom',boss:'clockworkKing',style:2},{name:'The Last Gallery',boss:'lastFriend',style:3}]},
 domestica:{id:'domestica',name:'Domestica',number:'II',preview:true,floors:[{name:'The Empty Kitchen',boss:'hollowHearth',style:4},{name:'The Silent Hallway',boss:'mirrorKeeper',style:5},{name:'The Unoccupied House',boss:'emptyHost',style:6}]}
};
export function isChapter(id:unknown):id is ChapterId{return id==='infantia'||id==='domestica';}
export function chapterOf(id?:ChapterId){return chapters[id??'infantia'];}
export function chapterFloor(id:ChapterId,floor:number){return chapters[id].floors[floor-1]??chapters[id].floors[0];}
