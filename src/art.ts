import type Phaser from 'phaser';
import type {Kind} from './enemies';
import type {Item} from './items';
import {motion,type Pose,type Direction} from './animation';
import {visualLayers,mutationCatalog} from './mutations';
import {anatomy} from './transformations';
type G=Phaser.GameObjects.Graphics;
const palette:Record<string,number>={'1':0x29202c,'2':0x947579,'3':0xd0b39c,'4':0xf1dfc3,'5':0x513845,'6':0x859b75,'7':0x68704c,'8':0xbca5d5,'9':0xa35065,'a':0xd7aa65,'b':0x83cde0};
const characters:Record<Kind|'player',{head:string;light:string;shade:string;body:string;accent:string;ears:boolean}>={
 player:{head:'4',light:'4',shade:'3',body:'3',accent:'8',ears:false},
 doll:{head:'3',light:'4',shade:'2',body:'2',accent:'9',ears:false},
 soldier:{head:'3',light:'4',shade:'2',body:'6',accent:'a',ears:false},
 jack:{head:'4',light:'4',shade:'3',body:'a',accent:'9',ears:false},
 friend:{head:'8',light:'4',shade:'8',body:'8',accent:'b',ears:false},
 nurseryWarden:{head:'3',light:'4',shade:'2',body:'9',accent:'a',ears:false},
 clockworkKing:{head:'b',light:'4',shade:'2',body:'a',accent:'9',ears:false},
 dustMite:{head:'3',light:'4',shade:'2',body:'5',accent:'2',ears:false},
 kettle:{head:'b',light:'4',shade:'2',body:'b',accent:'a',ears:false},
 hollowHearth:{head:'2',light:'4',shade:'5',body:'9',accent:'a',ears:false},
 coat:{head:'2',light:'4',shade:'5',body:'5',accent:'b',ears:false},
 portrait:{head:'b',light:'4',shade:'2',body:'a',accent:'8',ears:false},
 mirrorKeeper:{head:'b',light:'4',shade:'5',body:'8',accent:'a',ears:false},
 vacuum:{head:'6',light:'4',shade:'7',body:'6',accent:'a',ears:false},
 lamp:{head:'a',light:'4',shade:'5',body:'2',accent:'a',ears:false},
 emptyHost:{head:'8',light:'4',shade:'5',body:'5',accent:'a',ears:false},
 lastFriend:{head:'3',light:'4',shade:'2',body:'2',accent:'9',ears:true}
};
export function sprite(g:G,kind:Kind|'player',x:number,y:number,scale:number,t:number,alpha=1,flip=false,pose:Pose='idle',direction:Direction='front',items:Iterable<Item>=[]){
 const form=anatomy(kind==='player'?items:[]),c={...characters[kind]},m=motion(pose,t),p=scale*.625,ox=Math.round(x-8*p),oy=Math.round(y-8*p);
 if(form.organic){c.head='2';c.shade='9';c.light='3';}if(form.metal){c.body='b';c.accent='a';}if(form.growth){c.head='6';c.light='4';c.shade='7';}if(form.toy){c.accent='9';}
 const unit=p/(kind==='lastFriend'?4:2);const grid=kind==='lastFriend'?64:32;const factor=grid/32;
 const px=(i:number,j:number,w:number,h:number,col:string)=>{g.fillStyle(palette[col],alpha);const left=ox+(flip?grid-i*factor-w*factor:i*factor)*unit,top=oy+j*factor*unit;g.fillRect(Math.round(left),Math.round(top),Math.max(1,Math.round(left+w*factor*unit)-Math.round(left)),Math.max(1,Math.round(top+h*factor*unit)-Math.round(top)));};
 const rect=(i:number,j:number,w:number,h:number,col:string)=>px(Math.round(i*2),Math.round(j*2),Math.round(w*2),Math.round(h*2),col);
 const layers=kind==='player'?visualLayers(items):[];
 const paint=(behind:boolean)=>{for(const m of layers){if((m.layer==='back'||m.layer==='aura')!==behind)continue;if(direction==='back'&&m.layer==='face')continue;const dy=m.layer==='aura'?0:Math.round(motion(pose,t).bob*2);m.pixels.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!=='.')px(m.x+i,m.y+j+dy,1,1,c);}));}};
 paint(true);
 if(form.wings){const flap=m.frame%2;for(const side of [-1,1]){const x=side<0?-5:25;px(x,14+flap,12,8,'1');px(x+1,15+flap,10,5,'4');px(x+2,20+flap,7,3,'3');px(x+3,23+flap,4,2,'4');}}
 if(form.horns){px(4,-5,3,9,'1');px(5,-4,2,6,'9');px(24,-5,3,9,'1');px(24,-4,2,6,'9');}
 const b=m.bob, stride=m.stride;
 // Separate articulated feet and arms, then torso, head and face.
 if(kind!=='friend'){
 rect(4,12+stride*.45,3,4,'1');rect(5,12+stride*.45,1,2,c.shade);
 rect(9,12-stride*.45,3,4,'1');rect(10,12-stride*.45,1,2,c.shade);
 }else{rect(3,12+b,10,2,'1');rect(4,13+b,3,2,'8');rect(9,13+b,3,2,'8');}
 rect(4,8+b,8,6,'1');rect(5,9+b,6,4,c.body);rect(6,9+b,3,3,c.light);rect(7,11+b,2,2,c.accent);
 const reach=direction==='side'?m.arm:Math.min(m.arm,2);
 rect(2,9+b+stride*.35,3,4,'1');rect(3,10+b+stride*.35,1,2,c.shade);
 rect(11,9+b-stride*.35,3+reach,3,'1');rect(12,10+b-stride*.35,1+reach,1,c.head);
 if(c.ears){rect(1,0+b,5,5,'1');rect(2,1+b,3,3,'2');rect(10,0+b,5,5,'1');rect(11,1+b,3,3,'2');}
 rect(5,0+b,6,1,'1');rect(3,1+b,10,2,'1');rect(2,3+b,12,5,'1');rect(3,8+b,10,2,'1');
 rect(4,2+b,8,6,c.head);rect(3,4+b,10,3,c.head);rect(5,2+b,5,2,c.light);rect(4,7+b,8,2,c.shade);
 if(kind==='soldier'){rect(3,1+b,10,3,'6');rect(2,3+b,12,1,'1');rect(7,1+b,2,2,'a');}
 if(kind==='jack'){rect(1,0+b,4,2,'9');rect(11,0+b,4,2,'9');rect(6,0+b,4,2,'a');}
 if(direction!=='back'){
 const side=direction==='side';
 if(!side){rect(5,4+b,2,3,'1');rect(5,4+b,1,1,'4');}
 rect(9+(side?1:0),4+b,2,3,'1');rect(9+(side?1:0),4+b,1,1,'4');
 if(pose==='attack'){rect(side?10:7,7+b,3,2,'1');rect(side?11:8,8+b,1,1,'9');}
 else rect(side?10:7,7+b,2,1,'5');
 if(kind==='doll'||kind==='lastFriend'){rect(3,6+b,2,1,'9');rect(11,6+b,2,1,'9');rect(7,2+b,1,2,'5');}
 }else{rect(6,3+b,4,3,c.shade);rect(7,3+b,1,3,c.accent);}
 if(pose==='windup'){rect(6,8+b,4,1,'a');}
 if(pose==='hurt'){rect(4,3+b,8,1,'9');}
 // Half-cell highlights add native 32-grid details without enlarging the collision footprint.
 px(10,5+b*2,7,1,c.light);px(8,7+b*2,1,3,c.light);px(23,12+b*2,1,3,c.shade);px(10,19+b*2,1,3,c.light);px(13,25+b*2,4,1,c.shade);
 paint(false);
 const dy=b*2;
 if(form.metal){for(const x of [8,19]){px(x,26+Math.round(stride*(x===8?1:-1)),5,6,'1');px(x+1,27+Math.round(stride*(x===8?1:-1)),3,4,'b');}px(13,22+dy,6,3,'1');px(14,23+dy,4,1,'a');}
 if(form.organic){px(1,17+dy,6,8,'9');px(0,23+dy,3,5,'2');px(2,24+dy,2,4,'3');}
 if(form.growth){px(5,1+dy,3,7,'7');px(2,-1+dy,9,4,'6');px(23,5+dy,5,3,'6');}
 if(form.glassEye&&direction!=='back'){px(19,8+dy,7,8,'1');px(20,9+dy,5,6,'4');px(21,10+dy,3,4,'b');px(22,11+dy,1,2,'1');}
 if(form.fang&&direction!=='back'){px(17,16+dy,3,6,'4');px(18,22+dy,1,1,'3');}
 if(form.claw){px(26,18+dy,5,5,'1');px(29,17+dy,4,2,'b');px(29,21+dy,4,2,'b');}
 if(form.toy){px(10,21+dy,2,2,'a');px(20,21+dy,2,2,'a');}
 if(form.fractured){px(12,3+dy,2,5,'8');px(14,8+dy,3,1,'b');px(16,9+dy,1,5,'8');}
 if(kind==='lastFriend'){for(let i=0;i<5;i++){px(8+i*2,6,1,1,'4');px(9+i*2,23,1,1,'5');}}
}
const icons:Partial<Record<Item,string[]>> = {
 prism:['..8..','.8b8.','8b4b8','.888.','..8..'],battery:['.111.','1bb11','1b4b1','1bbb1','.111.'],mushroom:['.666.','66466','66666','..3..','.333.'],spring:['.bbb.','...b.','.bbb.','.b...','.bbb.'],metronome:['..a..','.aaa.','.a4a.','a44aa','11111'],needle:['....b','...b.','..b..','.b...','a....'],mirror:['.aaa.','ab4ba','ab4ba','abbba','.aaa.'],fang:['.444.','4444.','.444.','..44.','..4..'],eye:['.333.','34443','34b43','34443','.333.'],firecracker:['...a.','..a..','.999.','.949.','.999.'],kaleidoscope:['.888.','.8b8.','.8a8.','.8b8.','.888.'],bell:['..a..','.aaa.','.aaa.','aaaaa','..a..'],apple:['..6..','.696.','99999','99999','.999.'],ribbon:['9...9','99.99','.999.','9...9','9...9'],clock:['.aaa.','a444a','a414a','a441a','.aaa.'],marble:['.bbb.','b44bb','b4b8b','bb88b','.bbb.'],scissors:['b...b','.b.b.','..b..','.9.9.','.9.9.'],compass:['.aaa.','a444a','a9b4a','a4b4a','.aaa.'],dice:['.333.','34443','34143','34443','.333.'],candle:['..a..','..9..','..4..','..4..','.aaa.'],tooth:['.444.','44444','44444','.4.4.','.4.4.'],magnet:['9...9','9...9','9...9','b999b','.999.'],spool:['aaaaa','.999.','.999.','.999.','aaaaa'],feather:['...44','..443','.443.','443..','3....'],radio:['..b..','.111.','1aab1','1bbb1','11111'],shell:['..33.','.343.','34343','33433','.333.'],mask:['.444.','41414','44444','.414.','..4..'],hourglass:['aaaaa','.4a4.','..a..','.a4a.','aaaaa'],rose:['.999.','99999','.999.','..6..','.66..'],star:['..a..','a.a.a','.aaa.','aaaaa','.a.a.']
};
export function itemSprite(g:G,id:Item,x:number,y:number){
 const rows=icons[id]??mutationCatalog[id].pixels;
 // A 16-unit icon canvas with a beveled, outlined silhouette and one-pixel highlights.
 const u=1.5,ox=x-12,oy=y-12;
 const at=(i:number,j:number)=>rows[j]?.[i]??'.';
 const draw=(i:number,j:number,w:number,h:number,color:number)=>{g.fillStyle(color);g.fillRect(Math.round(ox+i*u),Math.round(oy+j*u),Math.max(1,Math.round((i+w)*u)-Math.round(i*u)),Math.max(1,Math.round((j+h)*u)-Math.round(j*u)));};
 rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(c==='.')return;const a=1+i*3,b=1+j*3;draw(a-1,b-1,5,5,0x29202c);}));
 rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(c==='.')return;const a=1+i*3,b=1+j*3;draw(a,b,3,3,palette[c]);if(at(i,j-1)==='.')draw(a,b,2,1,0xf1dfc3);if(at(i+1,j)==='.')draw(a+2,b+1,1,2,0x513845);}));
}
export function floor(g:G,seed:number){
 g.fillStyle(0x302633);g.fillRect(40,80,880,500);
 for(let y=80;y<580;y+=20)for(let x=40;x<920;x+=40){const hash=Math.abs(Math.imul(x+seed,73856093)^Math.imul(y,19349663));g.fillStyle([0x3b303a,0x40333c,0x392e38][hash%3]);g.fillRect(x+(y%40?0:2),y,38,18);g.fillStyle(0x55434a,.35);g.fillRect(x+4,y+2,28,2);}
 g.lineStyle(4,0x8b6954);g.strokeRect(40,80,880,500);g.lineStyle(2,0x493645);g.strokeRect(46,86,868,488);
}
export function obstacleArt(g:G,x:number,y:number,w:number,h:number,wood:boolean){
 g.fillStyle(0x18141e,.45);g.fillRect(x-w/2+4,y-h/2+5,w,h);g.fillStyle(wood?0x65483e:0x55505e);g.fillRect(x-w/2,y-h/2,w,h);g.fillStyle(wood?0x987050:0x827888);g.fillRect(x-w/2+4,y-h/2+4,w-8,h-8);g.lineStyle(3,wood?0x50372f:0x514755);g.strokeRect(x-w/2+4,y-h/2+4,w-8,h-8);if(wood){g.lineBetween(x-w/2+6,y-h/2+6,x+w/2-6,y+h/2-6);g.lineBetween(x+w/2-6,y-h/2+6,x-w/2+6,y+h/2-6);}
}
