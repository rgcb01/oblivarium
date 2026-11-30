import type {ArenaOffsets} from './arena';
import type Phaser from 'phaser';
import type {Room} from './dungeon';
import type {Decor} from './environment';
import {COLS,ROWS,TILE,cell} from './roomGrid';
type G=Phaser.GameObjects.Graphics;
const ink=0x29202c,shadow=0x302633,wood=0x987050,light=0xd0b39c;
const hash=(x:number,y:number,seed:number)=>((Math.imul(x+seed,73856093)^Math.imul(y,19349663))>>>0);
function pixel(g:G,x:number,y:number,w:number,h:number,c:number){g.fillStyle(c);g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
function stamp(g:G,x:number,y:number,rows:readonly string[],p:number,colors:Record<string,number>){rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!=='.')pixel(g,x+i*p,y+j*p,p,p,colors[c]??ink);}));}
const roomPalettes:Partial<Record<Room['kind'],number[]>>={start:[0x4c3b45,0x503e48,0x493843,0x54414a],treasure:[0x51433d,0x594a40,0x55463d,0x4d4039],secret:[0x35313f,0x393442,0x3c3746,0x342e3b],puzzle:[0x393b4b,0x3e4050,0x424253,0x373847],boss:[0x42303c,0x47313d,0x493440,0x45313b],shop:[0x3b393b,0x403d3d,0x44403f,0x3e3a3c]};
const stones=[0x40313e,0x443440,0x483642,0x42323f];
export function worldFloor(g:G,seed:number,kind:Room['kind'],textured=false,texturedWalls=false){
 if(!textured)pixel(g,40,80,880,500,shadow);
 else{if(!texturedWalls)pixel(g,40,80,880,40,shadow);else pixel(g,40,116,880,4,shadow);pixel(g,40,540,880,40,shadow);pixel(g,40,120,50,420,shadow);pixel(g,870,120,50,420,shadow);}
 const colors=roomPalettes[kind]??stones;
 // The floor uses exactly the same origin, pitch and extents as room content.
 if(!textured)for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++){
 const center=cell(col,row),x=center.x-TILE/2,y=center.y-TILE/2,n=hash(col,row,seed);
 pixel(g,x,y,TILE,TILE,0x332833);
 pixel(g,x+2,y+2,TILE-4,TILE-4,colors[n%4]);
 pixel(g,x+4,y+4,TILE-8,3,0x64505a);
 pixel(g,x+4,y+7,2,TILE-12,0x594550);
 pixel(g,x+4,y+TILE-5,TILE-8,3,0x302633);
 pixel(g,x+TILE-5,y+7,3,TILE-12,0x352932);
 if(n%3===0){pixel(g,x+14,y+16,8,2,0x55434a);pixel(g,x+20,y+18,2,6,0x55434a);}
 if(n%7===0){pixel(g,x+36,y+24,2,8,0x302633);pixel(g,x+30,y+32,8,2,0x302633);}
 }
 // A deep, cutaway room shell: high back wall, tapered side walls and low front lip.
 const wall=kind==='boss'?0x65404b:kind==='shop'?0x5e5144:0x66505a;
 const panel=kind==='boss'?0x50303e:kind==='shop'?0x49433c:0x50404b;
 if(!texturedWalls){pixel(g,20,72,920,22,ink);
 pixel(g,26,76,908,8,0x947579);
 pixel(g,28,84,904,25,wall);
 for(let x=38;x<920;x+=60){
  const w=Math.min(58,920-x);
  pixel(g,x,87,w,17,panel);pixel(g,x+2,88,w-4,2,0x81626b);
  pixel(g,x+2,101,w-4,2,0x392a36);
  if(hash(x,0,seed)%4===0){pixel(g,x+22,92,2,7,0x382a36);pixel(g,x+24,98,6,2,0x382a36);}
 }
 pixel(g,28,108,904,6,0x987050);pixel(g,28,114,904,4,ink);}
 // The side walls recede toward the floor and leave the existing collision boundary clear.
 for(const x of [20,910]){
  pixel(g,x,94,30,482,ink);pixel(g,x+4,98,22,474,wall);
  pixel(g,x+6,100,4,470,0x947579);
  for(let y=120;y<560;y+=60){pixel(g,x+11,y,12,52,panel);pixel(g,x+12,y+1,10,2,0x81626b);pixel(g,x+12,y+48,10,2,0x392a36);}
  pixel(g,x+(x===20?26:0),118,4,440,0x987050);
 }
 // Low foreground rim; do not obscure the playable floor.
 pixel(g,20,570,920,22,ink);pixel(g,26,574,908,11,wall);pixel(g,30,574,900,3,0x987050);pixel(g,30,585,900,3,0x392a36);
 for(const x of [20,908])for(const y of [72,568]){
  pixel(g,x,y,32,24,ink);pixel(g,x+4,y+4,24,16,wall);pixel(g,x+6,y+5,20,3,0x947579);pixel(g,x+10,y+10,12,8,0x987050);
 }
 g.fillStyle(0x120e18,.24);g.fillRect(50,118,860,8);g.fillRect(50,126,860,4);
 g.fillStyle(0x120e18,.16);g.fillRect(50,130,9,440);g.fillRect(901,130,9,440);
}
export function doorArt(g:G,x:number,y:number,w:number,h:number,neighbor:Room,cleared:boolean,animated=false){
 if(neighbor.hidden)return;
 const horizontal=w>h,top=horizontal&&y<300;
 const c=neighbor.kind==='combat'||neighbor.kind==='start'?0x987050:accents[neighbor.kind];
 const open=cleared&&!neighbor.locked;
 const l=horizontal?x:x-18,t=horizontal?(top?76:550):y,W=horizontal?w:40,H=horizontal?44:h;
 pixel(g,l-4,t-4,W+8,H+8,ink);
 pixel(g,l,t,W,H,0x513845);pixel(g,l+3,t+3,W-6,H-6,c);
 pixel(g,l+7,t+7,W-14,H-14,0x29202c);
 pixel(g,l+10,t+10,W-20,H-20,open||animated?0x15111d:0x604650);
 if(horizontal){
  pixel(g,l+8,t+4,W-16,3,0xd0b39c);
  for(const dx of [3,W-9]){pixel(g,l+dx,t+8,6,H-12,c);pixel(g,l+dx,t+8,2,H-12,0xd0b39c);}
  if(!open&&!animated)for(let i=13;i<W-10;i+=12){pixel(g,l+i,t+10,3,H-20,0x29202c);pixel(g,l+i+3,t+10,2,H-20,c);}
 }else{
  pixel(g,l+4,t+8,3,H-16,0xd0b39c);
  for(const dy of [3,H-9])pixel(g,l+8,t+dy,W-16,6,c);
  if(!open&&!animated)for(let i=13;i<H-10;i+=12){pixel(g,l+10,t+i,W-20,3,0x29202c);pixel(g,l+10,t+i+3,W-20,2,c);}
 }
 if(neighbor.kind!=='combat'&&neighbor.kind!=='start'){
 const ex=horizontal?l+W/2-5:l+W/2-5,ey=horizontal?t+3:t+H/2-5;
 pixel(g,ex-2,ey-2,14,14,ink);stamp(g,ex,ey,emblems[neighbor.kind],2,{'1':c});
 }
 if(neighbor.locked){pixel(g,l+W/2-5,t+H/2-5,10,12,ink);pixel(g,l+W/2-3,t+H/2-3,6,8,light);}
}
export function pitArt(g:G,x:number,y:number,w:number,h:number){const l=x-w/2,t=y-h/2;pixel(g,l,t,w,h,ink);pixel(g,l+3,t+3,w-6,h-6,0x15111d);pixel(g,l+3,t+3,w-6,8,0x594352);pixel(g,l+5,t+11,w-10,4,0x38283b);for(let i=6;i<w-8;i+=16){pixel(g,l+i,t+3,8,3,0x81626b);pixel(g,l+i,t+h-6,10,3,0x493645);}for(let j=16;j<h-8;j+=16){pixel(g,l+3,t+j,3,8,0x493645);pixel(g,l+w-6,t+j,3,8,0x493645);}}
export function bridgeArt(g:G,x:number,y:number,w:number,h:number){const l=x-w/2,t=y-h/2;pixel(g,l,t,w,h,ink);for(let j=2;j<h-2;j+=12){const size=Math.min(10,h-j-2);pixel(g,l+3,t+j,w-6,size,wood);pixel(g,l+5,t+j,w-10,2,0xb18b61);pixel(g,l+7,t+j+5,w-14,2,0x765140);}for(const a of [l+2,l+w-6]){pixel(g,a,t,4,h,0x513845);for(let j=5;j<h;j+=24)pixel(g,a,t+j,4,3,light);}}
export function rockArt(g:G,x:number,y:number,w:number,h:number,breakable:boolean){const l=x-w/2,t=y-h/2;const rows=hash(Math.round(x),Math.round(y),31)%2===0?['....111111......','..1122222211....','.1233333332211..','123344433333221.','1234443333333221','1234433333333221','1233333333333221','1223333333322221','.12222222222211.','..11111111111...']:['.....111111.....','...1122222211...','..123333333221..','.12334433333221.','1233444333333221','1233333333333221','1223333333333221','.12233333322221.','..122222222211..','...111111111....'];stamp(g,l,t,rows,Math.min(w/16,h/10),{'1':ink,'2':0x514b59,'3':0x817685,'4':0xb4a3a4});if(breakable){const p=Math.min(w/16,h/10);stamp(g,l+4*p,t+2*p,['1...','.1..','..1.','.1..','1...'],p,{'1':0x433443});}}
export function crateArt(g:G,x:number,y:number,w:number,h:number,breakable:boolean,movable=false){const l=x-w/2,t=y-h/2;pixel(g,l+3,t+5,w,h,0x211b29);pixel(g,l,t,w,h,ink);pixel(g,l+3,t+3,w-6,h-6,breakable?wood:0x817685);pixel(g,l+5,t+5,w-10,3,breakable?0xc49a6d:0xb4a3a4);for(let i=10;i<w-5;i+=10)pixel(g,l+i,t+8,2,h-14,breakable?0x65483e:0x514b59);pixel(g,l+4,t+h-8,w-8,4,0x513845);for(const a of [l+5,l+w-9])for(const b of [t+5,t+h-9])pixel(g,a,b,4,4,movable?0xd7aa65:ink);}
const props:Record<Decor['kind'],string[]>={crayon:['.111111.','19999941','.111111.'],button:['.111.','18881','18181','18881','.111.'],paper:['11111','14441','14341','14411','111..'],toy:['.111.','16661','16a61','16661','.111.']};
export function decorArt(g:G,d:Decor){stamp(g,d.x-8,d.y-5,props[d.kind],2,{'1':0x302633,'9':0xa35065,'4':0xd0b39c,'8':0x89769f,'3':0x947579,'6':0x859b75,'a':0xd7aa65});}
export function plateArt(g:G,x:number,y:number,solved:boolean){pixel(g,x-29,y-29,58,58,ink);pixel(g,x-25,y-25,50,50,solved?0x73a984:0x927453);pixel(g,x-21,y-21,42,42,solved?0x526e59:0x604650);for(const dx of [-16,12])for(const dy of [-16,12])pixel(g,x+dx,y+dy,4,4,light);pixel(g,x-12,y-2,24,4,solved?0xb6d3a0:0xb99460);}
export function trapArt(g:G,x:number,y:number,state:'idle'|'warning'|'active'){const c=state==='active'?0xa35065:state==='warning'?0xd7aa65:0x51404d;pixel(g,x-40,y-40,80,80,ink);pixel(g,x-38,y-38,76,76,c);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const a=x+i*24,b=y+j*24;pixel(g,a-5,b-5,10,10,ink);if(state==='active'){pixel(g,a-5,b,10,6,0xd0b39c);pixel(g,a-3,b-6,6,8,0xf1dfc3);pixel(g,a-1,b-11,2,6,0xf1dfc3);}else if(state==='warning')pixel(g,a-2,b-2,4,4,light);}}

