import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
const dir=new URL('../public/art/',import.meta.url);mkdirSync(dir,{recursive:true});
const pal={'.':[0,0,0,0],o:[41,32,44,255],s:[148,117,121,255],m:[208,179,156,255],l:[241,223,195,255],h:[255,239,213,255],b:[131,205,224,255],v:[188,165,213,255],g:[133,155,117,255],r:[163,80,101,255],a:[215,170,101,255]};
function png(name,w,h,rgba){const u=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b;};const crc=b=>{let c=0xffffffff;for(const x of b){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};const chunk=(type,data)=>{const b=Buffer.concat([Buffer.from(type),data]);return Buffer.concat([u(data.length),b,u(crc(b))]);};const rows=[];for(let y=0;y<h;y++)rows.push(Buffer.from([0]),Buffer.from(rgba.slice(y*w*4,(y+1)*w*4)));writeFileSync(new URL(name,dir),Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',Buffer.concat([u(w),u(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',deflateSync(Buffer.concat(rows))),chunk('IEND',Buffer.alloc(0))]));}
// Specimen 000: chipped porcelain mask, slate museum uniform, brass inventory tag.
const W=32,H=32,N=3*5*6,buf=new Uint8Array(W*N*H*4);
const colors0={...pal,d:[81,62,73,255],f:[100,97,109,255],t:[124,121,130,255],z:[173,164,157,255]};
for(let dir=0;dir<3;dir++)for(let pose=0;pose<5;pose++)for(let frame=0;frame<6;frame++){
 const index=(dir*5+pose)*6+frame;
 const put=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)buf.set(colors0[c],(y*W*N+index*W+x)*4);};
 const box=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c);};
 const oval=(cx,cy,rx,ry,c)=>{for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)put(x,y,c);};
 const walk=pose===1,attack=pose===3,hurt=pose===4;
 const y=walk?[0,-1,-1,0,-1,-1][frame]:pose===0?[0,0,-1,0,0,0][frame]:pose===2?1:attack?[0,-1,0,0,0,0][frame]:0;
 const stride=walk?[0,1,2,0,-1,-2][frame]:0,step=Math.sign(stride),reach=attack?[1,4,3,1,0,0][frame]:0,side=dir===2,back=dir===1;
 const foot=(x,lift,far)=>{const fy=26+lift;box(x,fy,6,5,'o');box(x+1,fy+1,4,3,far?'s':'m');box(x+1,fy+1,2,1,'l');box(x+1,fy+4,4,1,'d');};
 foot(side?11:9,step,true);foot(side?19:18,-step,false);
 const arm=(x,yy,w,far)=>{box(x,yy,w,7,'o');box(x+1,yy+1,w-2,3,far?'f':'t');box(x+1,yy+4,w-2,2,far?'m':'l');put(x+1,yy+6,'s');};
 arm(side?7:4,19+y+step,5,true);
 box(8,17+y,16,12,'o');box(9,18+y,14,10,'d');box(10,18+y,12,8,'f');box(10,19+y,9,3,'t');box(11,19+y,1,7,'z');box(10,25+y,12,2,'d');box(11,26+y,4,1,'t');box(17,26+y,3,2,'o');
 if(back){box(14,19+y,2,7,'d');for(let i=0;i<3;i++)box(13,20+y+i*2,4,1,'z');}else{box(13,20+y,7,5,'o');box(14,21+y,5,3,'a');box(15,22+y,3,1,'d');put(15,23+y,'d');put(17,23+y,'d');}
 arm(23,19+y-step,Math.max(5,5+Math.min(side?4:2,reach)),false);
 const cx=side?17:16,cy=10+y;
 oval(cx,cy,13,10,'o');oval(cx,cy,12,9,'s');oval(cx-1,cy-1,11,8,'m');oval(cx-2,cy-2,9,7,'l');box(cx-6,cy-8,8,1,'h');box(cx-10,cy-5,2,4,'h');
 box(cx-7,18+y,14,2,'o');box(cx-6,17+y,12,2,'m');box(cx-6,17+y,8,1,'l');
 if(side){box(26,10+y,3,5,'o');box(26,11+y,2,3,'m');put(28,12+y,'l');}
 else{box(2,10+y,3,5,'o');box(3,11+y,2,3,'m');box(27,10+y,3,5,'o');box(27,11+y,2,3,'s');}
 if(back){box(15,3+y,2,11,'s');for(const yy of [5,9,13])box(14,yy+y,4,1,'d');}
 else{
  box(7,4+y,1,3,'d');box(8,7+y,3,1,'d');box(10,8+y,1,2,'d');put(6,5+y,'s');put(11,9+y,'h');
  const blink=pose===0&&frame===3;
  for(const ex of side?[21]:[9,20]){if(blink||hurt&&frame===0){box(ex,12+y,4,1,'d');put(ex+1,11+y,'s');}else{oval(ex+1,12+y,2.5,3.5,'o');put(ex,10+y,'h');if(!side)put(ex+2,14+y,'s');}}
  if(attack){box(side?24:14,16+y,4,3,'o');box(side?25:15,17+y,2,1,'r');}else{box(side?24:14,16+y,3,1,'d');put(side?25:15,17+y,'m');}
  if(hurt){box(5,14+y,3,1,'r');box(24,14+y,2,1,'r');}
 }
}
for(let i=0;i<N;i++){let pixels=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)pixels+=+(buf[(y*W*N+i*W+x)*4+3]>0);if(pixels<200)throw Error('Incomplete Specimen atlas frame '+i);}
png('specimen.png',W*N,H,buf);

 // Modular transparent relic textures share the original 32px coordinate grid.
 const mutationSource=readFileSync(new URL('../src/mutations.ts',import.meta.url),'utf8');
 const marks=[...mutationSource.matchAll(/^\s*(\w+):mark\('([^']+)',(-?\d+),(-?\d+),([^\n]+)\),?$/gm)].map(([,id,layer,x,y,body])=>({id,layer,x:Number(x),y:Number(y),pixels:[...body.matchAll(/'([^']*)'/g)].map(m=>m[1])}));
 const itemSource=readFileSync(new URL('../src/items.ts',import.meta.url),'utf8');
 const itemIds=[...itemSource.matchAll(/^\s*(\w+):\{name:/gm)].map(m=>m[1]);
 if(marks.length!==itemIds.length||new Set(marks.map(m=>m.id)).size!==itemIds.length||itemIds.some(id=>!marks.some(m=>m.id===id)))throw new Error('Mutation atlas does not cover the relic catalog');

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
 fang:(p,b)=>{b(18,17,3,6,'l');b(19,23,1,1,'m');},
 caretaker:(p,b)=>{b(8,20,16,11,'o');b(9,21,14,9,'s');b(12,19,8,11,'l');b(12,23,8,2,'m');b(15,25,4,3,'a');b(5,1,22,5,'o');b(7,2,18,3,'l');b(10,0,12,3,'m');}
 };
 for(const [id,draw] of Object.entries(parts))overlay('part-'+id,draw);

 // Enemy atlases: six poses, three directions, six frames per pose.
 const enemySizes={doll:32,soldier:32,jack:32,friend:48,nurseryWarden:96,clockworkKing:96,lastFriend:96,dustMite:32,kettle:32,hollowHearth:96,coat:32,portrait:32,mirrorKeeper:96,vacuum:32,lamp:32,emptyHost:96};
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
 }else if(kind==='dustMite'){
 const swell=pose===2?2:0;oval(16,20+bob,13+swell,10,'o');for(const [x,y,rx] of [[8,18,6],[16,12,8],[24,19,7],[13,24,8],[22,24,6]]){oval(x,y+bob,rx,6,'d');oval(x-1,y-1+bob,rx-1,4,'s');}for(let i=0;i<5;i++){box(6+i*4,25+(i%2)+step*.3,2,4,'o');}if(front){box(11,18+bob,3,3,'o');box(20,18+bob,3,3,'o');box(13,22+bob,7,1,'o');}
 }else if(kind==='kettle'){
 oval(16,20+bob,12,10,'o');oval(16,19+bob,10,8,'b');oval(13,15+bob,6,4,'h');box(8,9+bob,16,3,'o');box(12,6+bob,8,4,'t');box(26,13+bob,5,3,'o');box(26,16+bob,3,8,'b');box(2,13+bob,5,5,'b');box(0,9+bob,4,5,'o');box(3,10+bob,3,5,'h');if(front){box(12,19+bob,3,3,'o');box(20,19+bob,3,3,'o');}if(pose===2||pose===3){box(2,4+bob,4,3,'l');box(5,0+bob,4,3,'h');}
 }else if(kind==='coat'){
 limb(7,7+bob,18,23,'o');limb(9,8+bob,14,19,'b');limb(3,10+bob,6,15,'w');limb(23,10+bob,6,15,'w');box(11,4+bob,10,7,'o');box(12,5+bob,8,4,'h');box(15,12+bob,2,14,'o');for(let i=0;i<3;i++)box(17,13+bob+i*4,2,2,'t');if(front){box(13,8+bob,2,2,'l');box(18,8+bob,2,2,'l');}
 }else if(kind==='portrait'){
 limb(3,3+bob,26,25,'o');box(5,5+bob,22,21,'t');box(8,8+bob,16,15,'w');oval(16,14+bob,6,7,'v');oval(15,13+bob,4,5,'l');if(front){box(12,13+bob,2,2,'o');box(19,13+bob,2,2,'o');box(13,18+bob,6,2,'o');}box(7,6+bob,17,1,'a');box(6,26+bob,20,2,'a');
 }else if(kind==='vacuum'){
 limb(5,16+bob,22,12,'o');limb(7,15+bob,18,10,'d');box(9,17+bob,14,5,'s');oval(8,26,4,4,'o');oval(24,26,4,4,'o');box(14,7+bob,4,10,'o');box(14,5+bob,12,4,'t');box(25,5+bob,4,9,'o');box(27,12+bob,4,3,'h');if(front){box(11,20+bob,3,2,'a');box(19,20+bob,3,2,'a');}
 }else if(kind==='lamp'){
 box(14,15+bob,4,14,'o');box(7,27+bob,18,4,'t');oval(16,13+bob,10,7,'o');box(8,5+bob,16,9,'a');box(5,11+bob,22,7,'t');box(8,12+bob,16,4,'l');if(front){box(11,13+bob,3,3,'o');box(19,13+bob,3,3,'o');}if(pose===2||pose===3){box(3,3,3,3,'l');box(25,1,3,3,'a');}
 }else if(kind==='emptyHost'){
 oval(16,19+bob,12,12,'o');limb(6,13+bob,20,18,'w');limb(3,15+bob,5,12,'d');limb(24,15+bob,5,12,'d');box(12,17+bob,8,12,'v');box(15,19+bob,2,10,'t');oval(16,8+bob,10,10,'o');oval(16,9+bob,8,8,'v');oval(14,6+bob,5,4,'h');if(front){box(10,8+bob,4,4,'o');box(18,8+bob,4,4,'o');box(13,14+bob,6,2,'o');}box(7,2+bob,18,3,'t');if(pose===3){box(2,9,3,6,'l');box(27,7,3,6,'a');}
 }else if(kind==='mirrorKeeper'){
 oval(16,14+bob,14,14,'o');oval(16,14+bob,12,12,'t');oval(16,14+bob,10,10,'b');oval(14,11+bob,7,8,'h');box(10,5+bob,2,7,'l');box(13,4+bob,2,4,'l');box(18,8+bob,1,7,'o');box(17,14+bob,6,1,'o');box(22,15+bob,1,6,'o');if(front){box(10,14+bob,4,3,'o');box(19,14+bob,4,3,'o');box(13,20+bob,6,2,'v');}limb(11,26+bob,10,5,'t');limb(3,29,26,3,'o');if(pose===2||pose===3){box(2,7+bob,3,4,'l');box(27,18+bob,3,5,'l');}
 }else if(kind==='hollowHearth'){
 limb(4,10+bob,24,20,'d');box(6,12+bob,20,3,'t');box(8,16+bob,16,11,'o');box(10,18+bob,12,7,pose===3?'r':'w');for(let i=0;i<3;i++){box(11+i*4,20+bob,2,5,pose===3?'a':'d');}limb(8,2+bob,16,9,'w');box(10,4+bob,12,3,'t');if(front){box(11,8+bob,3,3,'o');box(19,8+bob,3,3,'o');}limb(1,14+bob,5,11,'t');limb(26,14+bob,5,11,'t');limb(7,29,6,3,'o');limb(20,29,6,3,'o');if(pose===2||pose===3){box(10,0,3,2,'a');box(20,0,3,2,'r');}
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
 Object.assign(pickupDesigns,{"teacup":["..llllll..",".lbbbbbl..",".lbbbbblhh",".lbbbbbl.h","..lllllhh.","...lll....","..aaaaa..."],"doormat":[".wwwwwwwwww.","wttttttttttw","wtwwtwwtwwtw","wttttttttttw",".wwwwwwwwww."],"clothespin":["ww.....ww",".ww...ww.","..ttatt..","...aaa...","..ttttt..","..tt.tt..",".tt...tt."],"spoon":["...bbb...","..bhhbb..","..bhbbb..","...bbb...","....b....","....b....","....b....","....b...."],"soap":["..bbbbbb..",".bhhhhhbb.","bhhhhhhhbb","bbbbbbbbbb",".bbbbbbbb."],"rollingPin":["tt........",".tt.......","..www.....","..wttw....","...wttw...","....wttw..",".....www..",".......tt.","........tt"],"iron":["...oooo....","..obbbbo...","..ob..bo...","..oooooo...","..bbbbbbb..",".bhbbbbbb..","bbbbbbbbbb.","ooooooooooo"],"kettleLid":[".....aa.....","....aaaa....","...bbbbbb...","..bhbbbbbb..",".bbbbbbbbbb.","oooooooooooo"],"fuse":["..aaa....",".abbbba..",".bhbhba..",".bbbbba..","..aaa....","...r.....","....r...."],"familyPhoto":["wwwwwwwwww","wllllllllw","wlhlhlhllw","wlplplpllw","wlpppppplw","wwwwwwwwww"],"chandelier":[".....a.....",".....a.....","..a..a..a..","..aaaaaaa..",".l.a.a.a.l.","lllalalalll","...aaa.....","....a......"],"houseKey":["..aaaa....",".ahhha....","ah..ha....",".ahhha....","..aaaa....","....a.....","....aaa...","....a.....","....aaa..."]});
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
 const blend=(c,t,k)=>{const ch=shift=>Math.round((c>>>shift&255)*(1-k)+(t>>>shift&255)*k);return (ch(16)<<16)|(ch(8)<<8)|ch(0);};
 const floorColors=[0x695054,0x58615c,0x463e61,0x78654e,0x455a67,0x62534b],wallColors=[0x90696a,0x777a62,0x62517a,0xa19779,0x8299a6,0x93816d];
 tileAtlas('floor-tiles.png',30,30,168,(index,draw)=>{const chapter=Math.floor(index/28),f=index%28,b=(x,y,w,h,c)=>draw(x,y,w,h,blend(c,floorColors[chapter],chapter===0?.08:.38));
 b(0,0,30,30,0x332833);b(1,1,28,28,floors[f]);b(2,2,26,1,0x64505a);b(2,3,1,25,0x594550);b(2,28,26,1,0x302633);b(28,3,1,25,0x352932);
 for(let j=0;j<6;j++){const x=4+(f*7+j*11)%22,y=5+(f*13+j*7)%20;b(x,y,2+j%2,1,0x50404b);}
 if(f%4===1){b(9,8,3,1,0x302633);b(11,9,1,4,0x302633);b(12,12,4,1,0x302633);}
 if(f%4===3){b(20,18,1,4,0x594550);b(17,22,4,1,0x594550);}
 if(chapter===1){b(3,14,24,1,0x302633);b(8,5,1,8,0x594550);b(21,16,1,10,0x594550);}
 if(chapter===3){b(3,14,24,2,0x302633);b(14,3,2,11,0x6f5948);b(9,16,2,11,0x6f5948);if(f%4===2)b(4,4,22,2,0x8d785b);}if(chapter===2){for(const x of [4,24])for(const y of [4,24])b(x,y,2,2,0x81626b);if(f%4===0){b(14,9,2,12,0x594550);b(9,14,12,2,0x594550);}}
 });
 tileAtlas('wall-tiles.png',30,22,24,(index,draw)=>{const chapter=Math.floor(index/4),f=index%4,b=(x,y,w,h,c)=>draw(x,y,w,h,blend(c,wallColors[chapter],chapter===0?.08:.32));
 const wall=[0x66505a,0x65404b,0x5e5144,0x554b60][f],panel=[0x50404b,0x50303e,0x49433c,0x42394e][f];
 b(0,0,30,22,0x29202c);b(0,1,30,3,0x947579);b(0,4,30,13,wall);b(1,5,28,10,panel);b(2,6,26,1,0x81626b);b(2,14,26,1,0x392a36);b(0,17,30,3,0x987050);b(0,20,30,2,0x392a36);
 for(let i=0;i<3;i++)b(5+i*9,9+(i+f)%3,3,1,wall);
 if(chapter===1){for(const x of [3,26]){b(x,7,2,2,0xd7aa65);b(x,12,2,2,0xd7aa65);}}if(chapter===3){b(3,7,24,6,0x78654e);for(const x of [6,15,24])b(x,8,2,4,0xd7aa65);}if(chapter===2){b(13,7,4,6,0x77688a);b(14,8,2,4,0xbca5d5);}
 });
 tileAtlas('door-shutter.png',40,12,6,(f,b)=>{
 const width=Math.round(20*(1-f/5));
 for(const x of [0,40-width])if(width>0){b(x,0,width,12,0x29202c);b(x+1,1,Math.max(0,width-2),10,0x604650);for(let i=2;i<width-1;i+=4){b(x+i,1,1,10,0x987050);b(x+i+1,1,1,10,0x392a36);}}
 });
