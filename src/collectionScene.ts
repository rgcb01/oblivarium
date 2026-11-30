import Phaser from 'phaser';
import {catalog,itemOrder,quality} from './items';
import {itemInfo} from './itemInfo';
import {forms} from './transformations';
import {enemyIds,formIds,museumCollection} from './collection';
import {audio} from './audio';
const enemyNames={doll:'The Forgotten Doll',soldier:'Toy Soldier',jack:'Broken Jack',friend:'Imaginary Friend',nurseryWarden:'The Nursery Warden',clockworkKing:'The Clockwork King',lastFriend:'The Last Friend',dustMite:'Dust Mite',kettle:'Forgotten Kettle',hollowHearth:'The Hollow Hearth',coat:'Hollow Coat',portrait:'Watching Portrait',mirrorKeeper:'The Mirror Keeper',vacuum:'Restless Vacuum',lamp:'Dying Lamp',emptyHost:'The Empty Host'};
const enemyNotes={doll:'A discarded companion. Warns before lunging.',soldier:'A wooden sentinel. Retreats and fires three aimed shots.',jack:'A broken surprise. Charges and releases rotating volleys.',friend:'An invisible playmate. Controls space with radial waves.',nurseryWarden:'Porcelain guardian of the nursery. Rattle waves and rocking charges.',clockworkKing:'Brass ruler of the playroom. Rotating gears and bullet curtains.',lastFriend:'The guardian of Infantia. Six attacks across three phases.',dustMite:'A mass of dust that lunges and scatters debris.',kettle:'A boiling vessel that fires accelerating steam volleys.',hollowHearth:'A cold stove that remembers fire. Its vents, boiling waves and ash fill the kitchen.',coat:'A coat without its owner. Lunges after a warning.',portrait:'A watching picture that fires bouncing volleys.',mirrorKeeper:'A fractured mirror that sends reflections across the hallway.',vacuum:'A forgotten appliance that charges after a long warning.',lamp:'A light left burning, casting curved volleys.',emptyHost:'The last inhabitant of a house that no longer remembers its family.'};
const formNotes={Anatomica:'Three Anatomica relics awaken the Abomination.',Mechanica:'Three Mechanica relics assemble the Automaton.',Naturalia:'Three Naturalia relics awaken the Overgrowth.',Sacra:'Three Sacra relics reveal the Seraph.',Occulta:'Three Occulta relics invoke the Hexborn.',Infantia:'Three Infantia relics awaken the Plaything.',Impossibilia:'Three Impossibilia relics reveal the Paradox.',Domestica:'Three Domestica relics awaken the Caretaker: +15% damage and 10% shorter shot cooldown.'};
type Tab=0|1|2;
type Entry={id:string;name:string;known:boolean;detail:string;texture?:string;frame?:number;tag?:string};
export class CollectionScene extends Phaser.Scene{
 private tab:Tab=0;private selected=0;private page=0;private content!:Phaser.GameObjects.Container;
 constructor(){super('collection');}
 preload(){for(const id of itemOrder)if(!this.textures.exists('item-'+id))this.load.image('item-'+id,import.meta.env.BASE_URL+'art/item-'+id+'.png');for(const id of enemyIds){const size=(id==='lastFriend'||id==='nurseryWarden'||id==='clockworkKing'||id==='hollowHearth'||id==='mirrorKeeper'||id==='emptyHost')?96:id==='friend'?48:32;if(!this.textures.exists('enemy-'+id))this.load.spritesheet('enemy-'+id,import.meta.env.BASE_URL+'art/enemy-'+id+'.png',{frameWidth:size,frameHeight:size});}}
 create(){this.tab=0;this.selected=0;this.page=0;audio.setMusic('title');this.content=this.add.container();this.renderArchive();
 const keyboard=this.input.keyboard!;const handler=(e:KeyboardEvent)=>{if(e.repeat)return;if(e.key==='Escape'){this.scene.start('title');return;}if(e.key==='Tab'){e.preventDefault();this.setTab(((this.tab+1)%3) as Tab);return;}const length=this.entries().length;const moves:Record<string,number>={ArrowLeft:-1,ArrowRight:1,ArrowUp:-8,ArrowDown:8,PageUp:-32,PageDown:32};if(e.key in moves){this.selected=Phaser.Math.Clamp(this.selected+moves[e.key],0,length-1);this.page=Math.floor(this.selected/32);this.renderArchive();}};
 keyboard.on('keydown',handler);this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>keyboard.off('keydown',handler));}
 private setTab(tab:Tab){this.tab=tab;this.selected=0;this.page=0;audio.play('select');this.renderArchive();}
 private entries():Entry[]{const r=museumCollection.snapshot();
 if(this.tab===0)return itemOrder.map(id=>({id,name:catalog[id].name,known:r.relics.includes(id),detail:itemInfo[id][0]+'\n\n“'+itemInfo[id][1]+'”',texture:'item-'+id,tag:catalog[id].collection+' / Quality '+quality[id]}));
 if(this.tab===1)return enemyIds.map(id=>({id,name:enemyNames[id],known:r.seen.includes(id),detail:enemyNotes[id],texture:'enemy-'+id,frame:0,tag:r.defeated.includes(id)?'DEFEATED':'ENCOUNTERED'}));
 return formIds.map(id=>({id,name:forms[id],known:r.forms.includes(id),detail:formNotes[id],tag:id}));}
 private renderArchive(){this.content.removeAll(true);const g=this.add.graphics();this.content.add(g);g.fillStyle(0x17131e);g.fillRect(0,0,960,640);g.fillStyle(0x29202c);g.fillRect(24,84,590,466);g.fillRect(630,84,306,466);g.lineStyle(2,0x987050);g.strokeRect(24,84,590,466);g.strokeRect(630,84,306,466);
 const text=(x:number,y:number,value:string,size=14,color='#e6d8b7',wrap=0)=>{const t=this.add.text(x,y,value,{fontFamily:'Georgia, serif',fontSize:size+'px',color,wordWrap:wrap?{width:wrap}:undefined});this.content.add(t);return t;};
 const button=(x:number,y:number,value:string,fn:()=>void,color='#d7aa65')=>{const t=text(x,y,value,18,color).setInteractive({useHandCursor:true});t.on('pointerdown',fn);return t;};
 const r=museumCollection.snapshot(),entries=this.entries(),entry=entries[this.selected];text(24,15,'THE MUSEUM ARCHIVE',30);text(24,53,'Completed expeditions '+r.expeditions+'  /  Victories '+r.victories,14,'#b9a7a1');button(844,28,'BACK',()=>this.scene.start('title'));
 const tabs=['RELICS '+r.relics.length+'/'+itemOrder.length,'ENEMIES '+r.seen.length+'/'+enemyIds.length,'FORMS '+r.forms.length+'/'+formIds.length];
 tabs.forEach((label,i)=>button(44+i*192,101,label,()=>this.setTab(i as Tab),i===this.tab?'#ffefc3':'#a99590'));
 entries.slice(this.page*32,this.page*32+32).forEach((e,i)=>{const index=this.page*32+i,x=45+i%8*70,y=147+Math.floor(i/8)*80;g.fillStyle(index===this.selected?0x604650:0x211b29);g.fillRect(x,y,62,70);g.lineStyle(1,index===this.selected?0xe8c477:0x513845);g.strokeRect(x,y,62,70);
 if(e.known&&e.texture&&this.textures.exists(e.texture)){const img=this.add.image(x+31,y+33,e.texture,e.frame).setDisplaySize(42,42);this.content.add(img);}else text(x+31,y+29,e.known?'✦':'?',30,e.known?'#e8c477':'#69505d').setOrigin(.5);
 text(x+31,y+59,String(index+1).padStart(2,'0'),10,'#a99590').setOrigin(.5);const hit=this.add.zone(x+31,y+35,62,70).setInteractive({useHandCursor:true});this.content.add(hit);hit.on('pointerdown',()=>{this.selected=index;audio.play('select');this.renderArchive();});});
 if(entry){if(entry.known&&entry.texture&&this.textures.exists(entry.texture)){const image=this.add.image(783,173,entry.texture,entry.frame).setDisplaySize(100,100);this.content.add(image);}else text(783,173,entry.known?'✦':'?',72,entry.known?'#e8c477':'#69505d').setOrigin(.5);
 text(650,240,entry.known?entry.name:'Undiscovered',23,'#e6d8b7',264);text(650,305,entry.known?(entry.tag??''):'The archive awaits your discovery.',15,'#d7aa65',264);if(entry.known)text(650,365,entry.detail,18,'#b9a7a1',264);}
 if(this.page>0)button(45,505,'‹ Previous',()=>{this.page--;this.selected=this.page*32;this.renderArchive();});if((this.page+1)*32<entries.length)button(480,505,'Next ›',()=>{this.page++;this.selected=this.page*32;this.renderArchive();});
 text(24,577,'TAB category  ·  Arrows select  ·  Page Up/Down pages  ·  ESC back',15,'#b9a7a1');text(24,604,'Discoveries are recorded locally. No permanent combat bonuses.',13,'#947579');
 }
}
