import type Phaser from 'phaser';
import type {Obstacle} from './dungeon';
import {hazardState,type DomesticHazard} from './domestic';
type G=Phaser.GameObjects.Graphics;
const rect=(g:G,x:number,y:number,w:number,h:number,c:number)=>{g.fillStyle(c);g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
export function furnitureArt(g:G,o:Obstacle){
 const x=o.x-o.w/2,y=o.y-o.h/2,w=o.w,h=o.h;
 if(o.furniture==='pot'){
  g.fillStyle(0x251d24);g.fillEllipse(o.x,o.y+4,w,h-4);g.fillStyle(0x946044);g.fillEllipse(o.x,o.y+4,w-6,h-10);g.fillStyle(0xc58a5c);g.fillEllipse(o.x-3,o.y,w-12,h-14);
  g.fillStyle(0x2c2427);g.fillEllipse(o.x,o.y-h*.25,w*.62,h*.25);g.lineStyle(3,0xd0a177);g.strokeEllipse(o.x,o.y-h*.25,w*.62,h*.25);
 }else if(o.furniture==='table'){
  for(const a of [x+4,x+w-9])rect(g,a,y+17,6,h-17,0x392a27);
  rect(g,x,y,w,h*.68,0x30262a);rect(g,x+3,y+3,w-6,h*.68-6,0x986d4d);
  for(let j=10;j<h*.68-3;j+=9)rect(g,x+4,y+j,w-8,1,0x664b3b);
  rect(g,x+4,y+4,w-8,2,0xd1a17b);
 }else{
  rect(g,x,y,w,h,0x2c2525);rect(g,x+3,y+3,w-6,h-6,0x795d44);rect(g,x+6,y+6,w-12,4,0xbc9770);
  for(const a of [x+5,o.x+2]){rect(g,a,y+13,w/2-7,h-21,0x584334);rect(g,a+2,y+15,w/2-11,h-25,0x92714f);}
  rect(g,o.x-6,y+h*.55,3,4,0xd7aa65);rect(g,o.x+3,y+h*.55,3,4,0xd7aa65);
 }
 if(o.breakable&&(o.hp??4)<(o.furniture==='pot'?2:4)){g.lineStyle(2,0x3b2928);g.lineBetween(o.x-5,o.y-7,o.x+1,o.y);g.lineBetween(o.x+1,o.y,o.x-3,o.y+9);}
}
export function domesticHazardArt(g:G,h:DomesticHazard,t:number,contrast=false){
 const {x,y,radius:r}=h;
 if(h.kind==='puddle'){g.fillStyle(0x263b45,.85);g.fillEllipse(x,y,r*2,r*1.4);g.fillStyle(0x648a95,.65);g.fillEllipse(x,y,r*1.8,r*1.15);g.lineStyle(2,contrast?0xffffff:0x91c2c3,.8);g.strokeCircle(x,y,r);for(let i=0;i<3;i++)rect(g,x-18+i*12,y-8+i*5,9,2,0xc2d8d3);return;}
 if(h.kind==='spark'){const state=hazardState(h,t),c=contrast?0xffff80:state==='active'?0xffd788:0xd3b878;rect(g,x-15,y-12,30,24,0x29202c);rect(g,x-12,y-9,24,18,0x655f4f);if(h.disabled){g.lineStyle(2,0x817685);g.lineBetween(x-9,y-8,x+9,y+8);return;}if(state!=='idle'){g.fillStyle(c,state==='active'?.32:.1);g.fillCircle(x,y,r);g.lineStyle(3,c);g.strokeCircle(x,y,r);g.lineBetween(x-8,y-12,x+2,y);g.lineBetween(x+2,y,x-3,y+12);}return;}
 if(h.kind==='glass'){const state=hazardState(h,t);g.fillStyle(0x29323f,.8);g.fillCircle(x,y,r*.55);for(let i=0;i<6;i++){const a=i*Math.PI/3,xx=x+Math.cos(a)*r*.5,yy=y+Math.sin(a)*r*.5;g.fillStyle(h.disabled?0x61717d:0x95b8c4);g.fillTriangle(xx-4,yy+4,xx+5,yy+2,xx,yy-9);}if(!h.disabled&&state!=='idle'){const c=contrast?0xffff80:state==='warning'?0xe8c477:0xef9272;g.fillStyle(c,state==='active'?.3:.1);g.fillCircle(x,y,r);g.lineStyle(3,c);g.strokeCircle(x,y,r);}return;}
 rect(g,x-15,y-11,30,22,0x312b2b);rect(g,x-12,y-8,24,16,0x766a5d);for(let i=0;i<4;i++)rect(g,x-9+i*6,y-6,3,12,0x332c2e);
 if(h.disabled){g.lineStyle(3,0xc7b8a4);g.lineBetween(x-10,y-8,x+10,y+8);g.lineBetween(x+10,y-8,x-10,y+8);return;}
 const state=hazardState(h,t);
 if(state==='warning'){g.lineStyle(3,0xffc05c,.95);g.strokeCircle(x,y,r);for(let i=0;i<8;i++){const a=i*Math.PI/4;rect(g,x+Math.cos(a)*r-2,y+Math.sin(a)*r-2,4,4,0xffc05c);}}
 if(state==='active'){g.fillStyle(0xc3d9d9,.45);g.fillCircle(x,y,r);g.lineStyle(3,contrast?0xffffff:0xef9272,1);g.strokeCircle(x,y,r);for(let i=0;i<5;i++){g.fillStyle(0xe4efec,.32);g.fillEllipse(x+Math.cos(i*2.4)*r*.4,y+Math.sin(i*2.4)*r*.4,25,19);}}
}
