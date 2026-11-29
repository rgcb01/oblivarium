import type Phaser from 'phaser';
import type {Room} from './dungeon';
type G=Phaser.GameObjects.Graphics;
type Point={x:number;y:number};
export type Atmosphere={rugs:Point[];stains:Point[];lamps:Point[];dust:{x:number;y:number;speed:number;phase:number}[];webs:Point[]};
const random=(seed:number)=>{let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};};
export function makeAtmosphere(seed:number,kind:Room['kind']):Atmosphere{
 const rng=random(seed),rugs:Point[]=[],stains:Point[]=[],lamps:Point[]=[{x:170,y:96},{x:790,y:96}],webs:Point[]=[];
 if(kind==='start'||kind==='shop'||kind==='treasure')rugs.push({x:480,y:330});
 else if(rng()<.7)rugs.push({x:rng()<.5?210:750,y:330});
 for(let i=0;i<12;i++)stains.push({x:90+Math.floor(rng()*390)*2,y:120+Math.floor(rng()*210)*2});
 for(const x of [72,888])for(const y of [110,550])if(rng()<.8)webs.push({x,y});
 const dust=Array.from({length:20},()=>({x:80+rng()*800,y:110+rng()*440,speed:3+rng()*8,phase:rng()*Math.PI*2}));
 return {rugs,stains,lamps,dust,webs};
}
function p(g:G,x:number,y:number,w:number,h:number,c:number,a=1){g.fillStyle(c,a);g.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,w,h);}
export function floorDetails(g:G,a:Atmosphere){
 for(const s of a.stains){p(g,s.x-8,s.y,16,4,0x29202c,.23);p(g,s.x-4,s.y-4,10,12,0x29202c,.16);p(g,s.x+8,s.y+4,4,2,0x29202c,.2);}
 for(const r of a.rugs){const x=r.x-74,y=r.y-44;p(g,x,y,148,88,0x29202c);p(g,x+4,y+4,140,80,0x69505d);p(g,x+10,y+10,128,68,0x513845);p(g,x+14,y+14,120,60,0x654652);for(let i=0;i<5;i++){const xx=x+24+i*24;p(g,xx,y+28,8,4,0x96746d);p(g,xx-4,y+32,16,8,0x96746d);p(g,xx,y+40,8,4,0x96746d);}for(let i=8;i<140;i+=8){p(g,x+i,y-4,2,4,0x95736a);p(g,x+i,y+88,2,4,0x95736a);}p(g,x+16,y+62,16,2,0x40313e);p(g,x+122,y+18,8,4,0x40313e);}
}
export function ambientArt(g:G,a:Atmosphere,t:number){
 for(const l of a.lamps){
 const flicker=Math.floor(t/140+l.x)%3;
 // Nested stepped pools of warm light, below actors and pickups.
 for(let i=0;i<5;i++){const w=164-i*28,h=116-i*20;p(g,l.x-w/2,l.y+6,w,h,0xd7aa65,.015+i*.008);}
 p(g,l.x-8,l.y-16,16,18,0x29202c);p(g,l.x-6,l.y-14,12,12,0x987050);p(g,l.x-4,l.y-12,8,8,0x69505d);p(g,l.x-2,l.y-14-flicker*2,4,8+flicker*2,0xd7aa65);p(g,l.x,l.y-10,2,4,0xf1dfc3);
 }
 for(const w of a.webs){const sx=w.x<480?1:-1,sy=w.y<330?1:-1;for(let i=0;i<8;i++){p(g,w.x+sx*i*4,w.y+sy*i*4,2,2,0xb4a3a4,.35);p(g,w.x+sx*i*4,w.y,4,2,0xb4a3a4,.3);p(g,w.x,w.y+sy*i*4,2,4,0xb4a3a4,.3);}for(let i=1;i<7;i++){p(g,w.x+sx*i*4,w.y+sy*(7-i)*4,4,2,0xb4a3a4,.24);}}
 for(const d of a.dust){const y=110+((d.y-110+t*d.speed/1000)%440),x=d.x+Math.sin(t/1800+d.phase)*12;p(g,x,y,2,2,0xd0b39c,.10+.10*(1+Math.sin(t/900+d.phase)));}
}
