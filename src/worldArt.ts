import type Phaser from 'phaser';
import type {Room} from './dungeon';
import type {Decor} from './environment';
import {COLS,ROWS,TILE,cell} from './roomGrid';
type G=Phaser.GameObjects.Graphics;
const ink=0x29202c,shadow=0x302633,wood=0x987050,light=0xd0b39c;
const hash=(x:number,y:number,seed:number)=>((Math.imul(x+seed,73856093)^Math.imul(y,19349663))>>>0);
function pixel(g:G,x:number,y:number,w:number,h:number,c:number){g.fillStyle(c);g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
function stamp(g:G,x:number,y:number,rows:readonly string[],p:number,colors:Record<string,number>){rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!=='.')pixel(g,x+i*p,y+j*p,p,p,colors[c]??ink);}));}
const stones=[0x40313e,0x443440,0x483642,0x42323f];
export function worldFloor(g:G,seed:number,kind:Room['kind']){
 pixel(g,40,80,880,500,shadow);
 const colors=kind==='boss'?[0x42303c,0x47313d,0x493440,0x45313b]:kind==='shop'?[0x3b393b,0x403d3d,0x44403f,0x3e3a3c]:stones;
 // The floor uses exactly the same origin, pitch and extents as room content.
 for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++){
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
 // Continuous perimeter walkway distinguishes the tile field from the walls.
 for(const y of [104,542]){pixel(g,62,y,836,2,0x76565d);pixel(g,62,y+3,836,2,0x29202c);}
 for(const x of [66,892])pixel(g,x,108,3,430,0x76565d);
 // Stepped wooden wainscot and carved corner blocks, entirely on the pixel grid.
 for(let x=40;x<920;x+=40){pixel(g,x,80,Math.min(40,920-x),20,ink);pixel(g,x+2,82,36,14,0x604650);pixel(g,x+4,84,32,2,0x927064);pixel(g,x+4,94,32,2,0x45313b);pixel(g,x,560,40,20,ink);pixel(g,x+2,564,36,10,0x604650);pixel(g,x+4,564,32,2,0x927064);}
 for(let y=100;y<560;y+=40)for(const x of [40,904]){pixel(g,x,y,16,Math.min(40,560-y),ink);pixel(g,x+2,y+2,12,Math.min(36,558-y),0x604650);pixel(g,x+4,y+4,2,Math.min(32,556-y),0x927064);}
 for(const x of [40,896])for(const y of [80,556]){pixel(g,x,y,24,24,ink);pixel(g,x+3,y+3,18,18,0x876653);pixel(g,x+6,y+6,12,12,0x513845);pixel(g,x+8,y+8,8,8,0xb08a64);}
}
export function doorArt(g:G,x:number,y:number,w:number,h:number,neighbor:Room,cleared:boolean){
 if(neighbor.hidden){pixel(g,x,y,w,h,0x604650);for(let i=4;i<Math.max(w,h)-4;i+=12)pixel(g,x+(w>h?i:4),y+(w>h?4:i),w>h?6:2,w>h?2:6,0x45313b);return;}
 const c=neighbor.locked?0x718eb0:!cleared?0x9f5268:neighbor.kind==='shop'?0x79a58e:neighbor.kind==='puzzle'?0xa58abf:0xb99460;
 pixel(g,x,y,w,h,ink);pixel(g,x+2,y+2,w-4,h-4,0x513845);pixel(g,x+4,y+4,w-8,h-8,c);pixel(g,x+7,y+7,w-14,h-14,cleared&&!neighbor.locked?0x1c1722:0x604650);
 if(!cleared||neighbor.locked){for(let i=8;i<Math.max(w,h)-6;i+=10)pixel(g,x+(w>h?i:6),y+(w>h?6:i),w>h?3:w-12,w>h?h-12:3,c);}
 if(neighbor.locked){pixel(g,x+w/2-5,y+h/2-5,10,12,ink);pixel(g,x+w/2-3,y+h/2-3,6,8,light);}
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
