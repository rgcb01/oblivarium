import type Phaser from 'phaser';
import type {BossArena,ArenaZone} from './bossArena';
import {arenaZones,arenaStatus,WARNING_START,ACTIVE_START} from './bossArena';
type G=Phaser.GameObjects.Graphics;
const palette={nurseryWarden:0xb77d88,clockworkKing:0xc39a5c,lastFriend:0xa58abf,hollowHearth:0xc47750,mirrorKeeper:0x95b8c4,emptyHost:0xd3b878};
export function bossArenaFloor(g:G,a:BossArena){
 const c=palette[a.kind];g.lineStyle(2,c,.5);g.strokeRect(112,140,736,380);g.strokeRect(118,146,724,368);
 if(a.kind==='nurseryWarden'){
  for(const [x,y] of [[250,210],[710,210],[250,450],[710,450]]){g.fillStyle(0x513845,.65);g.fillRect(x-34,y-34,68,68);g.lineStyle(2,c,.7);g.strokeRect(x-32,y-32,64,64);}
  for(let i=0;i<5;i++){g.fillStyle(c,.4);g.fillRect(430+i*20,180,12,12);}
 }else if(a.kind==='clockworkKing'){
  g.lineStyle(2,c,.55);g.strokeCircle(480,330,145);g.strokeCircle(480,330,138);
  for(let i=0;i<12;i++){const r=i*Math.PI/6;g.lineBetween(480+Math.cos(r)*126,330+Math.sin(r)*126,480+Math.cos(r)*140,330+Math.sin(r)*140);}
 }else if(a.kind==='lastFriend'){
  for(const x of [170,790]){g.fillStyle(0x302633,.65);g.fillRect(x-25,170,50,320);g.lineStyle(2,c,.4);g.strokeRect(x-25,170,50,320);}
  g.strokeCircle(480,330,120);g.strokeCircle(480,330,126);
 }else if(a.kind==='emptyHost'){
  for(const x of [310,650])for(const y of [220,440]){g.fillStyle(0x423b37,.8);g.fillRect(x-24,y-20,48,40);g.lineStyle(2,c,.7);g.strokeRect(x-24,y-20,48,40);g.lineBetween(x-10,y-12,x+4,y);g.lineBetween(x+4,y,x-4,y+12);}g.lineStyle(2,c,.4);g.strokeCircle(480,330,105);
 }else if(a.kind==='mirrorKeeper'){
  for(const x of [280,680])for(const y of [220,440]){g.fillStyle(0x29323f,.8);g.fillRect(x-22,y-26,44,52);g.lineStyle(3,c,.8);g.strokeRect(x-22,y-26,44,52);g.lineBetween(x-14,y+18,x+14,y-18);}
 }else{
  for(const x of [240,720])for(const y of [210,450]){g.fillStyle(0x29202c);g.fillRect(x-20,y-20,40,40);g.lineStyle(2,c,.7);g.strokeRect(x-20,y-20,40,40);for(let i=-12;i<=12;i+=6)g.lineBetween(x+i,y-14,x+i,y+14);}
 }
}
function outline(g:G,z:ArenaZone,c:number,alpha:number,width:number){g.lineStyle(width,c,alpha);if(z.w!==undefined&&z.h!==undefined)g.strokeRect(z.x-z.w/2,z.y-z.h/2,z.w,z.h);else g.strokeCircle(z.x,z.y,z.radius);}
function fill(g:G,z:ArenaZone,c:number,alpha:number){g.fillStyle(c,alpha);if(z.w!==undefined&&z.h!==undefined)g.fillRect(z.x-z.w/2,z.y-z.h/2,z.w,z.h);else g.fillCircle(z.x,z.y,z.radius);}
export function bossArenaHazards(g:G,a:BossArena,cleared:boolean,highContrast:boolean){
 if(cleared)return;const status=arenaStatus(a),active=status==='active',warning=status==='warning';
 for(const z of arenaZones(a)){
  if(z.kind==='gear'){g.lineStyle(2,0x817685,.7);g.strokeCircle(z.x,z.y,22);for(let i=0;i<8;i++){const angle=i*Math.PI/4;g.lineBetween(z.x+Math.cos(angle)*18,z.y+Math.sin(angle)*18,z.x+Math.cos(angle)*25,z.y+Math.sin(angle)*25);}}
  if(!warning&&!active)continue;
  const c=highContrast?0xffff80:active?0xe46b65:0xe8c477;
  fill(g,z,c,active?.37:.12);outline(g,z,c,.95,active?4:3);
  if(warning){const p=Math.max(0,Math.min(1,(a.elapsed-WARNING_START)/(ACTIVE_START-WARNING_START)));g.fillStyle(c,.95);g.fillRect(z.x-18,z.y-3,36*p,6);g.lineStyle(1,c,.8);g.strokeRect(z.x-18,z.y-3,36,6);}
  if(active&&z.kind==='steam'){g.fillStyle(0xe0e8e5,.35);for(let i=0;i<5;i++)g.fillCircle(z.x+(i-2)*12,z.y-Math.sin(i)*12,12);}
  if(active&&z.kind==='fracture'){g.lineStyle(3,0xffc9d0,.8);g.lineBetween(z.x-245,z.y,z.x+245,z.y);}
  if(active&&z.kind==='spark'){g.lineStyle(4,0xffe2a3,.9);g.lineBetween(z.x-12,z.y-25,z.x+8,z.y);g.lineBetween(z.x+8,z.y,z.x-5,z.y+25);}
  if(active&&z.kind==='glass'){g.fillStyle(0xd8eef3,.8);for(let i=0;i<6;i++){const a=i*Math.PI/3,x=z.x+Math.cos(a)*25,y=z.y+Math.sin(a)*25;g.fillTriangle(x-5,y+6,x+5,y+6,x,y-10);}}
  if(active&&z.kind==='gear'){g.lineStyle(3,c,.9);g.strokeCircle(z.x,z.y,32);}
 }
}
