import type Phaser from 'phaser';
import type {Room} from './dungeon';
import {shopPositions,shopActions,shopNames} from './shop';
import type {Wallet} from './economy';
type G=Phaser.GameObjects.Graphics;
const ink=0x29202c,gold=0xd7aa65,wood=0x987050;
export function shopFloor(g:G,room:Room){
 const s=room.shop;if(!s)return;const color=s.kind==='kiosk'?0xb08a64:s.kind==='supply'?0x79a58e:0xbca5d5;
 for(const p of shopPositions(s.kind)){g.fillStyle(ink,.7);g.fillRect(p.x-44,p.y-38,88,76);g.lineStyle(2,color,.65);g.strokeRect(p.x-44,p.y-38,88,76);g.fillStyle(wood);g.fillRect(p.x-40,p.y-34,80,4);}
 // Distinct merchant silhouettes at a counter, away from all doorway approaches.
 g.fillStyle(ink);g.fillRect(410,142,140,76);g.fillStyle(0x513845);g.fillRect(416,148,128,64);g.fillStyle(color);g.fillRect(416,148,128,5);
 g.fillStyle(0x69505d);g.fillCircle(480,170,s.kind==='emporium'?20:16);g.fillStyle(0xe6d8b7);g.fillRect(470,165,20,16);g.fillStyle(ink);g.fillRect(473,168,4,4);g.fillRect(483,168,4,4);
 g.fillStyle(color);if(s.kind==='kiosk')g.fillRect(462,151,36,7);else if(s.kind==='supply')g.fillTriangle(480,145,462,162,498,162);else{g.fillRect(465,143,30,16);g.fillRect(458,157,44,5);}
 g.fillStyle(wood);g.fillRect(410,190,140,22);g.fillStyle(gold);g.fillRect(416,192,128,3);
 for(const x of [300,660]){g.fillStyle(ink);g.fillRect(x-30,435,60,60);g.fillStyle(0x51404d);g.fillRect(x-26,439,52,52);g.fillStyle(color);g.fillRect(x-22,443,44,6);}
}
export function shopMachines(g:G,room:Room,w:Wallet){
 for(const a of shopActions(room,w)){const c=a.available?gold:0x817685;g.lineStyle(2,c,.8);g.strokeRect(a.x-22,a.y-15,44,32);g.fillStyle(c);if(a.id==='restock'){g.strokeCircle(a.x,a.y,10);g.fillTriangle(a.x+10,a.y-2,a.x+10,a.y+8,a.x+2,a.y+4);}else{g.fillRect(a.x-10,a.y-6,20,5);g.fillCircle(a.x,a.y+8,4);}}
}
