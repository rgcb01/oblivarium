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

 // Modular transparent relic textures share the original 32px coordinate grid.
 const marks=[{"id":"prism","layer":"head","x":12,"y":0,"pixels":["...b...","..b4b..",".8b4b8.","888b888",".88888.","..888.."]},{"id":"battery","layer":"body","x":11,"y":22,"pixels":["111111","1bb1a1","1b41a1","1bbbb1","111111"]},{"id":"mushroom","layer":"head","x":2,"y":1,"pixels":["...666...","..66466..",".6666666.","666666666","..33333..","...333..."]},{"id":"spring","layer":"back","x":2,"y":19,"pixels":["bbb.","..b.","bbb.","b...","bbb.","..b."]},{"id":"metronome","layer":"body","x":20,"y":22,"pixels":["..a..",".aaa.",".a4a.","a44aa","11111"]},{"id":"needle","layer":"hand","x":26,"y":17,"pixels":["...b","..b.",".b..","b...","a..."]},{"id":"mirror","layer":"face","x":4,"y":13,"pixels":["aaaa","ab4a","ab4a","aaaa"]},{"id":"fang","layer":"face","x":18,"y":17,"pixels":["444.",".444","..44","..4."]},{"id":"eye","layer":"face","x":14,"y":9,"pixels":[".333.","34443","34b43","34443",".333."]},{"id":"firecracker","layer":"back","x":24,"y":8,"pixels":["..a.","..9.",".999",".949",".999"]},{"id":"kaleidoscope","layer":"face","x":22,"y":11,"pixels":["8888","8b48","8a88","8888"]},{"id":"bell","layer":"body","x":14,"y":27,"pixels":["..a..",".aaa.","aaaaa","..4.."]},{"id":"apple","layer":"head","x":22,"y":2,"pixels":["..6..",".696.","99999",".999."]},{"id":"ribbon","layer":"head","x":5,"y":5,"pixels":["9...9","99.99",".999.","9...9"]},{"id":"clock","layer":"body","x":6,"y":22,"pixels":[".aaa.","a444a","a414a","a441a",".aaa."]},{"id":"marble","layer":"face","x":7,"y":9,"pixels":[".bbb.","b44bb","bb88b",".bbb."]},{"id":"scissors","layer":"hand","x":25,"y":24,"pixels":["b...b",".b.b.","..b..",".9.9.","9...9"]},{"id":"compass","layer":"body","x":19,"y":27,"pixels":[".aaa.","a9b4a","a4b4a",".aaa."]},{"id":"dice","layer":"head","x":0,"y":8,"pixels":["33333","34143","34443","33333"]},{"id":"candle","layer":"head","x":16,"y":0,"pixels":["..a..","..9..","..4..","..4..",".aaa."]},{"id":"tooth","layer":"face","x":11,"y":17,"pixels":["44444",".4.4."]},{"id":"magnet","layer":"back","x":25,"y":20,"pixels":["9...9","9...9","b999b",".999."]},{"id":"spool","layer":"body","x":2,"y":23,"pixels":["aaaaa",".999.",".999.","aaaaa"]},{"id":"feather","layer":"back","x":0,"y":16,"pixels":["...44","..443",".443.","443..","3...."]},{"id":"radio","layer":"back","x":23,"y":13,"pixels":["..b..",".111.","1aab1","1bbb1","11111"]},{"id":"shell","layer":"back","x":8,"y":19,"pixels":["..333..",".34343.","3434343",".33433.","..333.."]},{"id":"mask","layer":"face","x":9,"y":12,"pixels":[".44444.","4144414","4444444",".41414.","..444.."]},{"id":"hourglass","layer":"body","x":26,"y":26,"pixels":["aaaaa",".4a4.","..a..",".a4a.","aaaaa"]},{"id":"rose","layer":"head","x":26,"y":5,"pixels":[".999.","99999",".999.","..6..","..6.."]},{"id":"star","layer":"aura","x":2,"y":2,"pixels":["..a..","a.a.a",".aaa.","aaaaa",".a.a."]}];
 const colors={'1':'o','2':'s','3':'m','4':'l','5':'o','6':'g','7':'g','8':'v','9':'r','a':'a','b':'b'};
 function overlay(name,draw){const data=new Uint8Array(48*48*4);const px=(x,y,c)=>{x+=8;y+=8;if(x>=0&&x<48&&y>=0&&y<48)data.set(pal[c]??pal['.'],(y*48+x)*4);};const box=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(x+i,y+j,c);};draw(px,box);png(name+'.png',48,48,data);}
 for(const m of marks)overlay('relic-'+m.id,(px)=>m.pixels.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!=='.')px(m.x+i,m.y+j,colors[c]);})));
 const parts={
 metal:(p,b)=>{for(const x of [9,18]){b(x,26,6,5,'o');b(x+1,27,4,3,'b');}b(10,20,12,8,'o');b(11,21,10,6,'b');b(14,22,4,3,'a');},
 organic:(p,b)=>{b(0,19,8,6,'o');b(1,20,6,4,'r');b(1,24,4,4,'s');b(2,26,2,2,'m');},
 growth:(p,b)=>{b(3,-2,7,5,'o');b(4,-1,5,4,'g');b(7,2,3,5,'g');b(24,5,4,5,'g');},
 wings:(p,b)=>{for(const x of [-7,27]){b(x,15,12,8,'o');b(x+1,16,10,5,'l');b(x+2,21,7,3,'m');}},
 horns:(p,b)=>{for(const x of [4,24]){b(x,-5,4,9,'o');b(x+1,-4,2,7,'r');}},
 toy:(p,b)=>{b(9,22,3,3,'a');b(21,22,3,3,'a');},
 fractured:(p,b)=>{b(12,3,2,5,'v');b(14,8,3,1,'b');b(16,9,1,5,'v');},
 glassEye:(p,b)=>{b(19,10,7,7,'o');b(20,11,5,5,'l');b(21,12,3,3,'b');b(22,13,1,2,'o');},
 claw:(p,b)=>{b(25,19,5,6,'o');b(28,18,5,2,'b');b(28,23,5,2,'b');},
 fang:(p,b)=>{b(18,17,3,6,'l');b(19,23,1,1,'m');}
 };
 for(const [id,draw] of Object.entries(parts))overlay('part-'+id,draw);