export function pitClusterArt(g:G,pits:readonly {x:number;y:number;w:number;h:number}[]){
 // Fill the whole connected void before drawing only exposed edges.
 for(const p of pits)pixel(g,p.x-p.w/2,p.y-p.h/2,p.w,p.h,0x15111d);
 for(const p of pits){const l=p.x-p.w/2,t=p.y-p.h/2,w=p.w,h=p.h;
 const adjacent=(dx:number,dy:number)=>pits.some(q=>q!==p&&Math.abs(q.x-p.x-dx)<1&&Math.abs(q.y-p.y-dy)<1);
 if(!adjacent(0,-h)){pixel(g,l,t,w,3,0x29202c);pixel(g,l,t+3,w,6,0x594352);for(let i=4;i<w-4;i+=12)pixel(g,l+i,t+3,6,2,0x81626b);}
 if(!adjacent(0,h))pixel(g,l,t+h-4,w,4,0x493645);
 if(!adjacent(-w,0))pixel(g,l,t,4,h,0x493645);
 if(!adjacent(w,0))pixel(g,l+w-4,t,4,h,0x38283b);
 }}
export function fireArt(g:G,x:number,y:number,hp:number,t:number){
 pixel(g,x-16,y+6,32,8,0x211b29);pixel(g,x-12,y+2,24,10,0x29202c);
 pixel(g,x-10,y+4,20,5,0x65483e);pixel(g,x-8,y+2,5,4,0x987050);pixel(g,x+3,y+2,5,4,0x987050);
 if(hp<=0){pixel(g,x-6,y,12,4,0x514b59);pixel(g,x-2,y-2,4,2,0x817685);return;}
 const f=Math.floor(t/100+x/7)%4;
 const frames=[['...1....','...12...','..1221..','..1231..','.122331.','11234421','12344421','.122221.'],['....1...','...121..','...123..','..12231.','.122331.','11234421','12344421','.122221.'],['..1.....','..12....','..1231..','.12231..','.123331.','11234421','12344421','.122221.'],['.....1..','....12..','..1123..','..12331.','.122331.','11234421','12344421','.122221.']];
 for(let i=0;i<3;i++){g.fillStyle(0xd7aa65,.025);g.fillRect(x-42+i*10,y-32+i*8,84-i*20,64-i*16);}
 stamp(g,x-16,y-24,frames[f],4,{'1':0xa35065,'2':0xdb7655,'3':0xe9a45d,'4':0xf1dfc3});
 const h=Math.floor(t/90+x)%7;pixel(g,x+4-h,y-30-h*2,2,2,0xd7aa65);
}
export function pixelShadow(g:G,x:number,y:number,w:number,h:number){g.fillStyle(0x120e18,.45);g.fillRect(Math.round(x-w*.4),Math.round(y-h/2),Math.round(w*.8),h);g.fillRect(Math.round(x-w/2),Math.round(y-h*.25),w,Math.round(h*.5));}

