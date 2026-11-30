import {facing,motion,type Direction,type Pose} from './animation';
import type {Layer} from './mutations';
export type SpecimenPose={pose:Pose;direction:Direction;flip:boolean;elapsed:number};
export class SpecimenAnimation{
 private angle=Math.PI/2;private pose:Pose='idle';private since=0;
 reset(t:number,angle=Math.PI/2){this.angle=angle;this.pose='idle';this.since=t;}
 sample(t:number,moving:boolean,moveAim:number,aim:number|null,shotAt:number,hurtAt:number,reduced=false):SpecimenPose{
  const attacking=t-shotAt<180,injured=t-hurtAt<195;
  if(aim!==null)this.angle=aim;else if(!attacking&&moving)this.angle=moveAim;
  const pose:Pose=injured?'hurt':attacking?'attack':moving?'walk':'idle';
  if(pose!==this.pose){this.pose=pose;this.since=t;}
  const face=facing(this.angle),elapsed=pose==='hurt'?t-hurtAt:pose==='attack'?t-shotAt:reduced&&pose==='idle'?0:t-this.since;
  return {pose,direction:face.direction,flip:face.direction==='side'&&face.flip,elapsed:Math.max(0,elapsed)};
 }
}
export function mutationPlacement(layer:Layer,direction:Direction,pose:Pose,elapsed:number){
 const m=motion(pose,elapsed),back=direction==='back',side=direction==='side';
 const depth=layer==='aura'?.1:layer==='back'?(back?.65:.3):layer==='skin'?.52:layer==='body'?(back?.45:.56):layer==='head'?.7:layer==='face'?.75:.8;
 return {visible:!(layer==='face'&&back),depth,dy:layer==='aura'?0:m.bob,dx:layer==='hand'&&pose==='attack'?(side?m.arm:Math.min(2,m.arm)):layer==='face'&&side?1:0};
}
