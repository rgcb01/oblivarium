export type Attack = { damage:number; offsets:number[]; speed:number; cooldown:number; splashRadius:number; splashDamage:number; color:number; bounces:number; pierce:number; homing:number; blast:number; split:number; deathBurst:number; lifetime:number; wave:number; gravity:number };
type Modifier = (attack:Attack)=>void;
type Definition = {name:string; collection:string; modify:Modifier};
export const catalog = {
 prism:{name:'Broken Prism',collection:'Impossibilia',modify:(a:Attack)=>{a.offsets=a.offsets.flatMap(x=>[x-.24,x,x+.24]);}},
 mushroom:{name:'Toxic Mushroom',collection:'Naturalia',modify:(a:Attack)=>{a.damage*=2;a.color=0x92c96a;}},
 battery:{name:'Lost Battery',collection:'Mechanica',modify:(a:Attack)=>{a.splashRadius+=120;a.splashDamage+=1;a.color=0x8deaff;}},
 spring:{name:'Broken Spring',collection:'Infantia',modify:(a:Attack)=>{a.speed*=1.35;}},
 metronome:{name:'Silent Metronome',collection:'Domestica',modify:(a:Attack)=>{a.cooldown*=.75;}},
 needle:{name:'Forgotten Needle',collection:'Anatomica',modify:(a:Attack)=>{a.damage+=1;}},
 mirror:{name:'Cracked Mirror',collection:'Occulta',modify:(a:Attack)=>{a.bounces+=2;}},
 fang:{name:'Fossil Fang',collection:'Naturalia',modify:(a:Attack)=>{a.pierce+=2;}},
 eye:{name:'Glass Eye',collection:'Anatomica',modify:(a:Attack)=>{a.homing+=5;}},
 firecracker:{name:'Damp Firecracker',collection:'Infantia',modify:(a:Attack)=>{a.blast+=65;}},
 kaleidoscope:{name:'Kaleidoscope',collection:'Infantia',modify:(a:Attack)=>{a.split+=2;}},
 bell:{name:'Funeral Bell',collection:'Sacra',modify:(a:Attack)=>{a.deathBurst+=90;}},
 apple:{name:'Newton’s Apple',collection:'Impossibilia',modify:(a:Attack)=>{a.gravity+=100;}},
 ribbon:{name:'Lost Ribbon',collection:'Infantia',modify:(a:Attack)=>{a.wave+=3;}},
 clock:{name:'Stopped Clock',collection:'Mechanica',modify:(a:Attack)=>{a.lifetime+=.8;}},
 marble:{name:'Glass Marble',collection:'Infantia',modify:(a:Attack)=>{a.bounces+=1;a.speed*=1.1;}},
 scissors:{name:'Rusty Scissors',collection:'Domestica',modify:(a:Attack)=>{a.pierce+=1;a.split+=1;}},
 compass:{name:'Broken Compass',collection:'Mechanica',modify:(a:Attack)=>{a.homing+=2;}},
 dice:{name:'Loaded Dice',collection:'Occulta',modify:(a:Attack)=>{a.offsets=a.offsets.flatMap(x=>[x-.12,x+.12]);}},
 candle:{name:'Birthday Candle',collection:'Infantia',modify:(a:Attack)=>{a.blast+=35;}},
 tooth:{name:'Milk Tooth',collection:'Anatomica',modify:(a:Attack)=>{a.damage*=1.15;}},
 magnet:{name:'Toy Magnet',collection:'Mechanica',modify:(a:Attack)=>{a.gravity+=70;}},
 spool:{name:'Red Thread',collection:'Occulta',modify:(a:Attack)=>{a.lifetime+=.5;a.wave+=1;}},
 feather:{name:'Fallen Feather',collection:'Sacra',modify:(a:Attack)=>{a.speed*=1.2;a.color=0xf1dfc3;}},
 radio:{name:'Dead Radio',collection:'Mechanica',modify:(a:Attack)=>{a.splashRadius+=80;a.splashDamage+=.5;}},
 shell:{name:'Empty Shell',collection:'Naturalia',modify:(a:Attack)=>{a.pierce+=1;a.bounces+=1;}},
 mask:{name:'Paper Mask',collection:'Infantia',modify:(a:Attack)=>{a.cooldown*=.85;a.damage*=.85;}},
 hourglass:{name:'Empty Hourglass',collection:'Impossibilia',modify:(a:Attack)=>{a.lifetime+=1;a.speed*=.8;}},
 rose:{name:'Pressed Rose',collection:'Naturalia',modify:(a:Attack)=>{a.deathBurst+=50;}},
 star:{name:'Paper Star',collection:'Sacra',modify:(a:Attack)=>{a.offsets.push(Math.PI);}},
} satisfies Record<string,Definition>;
export type Item=keyof typeof catalog;
export const itemOrder=Object.keys(catalog) as Item[];
export function compileAttack(items:Iterable<Item>):Attack {
 const a:Attack={damage:1,offsets:[0],speed:440,cooldown:240,splashRadius:0,splashDamage:0,color:0xe8d7ad,bounces:0,pierce:0,homing:0,blast:0,split:0,deathBurst:0,lifetime:1.3,wave:0,gravity:0};
 const owned=new Set(items);
 for(const id of itemOrder)if(owned.has(id))catalog[id].modify(a);
 return a;
}
export type Target={x:number;y:number;hp:number};
export function applyHit(a:Attack,target:Target,targets:readonly Target[]){
 target.hp-=a.damage;
 if(a.splashRadius>0)for(const other of targets)if(other!==target&&other.hp>0&&Math.hypot(other.x-target.x,other.y-target.y)<a.splashRadius)other.hp-=a.splashDamage;
}