const emblems:Record<Room['kind'],string[]>={
 start:['..1..','.111.','11111','11.11','11.11'],
 combat:['1...1','.1.1.','..1..','.1.1.','1...1'],
 treasure:['1.1.1','11111','.111.','.111.','11111'],
 shop:['.111.','1.1.1','11111','1.1.1','.111.'],
 boss:['.111.','11111','1.1.1','11111','.1.1.'],
 archive:['11111','1...1','1.1.1','1...1','11111'],
 donation:['.111.','1.1.1','11111','1.1.1','.111.'],
 quarantine:['1...1','11111','..1..','11111','1...1'],
 curator:['1111.','1...1','1111.','1.1..','1..1.'],
 broken:['1...1','.1.1.','..1..','.1...','1.111'],
 corridor:['..1..','.111.','1.1.1','..1..','..1..'],
 vault:['.111.','1...1','11111','1.1.1','11111'],
 shrine:['..1..','.111.','11111','.111.','..1..'],
 exchange:['.111.','1....','11111','....1','.111.'],
 restoration:['..1..','..1..','11111','..1..','..1..'],
 trial:['1...1','.1.1.','..1..','.1.1.','1...1'],
 secret:['.111.','1...1','...1.','..1..','..1..'],
 puzzle:['111..','1.111','111.1','..111','..111']
};
const accents:Record<Room['kind'],number>={start:0xb08a64,combat:0x947579,treasure:0xd7aa65,shop:0x79a58e,boss:0xa35065,secret:0x77688a,puzzle:0xa58abf,exchange:0x79aeb2,restoration:0x9ab38a,trial:0xc28e63,archive:0xb5a2cc,donation:0xd1b66e,shrine:0xc27f98,quarantine:0xd37b62,curator:0x8cb4d2,vault:0x97b5ae,broken:0xda927f,corridor:0x7793b1};
export function roomIdentityArt(g:G,kind:Room['kind'],seed:number,t:number){
 const c=accents[kind];
 // Wall displays sit outside the walkable area, away from the central doors.
 for(const x of [280,680]){
  if(kind==='combat'&&hash(x,0,seed)%3===0){pixel(g,x-12,86,24,18,ink);pixel(g,x-10,88,20,14,0x443440);pixel(g,x-8,90,8,2,0x69505d);continue;}
  pixel(g,x-17,78,34,32,ink);pixel(g,x-14,81,28,26,c);pixel(g,x-11,84,22,20,0x392a36);
  stamp(g,x-7,86,emblems[kind],3,{'1':c});
  pixel(g,x-14,81,28,2,light);
 }
 if(kind==='boss'||kind==='treasure'||kind==='shop'){
  for(const x of [230,730]){
   pixel(g,x-12,84,24,22,ink);pixel(g,x-9,86,18,18,c);pixel(g,x-7,88,14,12,0x513845);
   pixel(g,x-2,90,4,8,c);
   g.fillStyle(c,.045);g.fillRect(x-52,118,104,55);g.fillStyle(c,.035);g.fillRect(x-32,118,64,35);
   pixel(g,x-2,104,4,2+Math.floor(t/180+x)%3,c);
  }
 }
 if(kind==='secret'){for(let i=0;i<12;i++){const x=100+i*65,y=88+hash(i,3,seed)%12;pixel(g,x,y,2,8,0x302633);pixel(g,x+2,y+6,6,2,0x302633);}}
 if(kind==='puzzle'){for(const x of [110,850]){pixel(g,x-12,86,24,18,ink);pixel(g,x-9,89,18,12,0x514b59);pixel(g,x-3,92,6,6,c);}}
}

