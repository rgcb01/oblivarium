import Phaser from 'phaser';
import {audio} from './audio';
import {chapterOf,type ChapterId} from './chapters';
import {loadRun,clearRun,type RunSave} from './runSave';
export function parseSeed(value:string):number|null {
 const s=value.trim();if(!/^\d{1,10}$/.test(s))return null;
 const n=Number(s);return Number.isSafeInteger(n)&&n>=0&&n<=4294967295?n:null;
}
export class TitleScene extends Phaser.Scene {
 private digits='';private mode=false;private field!:Phaser.GameObjects.Text;private hint!:Phaser.GameObjects.Text;private focusIndex=0;
 private options:Phaser.GameObjects.Text[]=[];
 private saved:RunSave|null=null;private pendingSeed:number|null=null;private pendingChapter:ChapterId='infantia';
 private labels(){return this.saved?['CONTINUE EXPEDITION','NEW EXPEDITION','CUSTOM SEED','MUSEUM ARCHIVE','CONTROLS','DOMESTICA — PREVIEW']:['NEW EXPEDITION','CUSTOM SEED','MUSEUM ARCHIVE','CONTROLS','DOMESTICA — PREVIEW'];}
 constructor(){super('title');}
 create(){
 audio.setMusic('title');
 this.digits='';this.mode=false;this.focusIndex=0;this.options=[];this.saved=loadRun();this.pendingSeed=null;
 const g=this.add.graphics();g.fillStyle(0x17131e);g.fillRect(0,0,960,640);
 // Museum entrance, with carved display cases and a recessed central arch.
 for(const x of [40,740]){
 g.fillStyle(0x29202c);g.fillRect(x,90,180,440);g.fillStyle(0x513845);g.fillRect(x+8,98,164,424);
 g.fillStyle(0x987050);g.fillRect(x+12,102,156,5);g.fillStyle(0x211b29);g.fillRect(x+20,120,140,350);
 for(let i=0;i<3;i++){g.fillStyle(0x40313e);g.fillRect(x+24,126+i*114,132,102);g.fillStyle(0x69505d);g.fillRect(x+24,224+i*114,132,4);}
 }
 g.fillStyle(0x302633);g.fillRect(250,80,460,472);g.fillStyle(0x513845);g.fillRect(265,88,430,450);g.fillStyle(0x211b29);g.fillRect(280,105,400,420);
 g.fillStyle(0x987050);g.fillRect(265,88,430,4);g.fillRect(265,535,430,4);
 for(let i=0;i<16;i++){g.fillStyle(0x40313e);g.fillRect(i*60,560,58,80);}
 for(const x of [235,725]){g.fillStyle(0x987050);g.fillRect(x-8,200,16,24);g.fillStyle(0xe9a45d);g.fillRect(x-3,191,6,17);g.fillStyle(0xffefc3);g.fillRect(x-1,196,2,8);}
 const center=(y:number,text:string,size:string,color:string)=>this.add.text(480,y,text,{fontFamily:'Georgia, serif',fontSize:size,color,align:'center'}).setOrigin(.5);
 center(142,'OBLIVARIUM','54px','#e6d8b7');center(193,'THE MUSEUM OF FORGOTTEN THINGS','15px','#b08a64');
 center(245,'Every forgotten thing finds its way here.','17px','#b9a7a1');
 const labels=this.labels();
 labels.forEach((label,i)=>{const o=center(286+i*32,label,'23px','#d0b39c').setInteractive({useHandCursor:true});o.on('pointerover',()=>{this.focusIndex=i;this.refresh();});o.on('pointerdown',()=>this.choose(i));this.options.push(o);});
 this.field=center(475,'','18px','#e8c477').setInteractive({useHandCursor:true});this.field.on('pointerdown',()=>{if(this.pendingSeed!==null)this.confirmNew();});this.hint=center(509,'','13px','#b9a7a1');
 center(595,'SPECIMEN 000  /  COLLECTION I: INFANTIA','13px','#947579');
 this.refresh();
 const keyboard=this.input.keyboard!;
 keyboard.on('keydown',(event:KeyboardEvent)=>{if(event.repeat)return;if(this.pendingSeed!==null){if(event.key==='Enter')this.confirmNew();else if(event.key==='Escape'){this.pendingSeed=null;this.refresh();}return;}if(this.mode){if(event.key==='Escape'){this.mode=false;this.refresh();}else if(event.key==='Backspace'){this.digits=this.digits.slice(0,-1);this.refresh();}else if(event.key==='Enter'){const n=parseSeed(this.digits);if(n!==null)this.startRun(n);else this.hint.setText('Enter a number from 0 to 4294967295');}else if(/^\d$/.test(event.key)&&this.digits.length<10){this.digits+=event.key;this.refresh();}return;}
 if(event.key==='ArrowUp'||event.key==='ArrowDown'){const n=this.labels().length;this.focusIndex=(this.focusIndex+(event.key==='ArrowUp'?n-1:1))%n;this.refresh();}else if(event.key==='Enter')this.choose(this.focusIndex);});
 this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>keyboard.removeAllListeners('keydown'));
 this.cameras.main.fadeIn(320,17,14,24);
 }
 private refresh(){const labels=this.labels();this.options.forEach((o,i)=>o.setColor(i===this.focusIndex?'#ffefc3':'#a99590').setText((i===this.focusIndex?'›  ':'')+labels[i]));this.field.setText(this.pendingSeed!==null?'Replace saved expedition? Click to confirm':this.mode?'SEED: '+this.digits+'_':this.saved?'Saved: '+chapterOf(this.saved.chapter).name+' '+this.saved.floor+'/'+chapterOf(this.saved.chapter).floors.length+' · '+this.saved.items.length+' relics · '+this.saved.wallet.hp+'/6 HP':'');this.hint.setText(this.pendingSeed!==null?'Enter confirm · Esc cancel':this.mode?'Type digits · Enter to begin · Esc to cancel':'↑ ↓ Select   ·   Enter / Click Confirm');}
 private choose(i:number){if(this.pendingSeed!==null){this.pendingSeed=null;this.refresh();return;}audio.play('select');const label=this.labels()[i];if(label==='CONTINUE EXPEDITION'){if(loadRun())this.scene.start('museum',{resume:true});else this.scene.restart();}else if(label==='NEW EXPEDITION')this.startRun(Date.now()>>>0);else if(label==='CUSTOM SEED'){this.mode=true;this.digits='';this.refresh();}else if(label==='DOMESTICA — PREVIEW')this.startRun(Date.now()>>>0,'domestica');else if(label==='MUSEUM ARCHIVE')this.scene.start('collection');else{this.mode=false;this.refresh();this.field.setText('WASD move · Arrows / Mouse attack');this.hint.setText('E bomb · F buy · Esc pause · R restart');}}
 private startRun(seed:number,chapter:ChapterId='infantia'){this.pendingChapter=chapter;if(this.saved){this.mode=false;this.pendingSeed=seed;this.refresh();}else this.scene.start('museum',{seed,chapter:this.pendingChapter});}
 private confirmNew(){if(this.pendingSeed===null)return;const seed=this.pendingSeed;if(!clearRun()){this.hint.setText('Cannot replace save: browser storage unavailable');return;}this.pendingSeed=null;this.scene.start('museum',{seed,chapter:this.pendingChapter});}
}
