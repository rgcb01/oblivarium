import type Phaser from 'phaser';
export const floorStyle=(floor:number)=>Math.max(0,Math.min(5,Math.floor(floor)-1));
export function floorFrame(floor:number,kindIndex:number,variant:number){return floorStyle(floor)*28+kindIndex*4+variant;}
export function wallFrame(floor:number,variant:number){return floorStyle(floor)*4+variant;}
const accents=[0xa57578,0xb09b61,0x8675ae,0xbca17c,0x95b8c4,0xd3b878],dark=[0x513845,0x414b48,0x393247,0x463b32,0x34454e,0x423b37];
export function galleryTrim(g:Phaser.GameObjects.Graphics,floor:number,seed:number){
 const f=floorStyle(floor),c=accents[f];
 // Floor-specific inlays outside the central doorway approaches. Decorative only.
 for(const x of [76,884])for(const y of [145,515]){
  g.fillStyle(dark[f],.8);g.fillRect(x-12,y-12,24,24);
  g.lineStyle(2,c,.7);g.strokeRect(x-10,y-10,20,20);
  if(f===0){g.fillStyle(c,.65);g.fillRect(x-5,y-2,10,4);g.fillRect(x-2,y-5,4,10);}
  if(f===1){g.strokeCircle(x,y,6);g.lineBetween(x-8,y,x+8,y);g.lineBetween(x,y-8,x,y+8);}
  if(f===2){g.strokeTriangle(x,y-7,x-7,y+5,x+7,y+5);}if(f>=3){g.strokeRect(x-6,y-6,12,12);g.lineBetween(x-6,y,x+6,y);}
 }
 for(const x of [120,840]){g.fillStyle(c,.45);g.fillRect(x-12,114,24,3);g.fillRect(x-3,117,6,4);}
}
export function warningProgress(remaining:number,duration:number){return Math.max(0,Math.min(1,1-remaining/Math.max(.01,duration)));}