export function remainsArt(g:G,x:number,y:number,kind:string){
 const c=kind==='soldier'?0x68704c:kind==='friend'?0x77688a:kind==='jack'?0x987050:0x947579;
 const n=kind==='lastFriend'?14:8;
 g.fillStyle(0x120e18,.25);g.fillRect(Math.round(x-n),Math.round(y-3),n*2,10);
 for(let i=0;i<6;i++){const dx=((i*17+Math.floor(x))%23)-11,dy=((i*13+Math.floor(y))%11)-5;pixel(g,x+dx,y+dy,3+i%3,2+i%2,c);if(i%2===0)pixel(g,x+dx,y+dy,2,1,0xd0b39c);}
 if(kind==='doll'||kind==='lastFriend'){pixel(g,x-3,y+4,6,4,0xd0b39c);pixel(g,x+4,y-2,3,3,0xa35065);}
}
export function rubbleArt(g:G,x:number,y:number,w:number){
 const n=Math.min(20,w/2);
 g.fillStyle(0x120e18,.22);g.fillRect(x-n,y-5,n*2,13);
 for(let i=0;i<7;i++){const dx=(i*19%37)-18,dy=(i*11%19)-9;pixel(g,x+dx,y+dy,5+i%3,4,0x514b59);pixel(g,x+dx+1,y+dy,3,1,0x817685);}
}

