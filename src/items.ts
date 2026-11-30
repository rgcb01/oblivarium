export type Attack = { damage:number; offsets:number[]; speed:number; cooldown:number; splashRadius:number; splashDamage:number; color:number; bounces:number; pierce:number; homing:number; blast:number; split:number; deathBurst:number; lifetime:number; wave:number; gravity:number; returning:number;echo:number;expireBurst:number;slow:number;spin:number;accel:number;size:number;orbit:number };
type Modifier = (attack:Attack)=>void;
type Definition = {name:string; collection:string; modify:Modifier};
export const catalog = {
 prism:{name:'Broken Prism',collection:'Impossibilia',modify:(a:Attack)=>{a.offsets=a.offsets.flatMap(x=>[x-.24,x,x+.24]);}},
 mushroom:{name:'Toxic Mushroom',collection:'Naturalia',modify:(a:Attack)=>{a.damage*=2;a.color=0x92c96a;}},
 battery:{name:'Lost Battery',collection:'Mechanica',modify:(a:Attack)=>{a.splashRadius+=120;a.splashDamage+=1;a.color=0x8deaff;}},
 spring:{name:'Broken Spring',collection:'Infantia',modify:(a:Attack)=>{a.speed*=1.12;}},
 metronome:{name:'Silent Metronome',collection:'Domestica',modify:(a:Attack)=>{a.cooldown*=.75;}},
 needle:{name:'Forgotten Needle',collection:'Anatomica',modify:(a:Attack)=>{a.damage+=1;}},
 mirror:{name:'Cracked Mirror',collection:'Occulta',modify:(a:Attack)=>{a.bounces+=2;}},
 fang:{name:'Fossil Fang',collection:'Naturalia',modify:(a:Attack)=>{a.pierce+=2;}},
 eye:{name:'Glass Eye',collection:'Anatomica',modify:(a:Attack)=>{a.homing+=5;}},
 firecracker:{name:'Damp Firecracker',collection:'Infantia',modify:(a:Attack)=>{a.blast+=65;}},
 kaleidoscope:{name:'Kaleidoscope',collection:'Infantia',modify:(a:Attack)=>{a.split+=2;}},
 bell:{name:'Funeral Bell',collection:'Sacra',modify:(a:Attack)=>{a.deathBurst+=90;}},
 apple:{name:'Newton’s Apple',collection:'Impossibilia',modify:(a:Attack)=>{a.gravity+=100;}},
 ribbon:{name:'Lost Ribbon',collection:'Infantia',modify:(a:Attack)=>{a.size+=.2;}},
 clock:{name:'Stopped Clock',collection:'Mechanica',modify:(a:Attack)=>{a.lifetime+=.8;}},
 marble:{name:'Glass Marble',collection:'Infantia',modify:(a:Attack)=>{a.bounces+=1;a.speed*=1.05;}},
 scissors:{name:'Rusty Scissors',collection:'Domestica',modify:(a:Attack)=>{a.pierce+=1;a.split+=1;}},
 compass:{name:'Broken Compass',collection:'Mechanica',modify:(a:Attack)=>{a.homing+=2;}},
 dice:{name:'Loaded Dice',collection:'Occulta',modify:(a:Attack)=>{a.offsets=a.offsets.flatMap(x=>[x-.12,x+.12]);}},
 candle:{name:'Birthday Candle',collection:'Infantia',modify:(a:Attack)=>{a.blast+=35;}},
 tooth:{name:'Milk Tooth',collection:'Anatomica',modify:(a:Attack)=>{a.damage*=1.15;}},
 magnet:{name:'Toy Magnet',collection:'Mechanica',modify:(a:Attack)=>{a.gravity+=70;}},
 spool:{name:'Red Thread',collection:'Occulta',modify:(a:Attack)=>{a.lifetime+=.5;}},
 feather:{name:'Fallen Feather',collection:'Sacra',modify:(a:Attack)=>{a.speed*=1.2;a.color=0xf1dfc3;}},
 radio:{name:'Dead Radio',collection:'Mechanica',modify:(a:Attack)=>{a.splashRadius+=80;a.splashDamage+=.5;}},
 shell:{name:'Empty Shell',collection:'Naturalia',modify:(a:Attack)=>{a.pierce+=1;a.bounces+=1;}},
 mask:{name:'Paper Mask',collection:'Infantia',modify:(a:Attack)=>{a.damage*=1.05;}},
 hourglass:{name:'Empty Hourglass',collection:'Impossibilia',modify:(a:Attack)=>{a.lifetime+=.3;}},
 rose:{name:'Pressed Rose',collection:'Naturalia',modify:(a:Attack)=>{a.deathBurst+=40;}},
 star:{name:'Paper Star',collection:'Sacra',modify:(a:Attack)=>{a.offsets.push(Math.PI);}},
 thimble:{name:"Silver Thimble",collection:'Domestica',modify:(a:Attack)=>{a.pierce+=2;a.damage*=1.2;}},
 kite:{name:"Torn Kite",collection:'Infantia',modify:(a:Attack)=>{a.lifetime+=.65;}},
 yoYo:{name:"Lost Yo-Yo",collection:'Infantia',modify:(a:Attack)=>{a.returning+=1;a.lifetime+=.6;}},
 crayon:{name:"Black Crayon",collection:'Infantia',modify:(a:Attack)=>{a.damage*=1.06;a.color=0x62566d;}},
 musicbox:{name:"Broken Music Box",collection:'Infantia',modify:(a:Attack)=>{a.echo+=2;}},
 button:{name:"Mother's Button",collection:'Domestica',modify:(a:Attack)=>{a.bounces+=1;}},
 rattle:{name:"Empty Rattle",collection:'Infantia',modify:(a:Attack)=>{a.offsets.push(.55);}},
 crown:{name:"Tin Crown",collection:'Infantia',modify:(a:Attack)=>{a.damage*=1.45;}},
 lantern:{name:"Blind Lantern",collection:'Sacra',modify:(a:Attack)=>{a.expireBurst+=70;}},
 match:{name:"Last Match",collection:'Domestica',modify:(a:Attack)=>{a.blast+=40;}},
 snowglobe:{name:"Cracked Snow Globe",collection:'Impossibilia',modify:(a:Attack)=>{a.slow+=.4;a.blast+=45;}},
 pocketwatch:{name:"Stolen Second",collection:'Mechanica',modify:(a:Attack)=>{a.cooldown*=.7;}},
 gear:{name:"Missing Cog",collection:'Mechanica',modify:(a:Attack)=>{a.speed*=1.1;a.pierce+=1;}},
 coil:{name:"Copper Coil",collection:'Mechanica',modify:(a:Attack)=>{a.accel+=220;}},
 plug:{name:"Unplugged Cord",collection:'Mechanica',modify:(a:Attack)=>{a.splashDamage+=.2;a.splashRadius+=35;}},
 pendulum:{name:"Wrong Pendulum",collection:'Occulta',modify:(a:Attack)=>{a.cooldown*=.94;a.lifetime+=.4;}},
 blackPearl:{name:"Black Pearl",collection:'Naturalia',modify:(a:Attack)=>{a.damage*=1.6;a.pierce+=3;a.color=0x77688a;}},
 moth:{name:"Pinned Moth",collection:'Naturalia',modify:(a:Attack)=>{a.homing+=3;a.split+=1;}},
 thorn:{name:"Dry Thorn",collection:'Naturalia',modify:(a:Attack)=>{a.damage+=.25;}},
 acorn:{name:"Hollow Acorn",collection:'Naturalia',modify:(a:Attack)=>{a.damage*=1.08;}},
 rib:{name:"Borrowed Rib",collection:'Anatomica',modify:(a:Attack)=>{a.offsets.push(Math.PI/2,-Math.PI/2);}},
 tear:{name:"Preserved Tear",collection:'Anatomica',modify:(a:Attack)=>{a.size+=.65;a.damage*=1.25;}},
 finger:{name:"Wax Finger",collection:'Anatomica',modify:(a:Attack)=>{a.homing+=1.5;}},
 tongue:{name:"Silent Tongue",collection:'Anatomica',modify:(a:Attack)=>{a.speed*=1.05;}},
 halo:{name:"Bent Halo",collection:'Sacra',modify:(a:Attack)=>{a.orbit+=1;}},
 reliquary:{name:"Empty Reliquary",collection:'Sacra',modify:(a:Attack)=>{a.deathBurst+=45;}},
 tarot:{name:"Blank Tarot",collection:'Occulta',modify:(a:Attack)=>{a.cooldown*=.97;}},
 keyhole:{name:"Impossible Keyhole",collection:'Impossibilia',modify:(a:Attack)=>{a.offsets.push(Math.PI/2,-Math.PI/2,Math.PI);a.echo+=1;}},
 ink:{name:"Spilled Ink",collection:'Domestica',modify:(a:Attack)=>{a.size+=.5;a.slow+=.2;a.color=0x77688a;}},
 eraser:{name:"Used Eraser",collection:'Infantia',modify:(a:Attack)=>{a.size+=.1;}},
 teacup:{name:"Empty Teacup",collection:'Domestica',modify:(a:Attack)=>{a.damage+=.12;}},
 doormat:{name:"Welcome Mat",collection:'Domestica',modify:(a:Attack)=>{a.lifetime+=.4;}},
 clothespin:{name:"Wooden Clothespin",collection:'Domestica',modify:(a:Attack)=>{a.pierce+=1;a.speed*=1.06;}},
 spoon:{name:"Bent Spoon",collection:'Domestica',modify:(a:Attack)=>{a.damage*=1.12;a.size+=.15;}},
 soap:{name:"Last Bar of Soap",collection:'Domestica',modify:(a:Attack)=>{a.slow+=.18;a.speed*=1.08;}},
 rollingPin:{name:"Rolling Pin",collection:'Domestica',modify:(a:Attack)=>{a.damage+=.35;}},
 iron:{name:"Cold Iron",collection:'Domestica',modify:(a:Attack)=>{a.damage*=1.25;a.pierce+=2;}},
 kettleLid:{name:"Kettle Lid",collection:'Domestica',modify:(a:Attack)=>{a.bounces+=2;a.splashRadius+=55;a.splashDamage+=.4;}},
 fuse:{name:"Burnt Fuse",collection:'Domestica',modify:(a:Attack)=>{a.accel+=180;a.splashRadius+=75;a.splashDamage+=.6;}},
 familyPhoto:{name:"Family Photograph",collection:'Domestica',modify:(a:Attack)=>{a.echo+=1;a.damage*=1.2;}},
 chandelier:{name:"Fallen Chandelier",collection:'Domestica',modify:(a:Attack)=>{a.offsets.push(-.36,.36);a.splashRadius+=90;a.splashDamage+=.8;}},
 houseKey:{name:"Key to Nowhere",collection:'Domestica',modify:(a:Attack)=>{a.homing+=4;a.pierce+=2;a.damage*=1.35;}},
} satisfies Record<string,Definition>;
export type Item=keyof typeof catalog;
export const itemOrder=Object.keys(catalog) as Item[];
export function compileAttack(items:Iterable<Item>):Attack {
 const a:Attack={damage:1,offsets:[0],speed:440,cooldown:400,splashRadius:0,splashDamage:0,color:0xe8d7ad,bounces:0,pierce:0,homing:0,blast:0,split:0,deathBurst:0,lifetime:1.3,wave:0,gravity:0,returning:0,echo:0,expireBurst:0,slow:0,spin:0,accel:0,size:0,orbit:0};
 const owned=new Set(items);
 for(const id of itemOrder)if(owned.has(id))catalog[id].modify(a);
 // Collection metamorphosis and named pair synergies, computed once per build.
 if([...owned].filter(id=>catalog[id].collection==='Domestica').length>=3){a.damage*=1.15;a.cooldown*=.9;}
 if(owned.has('fuse')&&owned.has('chandelier')){a.splashRadius+=30;a.splashDamage+=.4;}
 if(owned.has('spoon')&&owned.has('teacup')){a.damage+=.2;a.size+=.1;}
 if(owned.has('familyPhoto')&&owned.has('houseKey')){a.echo+=1;a.homing+=1;}
 a.damage=Math.max(.1,a.damage);a.cooldown=Math.max(100,a.cooldown);a.speed=Math.max(70,Math.min(950,a.speed));a.offsets=a.offsets.slice(0,24);a.split=Math.min(6,a.split);a.echo=Math.min(3,a.echo);a.slow=Math.min(.65,a.slow);a.size=Math.min(2,a.size);a.lifetime=Math.max(.25,Math.min(6,a.lifetime));
 return a;
}
export type Target={x:number;y:number;hp:number};
export function applyHit(a:Attack,target:Target,targets:readonly Target[]){
 target.hp-=a.damage;
 if(a.splashRadius>0)for(const other of targets)if(other!==target&&other.hp>0&&Math.hypot(other.x-target.x,other.y-target.y)<a.splashRadius)other.hp-=a.splashDamage;
}

