import type Phaser from 'phaser';
import type {Room} from './dungeon';
import {specialActions} from './specialRooms';
type G=Phaser.GameObjects.Graphics;
export function specialStationArt(g:G,room:Room,actions:ReturnType<typeof specialActions>,t:number){
 const c=room.kind==='exchange'?0x79aeb2:room.kind==='restoration'?0x9ab38a:room.kind==='donation'?0xd1b66e:room.kind==='shrine'?0xc27f98:room.kind==='quarantine'?0xd37b62:room.kind==='curator'?0x8cb4d2:room.kind==='vault'?0x97b5ae:room.kind==='broken'?0xda927f:0xc28e63;
 g.lineStyle(2,c,.35);g.strokeRect(330,245,300,170);
 if((room.kind==='trial'||room.kind==='quarantine'||room.kind==='broken')&&room.special?.wave!==0){g.strokeCircle(480,330,125);if(room.kind==='broken'){g.lineStyle(2,c,.6);for(let i=0;i<4;i++){const a=i*Math.PI/2;g.lineBetween(480+Math.cos(a)*92,330+Math.sin(a)*92,480+Math.cos(a+.28)*145,330+Math.sin(a+.28)*145);}}for(let i=0;i<8;i++){const a=i*Math.PI/4;g.fillStyle(c,.5);g.fillRect(480+Math.cos(a)*125-3,330+Math.sin(a)*125-3,6,6);}return;}
 const stations=room.kind==='vault'?[360,480,600]:room.kind==='exchange'||room.kind==='shrine'||room.kind==='curator'?[400,560]:[480];
 const symbol=(x:number,y:number,n:number)=>{if(n===0)g.fillCircle(x,y,8);else if(n===1)g.fillRect(x-8,y-8,16,16);else g.fillTriangle(x,y-10,x-9,y+8,x+9,y+8);};
 if(room.kind==='vault'){const seq=room.special?.sequence??[0,1,2,0];seq.forEach((n,i)=>{const x=426+i*36;g.fillStyle(0x29202c);g.fillRect(x-14,206,28,28);g.fillStyle(i<(room.special?.progress??0)?0xe8c477:c);symbol(x,220,n);});}
 stations.forEach((x,i)=>{
  const y=330,active=!!actions[i]?.available;
  g.fillStyle(0x29202c);g.fillRect(x-32,y-28,64,58);g.fillStyle(0x513845);g.fillRect(x-28,y-24,56,48);
  g.fillStyle(c,active?.85:.28);g.fillRect(x-25,y-21,50,4);g.fillRect(x-25,y+20,50,3);
  g.fillStyle(0x211b29);g.fillRect(x-19,y-15,38,30);
  g.fillStyle(c,active?.9:.35);
  if(room.kind==='restoration'){g.fillRect(x-4,y-11,8,22);g.fillRect(x-11,y-4,22,8);}
  else if(room.kind==='donation'){g.fillCircle(x,y,11);g.fillStyle(0x211b29);g.fillRect(x-1,y-7,2,14);g.fillStyle(c);for(let j=0;j<(room.special?.donated??0);j++)g.fillRect(x-22+j*5,y+25,3,5);}
  else if(room.kind==='shrine'){g.fillTriangle(x,y-13,x-12,y+8,x+12,y+8);g.fillStyle(0x211b29);g.fillCircle(x,y,4);}
  else if(room.kind==='vault'){symbol(x,y,i);}
  else if(room.kind==='curator'){g.fillRect(x-10,y-12,20,24);g.fillStyle(0x211b29);for(let j=0;j<3;j++)g.fillRect(x-6,y-7+j*6,12,2);}
  else if(room.kind==='exchange'){g.fillRect(x-12,y-6,24,4);g.fillTriangle(x+12,y-10,x+19,y-4,x+12,y+2);g.fillRect(x-12,y+5,24,4);g.fillTriangle(x-12,y+1,x-19,y+7,x-12,y+13);}
  else {g.fillTriangle(x,y-12,x-12,y+10,x+12,y+10);g.fillStyle(0x211b29);g.fillRect(x-1,y-4,2,9);}
  if(active){g.lineStyle(2,c,.5+.25*Math.sin(t/200));g.strokeRect(x-35,y-31,70,64);}
 });
}
