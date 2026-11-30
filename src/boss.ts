import {emitPattern,sequence,stepSequence,type Bullet,type Pattern,type Sequence} from './bulletHell';
export type BossKind='nurseryWarden'|'clockworkKing'|'lastFriend'|'hollowHearth'|'mirrorKeeper'|'emptyHost';
export const bossNames:Record<BossKind,string>={nurseryWarden:'The Nursery Warden',clockworkKing:'The Clockwork King',lastFriend:'The Last Friend',hollowHearth:'The Hollow Hearth',mirrorKeeper:'The Mirror Keeper',emptyHost:'The Empty Host'};
export const floorBoss=(floor:number):BossKind=>floor===1?'nurseryWarden':floor===2?'clockworkKing':'lastFriend';
export type BossAttack='embrace'|'lullaby'|'carousel'|'curtain'|'fracture'|'farewell'|'rattleStorm'|'rockingCharge'|'clockHands'|'gearStorm'|'boilingPoint'|'ovenVent'|'ashCloud'|'mirrorFan'|'silverRain'|'shatteredReflection'|'welcomeHome'|'blackout'|'lastSupper'|'emptyRooms';
export const bossAttacks:Record<number,readonly BossAttack[]>={1:['embrace','lullaby'],2:['carousel','curtain'],3:['fracture','farewell','carousel']};
export function bossPatterns(kind:BossKind,phase:number):readonly BossAttack[]{if(kind==='emptyHost')return phase===1?['welcomeHome','blackout']:phase===2?['lastSupper','welcomeHome','emptyRooms']:['emptyRooms','blackout','lastSupper'];if(kind==='mirrorKeeper')return phase===1?['mirrorFan','silverRain']:phase===2?['shatteredReflection','mirrorFan']:['silverRain','shatteredReflection','mirrorFan'];if(kind==='hollowHearth')return phase===1?['ovenVent','boilingPoint']:phase===2?['ashCloud','ovenVent']:['boilingPoint','ashCloud','curtain'];if(kind==='nurseryWarden')return phase===1?['embrace']:phase===2?['rattleStorm','embrace']:['rockingCharge','rattleStorm'];if(kind==='clockworkKing')return phase===1?['clockHands','carousel']:phase===2?['gearStorm','clockHands']:['curtain','gearStorm','clockHands'];return bossAttacks[phase];}
export type BossMove={name:string;windup:number;duration:number;recover:number;pattern:Pattern;waves:number;interval:number;charge?:number;edge?:boolean};
export function bossMove(id:BossAttack,angle:number):BossMove{
 switch(id){
 case 'welcomeHome':return {name:'Welcome Home',windup:.95,duration:.85,recover:1.4,pattern:{kind:'fan',count:7,spread:1.4,speed:150,angle,rotation:.1},waves:3,interval:.3,charge:185};
 case 'blackout':return {name:'Blackout',windup:1.05,duration:1.35,recover:1.4,pattern:{kind:'spiral',count:4,speed:125,angle,rotation:.48,turn:.22},waves:7,interval:.2};
 case 'lastSupper':return {name:'Last Supper',windup:1.1,duration:1.2,recover:1.4,pattern:{kind:'gap',count:16,gap:5,speed:125,angle,rotation:.24,splitAt:2.7,splitCount:2,life:4},waves:3,interval:.4};
 case 'emptyRooms':return {name:'Empty Rooms',windup:1.15,duration:1.3,recover:1.5,pattern:{kind:'curtain',count:13,gap:5,spacing:34,speed:155,angle},waves:3,interval:.45,edge:true};
 case 'mirrorFan':return {name:'Mirror Fan',windup:.9,duration:.8,recover:1.3,pattern:{kind:'fan',count:5,spread:1.15,speed:175,angle,bounces:1,life:5},waves:3,interval:.3};
 case 'silverRain':return {name:'Silver Rain',windup:1,duration:1.1,recover:1.35,pattern:{kind:'curtain',count:13,gap:5,spacing:34,speed:140,angle},waves:3,interval:.4,edge:true};
 case 'shatteredReflection':return {name:'Shattered Reflection',windup:.95,duration:1.2,recover:1.4,pattern:{kind:'gap',count:12,gap:4,speed:135,angle,rotation:.42,bounces:1,life:4.5},waves:3,interval:.4};
 case 'ovenVent':return {name:'Oven Vent',windup:.8,duration:.8,recover:1.2,pattern:{kind:'fan',count:5,spread:1.1,speed:160,angle,accel:35},waves:3,interval:.25};
 case 'boilingPoint':return {name:'Boiling Point',windup:.85,duration:1.05,recover:1.25,pattern:{kind:'gap',count:14,gap:4,speed:110,angle,rotation:.35},waves:3,interval:.35};
 case 'ashCloud':return {name:'Ash Cloud',windup:.9,duration:1.15,recover:1.2,pattern:{kind:'ring',count:8,speed:95,angle,rotation:.39,splitAt:2.8,splitCount:2,life:4},waves:3,interval:.4};
 case 'rattleStorm':return {name:'Rattle Storm',windup:.8,duration:.8,recover:1.3,pattern:{kind:'ring',count:8,speed:105,angle,rotation:.3},waves:2,interval:.4};
 case 'rockingCharge':return {name:'Rocking Charge',windup:.9,duration:.65,recover:1.45,pattern:{kind:'fan',count:3,spread:.65,speed:130,angle},waves:2,interval:.28,charge:190};
 case 'clockHands':return {name:'Clock Hands',windup:.7,duration:1.25,recover:1.0,pattern:{kind:'spiral',count:4,speed:150,angle,rotation:.43},waves:7,interval:.18};
 case 'gearStorm':return {name:'Gear Storm',windup:.8,duration:1.1,recover:1.15,pattern:{kind:'gap',count:16,gap:4,speed:115,angle,rotation:.28,accel:45},waves:3,interval:.4};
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