export type Quality='S'|'A'|'B'|'C';
export const quality:Record<Item,Quality>={prism:'S',mushroom:'S',battery:'S',spring:'B',metronome:'A',needle:'A',mirror:'A',fang:'A',eye:'A',firecracker:'A',kaleidoscope:'A',bell:'A',apple:'B',ribbon:'B',clock:'B',marble:'B',scissors:'A',compass:'B',dice:'A',candle:'B',tooth:'A',magnet:'B',spool:'C',feather:'A',radio:'A',shell:'A',mask:'C',hourglass:'C',rose:'B',star:'B',thimble:'A',kite:'B',yoYo:'A',crayon:'C',musicbox:'S',button:'B',rattle:'B',crown:'A',lantern:'A',match:'B',snowglobe:'S',pocketwatch:'A',gear:'B',coil:'A',plug:'C',pendulum:'B',blackPearl:'S',moth:'A',thorn:'B',acorn:'C',rib:'A',tear:'A',finger:'B',tongue:'C',halo:'A',reliquary:'B',tarot:'C',keyhole:'S',ink:'A',eraser:'C',teacup:'C',doormat:'C',clothespin:'B',spoon:'B',soap:'B',rollingPin:'B',iron:'A',kettleLid:'A',fuse:'A',familyPhoto:'A',chandelier:'S',houseKey:'S'};
export function rollRelic(pool:readonly Item[],rng:()=>number,preferred?:string):Item|undefined{
 if(!pool.length)return undefined;
 const roll=rng(),tier:Quality=roll<.08?'S':roll<.50?'A':roll<.85?'B':'C';
 const group=pool.filter(id=>quality[id]===tier);
 const candidates=group.length?group:pool,weighted=preferred?candidates.flatMap(id=>catalog[id].collection===preferred?[id,id,id]:[id]):candidates;return weighted[Math.floor(rng()*weighted.length)];
}
