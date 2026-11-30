import {itemOrder,type Item,type Attack} from './items';
import {shopSlots,shopPositions,restockLimit,type ShopState} from './shop';
import {ARENA_PERIOD} from './bossArena';
import {chapterFloor,chapterOf,isChapter,type ChapterId} from './chapters';
import type {Room} from './dungeon';
import {stats,type Actor,type Bullet} from './enemies';
import type {Shot} from './projectiles';
import type {Wallet} from './economy';
export const runSaveKey='oblivarium.expedition.v1';
type SavedShot=Omit<Shot,'hit'>&{hit:number[]};
type Remains={x:number;y:number;kind:string}[];
export type RunSave={wideArenas?:boolean;irregularArenas?:boolean;perimeterDoors?:boolean;chapter?:ChapterId;seed:number;floor:number;clock:number;past:{visited:number;total:number;cleared:number};kills:number;rooms:Room[];roomIndex:number;items:Item[];wallet:Wallet;x:number;y:number;nextShot:number;hurtUntil:number;lastAim:number;moveAim:number;knockX:number;knockY:number;enemies:Actor[];bullets:Bullet[];shots:SavedShot[];echoes:{at:number;angle:number;attack:Attack}[];planted:{x:number;y:number;at:number}[];remains:{index:number;marks:Remains}[]};
export function packShots(shots:readonly Shot[],enemies:readonly Actor[]):SavedShot[]{return shots.map(s=>({...s,hit:[...s.hit].map(e=>enemies.indexOf(e as Actor)).filter(i=>i>=0)}));}
export function unpackShots(shots:readonly SavedShot[],enemies:readonly Actor[]):Shot[]{return shots.map(s=>({...s,hit:new Set(s.hit.map(i=>enemies[i]).filter(Boolean))}));}
const digest=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(16);};
export function encodeRun(s:RunSave){const payload=JSON.stringify(s);return JSON.stringify({version:1,payload,checksum:digest(payload)});}
const number=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
const count=(n:unknown):n is number=>number(n)&&Number.isSafeInteger(n)&&n>=0;
const point=(p:any)=>p&&number(p.x)&&number(p.y);
const list=(a:unknown,max:number):a is any[]=>Array.isArray(a)&&a.length<=max;
function valid(s:any):s is RunSave{
 if(!s||(s.perimeterDoors!==undefined&&typeof s.perimeterDoors!=='boolean')||(s.irregularArenas!==undefined&&typeof s.irregularArenas!=='boolean')||(s.wideArenas!==undefined&&typeof s.wideArenas!=='boolean')||!count(s.seed)||s.seed>0xffffffff||!count(s.floor)||s.floor<1||(s.chapter!==undefined&&!isChapter(s.chapter))||s.floor>chapterOf(s.chapter).floors.length||!number(s.clock)||s.clock<0||!count(s.kills)||!s.past||!['visited','total','cleared'].every(k=>count(s.past[k]))||!point(s))return false;
 if(!s.wallet||!['hp','coins','bombs','keys'].every(k=>count(s.wallet[k]))||s.wallet.hp<1||s.wallet.hp>6)return false;
 if(!list(s.items,itemOrder.length)||new Set(s.items).size!==s.items.length||s.items.some((id:Item)=>!itemOrder.includes(id)))return false;
 if(!list(s.rooms,32)||!count(s.roomIndex)||s.roomIndex>=s.rooms.length||!s.rooms.length)return false;
 const kinds=['start','combat','treasure','secret','archive','boss','shop','puzzle','exchange','restoration','trial','donation','shrine','quarantine','curator','vault','broken','corridor'];
 if(s.rooms.some((r:any)=>!point(r)||!Number.isInteger(r.x)||!Number.isInteger(r.y)||!kinds.includes(r.kind)||typeof r.cleared!=='boolean'||(r.expandedDecorated!==undefined&&typeof r.expandedDecorated!=='boolean')||!list(r.obstacles,128)||r.obstacles.some((o:any)=>!point(o)||!number(o.w)||!number(o.h))||(r.reward!==undefined&&!itemOrder.includes(r.reward))||(r.environment&&(!list(r.environment.pits,128)||!list(r.environment.bridges,128)||!list(r.environment.decor,128)||!list(r.environment.rocks,128)))))return false;
 if(s.rooms.some((r:any)=>{const a=r.shop;if(a===undefined)return false;if(!a||r.kind!=='shop'||!['kiosk','supply','emporium'].includes(a.kind)||!count(a.seed)||a.seed>0xffffffff||a.floor!==s.floor||!count(a.revision)||a.revision>restockLimit(a)||!count(a.vends)||a.vends>2||!['halfHeart','bomb','key'].includes(a.dispenser)||r.reward!==undefined||!r.cleared)return true;const slots=shopPositions((a as ShopState).kind);return !list(r.drops,slots.length)||new Set(r.drops.map((d:any)=>d.x+','+d.y)).size!==r.drops.length||r.drops.some((d:any)=>!point(d)||!slots.some(p=>p.x===d.x&&p.y===d.y)||!['heart','halfHeart','bomb','key'].includes(d.kind)||!count(d.amount)||d.amount<1||d.amount>2||!count(d.price)||d.price<1||d.price>8||(d.originalPrice!==undefined&&(!count(d.originalPrice)||d.originalPrice!==d.price+1)));}))return false;
 if(s.rooms.some((r:any)=>{const a=r.bossArena;return a!==undefined&&(!a||r.kind!=='boss'||a.kind!==chapterFloor(s.chapter??'infantia',s.floor).boss||!number(a.elapsed)||a.elapsed<0||a.elapsed>=ARENA_PERIOD||!count(a.cycle)||!count(a.phase)||a.phase<1||a.phase>3);}))return false;
 if(s.rooms.some((r:any)=>(r.hazards!==undefined&&(!list(r.hazards,8)||r.hazards.some((h:any)=>!point(h)||!['puddle','steam','glass','spark'].includes(h.kind)||!number(h.radius)||h.radius<=0||h.radius>100||!number(h.phase)||(h.disabled!==undefined&&typeof h.disabled!=='boolean'))))||r.obstacles.some((o:any)=>o.furniture!==undefined&&(!['pot','table','cupboard'].includes(o.furniture)||(o.hp!==undefined&&(!number(o.hp)||o.hp<0))))))return false;
 if(s.rooms.some((r:any)=>r.secretDoors!==undefined&&((r.kind!=='secret'&&r.kind!=='archive')||!list(r.secretDoors,r.kind==='archive'?1:4)||new Set(r.secretDoors).size!==r.secretDoors.length||r.secretDoors.some((k:unknown)=>typeof k!=='string'||!s.rooms.some((n:Room)=>(n.kind==='start'||n.kind==='combat')&&n.x+','+n.y===k&&Math.abs(n.x-r.x)+Math.abs(n.y-r.y)===1))||r.hidden!==(r.secretDoors.length===0))))return false;
 if(s.rooms.some((r:any)=>{const special=['exchange','restoration','trial','donation','shrine','quarantine','curator','vault','broken'].includes(r.kind);if(!special)return r.special!==undefined;if(!r.special||typeof r.special.used!=='boolean'||r.reward!==undefined)return true;if(r.kind==='donation')return !r.cleared||r.special.wave!==undefined||!count(r.special.donated)||r.special.donated>9||r.special.used!==(r.special.donated===9);if(r.kind==='curator')return !r.cleared||!count(r.special.event)||r.special.event>2;if(r.kind==='vault')return !r.cleared||!list(r.special.sequence,4)||r.special.sequence.length!==4||r.special.sequence.some((v:unknown)=>!count(v)||v>2)||!count(r.special.progress)||r.special.progress>4||r.special.used!==(r.special.progress===4);if(r.kind==='broken'&&!['rush','crossfire'].includes(r.special.anomaly))return true;if(r.kind!=='trial'&&r.kind!=='quarantine'&&r.kind!=='broken')return !r.cleared||r.special.wave!==undefined||r.special.donated!==undefined;if((r.kind==='quarantine'||r.kind==='broken')&&r.special.wave===2)return true;if(!count(r.special.wave)||r.special.wave>3||r.special.used!==(r.special.wave>0)||r.cleared!==(r.special.wave===0||r.special.wave===3))return true;return !list(r.special.lineup,2)||r.special.lineup.length!==2||r.special.lineup.some((k:unknown)=>!['doll','soldier','jack','friend','dustMite','kettle','coat','portrait','vacuum','lamp'].includes(k as string));}))return false;
 if(new Set(s.rooms.map((r:Room)=>r.x+','+r.y)).size!==s.rooms.length||s.rooms.filter((r:Room)=>r.kind==='boss').length!==1||s.rooms[0].kind!=='start')return false;
 if(!['nextShot','hurtUntil','lastAim','moveAim','knockX','knockY'].every(k=>number(s[k])))return false;
 if(!list(s.enemies,16)||s.enemies.some((e:any)=>!point(e)||!Object.prototype.hasOwnProperty.call(stats,e.kind)||!number(e.hp)||e.hp<=0||!number(e.maxHp)||!['approach','windup','attack','recover'].includes(e.state)))return false;
 if(s.rooms[s.roomIndex].cleared!==!s.enemies.length)return false;
 if(!list(s.bullets,256)||s.bullets.some((b:any)=>!point(b)||!number(b.vx)||!number(b.vy)||!number(b.life)))return false;
 if(!list(s.shots,512)||s.shots.some((b:any)=>!point(b)||!number(b.vx)||!number(b.vy)||!number(b.life)||!b.attack||!list(b.attack.offsets,24)||!list(b.hit,16)||b.hit.some((i:unknown)=>!count(i)||i>=s.enemies.length)))return false;
 if(!list(s.echoes,64)||!list(s.planted,128)||!list(s.remains,32))return false;
 if(s.echoes.some((e:any)=>!number(e.at)||!number(e.angle)||!e.attack||!list(e.attack.offsets,24))||s.planted.some((b:any)=>!point(b)||!number(b.at))||s.remains.some((r:any)=>!count(r.index)||r.index>=s.rooms.length||!list(r.marks,128)||r.marks.some((m:any)=>!point(m)||typeof m.kind!=='string')))return false;
 return true;
}
export function decodeRun(raw:string|null):RunSave|null{
 try{if(!raw||raw.length>2_000_000)return null;const e=JSON.parse(raw);if(e.version!==1||typeof e.payload!=='string'||e.checksum!==digest(e.payload))return null;const s=JSON.parse(e.payload);if(!valid(s))return null;
 // JSON duplicates shared rock references; restore identity used by the renderer.
 for(const room of s.rooms)if(room.environment)room.environment.rocks=room.obstacles;
 return s;
 }catch{return null;}
}
export function loadRun():RunSave|null{try{return decodeRun(localStorage.getItem(runSaveKey));}catch{return null;}}
export function storeRun(s:RunSave):boolean{try{localStorage.setItem(runSaveKey,encodeRun(s));return true;}catch{return false;}}
export function clearRun():boolean{try{localStorage.removeItem(runSaveKey);return true;}catch{return false;}}