// Distinct non-colliding floor layouts, leaving all entrances and pickups usable.
export function specialRoomArt(g:G,kind:Room['kind']){
 if(kind==='treasure'){
  g.fillStyle(0x6b5039,.35);g.fillRect(420,258,120,144);g.lineStyle(2,0xd7aa65,.65);g.strokeRect(426,264,108,132);g.strokeRect(434,272,92,116);for(const x of [438,522])for(const y of [276,384])pixel(g,x-3,y-3,6,6,0xd7aa65);
 }else if(kind==='shop'){
  for(const x of [300,420,540,660]){g.fillStyle(0x302633,.55);g.fillRect(x-43,292,86,76);g.lineStyle(2,0x79a58e,.5);g.strokeRect(x-43,292,86,76);pixel(g,x-38,296,76,3,0x987050);}
  for(const x of [150,810]){pixel(g,x-26,132,52,22,ink);pixel(g,x-23,134,46,15,wood);pixel(g,x-19,136,38,3,light);}
 }else if(kind==='boss'){
  g.lineStyle(3,0xa35065,.3);g.strokeCircle(480,330,155);g.lineStyle(1,0xd69a91,.32);g.strokeCircle(480,330,145);for(let i=0;i<8;i++){const a=i*Math.PI/4,x=480+Math.cos(a)*155,y=330+Math.sin(a)*155;pixel(g,x-4,y-4,8,8,0x69505d);}
 }else if(kind==='corridor'){
  g.fillStyle(0x26303f,.45);g.fillRect(90,280,780,100);g.fillRect(430,120,100,420);g.lineStyle(2,0x7793b1,.45);g.strokeRect(100,288,760,84);g.strokeRect(438,130,84,400);
  for(const x of [210,330,630,750]){pixel(g,x-16,326,32,8,0x7793b1);}
 }else if(kind==='archive'){
  for(const x of [230,730])for(const y of [180,450]){pixel(g,x-45,y-18,90,36,ink);pixel(g,x-42,y-15,84,30,0x51455c);for(let i=0;i<7;i++)pixel(g,x-38+i*11,y-12,8,24,i%2?0x77688a:0x987050);}g.lineStyle(2,0xb5a2cc,.55);g.strokeRect(365,286,230,88);
 }else if(kind==='secret'){
  for(const x of [220,740])for(const y of [190,470]){g.fillStyle(0x29202c,.6);g.fillRect(x-30,y-12,60,24);pixel(g,x-23,y-7,18,3,0x77688a);pixel(g,x+6,y+3,15,3,0x513845);}
  g.lineStyle(2,0x77688a,.42);g.strokeRect(380,292,200,76);
 }
}

