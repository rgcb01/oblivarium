import type {GeometryRoom} from './floorGeometry';
export type ArenaOffsets={left:number;right:number;top:number;bottom:number};
export const standardArena:ArenaOffsets={left:0,right:0,top:0,bottom:0};
export function arenaOffsets(g?:GeometryRoom):ArenaOffsets{
 if(!g)return standardArena;
 const dx=(g.anchor.x-g.origin.x)*780,dy=(g.anchor.y-g.origin.y)*420;
 return {left:-dx,right:g.width-780-dx,top:-dy,bottom:g.height-420-dy};
}
export function clampArena(x:number,y:number,a:ArenaOffsets=standardArena,margin=0){
 return {x:Math.max(55+a.left+margin,Math.min(905+a.right-margin,x)),y:Math.max(95+a.top+margin,Math.min(565+a.bottom-margin,y))};
}
export function cameraScroll(x:number,y:number,a:ArenaOffsets){
 return {x:Math.max(a.left,Math.min(a.right,x-480)),y:Math.max(a.top,Math.min(a.bottom,y-330))};
}
export function arenaCenter(a:ArenaOffsets){return {x:480+(a.left+a.right)/2,y:330+(a.top+a.bottom)/2};}
export function arenaCells(a:ArenaOffsets){const cells:{x:number;y:number}[]=[];for(let y=a.top;y<=a.bottom;y+=420)for(let x=a.left;x<=a.right;x+=780)cells.push({x,y});return cells;}
