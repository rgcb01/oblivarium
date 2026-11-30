import type {Obstacle} from './dungeon';
import type {GeometryRoom} from './floorGeometry';
export type ArenaOffsets={left:number;right:number;top:number;bottom:number;void?:{x:number;y:number;w:number;h:number};};
export const standardArena:ArenaOffsets={left:0,right:0,top:0,bottom:0};
export function arenaOffsets(g?:GeometryRoom):ArenaOffsets{
 if(!g)return standardArena;
 const dx=(g.anchor.x-g.origin.x)*780,dy=(g.anchor.y-g.origin.y)*420;
 const a:ArenaOffsets={left:-dx||0,right:g.width-780-dx,top:-dy||0,bottom:g.height-420-dy};
 if(g.shape==='L'){const cells=new Set(g.cells.map(c=>c.x+','+c.y));for(let y=0;y<2;y++)for(let x=0;x<2;x++)if(!cells.has((g.origin.x+x)+','+(g.origin.y+y))){const ox=a.left+x*780,oy=a.top+y*420;const left=x===0?20+a.left:90+ox,right=x===1?940+a.right:870+ox,top=y===0?72+a.top:120+oy,bottom=y===1?592+a.bottom:540+oy;a.void={x:(left+right)/2,y:(top+bottom)/2,w:right-left,h:bottom-top};}}
 return a;
}
export function clampArena(x:number,y:number,a:ArenaOffsets=standardArena,margin=0){
 return {x:Math.max(55+a.left+margin,Math.min(905+a.right-margin,x)),y:Math.max(95+a.top+margin,Math.min(565+a.bottom-margin,y))};
}
export function cameraScroll(x:number,y:number,a:ArenaOffsets){
 return {x:Math.max(a.left,Math.min(a.right,x-480)),y:Math.max(a.top,Math.min(a.bottom,y-330))};
}
export function arenaCenter(a:ArenaOffsets){return {x:480+(a.left+a.right)/2,y:330+(a.top+a.bottom)/2};}
export function arenaCells(a:ArenaOffsets){const cells:{x:number;y:number}[]=[];for(let y=a.top;y<=a.bottom;y+=420)for(let x=a.left;x<=a.right;x+=780){if(a.void&&480+x>a.void.x-a.void.w/2&&480+x<a.void.x+a.void.w/2&&330+y>a.void.y-a.void.h/2&&330+y<a.void.y+a.void.h/2)continue;cells.push({x:x||0,y:y||0});}return cells;}

export function arenaWalls(a:ArenaOffsets):Obstacle[]{return a.void?[{...a.void,breakable:false}]:[];}
export function inVoid(a:ArenaOffsets,x:number,y:number,margin=0){const v=a.void;return !!v&&Math.abs(x-v.x)<v.w/2+margin&&Math.abs(y-v.y)<v.h/2+margin;}
export function arenaWaypoint(a:ArenaOffsets,x:number,y:number,tx:number,ty:number){
 if(!a.void)return {x:tx,y:ty};
 const steps=Math.ceil(Math.hypot(tx-x,ty-y)/24);let obstructed=false;for(let i=1;i<steps;i++)if(inVoid(a,x+(tx-x)*i/steps,y+(ty-y)*i/steps,22)){obstructed=true;break;}
 if(!obstructed)return {x:tx,y:ty};
 const cells=arenaCells(a),elbow=cells.find(c=>cells.filter(n=>Math.abs(n.x-c.x)+Math.abs(n.y-c.y)===780&&n.y===c.y||Math.abs(n.y-c.y)===420&&n.x===c.x).length===2);
 return elbow?{x:elbow.x+480,y:elbow.y+330}:{x:tx,y:ty};
}
