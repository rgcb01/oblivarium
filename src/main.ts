import Phaser from 'phaser';
import {TitleScene,parseSeed} from './menu';
import {PauseScene} from './pause';
import {ResultsScene} from './results';
import {CollectionScene} from './collectionScene';
import {museumCollection} from './collection';
import {settings} from './settings';
import {Tutorial} from './tutorial';
import {isSpecial,specialNames,specialActions,useSpecial,trialLineup,finishTrialWave,combatSpecial,anomalyScales,anomalyName} from './specialRooms';
import {shopActions,useShop,shopNames} from './shop';
import {shopFloor,shopMachines} from './shopArt';
import {specialStationArt} from './specialArt';
import {hitFurniture,wetSpeed,steamAt,disableSteam,hazardState} from './domestic';
import {furnitureArt,domesticHazardArt} from './domesticArt';
import {chapterOf,chapterFloor,isChapter,type ChapterId} from './chapters';
import {limits,obstacleKey,hudKey,visualBudget} from './performance';
import {loadRun,storeRun,clearRun,packShots,unpackShots,type RunSave} from './runSave';
import {audio} from './audio';

import {itemInfo,previewStats} from './itemInfo';
import { catalog, compileAttack, itemOrder, quality, type Item } from './items';
import {collectResource,openChest,placeChestLoot,resourceNames,type Wallet} from './economy';
import {FLOOR_COUNT,floorNames,floorSeed,createFloor,floorProgress,canDescend,eliteSlot} from './floors';
import {roomKey,connected,blastSecretWalls,enemySpawnPoints,moveWithWalls,blocked,blastObstacles,pushBlock,trapState,type Room} from './dungeon';
import {makeShot,stepShots,type Shot} from './projectiles';
import {advanceBossArena,arenaHit,arenaStatus} from './bossArena';
import {bossArenaFloor,bossArenaHazards} from './bossArenaArt';
import {bossMove,curtainOrigin,floorBoss,bossNames,type BossKind} from './boss';
import {attackDelay,expandedLineup} from './encounters';
import {openingDelay} from './floorPolicy';
import {arenaOffsets,arenaCells,cameraScroll,clampArena,arenaWalls,standardArena,type ArenaOffsets} from './arena';
import {liveDoors,doorHit} from './roomDoors';
import {decorateExpansion} from './expandedTerrain';
import {buildFloorGeometry,geometrySummary,type FloorGeometry} from './floorGeometry';
import {spawn,stepActor,stepBullets,enemyWindup,enemyAttacking,enemyContact,type Kind,type Actor,type Bullet} from './enemies';
import {sprite,itemSprite} from './art';
import {perimeterDoorArt,expandedFloor,specialRoomArt,worldFloor,doorArt,pitClusterArt,bridgeArt,rockArt,crateArt,decorArt,plateArt,trapArt,fireArt,pixelShadow,roomIdentityArt,remainsArt,rubbleArt} from './worldArt';
import {SpecimenAnimation,mutationPlacement} from './specimenAnimation';
import {facing,poseFrame,motion,type Pose} from './animation';
import {transformations,forms,anatomy} from './transformations';
import {enemyCue,dangerCue,shouldWarn} from './domesticMusic';
import {makeAtmosphere,floorDetails,ambientArt,domesticDetails,type Atmosphere} from './atmosphere';
import {ShotInput,movementVector,movePlayer,smoothCamera,aimVector,recoilDistance} from './gameFeel';
import {shotArt,hostileArt,effectArt,bombArt,aimReticle,type Effect} from './combatArt';
import {visualLayers} from './mutations';
import {collectLights,lightingArt} from './lighting';
import {hudArt,statText} from './hud';
import {floorFrame,wallFrame,galleryTrim,warningProgress} from './visualStyle';
const partIds=['metal','organic','growth','wings','horns','toy','fractured','glassEye','claw','fang','caretaker'] as const;
const enemySizes={doll:32,soldier:32,jack:32,friend:48,nurseryWarden:96,clockworkKing:96,lastFriend:96,dustMite:32,kettle:32,hollowHearth:96,coat:32,portrait:32,mirrorKeeper:96,vacuum:32,lamp:32,emptyHost:96} as const;
import {COLS,ROWS,TILE,cell} from './roomGrid';
const W=960,H=640;
const worldDepth=(footY:number,offset=0)=>2500+footY*4+offset;
type Particle={x:number;y:number;vx:number;vy:number;life:number;color:number};

