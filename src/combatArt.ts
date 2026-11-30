import type Phaser from 'phaser';
import type {Attack} from './items';
import type {Shot} from './projectiles';
type G=Phaser.GameObjects.Graphics;
export type Effect={kind:'blast'|'spark'|'death'|'transform'|'gravity'|'chain'|'muzzle'|'impact';x:number;y:number;at:number;duration:number;radius:number;color:number;tx?:number;ty?:number};
export function projectileTraits(a:Attack){return {needle:a.pierce>0,crystal:a.bounces>0,homing:a.homing>0,charged:a.splashRadius>0,explosive:a.blast>0,gravity:a.gravity>0,split:a.split>0,wave:a.wave>0};}
const p=(g:G,x:number,y:number,w:number,h:number,c:number,a=1)=>{g.fillStyle(c,a);g.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,w,h);};
function ring(g:G,x:number,y:number,r:number,c:number,a:number,steps=24){for(let i=0;i<steps;i++){const q=i*Math.PI*2/steps;p(g,x+Math.cos(q)*r-2,y+Math.sin(q)*r-2,4,4,c,a);}}
export function shotArt(g:G,s:Shot,t:number,lowEffects=false){
 const a=s.attack,v=projectileTraits(a),ang=Math.atan2(s.vy,s.vx),dx=Math.cos(ang),dy=Math.sin(ang);
 const size=Math.min(15,4+Math.floor(Math.sqrt(a.damage))+Math.round(a.size*4));
 for(let i=lowEffects?0:3;i>=1;i--)p(g,s.x-dx*i*5-2,s.y-dy*i*5-2,4,4,a.color,.13*(4-i));
 p(g,s.x-size-2,s.y-size,2*size+4,2*size,0x29202c);
 p(g,s.x-size,s.y-size-2,size*2,size*2+4,0x29202c);
 p(g,s.x-size,s.y-size,size*2,size*2,a.color);
 p(g,s.x-size+2,s.y-size+2,4,4,0xf1dfc3);
 if(lowEffects)return;
 if(v.needle)for(let i=0;i<5;i++)p(g,s.x+dx*i*3-2,s.y+dy*i*3-2,4,4,i%2?a.color:0xf1dfc3);
 if(v.crystal){p(g,s.x-2,s.y-size-4,4,4,0xbca5d5);p(g,s.x-2,s.y+size,4,4,0xbca5d5);}
 if(v.homing)ring(g,s.x,s.y,9,0xbca5d5,.8,6);
 if(v.charged)for(let i=0;i<4;i++){const q=t/80+i*Math.PI/2;p(g,s.x+Math.cos(q)*10,s.y+Math.sin(q)*10,2,4,0x8deaff);}
 if(v.explosive)p(g,s.x+dx*8,s.y+dy*8,4,4,0xe9a45d);
 if(v.gravity)ring(g,s.x,s.y,13,0x89769f,.5,8);
 if(v.split){p(g,s.x-dy*9,s.y+dx*9,3,3,a.color);p(g,s.x+dy*9,s.y-dx*9,3,3,a.color);}
 if(v.wave)p(g,s.x-dx*16+dy*Math.sin(t/70)*5,s.y-dy*16-dx*Math.sin(t/70)*5,3,3,a.color,.6);
 if(a.returning&&s.reversed){p(g,s.x-dx*10-2,s.y-dy*10-2,4,4,0xd7aa65);}
 if(a.slow){p(g,s.x-size-2,s.y-2,3,3,0xa5e3ef);p(g,s.x+size,s.y-2,3,3,0xa5e3ef);}
 if(a.orbit&&s.elapsed<.32){ring(g,s.originX,s.originY,35,0xe8c477,.22,12);}
 if(a.expireBurst&&s.life<.3){ring(g,s.x,s.y,size+4,0xe9a45d,.6,8);}
 if(a.accel)p(g,s.x-dx*12-1,s.y-dy*12-1,3,3,0xe8c477,.6);
}
export function hostileArt(g:G,x:number,y:number,vx=0,vy=0,contrast=false){const d=Math.hypot(vx,vy)||1;if(contrast){g.fillStyle(0x120f19);g.fillCircle(x,y,10);g.lineStyle(2,0xffffff,1);g.strokeCircle(x,y,8);g.fillStyle(0xffce50);g.fillCircle(x,y,5);g.fillStyle(0x120f19);g.fillRect(x-2,y-2,4,4);return;}g.lineStyle(3,0xff526d,.32);g.lineBetween(x-vx/d*12,y-vy/d*12,x,y);g.fillStyle(0x180f1d);g.fillCircle(x,y,8);g.fillStyle(0xff7185);g.fillCircle(x,y,6);g.fillStyle(0xffe4d5);g.fillCircle(x,y,3);}
export function effectArt(g:G,e:Effect,t:number){
 const k=Math.max(0,Math.min(1,(t-e.at)/e.duration)),fade=1-k;
 if(e.kind==='muzzle'||e.kind==='impact'){const a=Math.atan2((e.ty??e.y)-e.y,(e.tx??e.x)-e.x),r=e.radius*(.25+.75*k);for(let i=0;i<5;i++){const q=a+(i-2)*.28,x=e.x+Math.cos(q)*r,y=e.y+Math.sin(q)*r;g.lineStyle(i===2?3:2,i===2?0xf1dfc3:e.color,fade);g.lineBetween(x-Math.cos(q)*r*.4,y-Math.sin(q)*r*.4,x,y);}if(k<.4){g.fillStyle(e.color,fade*.65);g.fillCircle(e.x,e.y,4*(1-k));}return;}
 if(e.kind==='chain'){const tx=e.tx??e.x,ty=e.ty??e.y,dx=tx-e.x,dy=ty-e.y,len=Math.hypot(dx,dy)||1;for(let i=0;i<=20;i++){const f=i/20,j=Math.sin(i*2.7+t/30)*5*Math.sin(f*Math.PI);p(g,e.x+dx*f-dy/len*j,e.y+dy*f+dx/len*j,4,4,e.color,fade);}return;}
 if(e.kind==='blast'||e.kind==='transform'||e.kind==='gravity'){if(e.kind==='blast'&&k<.25){g.fillStyle(e.color,.10*(1-k*4));g.fillCircle(e.x,e.y,e.radius*(.25+k*2));}ring(g,e.x,e.y,e.radius*(.15+.85*k),e.color,fade);ring(g,e.x,e.y,e.radius*(.1+.65*k),0xf1dfc3,fade*.6,16);}
 for(let i=0;i<12;i++){const a=i*Math.PI/6+(e.kind==='transform'?k*2:0),r=e.radius*k*(.65+(i%3)*.17);p(g,e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,4,4,e.color,fade);}
}
export function bombArt(g:G,x:number,y:number,remaining:number){p(g,x-9,y-7,18,14,0x29202c);p(g,x-7,y-9,14,18,0x29202c);p(g,x-6,y-6,12,12,remaining<250?0xa35065:0x514b59);p(g,x-4,y-4,4,3,0x817685);p(g,x+2,y-12,4,6,0xd0b39c);p(g,x+4,y-15,4,4,0xe9a45d);p(g,x+6,y-17,2,2,0xf1dfc3);}

export function aimReticle(g:G,x:number,y:number,ready:boolean,contrast:boolean){const c=contrast?0xffffff:ready?0xe6d8b7:0x987050;g.lineStyle(1.5,c,.75);g.strokeCircle(x,y,8);for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])g.lineBetween(x+dx*11,y+dy*11,x+dx*15,y+dy*15);}
