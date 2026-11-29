import Phaser from 'phaser';
import {catalog,type Item} from './items';
import {chapterOf,type ChapterId} from './chapters';
export type RunResult={won:boolean;chapter?:ChapterId;seed:number;floor:number;floors:number;elapsed:number;visited:number;total:number;cleared:number;kills:number;hp:number;items:Item[];forms:string[]};
export function formatDuration(ms:number){const seconds=Math.max(0,Math.floor(ms/1000));return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}
export class ResultsScene extends Phaser.Scene{
 private result!:RunResult;
 private selection=0;
 private options:Phaser.GameObjects.Text[]=[];
 constructor(){super('results');}
 init(data:RunResult){this.result=data;this.selection=0;this.options=[];}
 create(){
 const r=this.result,c=r.won?0xd7aa65:0xa35065,g=this.add.graphics();
 g.fillStyle(0x100d17,.89);g.fillRect(0,0,960,640);
 g.fillStyle(0x29202c);g.fillRect(155,48,650,544);g.fillStyle(c);g.fillRect(161,54,638,532);g.fillStyle(0x211b29);g.fillRect(165,58,630,524);
 const text=(x:number,y:number,value:string,size:string,color='#e6d8b7')=>this.add.text(x,y,value,{fontFamily:'Georgia, serif',fontSize:size,color,align:'center'}).setOrigin(.5);
 text(480,91,r.won?'COLLECTION CLEARED':'SPECIMEN LOST','32px',r.won?'#e8c477':'#d69a91');
 text(480,130,r.won?'All '+r.floors+' floors of '+chapterOf(r.chapter).name+' cleared.':'Lost on floor '+r.floor+' / '+r.floors,'17px','#b9a7a1');
 g.lineStyle(1,c,.65);g.lineBetween(190,155,770,155);
 const stats=[['TIME',formatDuration(r.elapsed)],['ROOMS',r.visited+'/'+r.total],['ENEMIES',String(r.kills)],['RELICS',String(r.items.length)],['LIFE',Math.max(0,r.hp)+'/6'],['CLEARED',String(r.cleared)]];
 stats.forEach(([label,value],i)=>{const x=270+(i%3)*210,y=180+Math.floor(i/3)*64;text(x,y,label,'12px','#b9a7a1');text(x,y+25,value,'23px');});
 text(480,313,'RELICS RECOVERED','13px','#b08a64');
 if(!r.items.length)text(480,344,'No relics recovered','15px','#947579');
 r.items.forEach((id,i)=>{const col=i%15,row=Math.floor(i/15),count=Math.min(15,r.items.length-row*15),x=480+(col-(count-1)/2)*32,y=344+row*34;if(this.textures.exists('item-'+id)){const image=this.add.image(x,y,'item-'+id).setDisplaySize(28,28).setInteractive();image.on('pointerover',()=>detail.setText(catalog[id].name));image.on('pointerout',()=>detail.setText(r.forms.length?r.forms.join(' / '):'No metamorphosis'));}});
 const detail=text(480,409,r.forms.length?r.forms.join(' / '):'No metamorphosis','13px','#bca5d5');
 text(480,435,'SEED '+r.seed+'  /  FLOOR '+r.floor+'/'+r.floors,'12px','#947579');
 const labels=['Replay seed','New expedition','Return to museum'];
 labels.forEach((label,i)=>{const option=text(480,464+i*35,label,'20px').setInteractive({useHandCursor:true});option.on('pointerover',()=>{this.selection=i;refresh();});option.on('pointerdown',()=>choose(i));this.options.push(option);});
 const refresh=()=>this.options.forEach((o,i)=>o.setText((i===this.selection?'›  ':'')+labels[i]).setColor(i===this.selection?'#ffefc3':'#a99590'));
 const choose=(i:number)=>{this.scene.stop('museum');if(i===2)this.scene.start('title');else this.scene.start('museum',{seed:i===0?r.seed:Date.now()>>>0,chapter:r.chapter??'infantia'});};
 const keyboard=this.input.keyboard!;
 const handler=(event:KeyboardEvent)=>{if(event.repeat)return;if(event.key==='Escape'){choose(2);return;}if(event.key==='r'||event.key==='R'){choose(0);return;}if(event.key==='ArrowUp'||event.key==='ArrowDown'){this.selection=(this.selection+(event.key==='ArrowUp'?2:1))%3;refresh();}else if(event.key==='Enter')choose(this.selection);};
 keyboard.on('keydown',handler);this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>keyboard.off('keydown',handler));refresh();
 }
}
