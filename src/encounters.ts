import type {Kind} from './enemies';
export type CombatKind=Extract<Kind,'doll'|'soldier'|'jack'|'friend'>;
export type Encounter={id:string;name:string;tier:1|2|3;enemies:readonly CombatKind[];arena:'any'|'open'|'cover';budget:number};
export const encounters:readonly Encounter[]=[
 {id:'lost-pair',name:'Lost Playmates',tier:1,enemies:['doll','doll'],arena:'any',budget:2},
 {id:'sentry',name:'Lonely Sentry',tier:1,enemies:['soldier','doll'],arena:'cover',budget:3},
 {id:'jack-in-box',name:'Jack in the Box',tier:1,enemies:['jack'],arena:'open',budget:2},
 {id:'ghost-room',name:'Quiet Company',tier:1,enemies:['friend','doll'],arena:'open',budget:3},
 {id:'patrol',name:'Toy Patrol',tier:2,enemies:['soldier','soldier','doll'],arena:'cover',budget:5},
 {id:'hide-seek',name:'Hide and Seek',tier:2,enemies:['doll','doll','jack'],arena:'any',budget:4},
 {id:'ghost-duet',name:'Ghost Duet',tier:2,enemies:['friend','friend'],arena:'open',budget:4},
 {id:'clockwork',name:'Clockwork Mischief',tier:2,enemies:['jack','soldier','doll'],arena:'open',budget:5},
 {id:'parade',name:'Broken Parade',tier:3,enemies:['soldier','soldier','jack','doll'],arena:'cover',budget:7},
 {id:'nightmare',name:'Nursery Nightmare',tier:3,enemies:['friend','jack','doll','doll'],arena:'open',budget:6},
 {id:'choir',name:'Invisible Choir',tier:3,enemies:['friend','friend','soldier'],arena:'open',budget:6},
 {id:'stampede',name:'Broken Playroom',tier:3,enemies:['jack','jack','doll','doll'],arena:'open',budget:6},
];
export function encounterTier(depth:number,maxDepth:number):1|2|3{
 if(depth<=1)return 1;
 return depth/Math.max(3,maxDepth)<.65?2:3;
}
export function chooseEncounter(depth:number,maxDepth:number,rows:readonly string[],used:ReadonlySet<string>,rng:()=>number,floor=1):Encounter{
 const tier=Math.min(3,encounterTier(depth,maxDepth)+Math.max(0,floor-1)),tiles=rows.join(''),pits=(tiles.match(/P/g)??[]).length,rocks=(tiles.match(/[Rr]/g)??[]).length,fires=(tiles.match(/F/g)??[]).length;
 const fits=(e:Encounter)=>e.arena==='any'||(e.arena==='open'?pits<=2&&rocks<=4&&fires<=2:rocks>=2&&pits<=4);
 const options=encounters.filter(e=>e.tier===tier&&fits(e));
 const fallback=encounters.filter(e=>e.tier<=tier&&fits(e));
 const pool=options.length?options:fallback.length?fallback:encounters.filter(e=>e.tier===1);
 const unique=pool.filter(e=>!used.has(e.id)),candidates=unique.length?unique:pool;
 return candidates[Math.floor(rng()*candidates.length)];
}
export function attackDelay(index:number){return 1.2+index*.48;}