// One continuous cutaway shell around a rectangular expanded arena, not a wall per cell.
export function expandedFloor(g:G,a:ArenaOffsets,textured:boolean){
 const x=20+a.left,y=72+a.top,right=940+a.right,bottom=592+a.bottom,W=right-x,H=bottom-y;
 if(!textured)pixel(g,x+30,y+46,W-60,H-68,0x443440);
 pixel(g,x,y,W,46,ink);pixel(g,x+6,y+5,W-12,9,0x947579);pixel(g,x+10,y+15,W-20,23,0x66505a);
 for(let xx=x+18;xx<right-25;xx+=60){pixel(g,xx,y+17,Math.min(54,right-12-xx),16,0x50404b);pixel(g,xx+2,y+18,Math.min(50,right-14-xx),2,0x81626b);}
 pixel(g,x+10,y+38,W-20,6,wood);
 for(const xx of [x,right-30]){pixel(g,xx,y+22,30,H-44,ink);pixel(g,xx+5,y+26,20,H-52,0x66505a);pixel(g,xx+10,y+30,3,H-60,wood);}
 pixel(g,x,bottom-22,W,22,ink);pixel(g,x+8,bottom-18,W-16,10,0x66505a);pixel(g,x+10,bottom-16,W-20,3,wood);
 // Margins beyond the tile grid, no seams between cells.
 pixel(g,x+30,y+46,40,H-68,shadow);pixel(g,right-70,y+46,40,H-68,shadow);pixel(g,x+30,bottom-52,W-60,30,shadow);
 if(a.void){const v=a.void,l=v.x-v.w/2,t=v.y-v.h/2;pixel(g,l,t,v.w,v.h,0x211b29);g.lineStyle(12,ink);g.strokeRect(l,t,v.w,v.h);g.lineStyle(4,wood);g.strokeRect(l,t,v.w,v.h);}
}

export function perimeterDoorArt(g:G,x:number,y:number,dx:number,dy:number,neighbor:Room,cleared:boolean,progress:number){
 const horizontal=dy!==0,c=neighbor.kind==='combat'||neighbor.kind==='start'?wood:accents[neighbor.kind],l=x-(horizontal?50:18),t=y-(horizontal?18:50),W=horizontal?100:36,H=horizontal?36:100;
 pixel(g,l-3,t-3,W+6,H+6,ink);pixel(g,l,t,W,H,0x513845);pixel(g,l+3,t+3,W-6,H-6,c);pixel(g,l+7,t+7,W-14,H-14,0x17131e);
 const shutter=Math.max(0,1-progress);if(shutter>.01){if(horizontal){pixel(g,l+8,t+8,(W-16)*shutter,H-16,0x69505d);for(let i=0;i<(W-18)*shutter;i+=10)pixel(g,l+8+i,t+8,3,H-16,c);}else{pixel(g,l+8,t+8,W-16,(H-16)*shutter,0x69505d);for(let i=0;i<(H-18)*shutter;i+=10)pixel(g,l+8,t+8+i,W-16,3,c);}}
 if(neighbor.locked){pixel(g,x-6,y-4,12,11,light);pixel(g,x-2,y,4,5,ink);}else if(!cleared){pixel(g,x-4,y-4,8,8,0xa35065);}
 if(neighbor.kind!=='combat'&&neighbor.kind!=='start'){const rows=emblems[neighbor.kind];if(rows)stamp(g,x-dx*26-5,y-dy*26-5,rows,2,{'1':c});}
}
