import type {Kind} from './enemies';
export type RoomMusic='explore'|'combat'|'boss';
export type Score={tempo:number;notes:readonly number[];bass:readonly number[];lead:OscillatorType;accent:OscillatorType;drone:number;texture:number;drum:number};
const themes=[
 {name:'Cold Breakfast',tempo:74,notes:[64,0,67,71,0,67,62,0,60,0,64,67,0,62,59,0,64,71,67,0,62,65,69,0,60,64,67,0,59,62,64,0],bass:[40,38,36,35,40,38,36,35],lead:'triangle',accent:'sine',drone:40,texture:460},
 {name:'Nobody in the Mirror',tempo:82,notes:[66,0,73,69,0,68,64,0,66,0,69,73,0,72,68,0,61,68,73,0,64,71,68,0,66,69,73,0,65,68,61,0],bass:[42,40,42,41,37,40,42,41],lead:'sine',accent:'triangle',drone:42,texture:1250},
 {name:'The Last Light',tempo:88,notes:[57,64,60,0,59,65,62,0,55,62,59,0,56,63,60,0,57,60,64,0,58,65,61,0,55,59,62,0,56,59,64,0],bass:[33,35,31,32,33,34,31,32],lead:'triangle',accent:'sine',drone:33,texture:280}
] as const;
export function domesticScore(style:number,mode:RoomMusic):Score|undefined{
 if(style<4||style>6)return undefined;
 const t=themes[style-4],combat=mode==='combat',boss=mode==='boss';
 const notes=t.notes.map((n,i)=>boss?(n?n-(i%4===0?12:0):t.bass[Math.floor(i/4)]+12):combat?(n||t.bass[Math.floor(i/4)]+24):n);
 return {tempo:t.tempo+(boss?48:combat?26:0),notes,bass:t.bass,lead:boss?'triangle':t.lead,accent:t.accent,drone:t.drone,texture:t.texture,drum:boss?.16:combat?.095:0};
}
export function musicProfile(mode:string,style:number){return (mode==='explore'||mode==='combat'||mode==='boss')&&style>=4&&style<=6?style:0;}
export type DomesticCue='steamWarning'|'glassWarning'|'sparkWarning'|'kettleAttack'|'coatAttack'|'portraitAttack'|'vacuumAttack'|'lampAttack'|'domesticBoss'|'furnitureBreak';
export function enemyCue(kind:Kind):DomesticCue|undefined{
 switch(kind){case 'kettle':return 'kettleAttack';case 'coat':return 'coatAttack';case 'portrait':return 'portraitAttack';case 'vacuum':return 'vacuumAttack';case 'lamp':return 'lampAttack';case 'hollowHearth':case 'mirrorKeeper':case 'emptyHost':return 'domesticBoss';default:return undefined;}
}
export function dangerCue(kind:string):DomesticCue|undefined{return kind==='steam'?'steamWarning':kind==='glass'?'glassWarning':kind==='spark'?'sparkWarning':undefined;}
export function shouldWarn(previous:string|undefined,current:string){return current==='warning'&&previous!=='warning';}
