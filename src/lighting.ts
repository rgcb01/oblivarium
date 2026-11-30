import {standardArena,type ArenaOffsets} from './arena';
import type Phaser from 'phaser';
import type {Obstacle,Room} from './dungeon';
import {domesticLight,type Atmosphere} from './atmosphere';
import type {Effect} from './combatArt';
export type Light={x:number;y:number;radius:number;power:number;color:number};
export function collectLights(room:Room,atmosphere:Atmosphere,x:number,y:number,t:number,effects:readonly Effect[],reward:boolean):Light[]{
 const lights:Light[]=[{x,y,radius:155,power:.7,color:0xe6d8b7}];
 for(const l of atmosphere.lamps)lights.push({x:l.x,y:l.y+22,radius:180,power:.72+Math.sin(t/160+l.x)*.05,color:domesticLight(atmosphere.style??1)});
 for(const f of room.fires??[])if(f.hp>0)lights.push({x:f.x,y:f.y-8,radius:135+Math.sin(t/130+f.x)*5,power:.85,color:0xf1a35b});
 if(reward)lights.push({x:480,y:318,radius:105,power:.55,color:room.kind==='shop'?0x79a58e:0xd7aa65});
 for(const e of effects.slice(-8)){const k=Math.max(0,1-(t-e.at)/e.duration);if(k>0)lights.push({x:e.x,y:e.y,radius:Math.max(45,Math.min(180,e.radius*1.4)),power:k*.8,color:e.color});}
 return lights.slice(0,24);
}
// Segment vs axis-aligned obstacle, excluding the target's own surface.
export function occluded(l:Light,x:number,y:number,obstacles:readonly Obstacle[]){
 const dx=x-l.x,dy=y-l.y;
 for(const o of obstacles){if(o.destroyed)continue;const left=o.x-o.w/2,right=o.x+o.w/2,top=o.y-o.h/2,bottom=o.y+o.h/2;
 if((l.x>=left&&l.x<=right&&l.y>=top&&l.y<=bottom)||(x>=left&&x<=right&&y>=top&&y<=bottom))continue;
 let lo=0,hi=1;
 for(const [p,d,a,b] of [[l.x,dx,left,right],[l.y,dy,top,bottom]]){if(Math.abs(d)<.0001){if(p<a||p>b){lo=2;break;}}else{const u=(a-p)/d,v=(b-p)/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));}}
 if(lo<=hi&&lo<.98&&hi>0)return true;
 }
 return false;
}
export function sampleLight(x:number,y:number,lights:readonly Light[],obstacles:readonly Obstacle[]){
 let illumination=0,red=0,green=0,blue=0;
 for(const l of lights){const dx=x-l.x,dy=y-l.y,d2=(dx*dx+dy*dy)/(l.radius*l.radius);if(d2>=1)continue;const k=(1-d2)**2*l.power*(occluded(l,x,y,obstacles)?.15:1);illumination+=k;red+=(l.color>>>16&255)*k;green+=(l.color>>>8&255)*k;blue+=(l.color&255)*k;}
 const weight=Math.max(.001,illumination);
 return {illumination:Math.min(1,illumination),color:(Math.round(red/weight)<<16)|(Math.round(green/weight)<<8)|Math.round(blue/weight)};
}
export function lightingArt(g:Phaser.GameObjects.Graphics,kind:Room['kind'],lights:readonly Light[],obstacles:readonly Obstacle[],arena:ArenaOffsets=standardArena){
 const ambient=kind==='secret'?.40:kind==='boss'?.32:kind==='treasure'||kind==='shop'?.18:.26;
 const step=20;
 for(let y=80+arena.top;y<580+arena.bottom;y+=step)for(let x=20+arena.left;x<940+arena.right;x+=step){
 const cx=x+step/2,cy=y+step/2,s=sampleLight(cx,cy,lights,obstacles);
 const edge=Math.max(0,1-Math.min(cx-20-arena.left,940+arena.right-cx,cy-80-arena.top,580+arena.bottom-cy)/100);
 const alpha=Math.min(.48,(ambient+edge*.10)*(1-s.illumination*.88));
 g.fillStyle(0x161321,alpha);g.fillRect(x,y,step,step);
 if(s.illumination>.035){g.fillStyle(s.color,s.illumination*.085);g.fillRect(x,y,step,step);}
 }
}
