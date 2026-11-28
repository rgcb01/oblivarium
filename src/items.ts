export type Attack = { damage:number; offsets:number[]; speed:number; cooldown:number; splashRadius:number; splashDamage:number; color:number };
type Modifier = (attack:Attack)=>void;
type Definition = {name:string; collection:string; modify:Modifier};
export const catalog = {
 prism:{name:'Broken Prism',collection:'Impossibilia',modify:(a:Attack)=>{a.offsets=a.offsets.flatMap(x=>[x-.24,x,x+.24]);}},
 mushroom:{name:'Toxic Mushroom',collection:'Naturalia',modify:(a:Attack)=>{a.damage*=2;a.color=0x92c96a;}},
 battery:{name:'Lost Battery',collection:'Mechanica',modify:(a:Attack)=>{a.splashRadius+=120;a.splashDamage+=1;a.color=0x8deaff;}},
 spring:{name:'Broken Spring',collection:'Infantia',modify:(a:Attack)=>{a.speed*=1.35;}},
 metronome:{name:'Silent Metronome',collection:'Domestica',modify:(a:Attack)=>{a.cooldown*=.75;}},
 needle:{name:'Forgotten Needle',collection:'Anatomica',modify:(a:Attack)=>{a.damage+=1;}},
} satisfies Record<string,Definition>;
export type Item=keyof typeof catalog;
export const itemOrder=Object.keys(catalog) as Item[];
export function compileAttack(items:Iterable<Item>):Attack {
 const a:Attack={damage:1,offsets:[0],speed:440,cooldown:240,splashRadius:0,splashDamage:0,color:0xe8d7ad};
 const owned=new Set(items);
 for(const id of itemOrder)if(owned.has(id))catalog[id].modify(a);
 return a;
}
export type Target={x:number;y:number;hp:number};
export function applyHit(a:Attack,target:Target,targets:readonly Target[]){
 target.hp-=a.damage;
 if(a.splashRadius>0)for(const other of targets)if(other!==target&&other.hp>0&&Math.hypot(other.x-target.x,other.y-target.y)<a.splashRadius)other.hp-=a.splashDamage;
}
