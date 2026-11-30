import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import assert from 'node:assert/strict';

const root=resolve('dist'),saveKey='oblivarium.expedition.v1',archiveKey='oblivarium.collection.v1';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg','.json':'application/json'};
const server=createServer(async(req,res)=>{
 try{
  const path=resolve(root,'.'+(new URL(req.url,'http://localhost').pathname==='/'?'/index.html':new URL(req.url,'http://localhost').pathname));
  if(!path.startsWith(root+sep)){res.writeHead(403).end();return;}
  res.setHeader('Content-Type',mime[extname(path)]??'application/octet-stream');
  res.end(await readFile(path));
 }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/?diagnostics=1';
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const context=await browser.newContext({viewport:{width:960,height:640}});
const page=await context.newPage();
const errors=[];
const diag=()=>page.evaluate(()=>window.oblivariumDiagnostics?.()??{scenes:[],run:null});
const active=async key=>(await diag()).scenes.includes(key);
async function ready(key){await until(()=>active(key),'active scene: '+key,30000);}
page.on('pageerror',e=>errors.push(e.message));
page.on('response',r=>{if(r.status()>=400&&/\.(png|js|css)(\?|$)/.test(r.url()))errors.push(r.status()+' '+r.url());});
const raw=()=>page.evaluate(k=>localStorage.getItem(k),saveKey);
const state=async()=>JSON.parse(JSON.parse(await raw()).payload);
async function until(fn,label,timeout=20000){const start=Date.now();while(Date.now()-start<timeout){if(errors.length)throw Error(errors.join('\n'));if(await fn())return;await page.waitForTimeout(100);}throw Error('Timeout: '+label+' '+JSON.stringify(await diag()));}
async function click(x,y){const box=await page.locator('canvas').boundingBox();assert.ok(box);await page.mouse.click(box.x+x/960*box.width,box.y+y/640*box.height);}
async function title(){await page.goto(url);await page.locator('canvas').waitFor({state:'visible'});await ready('title');}
async function keyUntil(key,fn,label){await page.keyboard.down(key);try{await until(fn,label,25000);}finally{await page.keyboard.up(key);}}
async function leave(){await click(480,343);await ready('title');}
async function continueRun(){await click(480,286);await until(async()=>await active('museum')||await active('results'),'continued expedition',30000);}
async function fixture(s){
 // Leave the paused scene through its real save-and-return action before injecting a fixture.
 // Otherwise pagehide would overwrite our fixture with the previous live expedition.
 await leave();
 const payload=JSON.stringify(s);let h=2166136261;for(let i=0;i<payload.length;i++)h=Math.imul(h^payload.charCodeAt(i),16777619);await page.evaluate(({key,value})=>localStorage.setItem(key,value),{key:saveKey,value:JSON.stringify({version:1,payload,checksum:(h>>>0).toString(16)})});}
async function checkpoint(){await keyUntil('Escape',()=>active('pause'),'pause menu');return state();}
async function bossCheckpoint(s){const next=structuredClone(s);next.roomIndex=next.rooms.findIndex(r=>r.boss);next.rooms[next.roomIndex].cleared=true;next.rooms[next.roomIndex].visited=true;next.enemies=[];next.shots=[];next.bullets=[];next.echoes=[];next.planted=[];next.x=480;next.y=330;next.knockX=0;next.knockY=0;return next;}
try{
 await mkdir('smoke-artifacts',{recursive:true});
 await title();
 // Real title-menu input and first expedition creation.
 await click(480,286);await until(async()=>!!await raw(),'first expedition');
 const initial=await state();assert.equal(initial.floor,1);assert.equal(initial.wallet.hp,6);
 await ready('museum');await until(async()=>(await diag()).run?.clock>0,'first simulation frame');
 await keyUntil('d',async()=>(await diag()).run?.x>initial.x+12,'WASD movement');
 let saved=await checkpoint();assert.ok(saved.x>initial.x+5,'WASD moves the specimen');
 await page.screenshot({path:'smoke-artifacts/paused.png'});
 // Real pause-menu save-and-exit, then reload and continue.
 await leave();
 const before=await state();await title();await continueRun();
 await until(async()=>!!await raw()&&(await state()).clock>before.clock,'resumed clock',10000);
 saved=await checkpoint();assert.equal(saved.seed,before.seed);assert.equal(saved.wallet.hp,before.wallet.hp);assert.ok(Math.abs(saved.x-before.x)<1);
 // Fixture enters a real combat room through the saved start-room doorway.
 const start=saved.rooms[0],neighbor=saved.rooms.find(r=>!r.hidden&&!r.locked&&r.kind==='combat'&&Math.abs(r.x-start.x)+Math.abs(r.y-start.y)===1);assert.ok(neighbor);
 const dx=neighbor.x-start.x,dy=neighbor.y-start.y;const door=structuredClone(saved);
 door.roomIndex=0;door.x=dx===1?899:dx===-1?61:480;door.y=dy===1?559:dy===-1?101:330;door.enemies=[];door.bullets=[];door.shots=[];door.planted=[];door.echoes=[];door.knockX=door.knockY=0;
 await fixture(door);await title();await continueRun();const key=dx===1?'d':dx===-1?'a':dy===1?'s':'w';await keyUntil(key,async()=>{const d=(await diag()).run;return d?.kind==='combat';},'combat room entry');await until(async()=>{const d=(await diag()).run;return d?.kind==='combat'&&!d.transition&&d.enemies>0;},'combat ready');
 await keyUntil('ArrowRight',async()=>(await diag()).run?.shots>0,'keyboard shooting');await page.screenshot({path:'smoke-artifacts/combat.png'});saved=await checkpoint();
 // Controlled checkpoints skip fighting bosses; real descent and result code still run.
 for(let floor=1;floor<=2;floor++){
  const b=await bossCheckpoint(saved);b.items=['prism'];b.wallet={hp:4,keys:2,coins:7,bombs:1};await fixture(b);await title();await continueRun();
  await keyUntil('f',async()=>!!await raw()&&(await state()).floor===floor+1,'descend floor '+floor);
  saved=await checkpoint();assert.deepEqual(saved.items,['prism']);assert.equal(saved.wallet.hp,4);assert.equal(saved.wallet.keys,2);assert.equal(saved.wallet.coins,7);
 }
 // Deterministic fixture: a depth-two combat leaf has space for expansion.
 const wide=structuredClone(saved);wide.wideArenas=true;wide.irregularArenas=false;wide.rooms=[
  {x:0,y:0,kind:'start',cleared:true,visited:true,obstacles:[]},
  {x:1,y:0,kind:'combat',cleared:true,depth:1,obstacles:[]},
  {x:2,y:0,kind:'boss',boss:true,cleared:false,obstacles:[]},
  {x:1,y:1,kind:'combat',cleared:true,depth:2,obstacles:[]}
 ];wide.roomIndex=3;wide.x=480;wide.y=330;wide.enemies=[];wide.shots=[];wide.bullets=[];wide.echoes=[];wide.planted=[];wide.remains=[];wide.knockX=wide.knockY=0;
 await fixture(wide);await title();await continueRun();await until(async()=>{const d=(await diag()).run;return d?.kind==='combat'&&d.shape!=='1x1';},'expanded arena');
 const a=(await diag()).run.arena;const dir=a.right>0?'d':a.left<0?'a':a.bottom>0?'s':'w';
 await keyUntil(dir,async()=>{const d=(await diag()).run;return dir==='d'?d.x>950:dir==='a'?d.x<0:dir==='s'?d.y>600:d.y<50;},'walk across old room boundary');
 await page.screenshot({path:'smoke-artifacts/multicell.png'});const large=await checkpoint();assert.ok(large.x>950||large.x<0||large.y>600||large.y<50);
 await leave();await title();await continueRun();await until(async()=>{const d=(await diag()).run;return d?.shape!=='1x1'&&Math.abs(d.x-large.x)<2&&Math.abs(d.y-large.y)<2;},'extended coordinates resume');
 await checkpoint();
 // Shop fixture: real F purchase, refresh, dispenser and resume.
 const shop=structuredClone(saved);shop.rooms=[
  {x:0,y:0,kind:'start',cleared:true,visited:true,obstacles:[]},
  {x:1,y:0,kind:'combat',cleared:true,depth:1,obstacles:[]},
  {x:2,y:0,kind:'boss',boss:true,cleared:false,obstacles:[]},
  {x:0,y:1,kind:'shop',cleared:true,obstacles:[],shop:{kind:'emporium',seed:42,floor:3,revision:0,vends:0,dispenser:'bomb'},drops:[{kind:'key',x:220,y:330,amount:1,price:3,originalPrice:4}]}
 ];shop.roomIndex=3;shop.wallet={hp:4,coins:20,keys:2,bombs:1};shop.x=220;shop.y=330;shop.enemies=[];shop.shots=[];shop.bullets=[];shop.echoes=[];shop.planted=[];shop.remains=[];shop.knockX=shop.knockY=0;
 await fixture(shop);await title();await continueRun();await until(async()=>(await diag()).run?.kind==='shop','shop ready');
 await keyUntil('f',async()=>{const s=await state();return s.wallet.coins===17&&s.wallet.keys===3;},'buy discounted key');
 assert.equal((await state()).rooms[3].drops.length,0);
 await keyUntil('d',async()=>(await diag()).run?.x>=294,'approach refresh column');
 await keyUntil('s',async()=>(await diag()).run?.y>=455,'approach refresh machine');
 await keyUntil('f',async()=>{const s=await state();return s.rooms[3].shop.revision===1&&s.wallet.coins===15;},'paid restock');
 assert.equal((await state()).rooms[3].drops.length,6);
 await keyUntil('d',async()=>(await diag()).run?.x>=650,'approach dispenser');
 await keyUntil('f',async()=>{const s=await state();return s.rooms[3].shop.vends===1&&s.wallet.bombs===2&&s.wallet.coins===13;},'dispenser purchase');
 await page.screenshot({path:'smoke-artifacts/shop.png'});const shopSaved=await checkpoint();await leave();await title();await continueRun();await until(async()=>(await diag()).run?.kind==='shop','shop resumed');
 const resumedShop=await checkpoint();assert.deepEqual(resumedShop.rooms[3].shop,shopSaved.rooms[3].shop);assert.deepEqual(resumedShop.rooms[3].drops,shopSaved.rooms[3].drops);assert.deepEqual(resumedShop.wallet,shopSaved.wallet);
 const final=await bossCheckpoint(saved);await fixture(final);await title();await continueRun();
 await until(async()=>!(await raw()),'completed expedition save removed');
 const archive=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)??'{}'),archiveKey);assert.equal(archive.victories,1);assert.equal(archive.expeditions,1);
 await page.screenshot({path:'smoke-artifacts/victory.png'});
 await title();await click(480,414);await ready('museum');await until(async()=>!!await raw()&&(await state()).chapter==='domestica','Domestica preview starts');const domestic=await checkpoint();assert.equal(domestic.floor,1);assert.equal(domestic.wallet.hp,6);await page.screenshot({path:'smoke-artifacts/domestica.png'});await leave();await title();await continueRun();await until(async()=>(await diag()).run?.chapter==='domestica','Domestica resume');
 await checkpoint();
 const hearth=await bossCheckpoint(domestic);hearth.wallet={hp:4,coins:7,bombs:2,keys:1};hearth.items=['prism'];await fixture(hearth);await title();await continueRun();await keyUntil('f',async()=>!!await raw()&&(await state()).floor===2,'Domestica hallway descent');const hallway=await checkpoint();assert.equal(hallway.chapter,'domestica');assert.equal(hallway.floor,2);assert.deepEqual(hallway.items,['prism']);assert.deepEqual(hallway.wallet,hearth.wallet);assert.equal(hallway.rooms.find(r=>r.boss).bossArena.kind,'mirrorKeeper');await page.screenshot({path:'smoke-artifacts/hallway.png'});
 const mirror=await bossCheckpoint(hallway);await fixture(mirror);await title();await continueRun();await keyUntil('f',async()=>!!await raw()&&(await state()).floor===3,'Domestica house descent');const house=await checkpoint();assert.equal(house.chapter,'domestica');assert.deepEqual(house.wallet,hearth.wallet);assert.deepEqual(house.items,['prism']);assert.equal(house.rooms.find(r=>r.boss).bossArena.kind,'emptyHost');await page.screenshot({path:'smoke-artifacts/house.png'});
 const host=await bossCheckpoint(house);await fixture(host);await title();await continueRun();await until(async()=>!(await raw()),'Domestica victory');const completed=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)??'{}'),archiveKey);assert.equal(completed.victories,2);assert.equal(completed.expeditions,2);
 assert.deepEqual(errors,[]);console.log('BROWSER_SMOKE_PASS '+JSON.stringify({title:true,movement:true,saveAndExit:true,continue:true,combatEntry:true,descents:2,multicell:true,shop:true,domesticaDescents:2,domesticaVictory:true,victory:true,errors:errors.length}));
}catch(e){console.error('SMOKE_DIAGNOSTICS',JSON.stringify(await diag()),'PAGE_ERRORS',errors);await page.screenshot({path:'smoke-artifacts/failure.png'}).catch(()=>{});throw e;}
finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
