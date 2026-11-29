import Phaser from 'phaser';
import {settings,toggleSetting,cycleVolume} from './settings';
import {audio} from './audio';
import {clearRun} from './runSave';
import type {ChapterId} from './chapters';
import {resetTutorial} from './tutorial';
export class PauseScene extends Phaser.Scene{
 private rows:Phaser.GameObjects.Text[]=[];
 private selection=0;
 private page:'pause'|'settings'|'accessibility'|'confirm'='pause';
 private action:'restart'|'title'='restart';
 private seed=0;private chapter:ChapterId='infantia';
 private title!:Phaser.GameObjects.Text;
 private hint!:Phaser.GameObjects.Text;
 constructor(){super('pause');}
 init(data:{seed:number;chapter?:ChapterId}){this.seed=data.seed;this.chapter=data.chapter??'infantia';this.page='pause';this.selection=0;}
 create(){
 const g=this.add.graphics();g.fillStyle(0x100d17,.76);g.fillRect(0,0,960,640);g.fillStyle(0x29202c);g.fillRect(278,110,404,420);g.fillStyle(0x987050);g.fillRect(284,116,392,408);g.fillStyle(0x211b29);g.fillRect(288,120,384,400);g.fillStyle(0x513845);g.fillRect(302,184,356,2);
 this.title=this.add.text(480,155,'',{fontFamily:'Georgia, serif',fontSize:'32px',color:'#e6d8b7'}).setOrigin(.5);
 this.rows=Array.from({length:6},(_,i)=>{const o=this.add.text(480,214+i*43,'',{fontFamily:'Georgia, serif',fontSize:'21px',color:'#e6d8b7'}).setOrigin(.5).setInteractive({useHandCursor:true});o.on('pointerover',()=>{if(i<this.labels().length){this.selection=i;this.refresh();}});o.on('pointerdown',()=>{if(i<this.labels().length)this.choose(i);});return o;});
 this.hint=this.add.text(480,495,'',{fontFamily:'monospace',fontSize:'12px',color:'#b9a7a1',align:'center'}).setOrigin(.5);
 const keyboard=this.input.keyboard!;
 const handler=(event:KeyboardEvent)=>{if(event.repeat)return;if(event.key==='Escape'){if(this.page==='pause')this.resumeRun();else this.go(this.page==='accessibility'?'settings':'pause');return;}const n=this.labels().length;if(event.key==='ArrowUp'||event.key==='ArrowDown'){this.selection=(this.selection+(event.key==='ArrowUp'?n-1:1))%n;this.refresh();}else if(event.key==='Enter')this.choose(this.selection);};
 keyboard.on('keydown',handler);this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>keyboard.off('keydown',handler));
 this.refresh();
 }
 private labels(){if(this.page==='accessibility')return ['Tutorial: '+(settings.tutorial?'ON':'OFF'),'Reduced motion: '+(settings.reducedMotion?'ON':'OFF'),'High contrast: '+(settings.highContrast?'ON':'OFF'),'Reduced effects: '+(settings.lowEffects?'ON':'OFF'),'Replay tutorial tips','Back'];if(this.page==='settings')return ['Lighting: '+(settings.lighting?'ON':'OFF'),'Camera shake: '+(settings.shake?'ON':'OFF'),'Control hints: '+(settings.hints?'ON':'OFF'),'Music: '+Math.round(settings.musicVolume*100)+'%','Effects: '+Math.round(settings.sfxVolume*100)+'%','Accessibility ›'];if(this.page==='confirm')return ['Cancel',this.action==='restart'?'Restart expedition':'Abandon expedition'];return ['Resume expedition','Settings','Restart expedition','Save & return to museum','Abandon expedition'];}
 private refresh(){const labels=this.labels();this.title.setText(this.page==='pause'?'EXPEDITION PAUSED':this.page==='settings'?'SETTINGS':this.page==='accessibility'?'ACCESSIBILITY':'ARE YOU SURE?');this.rows.forEach((o,i)=>{o.setVisible(i<labels.length);o.setText(i<labels.length?(i===this.selection?'›  ':'')+labels[i]:'').setColor(i===this.selection?'#ffefc3':'#a99590');});this.hint.setText(this.page==='confirm'?'Current progress will be lost.':'↑ ↓ Select · Enter / Click · Esc Back');}
 private go(page:'pause'|'settings'|'accessibility'|'confirm'){this.page=page;this.selection=0;this.refresh();}
 private resumeRun(){this.scene.resume('museum');this.scene.stop();}
 private choose(i:number){if(this.page==='accessibility'){if(i===5)this.go('settings');else if(i===4){resetTutorial();if(!settings.tutorial)toggleSetting('tutorial');this.hint.setText('Tutorial tips reset.');}else{toggleSetting((['tutorial','reducedMotion','highContrast','lowEffects'] as const)[i]);this.refresh();}return;}if(this.page==='settings'){if(i===5)this.go('accessibility');else if(i>=3){cycleVolume(i===3?'musicVolume':'sfxVolume');audio.sync();audio.play('select');this.refresh();}else{toggleSetting((['lighting','shake','hints'] as const)[i]);this.refresh();}return;}if(this.page==='confirm'){if(i===0){this.go('pause');return;}if(!clearRun()){this.hint.setText('Cannot discard save: storage unavailable');return;}this.scene.stop('museum');this.scene.start(this.action==='restart'?'museum':'title',this.action==='restart'?{seed:this.seed,chapter:this.chapter}:undefined);return;}if(i===0)this.resumeRun();else if(i===1)this.go('settings');else if(i===3){const museum=this.scene.get('museum') as Phaser.Scene & {saveRun():boolean};if(!museum.saveRun()){this.hint.setText('Save failed — expedition remains open');return;}this.scene.stop('museum');this.scene.start('title');}else{this.action=i===2?'restart':'title';this.go('confirm');}}
}
