import type Phaser from 'phaser';
import type {Kind} from './enemies';
import type {Item} from './items';
type G=Phaser.GameObjects.Graphics;
const palette:Record<string,number>={'1':0x29202c,'2':0x947579,'3':0xd0b39c,'4':0xf1dfc3,'5':0x513845,'6':0x859b75,'7':0x68704c,'8':0xbca5d5,'9':0xa35065,'a':0xd7aa65,'b':0x83cde0};
const sprites:Record<Kind|'player',string[]>={
 player:['...1111...','..144441..','.14444441.','.14144141.','.14444441.','..133331..','...1441...','..144441..','..11..11..'],
 doll:['..111111..','.12233321.','.12133121.','.12333321.','..155551..','.12222221.','1212922121','..122221..','..11..11..'],
 soldier:['..111111..','.16666661.','..133331..','..131131..','..133331..','.16777761.','1677776111','..166661..','..11..11..'],
 jack:['.91....19.','.19911991.','..144441..','..141141..','..149941..','...1111...','..1a1a1...','.1aaaaaa1.','.1a9aa9a1.','.11111111.'],
 friend:['...1111...','..188881..','.18888881.','.18188181.','.18888881.','.18811881.','.18888881.','.18188181.','.11.11.11.'],
 lastFriend:['.111..111.','1222112221','1233333321','.13133131.','.13333331.','..155551..','.12229221.','1222922221','1222222221','.111..111.']
};
export function sprite(g:G,kind:Kind|'player',x:number,y:number,scale:number,t:number,alpha=1,flip=false){
 const rows=sprites[kind];const ox=Math.round(x-5*scale),oy=Math.round(y-5*scale);
 rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(c==='.')return;const ix=flip?9-i:i;const foot=j===rows.length-1?Math.round(Math.sin(t/90+i)*scale*.4):0;g.fillStyle(palette[c]??0xffffff,alpha);g.fillRect(ox+ix*scale,oy+j*scale+foot,scale,scale);}));
}
const icons:Record<Item,string[]> = {
 prism:['..8..','.8b8.','8b4b8','.888.','..8..'],battery:['.111.','1bb11','1b4b1','1bbb1','.111.'],mushroom:['.666.','66466','66666','..3..','.333.'],spring:['.bbb.','...b.','.bbb.','.b...','.bbb.'],metronome:['..a..','.aaa.','.a4a.','a44aa','11111'],needle:['....b','...b.','..b..','.b...','a....'],mirror:['.aaa.','ab4ba','ab4ba','abbba','.aaa.'],fang:['.444.','4444.','.444.','..44.','..4..'],eye:['.333.','34443','34b43','34443','.333.'],firecracker:['...a.','..a..','.999.','.949.','.999.'],kaleidoscope:['.888.','.8b8.','.8a8.','.8b8.','.888.'],bell:['..a..','.aaa.','.aaa.','aaaaa','..a..'],apple:['..6..','.696.','99999','99999','.999.'],ribbon:['9...9','99.99','.999.','9...9','9...9'],clock:['.aaa.','a444a','a414a','a441a','.aaa.'],marble:['.bbb.','b44bb','b4b8b','bb88b','.bbb.'],scissors:['b...b','.b.b.','..b..','.9.9.','.9.9.'],compass:['.aaa.','a444a','a9b4a','a4b4a','.aaa.'],dice:['.333.','34443','34143','34443','.333.'],candle:['..a..','..9..','..4..','..4..','.aaa.'],tooth:['.444.','44444','44444','.4.4.','.4.4.'],magnet:['9...9','9...9','9...9','b999b','.999.'],spool:['aaaaa','.999.','.999.','.999.','aaaaa'],feather:['...44','..443','.443.','443..','3....'],radio:['..b..','.111.','1aab1','1bbb1','11111'],shell:['..33.','.343.','34343','33433','.333.'],mask:['.444.','41414','44444','.414.','..4..'],hourglass:['aaaaa','.4a4.','..a..','.a4a.','aaaaa'],rose:['.999.','99999','.999.','..6..','.66..'],star:['..a..','a.a.a','.aaa.','aaaaa','.a.a.']
};
export function itemSprite(g:G,id:Item,x:number,y:number){icons[id].forEach((row,j)=>[...row].forEach((c,i)=>{if(c!=='.'){g.fillStyle(palette[c]);g.fillRect(x-10+i*4,y-10+j*4,4,4);}}));}
export function floor(g:G,seed:number){
 g.fillStyle(0x302633);g.fillRect(40,80,880,500);
 for(let y=80;y<580;y+=20)for(let x=40;x<920;x+=40){const hash=Math.abs(Math.imul(x+seed,73856093)^Math.imul(y,19349663));g.fillStyle([0x3b303a,0x40333c,0x392e38][hash%3]);g.fillRect(x+(y%40?0:2),y,38,18);g.fillStyle(0x55434a,.35);g.fillRect(x+4,y+2,28,2);}
 g.lineStyle(4,0x8b6954);g.strokeRect(40,80,880,500);g.lineStyle(2,0x493645);g.strokeRect(46,86,868,488);
}
export function obstacleArt(g:G,x:number,y:number,w:number,h:number,wood:boolean){
 g.fillStyle(0x18141e,.45);g.fillRect(x-w/2+4,y-h/2+5,w,h);g.fillStyle(wood?0x65483e:0x55505e);g.fillRect(x-w/2,y-h/2,w,h);g.fillStyle(wood?0x987050:0x827888);g.fillRect(x-w/2+4,y-h/2+4,w-8,h-8);g.lineStyle(3,wood?0x50372f:0x514755);g.strokeRect(x-w/2+4,y-h/2+4,w-8,h-8);if(wood){g.lineBetween(x-w/2+6,y-h/2+6,x+w/2-6,y+h/2-6);g.lineBetween(x+w/2-6,y-h/2+6,x-w/2+6,y+h/2-6);}
}
