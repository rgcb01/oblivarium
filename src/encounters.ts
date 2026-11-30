import type {Kind} from './enemies';
export type CombatKind=Extract<Kind,'doll'|'soldier'|'jack'|'friend'|'dustMite'|'kettle'|'coat'|'portrait'|'vacuum'|'lamp'>;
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
export const domesticEncounters:readonly Encounter[]=[
 {id:'dust-pair',name:'Under the Cupboard',tier:1,enemies:['dustMite','dustMite'],arena:'any',budget:2},
 {id:'kettle-alone',name:'Forgotten Kettle',tier:1,enemies:['kettle'],arena:'any',budget:2},
 {id:'dust-kettle',name:'Cold Breakfast',tier:1,enemies:['dustMite','kettle'],arena:'open',budget:3},
 {id:'dust-nest',name:'Dust Nest',tier:2,enemies:['dustMite','dustMite','dustMite'],arena:'any',budget:3},
 {id:'boiling-duet',name:'Boiling Duet',tier:2,enemies:['kettle','kettle'],arena:'open',budget:4},
 {id:'dirty-dishes',name:'Dirty Dishes',tier:2,enemies:['kettle','dustMite','dustMite'],arena:'cover',budget:4},
 {id:'kitchen-chaos',name:'Kitchen Chaos',tier:3,enemies:['kettle','kettle','dustMite'],arena:'open',budget:5},
 {id:'pantry-swarm',name:'Pantry Swarm',tier:3,enemies:['dustMite','dustMite','dustMite','kettle'],arena:'any',budget:5}
];
export const hallwayEncounters:readonly Encounter[]=[
 {id:'hall-coats',name:'Unclaimed Coats',tier:1,enemies:['coat','coat'],arena:'any',budget:3},
 {id:'hall-portrait',name:'Watching Portrait',tier:1,enemies:['portrait'],arena:'any',budget:3},
 {id:'hall-dust',name:'Dusty Entrance',tier:1,enemies:['dustMite','coat'],arena:'any',budget:3},
 {id:'hall-patrol',name:'Empty Wardrobe',tier:2,enemies:['coat','coat','portrait'],arena:'any',budget:5},
 {id:'hall-reflect',name:'Family Pictures',tier:2,enemies:['portrait','portrait'],arena:'open',budget:5},
 {id:'hall-kettle',name:'Forgotten Chores',tier:2,enemies:['coat','kettle','dustMite'],arena:'any',budget:5},
 {id:'hall-swarm',name:'Unclaimed Visitors',tier:3,enemies:['coat','coat','coat','portrait'],arena:'any',budget:6},
 {id:'hall-eyes',name:'Watching Walls',tier:3,enemies:['portrait','portrait','coat'],arena:'open',budget:7},
 {id:'hall-mixed',name:'Household Procession',tier:3,enemies:['portrait','coat','dustMite','kettle'],arena:'any',budget:7},
 {id:'hall-lost',name:'Lost Guests',tier:3,enemies:['coat','coat','dustMite','portrait'],arena:'cover',budget:6},
];
export const houseEncounters:readonly Encounter[]=[
 {id:'house-vacuum',name:'The Last Chore',tier:1,enemies:['vacuum'],arena:'any',budget:3},
 {id:'house-lamp',name:'Lights Left On',tier:1,enemies:['lamp','dustMite'],arena:'any',budget:3},
 {id:'house-coat',name:'Unclaimed Coat',tier:1,enemies:['coat','lamp'],arena:'any',budget:4},
 {id:'house-cleaning',name:'Cleaning Day',tier:2,enemies:['vacuum','dustMite','lamp'],arena:'any',budget:6},
 {id:'house-lights',name:'Empty Living Room',tier:2,enemies:['lamp','lamp','coat'],arena:'open',budget:6},
 {id:'house-dinner',name:'Cold Dinner',tier:2,enemies:['vacuum','kettle','coat'],arena:'cover',budget:6},
 {id:'house-welcome',name:'Nobody Home',tier:3,enemies:['vacuum','coat','lamp','portrait'],arena:'any',budget:8},
 {id:'house-blackout',name:'Blackout',tier:3,enemies:['lamp','lamp','vacuum'],arena:'open',budget:7},
 {id:'house-chores',name:'Unfinished Chores',tier:3,enemies:['vacuum','vacuum','dustMite','kettle'],arena:'any',budget:7},
 {id:'house-portraits',name:'A Family Absent',tier:3,enemies:['portrait','lamp','coat','coat'],arena:'cover',budget:7},
 {id:'house-farewell',name:'Final Visit',tier:3,enemies:['vacuum','lamp','dustMite','coat'],arena:'any',budget:7}
];
export function encounterTier(depth:number,maxDepth:number):1|2|3{
 if(depth<=1)return 1;
 return depth/Math.max(3,maxDepth)<.65?2:3;
}
export function chooseEncounter(depth:number,maxDepth:number,rows:readonly string[],used:ReadonlySet<string>,rng:()=>number,floor=1,library:readonly Encounter[]=encounters):Encounter{
 const tier=Math.min(3,encounterTier(depth,maxDepth)+Math.max(0,floor-1)),tiles=rows.join(''),pits=(tiles.match(/P/g)??[]).length,rocks=(tiles.match(/[Rr]/g)??[]).length,fires=(tiles.match(/F/g)??[]).length;
 const fits=(e:Encounter)=>e.arena==='any'||(e.arena==='open'?pits<=2&&rocks<=4&&fires<=2:rocks>=2&&pits<=4);
 const options=library.filter(e=>e.tier===tier&&fits(e));
 const fallback=library.filter(e=>e.tier<=tier&&fits(e));
 const pool=options.length?options:fallback.length?fallback:library.filter(e=>e.tier===1);
 const unique=pool.filter(e=>!used.has(e.id)),candidates=unique.length?unique:pool;
 return candidates[Math.floor(rng()*candidates.length)];
}
export function attackDelay(index:number){return 1.2+index*.48;}

export function expandedLineup(base:readonly CombatKind[],cells:number,floor:number,seed:number):CombatKind[]{
 const result=[...base];if(cells<=1||!base.length)return result;
 const house=base.some(k=>k==='vacuum'||k==='lamp'),hallway=base.some(k=>k==='coat'||k==='portrait'),domestic=house||hallway||base.some(k=>k==='dustMite'||k==='kettle'),extra=Math.min(2,cells-1),ranged=(k:CombatKind)=>k==='friend'||k==='jack'||k==='kettle'||k==='soldier'||k==='portrait'||k==='lamp';
 const cap=floor>=3?3:2;
 for(let i=0;i<extra&&result.length<6;i++){const melee:CombatKind=house?'vacuum':hallway?'coat':domestic?'dustMite':'doll';const choices=house?['vacuum','lamp','coat'] as const:hallway?['coat','portrait','dustMite'] as const:domestic?['dustMite','kettle'] as const:['doll','soldier','jack','friend'] as const;const candidate=choices[((seed>>>0)+i*13)%choices.length];result.push(result.filter(ranged).length>=cap?melee:candidate);}
 return result;
}
