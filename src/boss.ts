import {emitPattern,sequence,stepSequence,type Bullet,type Pattern,type Sequence} from './bulletHell';
export type BossAttack='embrace'|'lullaby'|'carousel'|'curtain'|'fracture'|'farewell';
export const bossAttacks:Record<number,readonly BossAttack[]>={1:['embrace','lullaby'],2:['carousel','curtain'],3:['fracture','farewell','carousel']};
export type BossMove={name:string;windup:number;duration:number;recover:number;pattern:Pattern;waves:number;interval:number;charge?:number;edge?:boolean};
export function bossMove(id:BossAttack,angle:number):BossMove{
 switch(id){
 case 'embrace':return {name:'Broken Embrace',windup:.65,duration:.65,recover:1.1,pattern:{kind:'fan',count:5,spread:1.05,speed:145,angle},waves:3,interval:.22};
 case 'lullaby':return {name:'Lost Lullaby',windup:.7,duration:.85,recover:1.2,pattern:{kind:'gap',count:12,gap:3,speed:115,angle:angle-.5,rotation:.25},waves:3,interval:.32};
 case 'carousel':return {name:'Broken Carousel',windup:.75,duration:1.4,recover:1.05,pattern:{kind:'spiral',count:5,speed:125,angle,rotation:.32},waves:8,interval:.16};
 case 'curtain':return {name:'Toy Parade',windup:.9,duration:1.1,recover:1.2,pattern:{kind:'curtain',count:13,gap:3,spacing:34,speed:135,angle},waves:3,interval:.4,edge:true};
 case 'fracture':return {name:'Fractured Memories',windup:.85,duration:1.2,recover:1.05,pattern:{kind:'ring',count:10,speed:95,angle,rotation:.31,splitAt:2.75,splitCount:3,life:4},waves:3,interval:.38};
 case 'farewell':return {name:'Final Embrace',windup:.8,duration:.7,recover:1.4,pattern:{kind:'fan',count:7,spread:1.6,speed:155,angle,rotation:.12},waves:3,interval:.24,charge:220};
 }
}
export function curtainOrigin(x:number,y:number,angle:number){
 // Axis-aligned edge keeps the parallel lanes inside the arena.
 const horizontal=Math.abs(Math.cos(angle))>=Math.abs(Math.sin(angle));
 const a=horizontal?(Math.cos(angle)>=0?0:Math.PI):(Math.sin(angle)>=0?Math.PI/2:-Math.PI/2);
 return {x:horizontal?(Math.cos(a)>0?65:895):Math.max(290,Math.min(670,x)),y:horizontal?330:Math.sin(a)>0?105:555,angle:a};
}
export function bossSequence(move:BossMove):Sequence{return sequence(move.pattern,move.waves,move.interval);}
export function stepBossSequence(s:Sequence,move:BossMove,dt:number,out:Bullet[],x:number,y:number){
 if(!move.edge)return stepSequence(s,dt,out,x,y);
 const origin=curtainOrigin(x,y,move.pattern.angle);s.pattern={...s.pattern,angle:origin.angle, count:Math.abs(Math.cos(origin.angle))>.5?13:23};
 return stepSequence(s,dt,out,origin.x,origin.y);
}
