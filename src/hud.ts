import type {FloorGeometry} from './floorGeometry';
import type Phaser from 'phaser';
import {connected,roomKey,type Room} from './dungeon';
import type {Attack} from './items';
type G=Phaser.GameObjects.Graphics;
const ink=0x29202c,gold=0xd7aa65;
const p=(g:G,x:number,y:number,w:number,h:number,c:number)=>{g.fillStyle(c);g.fillRect(Math.round(x),Math.round(y),w,h);};
const icons={heart:['.11.11.','1111111','1111111','.11111.','..111..','...1...'],key:['.111...','11.11..','11.11..','.111...','..11...','..1111.','..11...'],coin:['.111.','11111','11.11','11.11','11111','.111.'],bomb:['...11..','..1....','.1111..','111111.','111111.','.1111..'],damage:['....1','...11','..11.','111..','.1...'],rate:['..1..','.11..','11111','..11.','..1..'],speed:['1....','.11..','..111','.11..','1....']};
function icon(g:G,id:keyof typeof icons,x:number,y:number,c:number,scale=2){const rows=icons[id];rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')p(g,x+i*scale,y+j*scale,scale,scale,c);}));}
export function visibleMap(rooms:readonly Room[],current:Room,geometry?:FloorGeometry){
 const explored=rooms.filter(r=>!r.hidden&&(r.visited||r===current));
 return rooms.filter(r=>!r.hidden&&(explored.includes(r)||explored.some(e=>connected(e,r)||geometry?.rooms.find(g=>g.id===roomKey(e))?.ports.some(p=>!p.secret&&p.to===roomKey(r)))));
}
export function mapLayout(rooms:readonly Room[],current:Room,geometry?:FloorGeometry){const visible=visibleMap(rooms,current,geometry),cells=visible.flatMap(r=>geometry?.rooms.find(g=>g.id===roomKey(r))?.cells??[r]);const minX=Math.min(...cells.map(r=>r.x)),maxX=Math.max(...cells.map(r=>r.x)),minY=Math.min(...cells.map(r=>r.y)),maxY=Math.max(...cells.map(r=>r.y));const step=Math.min(14,Math.floor(132/(maxX-minX+1)),Math.floor(64/(maxY-minY+1)));return {visible,step,x:870-(minX+maxX)*step/2,y:36-(minY+maxY)*step/2};}
const roomColor:Record<Room['kind'],number>={start:0xb08a64,combat:0x827366,treasure:gold,shop:0x79a58e,boss:0xa35065,secret:0x77688a,puzzle:0xa58abf,exchange:0x79aeb2,restoration:0x9ab38a,trial:0xc28e63,archive:0xb5a2cc,donation:0xd1b66e,shrine:0xc27f98,quarantine:0xd37b62,curator:0x8cb4d2,vault:0x97b5ae,broken:0xda927f,corridor:0x7793b1};
export function hudArt(g:G,hp:number,rooms:readonly Room[],current:Room,geometry?:FloorGeometry){
 p(g,0,0,960,72,0x211b29);p(g,0,590,960,50,0x211b29);
 p(g,16,68,928,2,0x513845);p(g,16,592,928,2,0x513845);
 for(let i=0;i<6;i++){icon(g,'heart',18+i*22,12,i<hp?0xc45c77:0x51404d,3);if(i<hp)p(g,21+i*22,15,3,3,0xf2a0a5);}
 icon(g,'key',20,42,gold);icon(g,'coin',90,42,gold);icon(g,'bomb',160,42,0xb4a3a4);
 icon(g,'damage',20,607,0xd69a91);icon(g,'rate',127,607,0xe8c477);icon(g,'speed',242,607,0x83cde0);
 const m=mapLayout(rooms,current,geometry),size=Math.max(3,m.step-3);
 for(const r of m.visible){const x=m.x+r.x*m.step,y=m.y+r.y*m.step;for(const n of m.visible)if(connected(r,n)&&((n.x===r.x+1&&n.y===r.y)||(n.y===r.y+1&&n.x===r.x))){p(g,x,y,n.x===r.x?2:m.step,n.y===r.y?2:m.step,0x69505d);}}
 if(geometry)for(const r of m.visible){const geo=geometry.rooms.find(q=>q.id===roomKey(r));for(const port of geo?.ports??[]){if(port.secret||!m.visible.some(n=>roomKey(n)===port.to))continue;const other=geometry.rooms.find(q=>q.id===port.to),reverse=other?.ports.find(p=>p.to===geo!.id);if(!reverse)continue;const x=m.x+port.cell.x*m.step,y=m.y+port.cell.y*m.step,xx=m.x+reverse.cell.x*m.step,yy=m.y+reverse.cell.y*m.step;g.lineStyle(2,0x69505d);g.lineBetween(x,y,xx,yy);}}
 for(const r of m.visible){const shape=geometry?.rooms.find(g=>g.id===roomKey(r)),origin=shape?.origin??r,w=(shape?shape.width/780:1)*m.step-3,h=(shape?shape.height/420:1)*m.step-3;const x=m.x+origin.x*m.step-size/2,y=m.y+origin.y*m.step-size/2;const seen=r.visited||r===current;const color=seen||r.kind!=='combat'&&r.kind!=='start'?roomColor[r.kind]:0x3d3444;if(shape?.shape==='L'){for(const c of shape.cells){const cx=m.x+c.x*m.step-size/2,cy=m.y+c.y*m.step-size/2;p(g,cx,cy,size,size,color);if(r===current){g.lineStyle(1,0xffefc3);g.strokeRect(cx-1,cy-1,size+2,size+2);}}}else{p(g,x,y,Math.max(size,w),Math.max(size,h),color);if(r===current){g.lineStyle(1,0xffefc3);g.strokeRect(Math.round(x)-1,Math.round(y)-1,Math.max(size,w)+2,Math.max(size,h)+2);}}if(r.cleared&&seen&&size>=6)p(g,x+2,y+2,2,2,0xe6d8b7);if(r.locked&&size>=6)p(g,x+size-3,y+1,2,3,gold);}
}
export function statText(a:Attack){return [a.damage.toFixed(1),(1000/a.cooldown).toFixed(1)+'/s',Math.round(a.speed).toString()];}
