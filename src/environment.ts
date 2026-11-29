import type {Obstacle} from './dungeon';
export type Decor={x:number;y:number;kind:'crayon'|'button'|'paper'|'toy'};
export type Environment={pits:Obstacle[];bridges:{x:number;y:number;w:number;h:number}[];rocks:Obstacle[];decor:Decor[]};
const rect=(x:number,y:number,w:number,h:number):Obstacle=>({x,y,w,h,breakable:false});
export const anchors=[[60,330],[900,330],[480,100],[480,560],[480,330],[480,280]];
export function terrainBlocked(x:number,y:number,r:number,objects:readonly Obstacle[]){return objects.some(o=>!o.destroyed&&Math.hypot(Math.max(0,Math.abs(x-o.x)-o.w/2),Math.max(0,Math.abs(y-o.y)-o.h/2))<r);}
export function navigable(objects:readonly Obstacle[],radius=20){
 const step=20, cols=43,rows=24;
 const point=(i:number)=>[60+(i%cols)*step,100+Math.floor(i/cols)*step];
 const valid=(i:number)=>{const [x,y]=point(i);return !terrainBlocked(x,y,radius,objects);};
 const index=(x:number,y:number)=>Math.round((x-60)/step)+cols*Math.round((y-100)/step);
 const targets=anchors.map(([x,y])=>index(x,y)),start=targets[4];
 if(!valid(start)||targets.some(i=>!valid(i)))return false;
 const seen=new Set([start]),queue=[start];
 for(let j=0;j<queue.length;j++){const i=queue[j],c=i%cols,row=Math.floor(i/cols);for(const n of [c>0?i-1:-1,c<cols-1?i+1:-1,row>0?i-cols:-1,row<rows-1?i+cols:-1]){if(n<0||seen.has(n)||!valid(n))continue;const [x,y]=point(i),[nx,ny]=point(n);if(terrainBlocked((x+nx)/2,(y+ny)/2,radius,objects))continue;seen.add(n);queue.push(n);}}
 return targets.every(i=>seen.has(i))&&Array.from({length:cols*rows},(_,i)=>i).every(i=>!valid(i)||seen.has(i));
}
export function generateEnvironment(rng:()=>number,base:readonly Obstacle[]):Environment{
 for(let attempt=0;attempt<24;attempt++){
 const pits:Obstacle[]=[],bridges:Environment['bridges']=[],rocks:Obstacle[]=[],decor:Decor[]=[];
 const mode=Math.floor(rng()*4),side=rng()<.5?-1:1;
 if(mode===1){pits.push(rect(480+side*230,330,100,200));}
 if(mode===2){const x=480+side*200;pits.push(rect(x,185,80,170),rect(x,475,80,170));bridges.push({x,y:330,w:100,h:120});}
 if(mode===3){pits.push(rect(260,210,100,80),rect(700,450,100,80));}
 const objects=[...base,...pits];
 if(!navigable(objects))continue;
 for(let i=0;i<6;i++){const x=160+Math.floor(rng()*33)*20,y=150+Math.floor(rng()*19)*20;const rock=rect(x,y,32+Math.floor(rng()*3)*8,32+Math.floor(rng()*3)*8);rock.breakable=rng()<.6;if(terrainBlocked(x,y,40,objects)||anchors.some(([a,b])=>Math.hypot(x-a,y-b)<75)||!navigable([...objects,rock]))continue;rocks.push(rock);objects.push(rock);}
 const kinds:Decor['kind'][]=['crayon','button','paper','toy'];
 for(let i=0;i<18;i++){const x=90+rng()*780,y=125+rng()*410;if(!terrainBlocked(x,y,12,objects)&&!anchors.some(([a,b])=>Math.hypot(x-a,y-b)<45))decor.push({x,y,kind:kinds[Math.floor(rng()*kinds.length)]});}
 return {pits,bridges,rocks,decor};
 }
 return {pits:[],bridges:[],rocks:[],decor:[]};
}
