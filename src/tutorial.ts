import type {Room} from './dungeon';
export const lessons={
 move:'WASD — Move your specimen. Explore through open doors.',
 shoot:'Arrow keys or mouse — Fire in any direction.',
 combat:'Avoid hostile projectiles. Defeat every enemy to reopen the doors.',
 treasure:'Approach the relic to inspect its effect, then walk over it to collect.',
 lock:'Golden locked doors need a key. Collect keys from cleared rooms.',
 shop:'Approach a product or machine and press F. Green marks indicate sales.',
 chest:'Press F near a chest. Locked chests need a key; reinforced chests need a bomb.',
 bomb:'Press E to plant a bomb. Bombs break rocks and damage nearby enemies.',
 puzzle:'Push the movable block onto the pressure plate to reveal the reward.',
 boss:'Watch the orange warning rings, dodge, then attack during recovery.',
 furniture:'Pots and tables break under your shots. Cupboards block projectiles.',
 puddle:'Water slows you and enemies. Keep moving on dry ground.',
 steam:'Steam vents warn before erupting. Bombs disable them permanently.',
 special:'Approach a museum station and press F. Examinations are voluntary.',
 descend:'Press F on the central hatch to descend. Your relics carry over.'
} as const;
export type Lesson=keyof typeof lessons;
export type TutorialContext={room:Room;moving:boolean;shooting:boolean;nearLocked:boolean;floor:number;x:number;y:number};
export const tutorialKey='oblivarium.tutorial.v1';
export function decodeLessons(raw:string|null):Lesson[]{try{const v=JSON.parse(raw??'[]');return Array.isArray(v)?(Object.keys(lessons) as Lesson[]).filter(k=>v.includes(k)):[];}catch{return [];}}
function load():Lesson[]{try{return decodeLessons(localStorage.getItem(tutorialKey));}catch{return [];}}
let seen=new Set<Lesson>(load());
const persist=()=>{try{localStorage.setItem(tutorialKey,JSON.stringify([...seen]));}catch{}};
export function resetTutorial(){seen.clear();persist();}
export function lessonCandidates(c:TutorialContext):Lesson[]{
 const r=c.room,out:Lesson[]=[];
 if(r.kind==='start'&&c.floor===1){out.push('move','shoot');}
 if(!r.cleared){out.push(r.boss?'boss':'combat','shoot');}
 if(r.boss&&r.cleared&&c.floor<3)out.push('descend');
 if(r.kind==='treasure'&&r.reward)out.push('treasure');
 if(r.kind==='shop')out.push('shop');
 if(r.puzzle&&!r.puzzle.solved)out.push('puzzle');
 if(r.cleared&&r.chest&&!r.chest.opened)out.push('chest');
 if(c.nearLocked)out.push('lock');
 if(r.special&&!r.special.used)out.push('special');
 if(r.hazards?.some(h=>h.kind==='steam'&&!h.disabled&&Math.hypot(c.x-h.x,c.y-h.y)<140))out.push('steam');
 if(r.hazards?.some(h=>h.kind==='puddle'&&Math.hypot(c.x-h.x,c.y-h.y)<110))out.push('puddle');
 if(r.obstacles.some(o=>o.furniture&&o.breakable&&!o.destroyed&&Math.hypot(c.x-o.x,c.y-o.y)<110))out.push('furniture');
 if(r.obstacles.some(o=>o.breakable&&!o.destroyed&&Math.hypot(c.x-o.x,c.y-o.y)<100))out.push('bomb');
 return out;
}
export class Tutorial{
 private active:Lesson|null=null;private since=0;private previousRoom:Room|null=null;
 step(t:number,c:TutorialContext,enabled:boolean):string{
  if(!enabled){this.active=null;return '';}
  if(this.previousRoom!==c.room){this.active=null;this.previousRoom=c.room;}
  const eligible=lessonCandidates(c);
  if(this.active){
   const done=(this.active==='move'&&c.moving)||(this.active==='shoot'&&c.shooting);
   if(done||t-this.since>=6500){seen.add(this.active);persist();this.active=null;}
   else if(!eligible.includes(this.active))this.active=null;
  }
  if(!this.active){this.active=eligible.find(k=>!seen.has(k))??null;this.since=t;}
  return this.active?lessons[this.active]:'';
 }
}
