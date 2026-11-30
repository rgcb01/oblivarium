import {arenaOffsets,inVoid} from './arena';
import {opposite,portState,type GeometryRoom,type FloorGeometry,type Port,type Side} from './floorGeometry';
import {connected,roomKey,type Room} from './dungeon';
export type LiveDoor={id:string;to:Room;side:Side;x:number;y:number;dx:number;dy:number;arrival:{x:number;y:number};locked:boolean};
export const normals:Record<Side,[number,number]>={west:[-1,0],east:[1,0],north:[0,-1],south:[0,1]};
export function doorPlane(g:GeometryRoom,p:Port){
 const a=arenaOffsets(g),ox=(p.cell.x-g.anchor.x)*780,oy=(p.cell.y-g.anchor.y)*420,[dx,dy]=normals[p.side];
 let x=480+ox,y=330+oy;
 if(dx)x=dx<0?55+a.left:905+a.right;
 if(dy)y=dy<0?95+a.top:565+a.bottom;
 // A concave wall bounds the missing quadrant, not the outer bounding box.
 if(a.void){const v=a.void;if(dx&&Math.abs(y-v.y)<v.h/2&&Math.sign(v.x-(480+ox))===dx)x=v.x-dx*v.w/2;if(dy&&Math.abs(x-v.x)<v.w/2&&Math.sign(v.y-(330+oy))===dy)y=v.y-dy*v.h/2;}
 return {x,y,dx,dy};
}
export function doorArrival(g:GeometryRoom,p:Port){const d=doorPlane(g,p);return {x:d.x-d.dx*25,y:d.y-d.dy*25};}
export function liveDoors(rooms:readonly Room[],room:Room,plan?:FloorGeometry):LiveDoor[]{
 const g=plan?.rooms.find(g=>g.id===roomKey(room));
 if(g&&plan)return g.ports.flatMap(p=>{const to=rooms.find(r=>roomKey(r)===p.to),other=plan.rooms.find(n=>n.id===p.to),reverse=other?.ports.find(n=>n.to===g.id&&n.side===opposite[p.side]);if(!to||!other||!reverse||to.hidden||portState(rooms,g,p)==='hidden')return [];return [{id:p.id,to,side:p.side,...doorPlane(g,p),arrival:doorArrival(other,reverse),locked:!!to.locked}];});
 return (Object.keys(normals) as Side[]).flatMap(side=>{const [dx,dy]=normals[side],to=rooms.find(r=>r.x===room.x+dx&&r.y===room.y+dy&&connected(room,r));if(!to||to.hidden)return [];return [{id:side,to,side,dx,dy,x:dx<0?55:dx>0?905:480,y:dy<0?95:dy>0?565:330,arrival:{x:dx<0?880:dx>0?80:480,y:dy<0?540:dy>0?120:330},locked:!!to.locked}];});
}
export function doorHit(d:LiveDoor,x:number,y:number,mx:number,my:number){
 const along=(x-d.x)*d.dx+(y-d.y)*d.dy,across=(x-d.x)*d.dy-(y-d.y)*d.dx;
 return mx*d.dx+my*d.dy>0&&along>=-22&&along<=24&&Math.abs(across)<50;
}
