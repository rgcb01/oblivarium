// First time of contact between a finite segment and a circle.
export function circleEntry(ax:number,ay:number,bx:number,by:number,x:number,y:number,r:number):number|undefined{
 const dx=bx-ax,dy=by-ay,fx=ax-x,fy=ay-y,c=fx*fx+fy*fy-r*r;if(c<=0)return 0;const a=dx*dx+dy*dy;if(a===0)return;const b=fx*dx+fy*dy,disc=b*b-a*c;if(disc<0)return;const t=(-b-Math.sqrt(disc))/a;if(t>=0&&t<=1)return t;
}
// Clip to the first boundary, not the independently clamped endpoint (which distorts diagonal shots).
export function clipArenaSegment(ax:number,ay:number,bx:number,by:number,left:number,right:number,top:number,bottom:number){
 const dx=bx-ax,dy=by-ay;
 const tx=bx<left&&dx<0?(left-ax)/dx:bx>right&&dx>0?(right-ax)/dx:Infinity;
 const ty=by<top&&dy<0?(top-ay)/dy:by>bottom&&dy>0?(bottom-ay)/dy:Infinity;
 const raw=Math.min(tx,ty),t=Math.max(0,Math.min(1,raw)),hit=raw<=1;
 return {x:ax+dx*t,y:ay+dy*t,hit,flipX:hit&&Math.abs(tx-raw)<1e-8,flipY:hit&&Math.abs(ty-raw)<1e-8};
}
