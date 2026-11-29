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
 const marks=[{"id":"prism","layer":"head","x":12,"y":0,"pixels":["...b...","..b4b..",".8b4b8.","888b888",".88888.","..888.."]},{"id":"battery","layer":"body","x":11,"y":22,"pixels":["111111","1bb1a1","1b41a1","1bbbb1","111111"]},{"id":"mushroom","layer":"head","x":2,"y":1,"pixels":["...666...","..66466..",".6666666.","666666666","..33333..","...333..."]},{"id":"spring","layer":"back","x":2,"y":19,"pixels":["bbb.","..b.","bbb.","b...","bbb.","..b."]},{"id":"metronome","layer":"body","x":20,"y":22,"pixels":["..a..",".aaa.",".a4a.","a44aa","11111"]},{"id":"needle","layer":"hand","x":26,"y":17,"pixels":["...b","..b.",".b..","b...","a..."]},{"id":"mirror","layer":"face","x":4,"y":13,"pixels":["aaaa","ab4a","ab4a","aaaa"]},{"id":"fang","layer":"face","x":18,"y":17,"pixels":["444.",".444","..44","..4."]},{"id":"eye","layer":"face","x":14,"y":9,"pixels":[".333.","34443","34b43","34443",".333."]},{"id":"firecracker","layer":"back","x":24,"y":8,"pixels":["..a.","..9.",".999",".949",".999"]},{"id":"kaleidoscope","layer":"face","x":22,"y":11,"pixels":["8888","8b48","8a88","8888"]},{"id":"bell","layer":"body","x":14,"y":27,"pixels":["..a..",".aaa.","aaaaa","..4.."]},{"id":"apple","layer":"head","x":22,"y":2,"pixels":["..6..",".696.","99999",".999."]},{"id":"ribbon","layer":"head","x":5,"y":5,"pixels":["9...9","99.99",".999.","9...9"]},{"id":"clock","layer":"body","x":6,"y":22,"pixels":[".aaa.","a444a","a414a","a441a",".aaa."]},{"id":"marble","layer":"face","x":7,"y":9,"pixels":[".bbb.","b44bb","bb88b",".bbb."]},{"id":"scissors","layer":"hand","x":25,"y":24,"pixels":["b...b",".b.b.","..b..",".9.9.","9...9"]},{"id":"compass","layer":"body","x":19,"y":27,"pixels":[".aaa.","a9b4a","a4b4a",".aaa."]},{"id":"dice","layer":"head","x":0,"y":8,"pixels":["33333","34143","34443","33333"]},{"id":"candle","layer":"head","x":16,"y":0,"pixels":["..a..","..9..","..4..","..4..",".aaa."]},{"id":"tooth","layer":"face","x":11,"y":17,"pixels":["44444",".4.4."]},{"id":"magnet","layer":"back","x":25,"y":20,"pixels":["9...9","9...9","b999b",".999."]},{"id":"spool","layer":"body","x":2,"y":23,"pixels":["aaaaa",".999.",".999.","aaaaa"]},{"id":"feather","layer":"back","x":0,"y":16,"pixels":["...44","..443",".443.","443..","3...."]},{"id":"radio","layer":"back","x":23,"y":13,"pixels":["..b..",".111.","1aab1","1bbb1","11111"]},{"id":"shell","layer":"back","x":8,"y":19,"pixels":["..333..",".34343.","3434343",".33433.","..333.."]},{"id":"mask","layer":"face","x":9,"y":12,"pixels":[".44444.","4144414","4444444",".41414.","..444.."]},{"id":"hourglass","layer":"body","x":26,"y":26,"pixels":["aaaaa",".4a4.","..a..",".a4a.","aaaaa"]},{"id":"rose","layer":"head","x":26,"y":5,"pixels":[".999.","99999",".999.","..6..","..6.."]},{"id":"star","layer":"aura","x":2,"y":2,"pixels":["..a..","a.a.a",".aaa.","aaaaa",".a.a."]},{"id":"thimble","layer":"hand","x":25,"y":17,"pixels":[".bb.","b4bb","bb4b",".bb."]},{"id":"kite","layer":"back","x":2,"y":15,"pixels":[".99.","9499","9949",".99."]},{"id":"yoYo","layer":"hand","x":25,"y":23,"pixels":[".aa.","a4aa","aa4a",".aa."]},{"id":"crayon","layer":"hand","x":25,"y":17,"pixels":[".88.","8488","8848",".88."]},{"id":"musicbox","layer":"back","x":2,"y":15,"pixels":[".aa.","a4aa","aa4a",".aa."]},{"id":"button","layer":"body","x":12,"y":22,"pixels":[".aa.","a4aa","aa4a",".aa."]},{"id":"rattle","layer":"hand","x":25,"y":17,"pixels":[".aa.","a4aa","aa4a",".aa."]},{"id":"crown","layer":"head","x":7,"y":1,"pixels":[".aa.","a4aa","aa4a",".aa."]},{"id":"lantern","layer":"hand","x":25,"y":23,"pixels":[".aa.","a4aa","aa4a",".aa."]},{"id":"match","layer":"hand","x":25,"y":17,"pixels":[".99.","9499","9949",".99."]},{"id":"snowglobe","layer":"head","x":19,"y":1,"pixels":[".bb.","b4bb","bb4b",".bb."]},{"id":"pocketwatch","layer":"body","x":20,"y":22,"pixels":[".aa.","a4aa","aa4a",".aa."]},{"id":"gear","layer":"head","x":3,"y":1,"pixels":[".bb.","b4bb","bb4b",".bb."]},{"id":"coil","layer":"back","x":2,"y":15,"pixels":[".aa.","a4aa","aa4a",".aa."]},{"id":"plug","layer":"back","x":2,"y":15,"pixels":[".bb.","b4bb","bb4b",".bb."]},{"id":"pendulum","layer":"body","x":20,"y":22,"pixels":[".88.","8488","8848",".88."]},{"id":"blackPearl","layer":"face","x":8,"y":9,"pixels":[".88.","8488","8848",".88."]},{"id":"moth","layer":"back","x":2,"y":15,"pixels":[".33.","3433","3343",".33."]},{"id":"thorn","layer":"hand","x":25,"y":17,"pixels":[".66.","6466","6646",".66."]},{"id":"acorn","layer":"head","x":7,"y":1,"pixels":[".aa.","a4aa","aa4a",".aa."]},{"id":"rib","layer":"body","x":8,"y":22,"pixels":[".44.","4444","4444",".44."]},{"id":"tear","layer":"face","x":12,"y":9,"pixels":[".bb.","b4bb","bb4b",".bb."]},{"id":"finger","layer":"hand","x":25,"y":20,"pixels":[".33.","3433","3343",".33."]},{"id":"tongue","layer":"face","x":20,"y":9,"pixels":[".99.","9499","9949",".99."]},{"id":"halo","layer":"head","x":3,"y":1,"pixels":[".aa.","a4aa","aa4a",".aa."]},{"id":"reliquary","layer":"body","x":12,"y":22,"pixels":[".aa.","a4aa","aa4a",".aa."]},{"id":"tarot","layer":"hand","x":25,"y":23,"pixels":[".88.","8488","8848",".88."]},{"id":"keyhole","layer":"face","x":20,"y":9,"pixels":[".bb.","b4bb","bb4b",".bb."]},{"id":"ink","layer":"body","x":8,"y":22,"pixels":[".88.","8488","8848",".88."]},{"id":"eraser","layer":"hand","x":25,"y":23,"pixels":[".99.","9499","9949",".99."]}];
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

 // Enemy atlases: six poses, three directions, six frames per pose.
 const enemySizes={doll:32,soldier:32,jack:32,friend:48,nurseryWarden:96,clockworkKing:96,lastFriend:96};
 const ep={...pal,d:[91,65,78,255],k:[83,100,77,255],w:[108,75,52,255],t:[190,146,91,255],q:[109,95,146,255],z:[222,188,174,255]};
 for(const [kind,size] of Object.entries(enemySizes)){
 const cols=12,rows=9,data=new Uint8Array(size*size*cols*rows*4),scale=size/32;
 for(let dir=0;dir<3;dir++)for(let pose=0;pose<6;pose++)for(let frame=0;frame<6;frame++){
 const index=(dir*6+pose)*6+frame,fx=index%cols*size,fy=Math.floor(index/cols)*size;
 const step=pose===1?[0,1,2,0,-1,-2][frame]:0;
 const bob=pose===1?-[0,1,1,0,1,1][frame]:pose===2?2:pose===3?-Math.min(frame,3):pose===0?-(frame===2?1:0):0;
 const put=(x,y,c)=>{if(x<0||y<0||x>=size||y>=size)return;const a=ep[c];if(!a)return;data.set(a,((fy+y)*size*cols+fx+x)*4);};
 const box=(x,y,w,h,c)=>{for(let j=Math.round(y*scale);j<Math.round((y+h)*scale);j++)for(let i=Math.round(x*scale);i<Math.round((x+w)*scale);i++)put(i,j,c);};
 const oval=(x,y,rx,ry,c)=>{for(let j=Math.floor((y-ry)*scale);j<=Math.ceil((y+ry)*scale);j++)for(let i=Math.floor((x-rx)*scale);i<=Math.ceil((x+rx)*scale);i++)if(((i/scale-x)/rx)**2+((j/scale-y)/ry)**2<=1)put(i,j,c);};
 const limb=(x,y,w,h,c)=>{box(x,y,w,h,'o');box(x+1,y+1,w-2,h-2,c);};
 const front=dir!==1,side=dir===2;
 if(pose===5){
 const k=frame+1;
 for(let i=0;i<8;i++){const a=i*Math.PI/4;const x=16+Math.cos(a)*k*1.8,y=18+Math.sin(a)*k*1.5;box(x,y,Math.max(1,4-frame*.45),Math.max(1,4-frame*.45),kind==='friend'?'v':kind==='soldier'?'g':kind==='jack'?'a':'s');}
 if(frame<2){oval(16,23,10-frame*3,6-frame,'o');oval(16,22,8-frame*3,4-frame,kind==='friend'?'q':'s');}
 continue;
 }
 if(kind==='doll'){
 limb(8,25+step*.5,6,6,'d');limb(19,25-step*.5,6,6,'d');limb(4,15+bob+step*.5,6,12,'s');limb(23,15+bob-step*.5,6,12,'s');
 oval(16,22+bob,9,8,'o');oval(16,21+bob,7,6,'r');box(14,20+bob,5,5,'d');box(15,21+bob,1,1,'l');
 oval(16,10+bob,12,10,'o');oval(16,10+bob,10,8,'s');oval(14,8+bob,8,6,'m');box(8,4+bob,5,2,'l');
 if(front){if(!side){oval(10,10+bob,3,3,'o');box(9,9+bob,2,2,'l');}oval(22,10+bob,3,3,'d');box(21,9+bob,2,2,'r');box(13,15+bob,7,1,'d');for(let i=0;i<4;i++)box(13+i*2,14+bob,1,3,'o');}else{box(15,4+bob,2,12,'d');for(let i=0;i<4;i++)box(13,5+bob+i*3,6,1,'l');}
 }else if(kind==='soldier'){
 limb(9,25+step,5,6,'k');limb(19,25-step,5,6,'k');box(8,28+step,6,3,'o');box(19,28-step,6,3,'o');
 limb(8,15+bob,17,13,'g');box(10,18+bob,13,2,'k');box(15,19+bob,3,7,'a');box(10,24+bob,13,2,'d');limb(4,16+bob,6,10,'k');
 const raise=pose===2||pose===3;limb(23,raise?14+bob:17+bob,6,9,'k');box(24,raise?15+bob:21+bob,8,4,'o');box(27,raise?15+bob:21+bob,4,2,'s');if(pose===3&&frame<2){box(30,14+bob,2,4,'h');}
 limb(10,7+bob,12,10,'m');box(6,1+bob,20,9,'o');box(8,2+bob,16,5,'k');box(5,7+bob,22,3,'g');box(15,3+bob,3,3,'a');
 if(front){box(side?20:12,11+bob,2,2,'o');if(!side)box(20,11+bob,2,2,'o');box(14,15+bob,5,1,'d');}
 }else if(kind==='jack'){
 const top=pose===2?12:pose===3?1:4+bob;
 box(4,23,24,8,'o');box(6,24,20,5,'w');box(7,24,18,2,'t');box(13,25,5,4,'a');box(3,22,26,3,'d');
 for(let j=top+13;j<23;j+=3){box(12+(j%2)*2,j,8,2,'o');box(13+(j%2)*2,j,6,1,'s');}
 oval(16,top+7,9,7,'o');oval(16,top+7,7,5,'l');box(7,top-1,7,5,'r');box(20,top-1,6,5,'r');box(5,top+3,4,3,'a');box(24,top+3,4,3,'a');
 if(front){box(11,top+5,2,3,'o');box(20,top+5,2,3,'o');box(13,top+9,7,2,'r');box(15,top+10,3,1,'o');}
 }else if(kind==='friend'){
 const float=-Math.round(Math.sin(frame*Math.PI/3)*2);
 oval(16,12+float,12,11,'q');oval(15,11+float,10,9,'v');oval(13,8+float,7,5,'l');
 oval(16,20+float,10,10,'q');oval(15,19+float,8,8,'v');
 for(let i=0;i<5;i++){const yy=24+float+(i%2)*2;box(7+i*4,yy,3,5-(i%2),'q');box(8+i*4,yy,1,3,'v');}
 if(front){oval(side?21:11,12+float,2,3,'o');if(!side)oval(21,12+float,2,3,'o');oval(16,18+float,2,2,'q');}
 }else if(kind==='nurseryWarden'){
 // Oversized porcelain nanny, cracked face, bonnet and apron.
 oval(16,21+bob,13,10,'o');oval(16,20+bob,11,8,'r');box(11,17+bob,10,11,'l');box(13,19+bob,6,7,'m');
 limb(3,15+bob,6,13,'s');limb(23,15+bob,6,13,'s');limb(8,26,7,5,'d');limb(19,26,7,5,'d');
 oval(16,9+bob,14,10,'o');oval(16,9+bob,12,8,'r');oval(16,11+bob,9,7,'l');oval(14,8+bob,6,4,'m');
 if(front){oval(12,10+bob,2,2,'o');oval(21,10+bob,2,2,'o');box(14,15+bob,5,1,'r');box(18,5+bob,1,4,'d');box(17,8+bob,3,1,'d');}
 box(8,3+bob,4,2,'l');box(22,3+bob,4,2,'l');
 }else if(kind==='clockworkKing'){
 // Brass automaton with cog shoulders, square crown and clock-face chest.
 limb(8,25+step*.5,7,6,'w');limb(18,25-step*.5,7,6,'w');limb(3,15+bob,7,10,'t');limb(23,15+bob,7,10,'t');
 oval(6,15+bob,5,5,'o');oval(6,15+bob,4,4,'a');oval(26,15+bob,5,5,'o');oval(26,15+bob,4,4,'a');
 limb(8,14+bob,16,15,'t');oval(16,22+bob,6,6,'o');oval(16,22+bob,4,4,'l');box(16,19+bob,1,4,'o');box(16,22+bob,3,1,'o');
 limb(8,5+bob,16,10,'a');box(7,1+bob,18,5,'o');box(8,1+bob,4,4,'a');box(14,0+bob,4,5,'a');box(20,1+bob,4,4,'a');
 if(front){box(11,9+bob,3,3,'b');box(19,9+bob,3,3,'b');box(13,13+bob,7,1,'o');}
 }else{
 // Torn teddy bear: distinct bulky silhouette, button eye, stitched belly.
 oval(5,6+bob,5,5,'o');oval(5,6+bob,3.5,3.5,'d');oval(27,6+bob,5,5,'o');oval(27,6+bob,3.5,3.5,'s');
 oval(9,26+step*.5,6,5,'o');oval(9,25+step*.5,4.5,3.5,'d');oval(24,26-step*.5,6,5,'o');oval(24,25-step*.5,4.5,3.5,'d');
 oval(5,20+bob,5,8,'o');oval(5,19+bob,3.5,6,'s');oval(27,20+bob-(pose===3?3:0),5,8,'o');oval(27,19+bob-(pose===3?3:0),3.5,6,'s');
 oval(16,21+bob,12,10,'o');oval(16,20+bob,10.5,8.5,'s');oval(16,23+bob,6,6,'d');oval(16,22+bob,5,5,'m');
 oval(16,11+bob,12,10,'o');oval(16,10+bob,10.5,8.5,'s');oval(13,8+bob,7,5,'m');
 if(front){oval(10,10+bob,3,3,'o');oval(10,10+bob,2,2,'a');box(9,9+bob,1,1,'o');box(11,11+bob,1,1,'o');oval(23,10+bob,3,3,'d');box(21,8+bob,4,1,'o');box(22,9+bob,1,4,'o');oval(16,15+bob,6,4,'m');oval(16,13+bob,2,2,'o');box(14,17+bob,5,1,'o');}
 for(let i=0;i<5;i++){box(17,20+bob+i*1.4,1,1.5,'d');box(16,20+bob+i*1.4,3,.5,'l');}
 if(pose===3){box(13,15+bob,7,3,'o');box(14,16+bob,5,1,'r');}
 }
 if(pose===4){box(5,8+bob,2,5,'r');box(25,14+bob,2,5,'r');}
 }
 png('enemy-'+kind+'.png',size*cols,size*rows,data);
 }

 // Original pickup silhouettes, authored on 16-unit grids with 32px output.
 const pickupDesigns={
 prism:['.......p........','......pvp.......','.....pvvbp......','....pvvbbbp.....','...pvvbbbbbp....','..pvvbbbbbbbp...','..pvvvvbbbbbp...','...pvvvbbbbp....','....pvvbbbp.....','.....pvbbp......','......pbp.......','.......p........'],
 battery:['.....aaa........','.....aaa........','...ooooooo......','...obbbboo......','...obahboo......','...obahboo......','...obabboo......','...obbaboo......','...obbahoo......','...obbbboo......','...ossssso......','...ooooooo......'],
 mushroom:['.....gggg.......','...gggkgggg.....','..ggglgggggg....','.ggggggkggggg...','.ggkggggggggg...','..oooooooooo....','.....lmm........','.....lmm........','....llmmm.......','....ooooo.......'],
 spring:['...bbbbbbb......','...b.....b......','...bbbbbbb......','.........b......','...bbbbbbb......','...b............','...bbbbbbb......','.........b......','...bbbbbbb......','...b............','...bbbbbbb......'],
 metronome:['.......a........','......aaa.......','......awa.......','.....awwwa......','.....awawa......','....awawwwa.....','....awawwwa.....','...awwawwwwa....','...awwwwwwwa....','..aaaaaaaaaaa...','..ooooooooooo...'],
 needle:['...........bb...','..........bhb...','.........bhb....','........bhb.....','.......bhb......','......bhb.......','.....bhb........','....bhb.........','...bhb..........','..bhb...........','..bb............','..a.............'],
 mirror:['....aaaaaa......','...abbbbbba.....','..abhlbbbbba....','..ablbbbbbb a....'.replace(' ',''),'..abbbbbbbba....','..abbbbbbbba....','...abbbbbba.....','....aaaaaa......','......aa........','......aa........','.....aaaa.......'],
 fang:['...lllllll......','..llhhhhlll.....','..llmllllll.....','...lllllllm.....','....llllllm.....','.....llllm......','......lllm......','.......llm......','........lm......','........m.......'],
 eye:['....ssssss......','..ssllllllss....','.slllllllllls...','.sllbbbbbblls...','sllbbboobbllls..','sllbboohbbllls..','sllbbboobbllls..','.sllbbbbbblls...','.slllllllllls...','..ssllllllss....','....ssssss......'],
 firecracker:['.........a......','........aa......','.......a........','......a.........','....rrrrrr......','...rrtrrrrr.....','...rrlrrrrr.....','...rrlrrrrr.....','...rrtrrrrr.....','...rrrrrrrr.....','...aaaaaaaa.....'],
 kaleidoscope:['.........vvv....','........vbbv....','.......vavv.....','......vvbv......','.....vbvv.......','....vvav........','...vbbv.........','..vvvv..........','..aaaa..........','...aa...........'],
 bell:['......aaa.......','.....aaaaa......','....aahaaa......','....aahaaa......','...aahaaaaa.....','...aaaaaaaa.....','..aaaaaaaaaa....','.aaaaaaaaaaaa...','.oooooooooooo...','......aa........','.....aaaa.......'],
 apple:['.......gg.......','......wggg......','....rrwrrrr.....','..rrrrrrrrrr....','.rrhrrrrrrrrr...','.rrhrrrrrrrrr...','.rrrrrrrrrrrr...','..rrrrrrrrrr....','...rrrrrrrr.....','....rr..rr......'],
 ribbon:['..rr.....rr.....','..rrrr.rrrr.....','..rrrrrrrrr.....','...rrrrrrr......','.....rrr........','....rrrrr.......','...rrr.rrr......','..rrr...rrr.....','..rr.....rr.....'],
 clock:['.....aaaaaa.....','...aaalllaaa....','..aalllllllaa...','..allloll lla...'.replace(' ',''),'..allloll lla...'.replace(' ',''),'..alllooolla...','..alllllllla...','...aallllaa....','.....aaaa......'],
 marble:['.....bbbbbb.....','...bbhhhhbbb....','..bbhhvvvvbbb...','..bhvvvvvvvbb...','.bbvvvvvvvvbbb..','.bbvvbbvvvbbb...','.bbvbbbbvvbbb...','..bbbbbbbbbb....','...bbbbbbbb.....','.....bbbb.......'],
 scissors:['..bb.......bb...','...bb.....bb....','....bb...bb.....','.....bb.bb......','......bbb.......','.......a........','.....rr.rr......','....rr...rr.....','...rrr...rrr....','...rr.....rr....','....rr...rr.....','.....rr.rr......'],
 compass:['.....aaaaaa.....','...aaalllaaa....','..aalllllllaa...','..alllrllllla...','..allrrrlllla...','..alllallllla...','..allbbblllla...','..alllbllllla...','...aallllaaa....','.....aaaaaa.....'],
 dice:['....lllllll.....','...lhllllll.....','..lhloollllm....','..llllllollm....','..lloolllllm....','..llllloollm....','..lollollllm....','..mmmmmmmmmm....','...ssssssss.....'],
 candle:['.......a........','......aha.......','......aha.......','.......a........','.......o........','.....lllll......','.....lhmll......','.....lhmll......','.....llmll......','.....lllll......','....aaaaaaa.....'],
 tooth:['...llllllll.....','..lhllllllll....','..lhlllllllm....','..lllllllllm....','..lllllllllm....','...lllllllm.....','...lll.lllm.....','...lll.lllm.....','....ll..ll......','....m...m.......'],
 magnet:['..rr....rr......','..rr....rr......','..rr....rr......','..rr....rr......','..rr....rr......','..rr....rr......','..bb....bb......','..brrrrrrb......','...rrrrrr.......','....rrrr........'],
 spool:['...aaaaaaaaa....','...aaaaaaaaa....','.....rrrrr......','.....rtrrr......','.....rrtrr......','.....rrrtr......','.....rrrrr......','...aaaaaaaaa....','...aaaaaaaaa....','..........rr....','............r...'],
 feather:['..........ll....','.........lhh....','.......lhhhl....','......lhhhll....','.....lhhhll.....','....lhhhll......','...lhhhll.......','..lhhhll........','..lhhll.........','..lll...........','.mm.............'],
 radio:['..........b.....','.........b......','........b.......','..ooooooooooo...','..ossssssssso...','..osaaaabbbo....','..osaaaabbbo....','..ossssooo o....'.replace(' ',''),'..ossssooo o....'.replace(' ',''),'..ooooooooooo...'],
 shell:['......mmmm......','....mmllmmmm....','...mllmlmlmmm...','..mllmlmlmlmmm..','..mlmlmlmlmlmm..','..mmmmmmmmmmmm..','...mmmmmmmmmm...','....mmmmmmmm....','......mmmm......'],
 mask:['...lllllllll....','..lhlllllllm....','..lloollooll....','..lloollooll....','..llllllllll....','..lll oollll....'.replace(' ',''),'...llllllll.....','....llllll......','.....llll.......'],
 hourglass:['...aaaaaaaaa....','...aaaaaaaaa....','....lllllll.....','.....l aa l.....'.replaceAll(' ',''),'......aal.......','.......a........','......lal.......','.....laaal......','....laaaaal.....','...aaaaaaaaa....','...aaaaaaaaa....'],
 rose:['.....rrrrr......','...rrtrrrrr.....','..rrrrtrrrrr....','..rrtrrrrrrr....','...rrrrrrrr.....','.....rrr........','......g.........','...gggg.........','......ggg.......','......g.........','......g.........'],
 star:['.......a........','......aha.......','......aha.......','.....ahhha......','aaaaaaaaaaaaaa..','.aahhhhhhhhaa...','...ahhhhha......','....ahhha.......','...aha.aha......','...aa...aa......']
 };
 Object.assign(pickupDesigns,{"thimble":[".....bbbb.......","....bhhhbb......","...bbhb.hbb.....","...bbbbbbbb.....","...bhbhbhbb.....","...bbbbbbbb.....","..bbbbbbbbbb....","..oooooooooo...."],"kite":[".......r........","......rar.......",".....rraar......","....rrraaar.....","...rrrr.aaaar...","....rrr.aaa.....",".....rr.aa......","......r.a.......",".......r........",".......w........","......w.........",".....rr........."],"yoYo":[".....aaaaaa.....","...aallllaaa....","..aallbbllaaa...","..aallbbllaaa...","...aallllaaa....",".....aaaaaa.....",".........w......","........w.......",".......w........",".......a........"],"crayon":["..........o.....",".........oo.....","........sss.....",".......sps......","......sps.......",".....sps........","....sps.........","...sps..........","..sss...........","..oo............"],"musicbox":["....aaaaaaa.....","...awwwwwwa.....","..awbbbbbwa.....","..aaaaaaaaa.....","..owwwwwwwo.....","..owalala.wo....","..owwwwwwwo.....","..ooooooooo....."],"button":[".....aaaaaa.....","...aahhhhhaa....","..aahhhhhhaa....","..aahoohohaa....","..aahhhohhaa....","..aahhhhhhaa....","...aaaaaaaa.....",".....aaaa......."],"rattle":[".....aaaa.......","...aahhaaa......","..aahrrhaaa.....","...aarr.aaa.....",".....aaa........","......a.........","......a.........","......a.........",".....aaa........"],"crown":["..a....a....a...","..aa..aaa..aa...","..aaaa.aaaaaa...","...aaaaaaaaa....","...araba.raa....","...aaaaaaaaa....","...ooooooooo...."],"lantern":[".....aaaaaa.....","....aa....aa....",".....aaaaaa.....","....aahhaaaa....","....aahhhaaa....","....aahhhaaa....","....aaaaaaaa....","...aaaaaaaaaa..."],"match":["..........r.....",".........rr.....","........rr......",".......ww.......","......ww........",".....ww.........","....ww..........","...ww..........."],"snowglobe":[".....bbbbbb.....","...bblllllbb....","..bll.h..llbb...","..bll..h.llbb...","..bll.gg.llbb...","...bbbbbbbbb....","....wwwwww......","...aaaaaaaa....."],"pocketwatch":["......aa........",".....aaaa.......","...aaaaaaaa.....","..aallllllaa....","..aallo.llaa....","..aalloo.lla....","..aallllllaa....","...aaaaaaaa....."],"gear":["....bb..bb......","..bbbbbbbbbb....","..b.bbbbb.b.....","..bbbb..bbbb....","..bbbb..bbbb....","..b.bbbbb.b.....","..bbbbbbbbbb....","....bb..bb......"],"coil":["...aaaaaaaa.....","...a......a.....","...aaaaaaaa.....","..........a.....","...aaaaaaaa.....","...a............","...aaaaaaaa.....","..........a.....","...aaaaaaaa....."],"plug":[".....b..b.......",".....b..b.......","....ssssss......","....sbbbb.s.....","....ssssss......","......ss........","......s.........",".....s..........","....s..........."],"pendulum":["....aaaaaaaa....",".......a........",".......a........",".......a........","......aa........",".....aaaa.......","....aavaa.a.....","....aaaaaa......"],"blackPearl":[".....pppppp.....","...ppvvvvppp....","..ppvhhvvvpp....","..pvhhvvvvpp....","..ppvvvvvppp....","...pppppppp.....",".....pppp......."],"moth":["..pp.......pp...","..pvv.....vvp...","...pvv.p.vvp....","....pvpppvp.....","....ppppppp.....","...pvvppvvvp....","...ppppppppp....","......ppp......."],"thorn":["..........g.....",".........gg.....","........gg......",".......gg.......","...gg.gg........","....ggg.........",".....gg.........","....gg..........","...gg..........."],"acorn":[".....wwww.......","....wwwwww......","...wwwwwwww.....","...aaaaaaaa.....","...aawwaaaa.....","....aaaaaa......",".....aaaa......."],"rib":[".....llllll.....","...llmmmmlll....","..llmm....ll....","..ll.......l....","...ll...........","....ll..........",".....ll........."],"tear":[".......b........","......bbb.......",".....bbhbb......","....bbhbbbb.....","...bbhbbbbbb....","...bbbbbbbbb....","....bbbbbbb.....",".....bbbbb......"],"finger":["......mmm.......",".....mllmm......",".....mllmm......",".....mllmm......",".....mllmm......","....mmllmm......","....mmmmmm......","....rrrrrr......"],"tongue":["....rrrrrr......","...rrhrrrrr.....","...rrhrrrrr.....","...rrtrrrrr.....","....rtrrrr......","....rtrrrr......",".....rrrr......."],"halo":["....aaaaaaa.....","..aahhhhhhaa....","..aa......aa....","..aa......aa....","...aaaaaaaa.....",".....aaaa......."],"reliquary":[".....aaaa.......","....aaaaaa......","...aavvvvaa.....","...avvaavva.....","...avvaavva.....","...aavvvvaa.....","...aaaaaaaa.....","..aaaaaaaaaa...."],"tarot":["....vvvvvvv.....","....vlllllv.....","....vlllllv.....","....vllpllv.....","....vlllllv.....","....vlllllv.....","....vvvvvvv....."],"keyhole":[".....bbbbbb.....","...bbpppppbb....","..bbpppppppbb...","..bbppoopp.p....","..bbppoo.ppbb...","..bbpooooppbb...","...bbpppppbb....",".....bbbbbb....."],"ink":["......oooo......","......oooo......","....pppppppp....","...ppvvvvvvpp...","...ppvoovvvpp...","...ppvvvvvvpp...","....pppppppp...."],"eraser":["......rrr.......","....rrhrrr......","...rrhrrrrr.....","..rrrbbbbbb.....","..bbbbbbbb......","...bbbbbb......."]});
 const pickColors={...ep,p:[84,66,118,255]};
 // Material-aware 48px icons: retain silhouettes, but render directional highlights,
 // beveled edges, shadows and small surface details at individual pixel resolution.
 for(const [id,design] of Object.entries(pickupDesigns)){
 const size=48,unit=3,data=new Uint8Array(size*size*4),mask=new Map(),width=Math.max(...design.map(s=>s.length)),left=Math.floor((size-width*unit)/2),top=Math.floor((size-design.length*unit)/2);
 const pixel=(x,y,c)=>{if(x>=0&&x<size&&y>=0&&y<size)data.set(c,(y*size+x)*4);};
 const key=(x,y)=>y*64+x;
 design.forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=='.'&&pickColors[c])for(let j=0;j<unit;j++)for(let i=0;i<unit;i++)mask.set(key(left+x*unit+i,top+y*unit+j),{x:left+x*unit+i,y:top+y*unit+j,c:pickColors[c],material:c});}));
 const has=(x,y)=>mask.has(key(x,y));
 const shade=(c,k)=>[...c.slice(0,3).map(v=>Math.max(0,Math.min(255,Math.round(v*k)))),255];
 for(const {x,y} of mask.values())for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1]])if(!has(x+dx,y+dy))pixel(x+dx,y+dy,pal.o);
 for(const {x,y,c,material} of mask.values()){
 const topEdge=!has(x,y-1),leftEdge=!has(x-1,y),bottomEdge=!has(x,y+1),rightEdge=!has(x+1,y);
 let light=1.12-y/size*.24-x/size*.08;
 if(topEdge||leftEdge)light+=.19;
 if(bottomEdge||rightEdge)light-=.17;
 if(material==='o')light=.86;
 const metal=['needle','mirror','spring','scissors','magnet','compass','clock','bell'].includes(id);
 const glass=['prism','marble','eye','kaleidoscope','hourglass'].includes(id);
 if(metal&&material!=='o'&&(x+y*2)%13===0)light+=.18;
 if(glass&&material!=='o'&&x<20&&y<22&&(x-y+48)%12===0)light+=.28;
 if(['rose','ribbon','spool','mask','mushroom','feather'].includes(id)&&material!=='o'&&(x*7+y*11)%19===0)light-=.1;
 pixel(x,y,shade(c,light));
 }
 png('item-'+id+'.png',size,size,data);
 }

 // Environment atlas: 28 floor variants, four wall materials, six door frames.
 function tileAtlas(name,w,h,count,draw){
 const data=new Uint8Array(w*h*count*4);
 for(let f=0;f<count;f++){const box=(x,y,ww,hh,c)=>{const rgb=[c>>>16&255,c>>>8&255,c&255,255];for(let j=Math.max(0,y);j<Math.min(h,y+hh);j++)for(let i=Math.max(0,x);i<Math.min(w,x+ww);i++)data.set(rgb,(j*w*count+f*w+i)*4);};draw(f,box);}
 png(name,w*count,h,data);
 }
 const floors=[0x40313e,0x443440,0x483642,0x42323f,0x4c3b45,0x503e48,0x493843,0x54414a,0x51433d,0x594a40,0x55463d,0x4d4039,0x3b393b,0x403d3d,0x44403f,0x3e3a3c,0x42303c,0x47313d,0x493440,0x45313b,0x35313f,0x393442,0x3c3746,0x342e3b,0x393b4b,0x3e4050,0x424253,0x373847];
 tileAtlas('floor-tiles.png',30,30,28,(f,b)=>{
 b(0,0,30,30,0x332833);b(1,1,28,28,floors[f]);b(2,2,26,1,0x64505a);b(2,3,1,25,0x594550);b(2,28,26,1,0x302633);b(28,3,1,25,0x352932);
 for(let j=0;j<6;j++){const x=4+(f*7+j*11)%22,y=5+(f*13+j*7)%20;b(x,y,2+j%2,1,0x50404b);}
 if(f%4===1){b(9,8,3,1,0x302633);b(11,9,1,4,0x302633);b(12,12,4,1,0x302633);}
 if(f%4===3){b(20,18,1,4,0x594550);b(17,22,4,1,0x594550);}
 });
 tileAtlas('wall-tiles.png',30,22,4,(f,b)=>{
 const wall=[0x66505a,0x65404b,0x5e5144,0x554b60][f],panel=[0x50404b,0x50303e,0x49433c,0x42394e][f];
 b(0,0,30,22,0x29202c);b(0,1,30,3,0x947579);b(0,4,30,13,wall);b(1,5,28,10,panel);b(2,6,26,1,0x81626b);b(2,14,26,1,0x392a36);b(0,17,30,3,0x987050);b(0,20,30,2,0x392a36);
 for(let i=0;i<3;i++)b(5+i*9,9+(i+f)%3,3,1,wall);
 });
 tileAtlas('door-shutter.png',40,12,6,(f,b)=>{
 const width=Math.round(20*(1-f/5));
 for(const x of [0,40-width])if(width>0){b(x,0,width,12,0x29202c);b(x+1,1,Math.max(0,width-2),10,0x604650);for(let i=2;i<width-1;i+=4){b(x+i,1,1,10,0x987050);b(x+i+1,1,1,10,0x392a36);}}
 });
