export type Direction='front'|'back'|'side';
export type Pose='idle'|'walk'|'windup'|'attack'|'hurt';
export function facing(angle:number):{direction:Direction;flip:boolean}{
 const x=Math.cos(angle),y=Math.sin(angle);
 return {direction:Math.abs(x)>Math.abs(y)?'side':y<0?'back':'front',flip:x<0};
}
export function poseFrame(pose:Pose,ms:number){
 const t=Math.max(0,ms);
 if(pose==='walk')return Math.floor(t/90)%6;
 if(pose==='idle')return Math.floor(t/240)%4;
 if(pose==='attack')return Math.min(3,Math.floor(t/45));
 if(pose==='windup')return Math.min(2,Math.floor(t/100));
 return Math.min(2,Math.floor(t/65));
}
export function motion(pose:Pose,ms:number){
 const f=poseFrame(pose,ms);
 return {frame:f,bob:pose==='walk'?[0,-1,-1,0,-1,-1][f]:pose==='idle'?[0,0,-1,0][f]:pose==='windup'?1:pose==='attack'?[0,-1,0,0][f]:0,
 stride:pose==='walk'?[0,1,2,0,-1,-2][f]:0,
 arm:pose==='attack'?[1,4,3,1][f]:pose==='windup'?-1:0};
}