class Museum extends Phaser.Scene {
  constructor(){super('museum');}
  runSeed=0;
  private runClock=0;
  private chapter:ChapterId='infantia';
  private floor=1;
  private geometryRooms:Room[]|null=null;
  private plannedGeometry:FloorGeometry|null=null;
  private wideArenas=true;
  private irregularArenas=true;
  private perimeterDoors=true;
  private get doors(){return liveDoors(this.rooms,this.room,this.wideArenas?this.plannedGeometry??undefined:undefined);}
  private get activeShape(){return this.wideArenas?this.plannedGeometry?.rooms.find(g=>g.id===roomKey(this.room)):undefined;}
  private get arena(){return arenaOffsets(this.activeShape);}
  private shotInput=new ShotInput();
  private specimenAnimation=new SpecimenAnimation();
  private visualAim:number|null=null;
  private followArena(dt=0,snap=true){const c=this.cameras.main,scroll=smoothCamera({x:c.scrollX,y:c.scrollY},this.x,this.y,this.arena,dt,snap||settings.reducedMotion);c.setScroll(scroll.x,scroll.y);}
  private pinHud(){for(const obj of [this.hudGraphics,this.hud,...this.resourceText,...this.statLabels,this.banner,this.eid,this.eidIcon,this.relicBanner,this.tutorialText,this.notice,this.transitionMask,this.bossCaption,...this.inventoryIcons])obj.setScrollFactor(0);}
  private get chapterData(){return chapterOf(this.chapter);}
  private dangerStates=new Map<string,string>();
  private warnDanger(key:string,kind:string,state:string){const cue=dangerCue(kind);if(cue&&shouldWarn(this.dangerStates.get(key),state))audio.play(cue);this.dangerStates.set(key,state);}
  private get floorData(){return chapterFloor(this.chapter,this.floor);}
  private past={visited:0,total:0,cleared:0};
  private floorUntil=0;
  private bossCaption!:Phaser.GameObjects.Text;
  private kills=0;
  private transition:{room:Room;x:number;y:number;dx:number;dy:number;elapsed:number;switched:boolean}|null=null;
  private transitionMask!:Phaser.GameObjects.Graphics;
  private pendingSave:RunSave|null=null;
  private tutorial=new Tutorial();
  private tutorialText!:Phaser.GameObjects.Text;
  private backdrop!:Phaser.GameObjects.Graphics;
  private backdropDirty=true;
  private obstacleKeys:string[]=[];
  private hudCache='';
  private buildCache:ReturnType<typeof compileAttack>|null=null;
  private cachedLayers:ReturnType<typeof visualLayers>=[];
  private cachedForm=anatomy([]);
  private previewCache='';private previewValue='';
  private nextSave=0;
  private saveFailed=false;
  init(data:{seed?:number;resume?:boolean;chapter?:ChapterId}){this.pendingSave=data.resume?loadRun():null;this.chapter=this.pendingSave?.chapter??(isChapter(data.chapter)?data.chapter:'infantia');this.runSeed=this.pendingSave?.seed??data.seed??(Date.now()>>>0);}
  atmosphere!:Atmosphere;
  specimen!:Phaser.GameObjects.Sprite;
  tiles:Phaser.GameObjects.Image[]=[];
  wallTiles:Phaser.GameObjects.Image[]=[];
  doorSprites:Phaser.GameObjects.Sprite[]=[];
  doorProgress:number[]=[];
  doorTick=0;
  obstacleGraphics:Phaser.GameObjects.Graphics[]=[];
  fireGraphics:Phaser.GameObjects.Graphics[]=[];
  overlay!:Phaser.GameObjects.Graphics;
  lighting!:Phaser.GameObjects.Graphics;
  lastLight=-Infinity;
  remains=new Map<Room,{x:number;y:number;kind:string}[]>();
  pickup!:Phaser.GameObjects.Image;
  inventoryIcons:Phaser.GameObjects.Image[]=[];
  pickupLabel!:Phaser.GameObjects.Text;
  private eid!:Phaser.GameObjects.Text;
  private eidIcon!:Phaser.GameObjects.Image;
  private relicBanner!:Phaser.GameObjects.Text;
  private relicUntil=0;
  private knockX=0;private knockY=0;
  private echoes:{at:number;angle:number;attack:ReturnType<typeof compileAttack>}[]=[];
  enemySprites=new Map<Actor,Phaser.GameObjects.Sprite>();
  dying:{actor:Actor;at:number}[]=[];
  mutationSprites=new Map<string,Phaser.GameObjects.Image>();
  preload(){this.load.spritesheet('floor-tiles',import.meta.env.BASE_URL+'art/floor-tiles.png',{frameWidth:30,frameHeight:30});this.load.spritesheet('wall-tiles',import.meta.env.BASE_URL+'art/wall-tiles.png',{frameWidth:30,frameHeight:22});this.load.spritesheet('door-shutter',import.meta.env.BASE_URL+'art/door-shutter.png',{frameWidth:40,frameHeight:12});for(const [id,size] of Object.entries(enemySizes))this.load.spritesheet('enemy-'+id,import.meta.env.BASE_URL+'art/enemy-'+id+'.png',{frameWidth:size,frameHeight:size});this.load.spritesheet('specimen',import.meta.env.BASE_URL+'art/specimen.png',{frameWidth:32,frameHeight:32});for(const id of itemOrder){this.load.image('relic-'+id,import.meta.env.BASE_URL+'art/relic-'+id+'.png');this.load.image('item-'+id,import.meta.env.BASE_URL+'art/item-'+id+'.png');}for(const id of partIds)this.load.image('part-'+id,import.meta.env.BASE_URL+'art/part-'+id+'.png');}
  effects:Effect[]=[]; planted:{x:number;y:number;at:number}[]=[];
  keys!:Record<string,Phaser.Input.Keyboard.Key>;
  art!:Phaser.GameObjects.Graphics;
  hud!:Phaser.GameObjects.Text;
  hudGraphics!:Phaser.GameObjects.Graphics;
  resourceText:Phaser.GameObjects.Text[]=[];
  statLabels:Phaser.GameObjects.Text[]=[];
  banner!:Phaser.GameObjects.Text;
  rooms:Room[]=[]; room!:Room; enemies:Actor[]=[]; shots:Shot[]=[]; bullets:Bullet[]=[]; particles:Particle[]=[]; moving=false; lastAim=0; moveAim=0; shotAt=-1000; hurtAt=-1000; actorVisual=new WeakMap<Actor,{moving:boolean;angle:number;attackAt:number;hurtAt:number}>(); recoilUntil=0; notice!:Phaser.GameObjects.Text; noticeUntil=0;
  items=new Set<Item>(); attack=compileAttack([]); x=480;y=330;hp=6;nextShot=0;hurtUntil=0; ended=false; seed=0; keyCount=0; coins=0; bombs=1; blastUntil=0; blastX=0; blastY=0;
  create(){
    this.tutorial=new Tutorial();this.backdropDirty=true;this.obstacleKeys=[];this.hudCache='';this.buildCache=null;this.previewCache='';this.nextSave=0;this.saveFailed=false;this.rooms=[];this.floor=1;this.past={visited:0,total:0,cleared:0};this.floorUntil=0;this.kills=0;this.shifted=[];this.transition=null;this.runClock=0;this.lastLight=-Infinity;this.tiles=[];this.wallTiles=[];this.doorSprites=[];this.doorProgress=[];this.doorTick=0;this.remains=new Map();this.obstacleGraphics=[];this.fireGraphics=[];this.enemySprites=new Map();this.dying=[];this.effects=[];this.planted=[];this.actorVisual=new WeakMap();this.shotAt=-1000;this.hurtAt=-1000;this.moveAim=0;this.lastAim=0;this.particles=[];this.noticeUntil=0;this.relicUntil=0;this.knockX=0;this.knockY=0;this.echoes=[];this.recoilUntil=0;this.keyCount=0;this.coins=0;this.bombs=1;this.blastUntil=0;this.items.clear();this.attack=compileAttack([]);this.shots=[];this.hp=6;this.ended=false;this.nextShot=0;this.hurtUntil=0;
    this.keys=this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,R,E,F,ESC') as Record<string,Phaser.Input.Keyboard.Key>;
    this.mutationSprites=new Map();this.inventoryIcons=[];this.backdrop=this.add.graphics().setDepth(-1.5);this.art=this.add.graphics().setDepth(-1);this.overlay=this.add.graphics().setDepth(9000);this.transitionMask=this.add.graphics().setDepth(9050);this.lighting=this.add.graphics().setDepth(8000);this.pickup=this.add.image(480,330,'item-'+itemOrder[0]).setDepth(.1).setVisible(false);this.pickupLabel=this.add.text(480,372,'',{fontFamily:'monospace',fontSize:'12px',color:'#e6d8b7',backgroundColor:'#29202c',padding:{x:5,y:3}}).setOrigin(.5).setDepth(9100).setVisible(false);this.specimen=this.add.sprite(480,330,'specimen',0).setDepth(.5).setVisible(false);this.hudGraphics=this.add.graphics().setDepth(9150);this.hud=this.add.text(250,12,'',{fontFamily:'monospace',fontSize:'14px',color:'#e6d8b7'}).setDepth(9200);this.resourceText=[42,112,182].map(x=>this.add.text(x,40,'',{fontFamily:'monospace',fontSize:'16px',color:'#e6d8b7'}).setDepth(9200));this.statLabels=[36,144,259].map(x=>this.add.text(x,605,'',{fontFamily:'monospace',fontSize:'13px',color:'#e6d8b7'}).setDepth(9200));
    this.bossCaption=this.add.text(480,108,'',{fontFamily:'monospace',fontSize:'12px',color:'#e8c477',backgroundColor:'#241c2d'}).setOrigin(.5).setDepth(9100).setVisible(false);
    this.banner=this.add.text(W/2,H/2,'',{fontFamily:'monospace',fontSize:'27px',color:'#fff1d0',align:'center',backgroundColor:'#241c2d'}).setOrigin(.5).setDepth(10000);
    this.eid=this.add.text(75,120,'',{fontFamily:'monospace',fontSize:'14px',color:'#e6d8b7',backgroundColor:'#211b29',padding:{left:54,right:12,top:10,bottom:10},wordWrap:{width:260},lineSpacing:5}).setDepth(9350).setVisible(false);
    this.eidIcon=this.add.image(103,146,'item-'+itemOrder[0]).setDisplaySize(38,38).setDepth(9351).setVisible(false);
    this.relicBanner=this.add.text(480,135,'',{fontFamily:'Georgia, serif',fontSize:'25px',align:'center',color:'#e8c477',backgroundColor:'#211b29',padding:{x:24,y:12},lineSpacing:6}).setOrigin(.5).setDepth(9400).setVisible(false);
    this.tutorialText=this.add.text(480,628,'',{fontFamily:'monospace',fontSize:'12px',color:'#ffdf9a',align:'center'}).setOrigin(.5).setDepth(9201).setVisible(false);
    this.notice=this.add.text(480,555,'',{fontFamily:'monospace',fontSize:'18px',color:'#f0d7a0',backgroundColor:'#241c2d',padding:{x:8,y:4}}).setOrigin(.5).setDepth(9300);
    this.seed=this.runSeed;this.pinHud();this.wideArenas=this.pendingSave?this.pendingSave.wideArenas===true:true;this.irregularArenas=this.pendingSave?this.pendingSave.irregularArenas===true:true;this.perimeterDoors=this.pendingSave?this.pendingSave.perimeterDoors===true:true;
    const saved=this.pendingSave;this.pendingSave=null;
    if(saved)this.restoreRun(saved);else{this.rooms=createFloor(this.runSeed,this.floor,this.items,this.chapter);this.enter(this.rooms[0],480,330);}
    this.saveRun();
    const onHide=()=>{if(document.visibilityState==='hidden')this.saveRun();};const onExit=()=>{this.saveRun();};
    document.addEventListener('visibilitychange',onHide);window.addEventListener('pagehide',onExit);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{document.removeEventListener('visibilitychange',onHide);window.removeEventListener('pagehide',onExit);});
    this.events.on(Phaser.Scenes.Events.RESUME,()=>audio.setMusic(this.room.boss&&!this.room.cleared?'boss':this.room.cleared?'explore':'combat',this.floorData.style));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.events.removeAllListeners(Phaser.Scenes.Events.RESUME));
  }
  enter(room:Room,x:number,y:number,fade=true,restoring=false){if(this.geometryRooms!==this.rooms){this.geometryRooms=this.rooms;this.plannedGeometry=buildFloorGeometry(this.rooms,this.seed,this.floor,this.irregularArenas,this.perimeterDoors);}this.backdropDirty=true;this.obstacleKeys=[];this.hudCache='';this.lastLight=-Infinity;for(const gr of this.obstacleGraphics)gr.setVisible(false);this.doorProgress=[];this.doorTick=0;for(const image of this.enemySprites.values())image.destroy();this.enemySprites.clear();this.dying=[];this.room=room;if(this.irregularArenas&&this.wideArenas)decorateExpansion(room,this.arena,this.seed,this.chapter==='domestica');this.echoes=[];audio.setMusic(room.boss&&!room.cleared?'boss':room.cleared?'explore':'combat',this.floorData.style);this.dangerStates.clear();this.atmosphere=makeAtmosphere(this.seed+room.x*31+room.y*97,room.kind,this.floorData.style);for(const o of arenaCells(this.arena))if(o.x||o.y){this.atmosphere.lamps.push({x:480+o.x,y:150+o.y});this.atmosphere.stains.push({x:340+o.x,y:320+o.y},{x:620+o.x,y:430+o.y});}room.visited=true;this.particles=[];this.effects=[];this.planted=[];this.blastUntil=0;if(fade&&!settings.reducedMotion)this.cameras.main.fadeIn(140,24,18,28);this.x=x;this.y=y;this.shotInput.reset();this.visualAim=null;this.specimenAnimation.reset(this.runClock);this.followArena();this.shots=[];this.bullets=[];this.enemies=[];
    if(!room.cleared&&!restoring){const lineup:readonly Kind[]=room.boss?[this.floorData.boss]:expandedLineup(room.encounter?.enemies??['doll','soldier'],this.activeShape?.cells.length??1,this.floor,this.seed^Math.imul(room.x,73856093)^Math.imul(room.y,19349663));const points=enemySpawnPoints(room,(this.seed+Math.imul(room.x,73856093)+Math.imul(room.y,19349663))>>>0,x,y,lineup.length,this.arena);points.forEach((p,i)=>{const enemy=spawn(lineup[i],p.x,p.y,this.floor,!room.boss&&eliteSlot(this.floor,room.depth??1,i));enemy.cooldown=room.boss?1.2:openingDelay(this.floor,room.depth??1,i);this.enemies.push(enemy);museumCollection.encounter(enemy.kind);});}
  }
  private spawnTrialWave(){const lineup=trialLineup(this.room),points=enemySpawnPoints(this.room,(this.seed+Math.imul(this.room.x,73856093)+Math.imul(this.room.y,19349663)+(this.room.special?.wave??0)*31)>>>0,this.x,this.y,lineup.length);this.enemies=points.map((p,i)=>{const e=spawn(lineup[i],p.x,p.y,this.floor,this.room.kind==='quarantine');e.cooldown=openingDelay(this.floor,this.room.depth??2,i)+.5;museumCollection.encounter(e.kind);return e;});this.bullets=[];this.shots=[];this.echoes=[];audio.setMusic('combat',this.floorData.style);}
  get shotObstacles(){return [...this.room.obstacles,...arenaWalls(this.arena)];}
  get walkObstacles(){return [...this.shotObstacles,...(this.room.environment?.pits??[])];}
  burst(x:number,y:number,color:number,count=8){const cap=visualBudget(this.shots.length,this.bullets.length,settings.lowEffects).particleLimit;if(!cap)return;for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=40+Math.random()*110;this.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.2+Math.random()*.25,color});}if(this.particles.length>cap)this.particles.splice(0,this.particles.length-cap);}
  fx(kind:Effect['kind'],x:number,y:number,t:number,radius:number,color:number,duration=360,tx?:number,ty?:number){if(kind==='blast'||kind==='death'||kind==='transform')audio.play(kind);else if(kind==='spark')audio.play('hit');this.effects.push({kind,x,y,at:t,radius,color,duration,tx,ty});if(this.effects.length>limits.effects)this.effects.splice(0,this.effects.length-limits.effects);}
  hurt(t:number,sourceX=this.x,sourceY=this.y){if(t<=this.hurtUntil)return;const dx=this.x-sourceX,dy=this.y-sourceY,d=Math.hypot(dx,dy)||1;this.knockX=dx/d*180;this.knockY=dy/d*180;this.hp--;audio.play('hurt');this.hurtAt=t;this.hurtUntil=t+1000;this.burst(this.x,this.y,0xe88087,16);if(settings.shake&&!settings.reducedMotion)this.cameras.main.shake(100,.006);}
  neighbor(dx:number,dy:number){return this.rooms.find(r=>r.x===this.room.x+dx&&r.y===this.room.y+dy&&connected(this.room,r));}
  update(_time:number,delta:number){
    this.restoreWorld();
    const t=this.runClock+=this.transition?0:Math.min(delta,40);
    if(this.transition){this.advanceTransition(delta);return;}
    if(Phaser.Input.Keyboard.JustDown(this.keys.ESC)){this.shotInput.reset();this.saveRun();audio.setMusic('silent');this.scene.pause();this.scene.launch('pause',{seed:this.runSeed,chapter:this.chapter});return;}
    if(Phaser.Input.Keyboard.JustDown(this.keys.R)){if(this.ended)this.scene.restart({seed:this.runSeed,chapter:this.chapter});else{this.shotInput.reset();this.saveRun();audio.setMusic('silent');this.scene.pause();this.scene.launch('pause',{seed:this.runSeed,chapter:this.chapter});}return;}
    if(this.ended){this.draw(t);return;}
    const dt=Math.min(delta,40)/1000;
    const interact=Phaser.Input.Keyboard.JustDown(this.keys.F);
    const mx=Number(this.keys.D.isDown)-Number(this.keys.A.isDown),my=Number(this.keys.S.isDown)-Number(this.keys.W.isDown);
    if(mx||my)this.moveAim=Math.atan2(my,mx);this.moving=!!(mx||my);if(pushBlock(this.room,this.x,this.y,mx,my,dt)&&this.room.puzzle?.solved){this.notice.setText('Pressure plate activated');this.noticeUntil=t+1800;this.burst(600,330,0xe8c477,16);}const v=movementVector(mx,my,wetSpeed(this.room.hazards??[],this.x,this.y));const pos=movePlayer(this.x,this.y,(v.x+this.knockX)*dt,(v.y+this.knockY)*dt,this.walkObstacles);this.moving=Math.hypot(pos.x-this.x,pos.y-this.y)>.01;this.x=pos.x;this.y=pos.y;this.knockX*=Math.exp(-dt*14);this.knockY*=Math.exp(-dt*14);
    if(Phaser.Input.Keyboard.JustDown(this.keys.E)&&this.bombs>0){this.bombs--;audio.play('bomb');this.planted.push({x:this.x,y:this.y,at:t+700});}
    for(const bomb of this.planted){if(t<bomb.at)continue;const {x,y}=bomb;this.fx('blast',x,y,t,110,0xe9a45d,460);this.burst(x,y,0xe9a45d,32);if(settings.shake&&!settings.reducedMotion)this.cameras.main.shake(110,.004);blastObstacles(x,y,110,this.room.obstacles);disableSteam(this.room.hazards??[],x,y,110);const chest=this.room.chest;if(chest&&Math.hypot(x-chest.x,y-chest.y)<110&&this.room.cleared){const wallet=this.wallet();const loot=openChest(chest,wallet,true);this.applyWallet(wallet);if(loot.length)(this.room.drops??=[]).push(...placeChestLoot(loot,chest,(x,y)=>blocked(x,y,14,this.walkObstacles)));}for(const fire of this.room.fires??[])if(Math.hypot(fire.x-x,fire.y-y)<110)fire.hp=0;for(const e of this.enemies)if(Math.hypot(e.x-x,e.y-y)<110){e.hp-=4;if(e.hp<=0){this.fx('death',e.x,e.y,t,36,0xd69a91);this.burst(e.x,e.y,0xd69a91,18);}}if(blastSecretWalls(this.rooms,this.room,x,y,110)){this.notice.setText('A hidden passage opens');this.noticeUntil=t+1800;audio.play('door');}}
    this.planted=this.planted.filter(b=>t<b.at);
    if(this.room.cleared&&!this.planted.length){
      for(const d of this.doors){if(!doorHit(d,this.x,this.y,mx,my))continue;const n=d.to;if(n.locked){if(!this.keyCount)continue;this.keyCount--;n.locked=false;}audio.play('door');this.transition={room:n,x:d.arrival.x,y:d.arrival.y,dx:d.dx,dy:d.dy,elapsed:0,switched:false};this.advanceTransition(0);return;}
    }
    const clamped=clampArena(this.x,this.y,this.arena);this.x=clamped.x;this.y=clamped.y;this.followArena(dt,false);
    for(const [i,h] of (this.room.hazards??[]).entries())this.warnDanger('hazard'+i,h.kind,hazardState(h,t));
    const steam=steamAt(this.room.hazards??[],this.x,this.y,t);if(steam)this.hurt(t,steam.x,steam.y);
    if(this.room.trap&&trapState(t,this.room.trap.phase)==='active'&&Math.hypot(this.x-this.room.trap.x,this.y-this.room.trap.y)<42)this.hurt(t);
    let ax=Number(this.keys.RIGHT.isDown)-Number(this.keys.LEFT.isDown),ay=Number(this.keys.DOWN.isDown)-Number(this.keys.UP.isDown);
    const pointer=this.input.activePointer.isDown?this.cameras.main.getWorldPoint(this.input.activePointer.x,this.input.activePointer.y):undefined;
    const aim=aimVector({x:ax,y:ay},pointer?{x:pointer.x-this.x,y:pointer.y-this.y}:undefined),fire=this.shotInput.sample(aim,t,this.nextShot,this.attack.cooldown);this.visualAim=aim?Math.atan2(aim.y,aim.x):null;
    if(fire){this.nextShot=fire.next;audio.play('shot');const a=fire.angle;this.lastAim=a;this.visualAim=a;this.shotAt=t;this.recoilUntil=t+100;if(!settings.reducedMotion&&!settings.lowEffects)this.fx('muzzle',this.x+Math.cos(a)*13,this.y+Math.sin(a)*13,t,18,this.attack.color,100,this.x+Math.cos(a)*50,this.y+Math.sin(a)*50);for(const off of this.attack.offsets)if(this.shots.length<limits.shots)this.shots.push(makeShot(this.x,this.y,a+off,this.attack));for(let i=1;i<=this.attack.echo;i++)this.echoes.push({at:t+i*90,angle:a,attack:this.attack});}
    for(const echo of this.echoes)if(echo.at<=t)for(const off of echo.attack.offsets)if(this.shots.length<limits.shots)this.shots.push(makeShot(this.x,this.y,echo.angle+off,echo.attack));this.echoes=this.echoes.filter(e=>e.at>t).slice(-limits.echoes);
    this.shots=this.shots.filter(s=>{const nx=s.x+s.vx*dt,ny=s.y+s.vy*dt;const fire=this.room.fires?.find(f=>f.hp>0&&Math.hypot(f.x-nx,f.y-ny)<20);if(fire){fire.hp-=s.attack.damage;this.burst(fire.x,fire.y,0xe9a45d,6);return false;}return true;});
    for(const fire of this.room.fires??[])if(fire.hp>0&&Math.hypot(this.x-fire.x,this.y-fire.y)<24)this.hurt(t);
    const before=this.enemies.map(e=>({e,hp:e.hp}));this.shots=stepShots(this.shots,this.enemies,dt,(shot,target,affected)=>{const a=shot.attack;this.fx('impact',shot.x,shot.y,t,22,a.color,160,shot.x+shot.vx,shot.y+shot.vy);audio.play('hit');if(a.blast)this.fx('blast',target.x,target.y,t,a.blast,0xe9a45d);if(a.gravity)this.fx('gravity',target.x,target.y,t,Math.min(80,a.gravity),0x89769f);if(a.splashRadius)for(const q of affected.slice(0,6))this.fx('chain',target.x,target.y,t,0,0x8deaff,200,q.x,q.y);},this.shotObstacles,(shot,obstacle)=>{this.fx('spark',shot.x,shot.y,t,12,shot.attack.color,130);if(hitFurniture(obstacle,shot.attack.damage)){this.burst(obstacle.x,obstacle.y,0xbc9770,14);audio.play('furnitureBreak');}},this.arena);
    for(const {e,hp} of before)if(e.hp<hp){if(e.hp<=0)this.fx('death',e.x,e.y,t,e.boss?65:36,e.kind==='friend'?0xbca5d5:e.kind==='soldier'?0x859b75:0xd69a91,480);this.burst(e.x,e.y,e.hp<=0?0xd69a91:this.attack.color,e.hp<=0?18:6);const v=this.actorVisual.get(e)??{moving:false,angle:0,attackAt:-1000,hurtAt:-1000};v.hurtAt=t;this.actorVisual.set(e,v);}
    for(const e of this.enemies)if(e.hp<=0){museumCollection.defeat(e.kind);this.kills++;this.dying.push({actor:e,at:t});const marks=this.remains.get(this.room)??[];marks.push({x:e.x,y:e.y,kind:e.kind});this.remains.set(this.room,marks);}
    this.enemies=this.enemies.filter(e=>e.hp>0);
    const walk=this.walkObstacles,anomaly=anomalyScales(this.room);
    for(const e of this.enemies){const ox=e.x,oy=e.y,count=this.bullets.length,priorState=e.state;stepActor(e,this.x,this.y,dt*anomaly.actors,walk,this.bullets,wetSpeed(this.room.hazards??[],e.x,e.y),this.arena);const v=this.actorVisual.get(e)??{moving:false,angle:0,attackAt:-1000,hurtAt:-1000};v.moving=Math.hypot(e.x-ox,e.y-oy)>.01;v.angle=Math.atan2(this.y-e.y,this.x-e.x);if(priorState!=='attack'&&e.state==='attack')v.attackAt=t;if(this.bullets.length>count){audio.play(enemyCue(e.kind)??'enemy');}this.actorVisual.set(e,v);if(e.hp>0&&enemyContact(e)&&Math.hypot(this.x-e.x,this.y-e.y)<(e.boss?43:24)&&t>this.hurtUntil){this.hurt(t,e.x,e.y);}}
    const arenaBoss=this.enemies.find(e=>e.boss&&e.hp>0);if(arenaBoss&&this.room.bossArena&&!this.room.cleared){advanceBossArena(this.room.bossArena,dt,arenaBoss.phase);this.warnDanger('boss',arenaBoss.kind==='emptyHost'?'spark':arenaBoss.kind==='mirrorKeeper'?'glass':arenaBoss.kind==='hollowHearth'?'steam':'none',arenaStatus(this.room.bossArena));const z=arenaHit(this.room,this.x,this.y);if(z)this.hurt(t,z.x,z.y);if(arenaBoss.kind==='nurseryWarden'&&arenaBoss.state==='attack'&&arenaBoss.bossAttack==='rockingCharge')for(const o of this.room.obstacles)if(o.breakable&&!o.destroyed&&Math.hypot(o.x-arenaBoss.x,o.y-arenaBoss.y)<72){o.destroyed=true;this.burst(o.x,o.y,0xd0b39c,12);}}
    const hostile=stepBullets(this.bullets,dt*anomaly.bullets,this.shotObstacles,this.x,this.y,this.arena);this.bullets=hostile.bullets;if(hostile.hit&&t>this.hurtUntil){this.hurt(t,hostile.impact?.x,hostile.impact?.y);}
    if(!this.enemies.length&&!this.room.cleared){if(combatSpecial(this.room.kind)&&finishTrialWave(this.room)==='next'){this.spawnTrialWave();this.notice.setText('EXAMINATION — WAVE 2 / 2');this.noticeUntil=t+1800;}else{this.room.cleared=true;audio.play('clear');audio.setMusic('explore',this.floorData.style);this.bullets=[];this.coins+=this.room.coins??0;this.room.coins=0;}}
    if(interact&&this.room.cleared&&!this.planted.length&&isSpecial(this.room.kind)){const w=this.wallet(),actions=specialActions(this.room,w);const i=actions.findIndex(a=>Math.hypot(a.x-this.x,a.y-this.y)<42);if(i>=0){if(useSpecial(this.room,w,i)){this.applyWallet(w);if(combatSpecial(this.room.kind)){this.spawnTrialWave();this.notice.setText(this.room.kind==='broken'?anomalyName(this.room):this.room.kind==='quarantine'?'QUARANTINE — ELITE SPECIMENS':'EXAMINATION — WAVE 1 / 2');}else{this.notice.setText(this.room.kind==='donation'?'DONATIONS: '+(this.room.special?.donated??0)+'/9':this.room.kind==='vault'?'VAULT SEQUENCE: '+(this.room.special?.progress??0)+'/4':'TRANSACTION COMPLETE');audio.play('pickup');}this.noticeUntil=t+1800;this.saveRun();}else{this.notice.setText('Requirements not met');this.noticeUntil=t+1200;}}}
    if(this.room.cleared&&this.room.key&&Math.hypot(this.x-480,this.y-280)<30){this.keyCount++;audio.play('key');this.room.key=false;}
    if(this.room.cleared&&(!this.room.puzzle||this.room.puzzle.solved)){
      const wallet=this.wallet(),chest=this.room.chest;
      if(chest&&!chest.opened&&Math.hypot(this.x-chest.x,this.y-chest.y)<40&&interact){const loot=openChest(chest,wallet);if(loot.length){(this.room.drops??=[]).push(...placeChestLoot(loot,chest,(x,y)=>blocked(x,y,14,this.walkObstacles)));audio.play('pickup');}}
      const drops=this.room.drops??[];let purchased=false;
      this.room.drops=drops.filter(d=>{if(Math.hypot(this.x-d.x,this.y-d.y)>=30||(d.price!==undefined&&(!interact||purchased)))return true;if(!collectResource(d,wallet))return true;if(d.price!==undefined)purchased=true;audio.play(d.kind==='key'?'key':'pickup');this.notice.setText(resourceNames[d.kind]+' recovered');this.noticeUntil=t+1200;return false;});
      this.applyWallet(wallet);if(purchased)this.saveRun();
    }
    if(interact&&this.room.shop&&this.room.cleared){const w=this.wallet(),a=shopActions(this.room,w).find(a=>Math.hypot(this.x-a.x,this.y-a.y)<36);if(a){if(useShop(this.room,w,a.id)){this.applyWallet(w);audio.play('pickup');this.notice.setText(a.id==='restock'?'NEW STOCK AVAILABLE':'DISPENSER PURCHASED');this.saveRun();}else this.notice.setText('Requirements not met');this.noticeUntil=t+1500;}}
    if(this.room.cleared&&(!this.room.puzzle||this.room.puzzle.solved)&&this.room.reward&&Math.hypot(this.x-480,this.y-330)<30&&(this.room.kind!=='shop'||(this.coins>=4&&interact))){if(this.room.kind==='shop')this.coins-=4;this.relicBanner.setText(catalog[this.room.reward].name.toUpperCase()+'\n'+itemInfo[this.room.reward][1]);this.relicUntil=t+2800;this.burst(480,330,0xf3d28c,20);const previous=transformations(this.items);this.items.add(this.room.reward);museumCollection.relic(this.room.reward);audio.play('pickup');const unlocked=transformations(this.items).filter(c=>!previous.includes(c));if(unlocked.length){for(const c of unlocked)museumCollection.form(c);this.notice.setText('METAMORPHOSIS: '+unlocked.map(c=>forms[c]).join(' + '));this.noticeUntil=t+3000;this.burst(this.x,this.y,0xbca5d5,40);this.fx('transform',this.x,this.y,t,65,0xbca5d5,850);}this.attack=compileAttack(this.items);delete this.room.reward;}
    for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;}this.particles=this.particles.filter(p=>p.life>0);this.notice.setVisible(t<this.noticeUntil);this.relicBanner.setVisible(t<this.relicUntil);this.effects=this.effects.filter(e=>t-e.at<e.duration);
    this.draw(t);
    if(this.hp<=0)this.finishRun(false);
    else if(this.room.boss&&this.room.cleared){if(this.floor===this.chapterData.floors.length)this.finishRun(true);else if(interact&&!this.planted.length&&Math.hypot(this.x-480,this.y-330)<42)this.descend(t);}
    if(!this.ended&&t>=this.nextSave)this.saveRun();
  }
  diagnostics(){return {chapter:this.chapter,clock:this.runClock,x:this.x,y:this.y,floor:this.floor,kind:this.room?.kind,transition:!!this.transition,enemies:this.enemies.length,shots:this.shots.length,hp:this.hp,seed:this.runSeed,arena:this.arena,shape:this.activeShape?.shape??'1x1',doors:this.doors.map(d=>({x:d.x,y:d.y,side:d.side,to:d.to.kind,locked:d.locked})),bossArena:this.room?.bossArena?{...this.room.bossArena,status:arenaStatus(this.room.bossArena)}:null,scroll:{x:this.cameras.main.scrollX,y:this.cameras.main.scrollY},plannedGeometry:this.plannedGeometry?geometrySummary(this.plannedGeometry):null};}
  saveRun():boolean{
    if(this.ended||!this.room||this.hp<=0)return false;
    const safe=clampArena(this.x,this.y,this.arena);const ok=storeRun({wideArenas:this.wideArenas,irregularArenas:this.irregularArenas,perimeterDoors:this.perimeterDoors,chapter:this.chapter,seed:this.runSeed,floor:this.floor,clock:this.runClock,past:this.past,kills:this.kills,rooms:this.rooms,roomIndex:this.rooms.indexOf(this.room),items:[...this.items],wallet:this.wallet(),x:safe.x,y:safe.y,nextShot:this.nextShot,hurtUntil:this.hurtUntil,lastAim:this.lastAim,moveAim:this.moveAim,knockX:this.knockX,knockY:this.knockY,enemies:this.enemies,bullets:this.bullets.slice(0,256),shots:packShots(this.shots.slice(0,512),this.enemies),echoes:this.echoes,planted:this.planted,remains:[...this.remains].map(([room,marks])=>({index:this.rooms.indexOf(room),marks})).filter(r=>r.index>=0)});
    this.nextSave=this.runClock+(ok?1500:5000);
    if(!ok&&!this.saveFailed){this.notice.setText('SAVE UNAVAILABLE — browser storage blocked or full');this.noticeUntil=this.runClock+4500;this.notice.setVisible(true);}this.saveFailed=!ok;
    return ok;
  }
  private restoreRun(s:RunSave){
    this.chapter=s.chapter??'infantia';this.floor=s.floor;this.seed=floorSeed(s.seed,s.floor);this.runClock=s.clock;this.past=s.past;this.kills=s.kills;
    this.rooms=s.rooms;this.items=new Set(s.items);this.attack=compileAttack(this.items);this.applyWallet(s.wallet);
    this.enter(this.rooms[s.roomIndex],s.x,s.y,false,true);
    this.enemies=s.enemies;this.bullets=s.bullets;this.shots=unpackShots(s.shots,this.enemies);this.echoes=s.echoes;this.planted=s.planted;
    this.nextShot=s.nextShot;this.hurtUntil=s.hurtUntil;this.lastAim=s.lastAim;this.moveAim=s.moveAim;this.specimenAnimation.reset(this.runClock,s.moveAim);this.knockX=s.knockX;this.knockY=s.knockY;
    this.remains=new Map(s.remains.map(r=>[this.rooms[r.index],r.marks]));
    this.notice.setText('EXPEDITION RESTORED');this.noticeUntil=this.runClock+2000;if(!settings.reducedMotion)this.cameras.main.fadeIn(240,17,14,24);
  }
  private wallet():Wallet{return {hp:this.hp,coins:this.coins,bombs:this.bombs,keys:this.keyCount};}
  private applyWallet(w:Wallet){this.hp=w.hp;this.coins=w.coins;this.bombs=w.bombs;this.keyCount=w.keys;}
  private descend(t:number){
    if(!canDescend(this.room,this.floor,this.chapter))return;
    const p=floorProgress(this.rooms);this.past={visited:this.past.visited+p.visited,total:this.past.total+p.total,cleared:this.past.cleared+p.cleared};
    this.floor++;this.wideArenas=true;this.irregularArenas=true;this.perimeterDoors=true;this.seed=floorSeed(this.runSeed,this.floor);this.rooms=createFloor(this.runSeed,this.floor,this.items,this.chapter);
    this.remains.clear();this.knockX=0;this.knockY=0;this.relicUntil=0;this.noticeUntil=0;this.floorUntil=t+2200;
    this.enter(this.rooms[0],480,330,false);if(!settings.reducedMotion)this.cameras.main.fadeIn(450,17,14,24);audio.play('door');this.saveRun();
  }
  private finishRun(won:boolean){
    if(this.ended)return;this.ended=true;clearRun();museumCollection.finish(won);audio.setMusic(won?'victory':'defeat');
    this.scene.pause();
    const p=floorProgress(this.rooms);
    this.scene.launch('results',{won,chapter:this.chapter,seed:this.runSeed,floor:this.floor,floors:this.chapterData.floors.length,elapsed:this.runClock,visited:this.past.visited+p.visited,total:this.past.total+p.total,cleared:this.past.cleared+p.cleared,kills:this.kills,hp:this.hp,items:[...this.items],forms:transformations(this.items).map(c=>forms[c])});
  }
  // Move the world layer as a group while leaving the HUD in screen space.
  // Restore all coordinates immediately after rendering each frame on the next update.
  private shifted:{object:Phaser.GameObjects.Components.Transform;x:number;y:number}[]=[];
  private restoreWorld(){for(const p of this.shifted){p.object.x=p.x;p.object.y=p.y;}this.shifted=[];}
  private advanceTransition(delta:number){
    const tr=this.transition;if(!tr)return;
    this.restoreWorld();tr.elapsed=settings.reducedMotion?280:Math.min(280,tr.elapsed+Math.min(delta,50));
    if(tr.elapsed>=140&&!tr.switched){tr.switched=true;this.enter(tr.room,tr.x,tr.y,false);this.draw(this.runClock);}
    const progress=tr.elapsed/280,phase=tr.switched?(1-progress)*2:progress*2;
    const ease=phase*phase*(3-2*phase),sign=tr.switched?1:-1;
    const ox=Math.round(tr.dx*W*.48*ease*sign),oy=Math.round(tr.dy*510*.48*ease*sign);
    for(const child of this.children.list){
      const obj=child as Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform & Phaser.GameObjects.Components.Depth;
      if(typeof obj.x!=='number'||typeof obj.y!=='number'||typeof obj.depth!=='number'||obj.depth>=9050)continue;
      this.shifted.push({object:obj,x:obj.x,y:obj.y});obj.x+=ox;obj.y+=oy;
    }
    const g=this.transitionMask;g.clear();g.fillStyle(0x17131e,Math.min(.85,ease*.85));g.fillRect(0,72,W,518);
    if(tr.elapsed>=280){this.restoreWorld();g.clear();this.transition=null;this.saveRun();}
  }
  drawEnemy(e:Actor,pose:Pose|'death',elapsed:number,direction:'front'|'back'|'side',flip:boolean,alpha:number){const key='enemy-'+e.kind;if(!this.textures.exists(key)){if(pose!=='death')sprite(this.art,e.kind,e.x,e.y,e.boss?6:3,elapsed,alpha,flip,pose,direction);return;}let image=this.enemySprites.get(e);if(!image){image=this.add.sprite(e.x,e.y,key);this.enemySprites.set(e,image);}const d=direction==='front'?0:direction==='back'?1:2,p=['idle','walk','windup','attack','hurt','death'].indexOf(pose),frame=pose==='death'?Math.min(5,Math.floor(elapsed/75)):poseFrame(pose,elapsed);const size=e.boss?76:e.kind==='friend'?38:34;image.setPosition(Math.round(e.x),Math.round(e.y)).setFrame((d*6+p)*6+frame).setDisplaySize(size,size).setFlipX(flip).setAlpha(alpha).setDepth(worldDepth(e.y+size*.35)).setVisible(true);}
  drawTiles(){const seed=this.seed+this.room.x*31+this.room.y*97;const kinds=['combat','start','treasure','shop','boss','secret','puzzle'];const group=this.room.kind==='archive'?5:this.room.kind==='corridor'?0:isSpecial(this.room.kind)?combatSpecial(this.room.kind)?4:this.room.kind==='exchange'?3:2:Math.max(0,kinds.indexOf(this.room.kind));let tileIndex=0;for(const img of this.tiles)img.setVisible(false);if(this.textures.exists('floor-tiles'))for(const offset of arenaCells(this.arena))for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++){const i=tileIndex++,p=cell(col,row),x=p.x+offset.x,y=p.y+offset.y,frame=floorFrame(this.floorData.style,group,((Math.imul(col+offset.x+seed,73856093)^Math.imul(row+offset.y,19349663))>>>0)%4);let img=this.tiles[i];if(!img){img=this.add.image(x,y,'floor-tiles',frame).setDepth(-2);this.tiles[i]=img;}img.setPosition(x,y).setFrame(frame).setDisplaySize(TILE,TILE).setVisible(true);}
    for(const img of this.wallTiles)img.setVisible(false);if(this.activeShape?.shape&&this.activeShape.shape!=='1x1')return;
    if(this.textures.exists('wall-tiles'))for(let i=0;i<14;i++){const frame=wallFrame(this.floorData.style,this.room.kind==='boss'?1:this.room.kind==='shop'||this.room.kind==='treasure'?2:this.room.kind==='secret'||this.room.kind==='puzzle'?3:0);let img=this.wallTiles[i];if(!img){img=this.add.image(60+i*60,96,'wall-tiles',frame).setDepth(-2);this.wallTiles[i]=img;}img.setFrame(frame).setDisplaySize(58,40).setVisible(true);}
  }
  draw(t:number){const g=this.art,fg=this.overlay;g.clear();fg.clear();const env=this.room.environment,budget=visualBudget(this.shots.length,this.bullets.length,settings.lowEffects);
    if(this.backdropDirty){const bg=this.backdrop;bg.clear();if(this.activeShape?.shape&&this.activeShape.shape!=='1x1')expandedFloor(bg,this.arena,this.textures.exists('floor-tiles'));else worldFloor(bg,this.seed+this.room.x*31+this.room.y*97,this.room.kind,this.textures.exists('floor-tiles'),this.textures.exists('wall-tiles'));this.drawTiles();galleryTrim(bg,this.floorData.style,this.seed);domesticDetails(bg,this.floorData.style,this.seed+this.room.x*31+this.room.y*97);floorDetails(bg,this.atmosphere);if(this.room.shop)shopFloor(bg,this.room);else specialRoomArt(bg,this.room.kind);if(this.room.bossArena)bossArenaFloor(bg,this.room.bossArena);if(env){pitClusterArt(bg,env.pits);for(const b of env.bridges)bridgeArt(bg,b.x,b.y,b.w,b.h);for(const d of env.decor)decorArt(bg,d);}this.backdropDirty=false;}
    ambientArt(g,this.atmosphere,t,settings.reducedMotion,settings.lowEffects);if(!this.activeShape||this.activeShape.shape==='1x1')roomIdentityArt(g,this.room.kind,this.seed+this.room.x*31+this.room.y*97,t);
    for(const mark of this.remains.get(this.room)??[])remainsArt(g,mark.x,mark.y,mark.kind);
    for(const gr of this.fireGraphics)gr.setVisible(false);
    (this.room.fires??[]).forEach((fire,i)=>{let gr=this.fireGraphics[i];if(!gr){gr=this.add.graphics();this.fireGraphics[i]=gr;}gr.clear().setVisible(true).setDepth(worldDepth(fire.y+8));if(fire.hp>0)pixelShadow(g,fire.x+4,fire.y+12,34,12);fireArt(gr,fire.x,fire.y,fire.hp,t);});
    const doors=this.doors;for(const img of this.doorSprites)img.setVisible(false);
    const elapsedDoor=this.doorTick?Math.min(80,Math.max(0,t-this.doorTick)):0;this.doorTick=t;
    doors.forEach((d,i)=>{const n=d.to,target=this.room.cleared&&!n.locked?1:0,current=this.doorProgress[i]??1,next=current+Math.sign(target-current)*Math.min(Math.abs(target-current),elapsedDoor/240);this.doorProgress[i]=next;
     perimeterDoorArt(g,d.x,d.y,d.dx,d.dy,n,this.room.cleared,next);
    });
    if(this.room.puzzle){const p=this.room.puzzle;plateArt(g,p.x,p.y,p.solved);}
    if(this.room.bossArena)bossArenaHazards(g,this.room.bossArena,this.room.cleared,settings.highContrast);
    for(const hazard of this.room.hazards??[])domesticHazardArt(g,hazard,t,settings.highContrast);
    if(this.room.trap){const p=this.room.trap;trapArt(g,p.x,p.y,trapState(t,p.phase));}
    this.room.obstacles.forEach((o,i)=>{if(o.destroyed){this.obstacleGraphics[i]?.setVisible(false);rubbleArt(g,o.x,o.y,o.w);return;}pixelShadow(g,o.x+6,o.y+o.h*.25,o.w+8,Math.max(12,o.h*.36));let gr=this.obstacleGraphics[i];if(!gr){gr=this.add.graphics();this.obstacleGraphics[i]=gr;}const key=obstacleKey(o);if(this.obstacleKeys[i]!==key){this.obstacleKeys[i]=key;gr.clear().setDepth(worldDepth(o.y+o.h*.25));if(o.furniture)furnitureArt(gr,o);else if(env?.rocks.includes(o))rockArt(gr,o.x,o.y,o.w,o.h,o.breakable);else crateArt(gr,o.x,o.y,o.w,o.h,o.breakable,!!o.movable);}gr.setVisible(true);});
    if(this.room.cleared&&this.room.key){g.fillStyle(0x29202c);g.fillRect(470,271,17,17);g.fillRect(480,277,21,8);g.fillStyle(0xd7aa65);g.fillRect(472,273,13,13);g.fillRect(482,279,17,4);g.fillRect(495,283,4,4);g.fillStyle(0x29202c);g.fillRect(476,277,5,5);}
    if(t<this.blastUntil){g.fillStyle(0xe9a45d,.3);g.fillCircle(this.blastX,this.blastY,110);}
    this.pickup.setVisible(false);this.pickupLabel.setVisible(false);this.eid.setVisible(false);this.eidIcon.setVisible(false);
    if(this.room.cleared&&(!this.room.puzzle||this.room.puzzle.solved)){
      for(const drop of this.room.drops??[]){const x=drop.x,cy=drop.y+Math.round(Math.sin(t/180+x)*3);pixelShadow(g,x,drop.y+17,30,8);
        g.fillStyle(0x29202c);g.fillCircle(x,cy,13);
        if(drop.kind==='heart'||drop.kind==='halfHeart'){g.fillStyle(0xc45c77);g.fillCircle(x-5,cy-3,5);if(drop.kind==='heart')g.fillCircle(x+5,cy-3,5);g.fillTriangle(x-10,cy-1,drop.kind==='heart'?x+10:x,cy-1,x,cy+10);}
        else if(drop.kind==='bomb'){g.fillStyle(0x817685);g.fillCircle(x,cy+1,9);g.fillStyle(0xd7aa65);g.fillRect(x,cy-12,3,6);}
        else if(drop.kind==='coin'){for(let i=0;i<Math.min(4,drop.amount);i++){g.fillStyle(0x987050);g.fillCircle(x-7+i*5,cy+2,6);g.fillStyle(0xe8c477);g.fillCircle(x-7+i*5,cy,5);}}
        else{g.fillStyle(0xd7aa65);g.fillCircle(x-4,cy-4,5);g.fillRect(x,cy-4,10,4);g.fillRect(x+6,cy,4,5);g.fillStyle(0x29202c);g.fillCircle(x-4,cy-4,2);}
        if(drop.price!==undefined){g.fillStyle(drop.originalPrice!==undefined?0x79a58e:0x987050);g.fillRect(x-20,drop.y+22,40,3);for(let i=0;i<drop.price;i++){g.fillStyle(0xe8c477);g.fillCircle(x-(drop.price-1)*3+i*6,drop.y+31,2.5);}if(drop.originalPrice!==undefined){g.fillStyle(0x79a58e);g.fillTriangle(x-18,drop.y-24,x-6,drop.y-24,x-18,drop.y-12);}if(Math.hypot(this.x-x,this.y-drop.y)<70)this.pickupLabel.setPosition(x,drop.y+52).setText((drop.originalPrice!==undefined?'SALE · ':'')+resourceNames[drop.kind]+' ×'+drop.amount+' | '+drop.price+' coins [F]').setVisible(true);}
      }
      const chest=this.room.chest;if(chest){const x=chest.x,y=chest.y;pixelShadow(g,x,y+19,52,10);g.fillStyle(0x29202c);g.fillRect(x-26,y-17,52,36);g.fillStyle(chest.kind==='reinforced'?0x817685:0x987050);g.fillRect(x-23,y-14,46,30);g.fillStyle(0x513845);g.fillRect(x-21,y+(chest.opened?-10:0),42,chest.opened?24:3);g.fillStyle(0xd7aa65);g.fillRect(x-5,y-2,10,9);if(chest.opened){g.fillStyle(0x29202c);g.fillRect(x-19,y-10,38,14);}else if(Math.hypot(this.x-x,this.y-y)<85)this.pickupLabel.setPosition(x,y+38).setText(chest.kind==='reinforced'?'Reinforced chest [Bomb]':chest.kind==='locked'?'Locked chest [F: 1 key]':'Chest [F]').setVisible(true);}
    }
    if(this.room.cleared&&(!this.room.puzzle||this.room.puzzle.solved)&&this.room.reward){
      const id=this.room.reward,shop=this.room.kind==='shop',c=({S:0xe8c477,A:0xbca5d5,B:0xb08a64,C:0x817685})[quality[id]];
      pixelShadow(g,480,352,54,12);
      g.fillStyle(c,.09);g.fillCircle(480,318,34);g.fillStyle(c,.12);g.fillCircle(480,318,25);g.fillStyle(0x29202c);g.fillRect(454,338,52,19);g.fillRect(462,332,36,8);
      g.fillStyle(0x513845);g.fillRect(460,340,40,12);g.fillStyle(c);g.fillRect(460,340,40,3);g.fillRect(474,345,12,4);
      g.fillStyle(0x817685);g.fillRect(466,333,28,5);g.fillStyle(0xd0b39c);g.fillRect(468,334,24,2);
      const y=318+Math.round(Math.sin(t/180)*3);
      for(let i=0;i<4;i++){const a=t/900+i*Math.PI/2;g.fillStyle(c,.4+.3*Math.sin(t/220+i));g.fillRect(Math.round(478+Math.cos(a)*22),Math.round(320+Math.sin(a)*14),3,3);}
      if(this.textures.exists('item-'+id))this.pickup.setTexture('item-'+id).setPosition(480,y).setDisplaySize(48,48).setDepth(worldDepth(342)).setVisible(true);else itemSprite(g,id,480,y);
      if(Math.hypot(this.x-480,this.y-330)<165){const key=[...this.items,id].join('|');if(this.previewCache!==key){this.previewCache=key;this.previewValue=previewStats(this.items,id).map(v=>v.name+' '+(Math.abs(v.delta)<.001?'=':v.delta>0?'↑':'↓')+' '+v.after.toFixed(v.name==='SHOT SPD'?0:2)).join('  ');}
      const stats=this.previewValue;this.eid.setText(catalog[id].name+'  ['+quality[id]+']\n'+itemInfo[id][0]+'\n'+stats+'\n'+itemInfo[id][1]).setVisible(true);
      this.eidIcon.setTexture('item-'+id).setDisplaySize(38,38).setVisible(this.textures.exists('item-'+id));}
    }
    if(this.room.shop){shopMachines(g,this.room,this.wallet());for(const a of shopActions(this.room,this.wallet()))if(Math.hypot(this.x-a.x,this.y-a.y)<95)this.pickupLabel.setPosition(a.x,a.y+45).setText(a.label+' [F]'+(a.available?'':' — unavailable')).setVisible(true);}
    if(isSpecial(this.room.kind)){const actions=specialActions(this.room,this.wallet());specialStationArt(g,this.room,actions,t);for(const a of actions)if(Math.hypot(this.x-a.x,this.y-a.y)<115)this.pickupLabel.setPosition(a.x,a.y+52).setText(a.label+' [F]'+(a.available?'':' — unavailable')).setVisible(true);}
    if(canDescend(this.room,this.floor,this.chapter)){g.fillStyle(0x29202c);g.fillRect(450,300,60,60);g.fillStyle(0x987050);g.fillRect(454,304,52,52);g.fillStyle(0x100d17);g.fillRect(459,309,42,42);for(let i=0;i<5;i++){g.fillStyle(0x513845);g.fillRect(463,314+i*7,34,3);}g.lineStyle(2,0xe8c477,.5);g.strokeRect(448,298,64,64);this.pickupLabel.setPosition(480,382).setText('Descend to floor '+(this.floor+1)+' [F]').setVisible(true);}
    this.banner.setVisible(t<this.floorUntil);if(t<this.floorUntil)this.banner.setText(this.chapterData.name.toUpperCase()+' '+this.floor+' / '+this.chapterData.floors.length+'\n'+this.floorData.name);
    const boss=this.enemies.find(e=>e.boss);this.bossCaption.setVisible(!!boss);if(boss)this.bossCaption.setText(bossNames[boss.kind as BossKind].toUpperCase()+'  /  '+['','I','II','III'][boss.phase]+'  /  '+(boss.state==='recover'?'EXHAUSTED':boss.bossAttack?bossMove(boss.bossAttack,boss.aim).name:''));
    for(const e of this.enemies){pixelShadow(g,e.x,e.y+(e.boss?25:13),e.boss?68:34,12);if(e.elite){g.lineStyle(2,0xe8c477,.65);g.strokeCircle(e.x,e.y,21);}if(enemyWindup(e)){const duration=e.boss&&e.bossAttack?bossMove(e.bossAttack,e.aim).windup:e.kind==='vacuum'?.8:e.kind==='jack'?.65:e.kind==='friend'||e.kind==='kettle'||e.kind==='portrait'||e.kind==='lamp'?.6:.45;const progress=warningProgress(e.stateTime,duration),radius=e.boss?40:24;g.lineStyle(2,0xe8ad75,.4);g.strokeCircle(e.x,e.y,radius+8);g.lineStyle(3,0xe8ad75,.45+progress*.5);g.strokeCircle(e.x,e.y,radius+8*(1-progress));if(e.boss&&(e.bossAttack==='curtain'||e.bossAttack==='silverRain'||e.bossAttack==='emptyRooms')){const origin=curtainOrigin(e.x,e.y,e.aim);g.lineStyle(4,0xe8ad75,.8);if(Math.abs(Math.cos(origin.angle))>.5)g.lineBetween(origin.x,110,origin.x,550);else g.lineBetween(90,origin.y,870,origin.y);}if(e.kind==='doll'||e.kind==='jack'||e.kind==='dustMite'||e.kind==='coat'||e.kind==='vacuum'||(e.bossAttack==='farewell'||e.bossAttack==='rockingCharge'||e.bossAttack==='welcomeHome')){g.lineStyle(2,0xe8ad75,.55);g.lineBetween(e.x,e.y,e.x+Math.cos(e.aim)*135,e.y+Math.sin(e.aim)*135);}}const v=this.actorVisual.get(e);const face=facing(enemyWindup(e)||enemyAttacking(e)?e.aim:v?.angle??0);const windup=enemyWindup(e);const attack=enemyAttacking(e)||t-(v?.attackAt??-1000)<180;const hurt=t-(v?.hurtAt??-1000)<195;const pose:Pose=hurt?'hurt':attack?'attack':windup?'windup':v?.moving?'walk':'idle';const windupDuration=e.boss&&e.bossAttack?bossMove(e.bossAttack,e.aim).windup:e.kind==='jack'?.65:e.kind==='friend'||e.kind==='kettle'?.6:.45;const elapsed=pose==='hurt'?t-(v?.hurtAt??t):pose==='attack'?Math.max(0,t-(v?.attackAt??t)):pose==='windup'?warningProgress(e.stateTime,windupDuration)*300:t;this.drawEnemy(e,pose,elapsed,face.direction,face.flip,e.kind==='friend'&&e.state==='recover'?.75:1);const img=this.enemySprites.get(e);if(img){if(!settings.reducedMotion&&t-(v?.hurtAt??-1000)<70)img.setTintFill(0xffe2d5);else if(e.elite)img.setTint(0xffbc78);else img.clearTint();}if(e.boss){g.fillStyle(0x241c2d);g.fillRect(330,86,300,8);g.fillStyle(0xb94e76);g.fillRect(330,86,300*Math.max(0,e.hp/e.maxHp),8);g.fillStyle(0x241c2d);g.fillRect(429,86,2,8);g.fillRect(529,86,2,8);if(e.state==='recover'){g.lineStyle(2,0xd7aa65,.65);g.strokeCircle(e.x,e.y,42);}}}
    for(const d of this.dying){const age=t-d.at;if(age>=450){this.enemySprites.get(d.actor)?.destroy();this.enemySprites.delete(d.actor);}else{const face=facing(this.actorVisual.get(d.actor)?.angle??0);this.drawEnemy(d.actor,'death',age,face.direction,face.flip,1-age/500);}}this.dying=this.dying.filter(d=>t-d.at<450);
    for(const s of this.shots)shotArt(fg,s,t,budget.simple);
    for(const b of this.planted)bombArt(fg,b.x,b.y,b.at-t);
    if(budget.effectLimit)for(let i=Math.max(0,this.effects.length-budget.effectLimit);i<this.effects.length;i++)effectArt(fg,this.effects[i],t);
    if(budget.particleLimit)for(let i=Math.max(0,this.particles.length-budget.particleLimit);i<this.particles.length;i++){const p=this.particles[i];fg.fillStyle(p.color,Math.min(1,p.life*4));fg.fillRect(Math.round(p.x),Math.round(p.y),Math.max(1,Math.round(p.life*9)),Math.max(1,Math.round(p.life*9)));}
    // Hostile bullets are the final combat overlay, above every friendly effect.
    for(const b of this.bullets)hostileArt(fg,b.x,b.y,b.vx,b.vy,settings.highContrast);
    pixelShadow(g,this.x,this.y+12,30,10);const bob=0;const recoil=recoilDistance(t,this.recoilUntil,settings.reducedMotion);const px=this.x-Math.cos(this.lastAim)*recoil,py=this.y+bob-Math.sin(this.lastAim)*recoil;
    const state=this.specimenAnimation.sample(t,this.moving,this.moveAim,this.visualAim,this.shotAt,this.hurtAt,settings.reducedMotion),face={direction:state.direction,flip:state.flip},pose=state.pose,elapsed=state.elapsed,alpha=t<this.hurtUntil?(settings.reducedMotion?.78:Math.floor(t/120)%2?.65:1):1;
    const useAtlas=this.textures.exists('specimen');
    this.specimen.setVisible(useAtlas);
    if(useAtlas){const d=face.direction==='front'?0:face.direction==='back'?1:2;const p=['idle','walk','windup','attack','hurt'].indexOf(pose);this.specimen.setDepth(worldDepth(this.y+11)).setPosition(Math.round(px),Math.round(py)).setFrame((d*5+p)*6+poseFrame(pose,elapsed)).setFlipX(face.flip).setAlpha(alpha);}
    else sprite(g,'player',px,py,3,elapsed,alpha,face.flip,pose,face.direction,this.items);
    for(const image of this.mutationSprites.values())image.setVisible(false);
    if(useAtlas){
      const m=motion(pose,elapsed);if(this.buildCache!==this.attack){this.buildCache=this.attack;this.cachedForm=anatomy(this.items);this.cachedLayers=visualLayers(this.items);}const form=this.cachedForm;
      const bob=m.bob;
      const show=(key:string,depth:number,dy=0,dx=0)=>{if(!this.textures.exists(key))return;let image=this.mutationSprites.get(key);if(!image){image=this.add.image(px,py,key);this.mutationSprites.set(key,image);}image.setPosition(Math.round(px+(face.flip?-dx:dx)),Math.round(py+dy)).setFlipX(face.flip).setAlpha(alpha).setDepth(worldDepth(this.y+11,(depth-.5)*5)).setVisible(true);};
      this.cachedLayers.forEach((layer,i)=>{const placement=mutationPlacement(layer.layer,face.direction,pose,elapsed);if(placement.visible)show('relic-'+layer.id,placement.depth+i*.0001,placement.dy,placement.dx);});
      partIds.forEach((id,i)=>{if(!form[id]||(face.direction==='back'&&(id==='glassEye'||id==='fang')))return;const behind=id==='wings'||id==='horns';show('part-'+id,behind?.4+i*.001:.7+i*.001,bob+(id==='wings'&&!settings.reducedMotion?Math.floor(t/130)%2:0),id==='claw'&&pose==='attack'?m.arm:0);});
      this.specimen.setTint(t-this.hurtAt<70&&!settings.reducedMotion?0xffc2c7:form.growth?0xb5d6a0:form.organic?0xe5a6ad:0xffffff);
    }

    if(this.input.activePointer.isDown&&!this.ended){const p=this.cameras.main.getWorldPoint(this.input.activePointer.x,this.input.activePointer.y);aimReticle(fg,p.x,p.y,t>=this.nextShot,settings.highContrast);}
    this.lighting.setVisible(settings.lighting&&!settings.highContrast);if(settings.lighting&&!settings.highContrast&&t-this.lastLight>=budget.lightInterval){this.lastLight=t;this.lighting.clear();const lights=collectLights(this.room,this.atmosphere,this.x,this.y,t,this.effects,!!this.room.reward&&this.room.cleared&&(!this.room.puzzle||this.room.puzzle.solved));lightingArt(this.lighting,this.room.kind,lights,this.shotObstacles,this.arena);}
    const hudState=hudKey(this.hp,this.rooms,this.room);if(this.hudCache!==hudState){this.hudCache=hudState;this.hudGraphics.clear();hudArt(this.hudGraphics,this.hp,this.rooms,this.room,this.wideArenas?this.plannedGeometry??undefined:undefined);}
    this.hud.setText(this.chapterData.name.toUpperCase()+' '+this.floor+'/'+this.chapterData.floors.length+' / '+(this.room.shop?shopNames[this.room.shop.kind].toUpperCase():isSpecial(this.room.kind)?specialNames[this.room.kind].toUpperCase():this.room.kind==='archive'?'RESTRICTED ARCHIVE':this.room.kind==='corridor'?'THE LOST CORRIDOR':this.room.kind.toUpperCase())+'\n'+(this.room.kind==='broken'&&!this.room.cleared?anomalyName(this.room):this.room.encounter&&!this.room.cleared?this.room.encounter.name+' · '+this.enemies.length:'SEED '+this.runSeed));
    [this.keyCount,this.coins,this.bombs].forEach((n,i)=>this.resourceText[i].setText(String(n).padStart(2,'0')));
    const stats=statText(this.attack);['DMG ','RATE ','SPD '].forEach((label,i)=>this.statLabels[i].setText(label+stats[i]));
    for(const image of this.inventoryIcons)image.setVisible(false);
    [...this.items].forEach((id,i)=>{const x=490+(i%15)*19,y=17+Math.floor(i/15)*21;if(!this.textures.exists('item-'+id)){itemSprite(g,id,x,y);return;}let image=this.inventoryIcons[i];if(!image){image=this.add.image(x,y,'item-'+id).setDepth(9200).setScrollFactor(0);this.inventoryIcons[i]=image;}image.setTexture('item-'+id).setPosition(x,y).setDisplaySize(18,18).setVisible(true);});
    if(!this.children.getByName('controls'))this.add.text(402,606,'WASD Move / Arrows or Mouse Attack / E Bomb / F Interact / Esc Pause',{fontFamily:'monospace',fontSize:'12px',color:'#b9a7a1'}).setName('controls').setDepth(9200).setScrollFactor(0);
    (this.children.getByName('controls') as Phaser.GameObjects.Text).setVisible(settings.hints);
    const nearLocked=this.doors.some(d=>d.locked&&Math.hypot(this.x-d.x,this.y-d.y)<120);
    const tip=this.tutorial.step(t,{room:this.room,moving:this.moving,shooting:t-this.shotAt<180,nearLocked,floor:this.chapter==='infantia'?this.floor:3,x:this.x,y:this.y},settings.tutorial&&!this.ended);
    this.tutorialText.setText(tip).setVisible(!!tip);
    if(settings.highContrast){fg.lineStyle(2,0xffffff,.9);fg.strokeCircle(this.x,this.y,13);}
  }
}
new Phaser.Game({type:Phaser.AUTO,width:W,height:H,parent:'game',backgroundColor:'#211b29',pixelArt:true,roundPixels:true,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[TitleScene,Museum,PauseScene,ResultsScene,CollectionScene],callbacks:{postBoot:game=>{const params=new URLSearchParams(location.search);if(params.get('diagnostics')==='1'){Object.defineProperty(window,'oblivariumDiagnostics',{configurable:false,value:()=>{const scenes=['title','museum','pause','results','collection'].filter(key=>game.scene.isActive(key));return {scenes,run:scenes.includes('museum')||scenes.includes('pause')||scenes.includes('results')?(game.scene.getScene('museum') as Museum).diagnostics():null};}});}const raw=params.get('seed');const seed=raw===null?null:parseSeed(raw);if(seed!==null&&!loadRun()){game.scene.stop('title');game.scene.start('museum',{seed});}}}});
