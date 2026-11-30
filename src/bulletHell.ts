export type Bullet={x:number;y:number;vx:number;vy:number;life:number;accel?:number;turn?:number;splitAt?:number;splitCount?:number;bounces?:number};
export type Pattern={kind:'fan'|'ring'|'spiral'|'curtain'|'burst'|'gap';count:number;speed:number;angle:number;spread?:number;rotation?:number;gap?:number;spacing?:number;life?:number;accel?:number;turn?:number;splitAt?:number;splitCount?:number;bounces?:number};
export const MAX_BULLETS=256;
export function emitPattern(out:Bullet[],x:number,y:number,p:Pattern,index=0){
 const n=Math.max(1,Math.min(64,Math.floor(p.count))),angle=p.angle+(p.rotation??0)*index;
 for(let i=0;i<n&&out.length<MAX_BULLETS;i++){
  if(p.kind==='gap'&&i<Math.max(1,Math.min(n-1,p.gap??2)))continue;
  const a=p.kind==='fan'||p.kind==='burst'?angle+(n===1?0:(i/(n-1)-.5)*(p.spread??.8)):p.kind==='curtain'?angle:angle+i*2*Math.PI/n;
  const offset=p.kind==='curtain'?(i-(n-1)/2)*(p.spacing??24):0;
  if(p.kind==='curtain'&&Math.abs(i-(n-1)/2)<(p.gap??1)/2)continue;
  out.push({x:x-Math.sin(a)*offset,y:y+Math.cos(a)*offset,vx:Math.cos(a)*p.speed,vy:Math.sin(a)*p.speed,life:p.life??4,accel:p.accel,turn:p.turn,splitAt:p.splitAt,splitCount:p.splitCount,bounces:p.bounces});
 }
}
export type Sequence={pattern:Pattern;waves:number;interval:number;elapsed:number;emitted:number};
export function sequence(pattern:Pattern,waves:number,interval:number):Sequence{return {pattern,waves:Math.max(1,Math.min(64,Math.floor(waves))),interval:Math.max(.04,interval),elapsed:0,emitted:0};}
export function stepSequence(s:Sequence,dt:number,out:Bullet[],x:number,y:number){s.elapsed+=Math.max(0,dt);while(s.emitted<s.waves&&s.elapsed+1e-8>=s.emitted*s.interval){emitPattern(out,x,y,s.pattern,s.emitted);s.emitted++;}return s.emitted>=s.waves;}
export function advanceBullet(b:Bullet,dt:number){const a=Math.atan2(b.vy,b.vx)+(b.turn??0)*dt,speed=Math.max(0,Math.min(600,Math.hypot(b.vx,b.vy)+(b.accel??0)*dt));b.vx=Math.cos(a)*speed;b.vy=Math.sin(a)*speed;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;}
export function splitBullet(b:Bullet,out:Bullet[]){if(b.splitAt===undefined||b.life>b.splitAt||b.life<=0)return false;emitPattern(out,b.x,b.y,{kind:'fan',count:b.splitCount??3,speed:Math.hypot(b.vx,b.vy),angle:Math.atan2(b.vy,b.vx),spread:1,life:b.life});return true;}
export function segmentDistance(ax:number,ay:number,bx:number,by:number,x:number,y:number){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,u=l?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l)):0;return Math.hypot(x-ax-u*dx,y-ay-u*dy);}
