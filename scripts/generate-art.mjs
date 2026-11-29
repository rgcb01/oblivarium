import {mkdirSync,writeFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
const dir=new URL('../public/art/',import.meta.url);mkdirSync(dir,{recursive:true});
const pal={'.':[0,0,0,0],o:[41,32,44,255],s:[148,117,121,255],m:[208,179,156,255],l:[241,223,195,255],h:[255,239,213,255],b:[131,205,224,255],v:[188,165,213,255],g:[133,155,117,255],r:[163,80,101,255],a:[215,170,101,255]};
function png(name,w,h,rgba){const u=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b;};const crc=b=>{let c=0xffffffff;for(const x of b){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};const chunk=(type,data)=>{const b=Buffer.concat([Buffer.from(type),data]);return Buffer.concat([u(data.length),b,u(crc(b))]);};const rows=[];for(let y=0;y<h;y++)rows.push(Buffer.from([0]),Buffer.from(rgba.slice(y*w*4,(y+1)*w*4)));writeFileSync(new URL(name,dir),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',Buffer.concat([u(w),u(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',deflateSync(Buffer.concat(rows))),chunk('IEND',Buffer.alloc(0))]));}
const head=[
'..........oooooooooooo..........',
'........oohhhhhhhhhhhhoo........',
'......oohhhhhllllllllhhhoo......',
'.....ohhhhlllllllllllllhhho.....',
'....ohhhlllllllllllllllllhho....',
'...ohhlllllllllllllllllllllso...',
'...ohllllllllllllllllllllllso...',
'..ohhllllllllllllllllllllllmso..',
'..ohlllllllllllllllllllllll mso..'.replace(' ',''),
'..ollllllllllllllllllllllll mso..'.replace(' ',''),
'..ollllllooollllllooollllllmso..',
'..olllllohoolllllohoollllllmso..',
'..olllllooollllllooolllllllmso..',
'..olllllooollllllooolllllllmso..',
'..ollllllllllllllllllllllll mso..'.replace(' ',''),
'...olllmlllllllllllllmllllmso...',
'...ollllllllooolllllllllmmso...',
'....ommmmmmmmmmmmmmmmmmmmso....',
'.....oommmmmmmmmmmmmmmmoo.....',
'.......oooooooooooooooo.......'];
const W=32,H=32,N=3*5*6,buf=new Uint8Array(W*N*H*4);
function put(f,x,y,c){if(x<0||y<0||x>=W||y>=H)return;buf.set(pal[c]??pal['.'],(y*W*N+f*W+x)*4);}
function rect(f,x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(f,x+i,y+j,c);}
for(let d=0;d<3;d++)for(let pose=0;pose<5;pose++)for(let frame=0;frame<6;frame++){
 const f=(d*5+pose)*6+frame,b=pose===1?[0,-1,-1,0,-1,-1][frame]:pose===0?(frame===2?-1:0):pose===2?1:0,step=pose===1?[0,1,2,0,-1,-2][frame]:0;
 rect(f,9,26+Math.sign(step),6,5,'o');rect(f,10,26+Math.sign(step),4,3,'s');rect(f,18,26-Math.sign(step),6,5,'o');rect(f,19,26-Math.sign(step),4,3,'s');
 rect(f,8,17+b,16,12,'o');rect(f,10,18+b,12,9,'m');rect(f,11,19+b,5,6,'l');rect(f,14,23+b,4,3,'v');
 rect(f,4,19+b+Math.sign(step),6,6,'o');rect(f,5,20+b+Math.sign(step),4,4,'m');const arm=pose===3?[1,3,4,3,1,0][frame]:0;rect(f,23,19+b-Math.sign(step),5+arm,6,'o');rect(f,24,20+b-Math.sign(step),3+arm,4,'m');
 head.forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=='.')put(f,x,y+b+1,c);}));
 if(d===1){rect(f,8,11+b,4,4,'l');rect(f,12,10+b,8,6,'m');rect(f,14,11+b,2,5,'s');rect(f,17,17+b,5,2,'m');}
 if(d===2){rect(f,8,11+b,4,4,'l');rect(f,21,11+b,3,4,'o');rect(f,22,11+b,1,1,'h');}
 if(pose===3&&d!==1){rect(f,15,16+b,4,3,'o');rect(f,16,18+b,2,1,'r');}
 if(pose===4)rect(f,5,7+b,2,7,'r');
}
png('specimen.png',W*N,H,buf);
