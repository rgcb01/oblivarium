import {generateDungeon,type Room} from './dungeon';
import {itemOrder,type Item} from './items';
import {prepareBossArena} from './bossArena';
import {chapterOf,chapterFloor,type ChapterId} from './chapters';
import {furnishRooms} from './domestic';
import {domesticEncounters,hallwayEncounters,houseEncounters,encounters} from './encounters';
export const FLOOR_COUNT=3;
export const floorNames=['Forgotten Nursery','Abandoned Playroom','The Last Gallery'] as const;
export function floorSeed(runSeed:number,floor:number):number{
 if(floor===1)return runSeed>>>0;
 let n=(runSeed+Math.imul(floor-1,0x9e3779b9))>>>0;
 n=Math.imul(n^(n>>>16),0x85ebca6b);n=Math.imul(n^(n>>>13),0xc2b2ae35);return (n^(n>>>16))>>>0;
}
export function createFloor(runSeed:number,floor:number,owned:Iterable<Item>,chapter:ChapterId='infantia'):Room[]{
 const collected=new Set(owned);const rooms=generateDungeon(floorSeed(chapter==='domestica'?(runSeed^0x444f4d45)>>>0:runSeed,floor),itemOrder.filter(id=>!collected.has(id)),floor,chapter==='domestica'?(floor>=3?houseEncounters:floor===2?hallwayEncounters:domesticEncounters):encounters,chapter==='domestica'?'Domestica':undefined);const boss=rooms.find(r=>r.boss);if(boss)prepareBossArena(boss,chapterFloor(chapter,floor).boss);return chapter==='domestica'?furnishRooms(rooms,floorSeed(runSeed,floor),floor):rooms;
}
export function floorProgress(rooms:readonly Room[]){return {visited:rooms.filter(r=>r.visited).length,total:rooms.length,cleared:rooms.filter(r=>r.cleared&&r.visited&&r.kind!=='start').length};}
export function canDescend(room:Room,floor:number,chapter:ChapterId='infantia'){return !!room.boss&&room.cleared&&floor<chapterOf(chapter).floors.length;}

export function eliteSlot(floor:number,depth:number,index:number){return floor>=2&&index===0&&(floor>=3||depth>=3);}
