import Phaser from 'phaser';

import { catalog, compileAttack, itemOrder, type Item } from './items';
import {generateDungeon,moveWithWalls,blocked,blastObstacles,pushBlock,trapState,type Room} from './dungeon';
import {makeShot,stepShots,type Shot} from './projectiles';
import {spawn,stepActor,stepBullets,kinds,type Actor,type Bullet} from './enemies';
import {sprite,itemSprite,floor,obstacleArt} from './art';
import {facing,type Pose} from './animation';
import {transformations,forms} from './transformations';
const W=960,H=640;
type Particle={x:number;y:number;vx:number;vy:number;life:number;color:number};

class Museum extends Phaser.Scene {
  keys!:Record<string,Phaser.Input.Keyboard.Key>;
  art!:Phaser.GameObjects.Graphics;
  hud!:Phaser.GameObjects.Text;
  banner!:Phaser.GameObjects.Text;
  rooms:Room[]=[]; room!:Room; enemies:Actor[]=[]; shots:Shot[]=[]; bullets:Bullet[]=[]; particles:Particle[]=[]; moving=false; lastAim=0; moveAim=0; shotAt=-1000; hurtAt=-1000; actorVisual=new WeakMap<Actor,{moving:boolean;angle:number;attackAt:number;hurtAt:number}>(); recoilUntil=0; notice!:Phaser.GameObjects.Text; noticeUntil=0;
  items=new Set<Item>(); attack=compileAttack([]); x=480;y=330;hp=6;nextShot=0;hurtUntil=0; ended=false; seed=0; keyCount=0; coins=0; bombs=3; blastUntil=0; blastX=0; blastY=0;
  create(){
    this.rooms=[];this.actorVisual=new WeakMap();this.shotAt=-1000;this.hurtAt=-1000;this.moveAim=0;this.lastAim=0;this.particles=[];this.noticeUntil=0;this.recoilUntil=0;this.keyCount=0;this.coins=0;this.bombs=3;this.blastUntil=0;this.items.clear();this.attack=compileAttack([]);this.shots=[];this.hp=6;this.ended=false;this.nextShot=0;this.hurtUntil=0;
    this.keys=this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,R,E,F') as Record<string,Phaser.Input.Keyboard.Key>;
    this.art=this.add.graphics();this.hud=this.add.text(24,18,'',{fontFamily:'monospace',fontSize:'18px',color:'#e6d8b7'});
    this.banner=this.add.text(W/2,H/2,'',{fontFamily:'monospace',fontSize:'27px',color:'#fff1d0',align:'center',backgroundColor:'#241c2d'}).setOrigin(.5).setDepth(2);
    this.notice=this.add.text(480,555,'',{fontFamily:'monospace',fontSize:'18px',color:'#f0d7a0',backgroundColor:'#241c2d',padding:{x:8,y:4}}).setOrigin(.5).setDepth(1);
    this.seed=Number(new URLSearchParams(location.search).get('seed') ?? Date.now())>>>0;
    this.rooms=generateDungeon(this.seed,itemOrder);
    this.enter(this.rooms[0],480,330);
  }
  enter(room:Room,x:number,y:number){this.room=room;room.visited=true;this.particles=[];this.blastUntil=0;this.cameras.main.fadeIn(140,24,18,28);this.x=x;this.y=y;this.shots=[];this.bullets=[];this.enemies=[];
    if(!room.cleared){const rng=new Phaser.Math.RandomDataGenerator([this.seed+':'+room.x+':'+room.y]);for(let i=0;i<(room.boss?1:4);i++){let x=480,y=330;for(let j=0;j<40;j++){const px=rng.between(230,730),py=rng.between(180,480);if(!blocked(px,py,room.boss?32:16,this.walkObstacles)){x=px;y=py;break;}}this.enemies.push(spawn(room.boss?'lastFriend':rng.pick(kinds),x,y));}}
  }
  get walkObstacles(){return [...this.room.obstacles,...(this.room.environment?.pits??[])];}
  burst(x:number,y:number,color:number,count=8){for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=40+Math.random()*110;this.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:.2+Math.random()*.25,color});}this.particles=this.particles.slice(-300);}
  hurt(t:number){if(t<=this.hurtUntil)return;this.hp--;this.hurtAt=t;this.hurtUntil=t+1000;this.burst(this.x,this.y,0xe88087,16);this.cameras.main.shake(100,.006);}
  neighbor(dx:number,dy:number){return this.rooms.find(r=>r.x===this.room.x+dx&&r.y===this.room.y+dy);}
  update(t:number,delta:number){
    if(Phaser.Input.Keyboard.JustDown(this.keys.R)){this.scene.restart();return;}
    if(this.ended)return;
    const dt=Math.min(delta,40)/1000;
    const mx=Number(this.keys.D.isDown)-Number(this.keys.A.isDown),my=Number(this.keys.S.isDown)-Number(this.keys.W.isDown);
    if(mx||my)this.moveAim=Math.atan2(my,mx);this.moving=!!(mx||my);if(pushBlock(this.room,this.x,this.y,mx,my,dt)&&this.room.puzzle?.solved){this.notice.setText('Pressure plate activated');this.noticeUntil=t+1800;this.burst(600,330,0xe8c477,16);}const ml=Math.hypot(mx,my)||1;const pos=moveWithWalls(this.x,this.y,mx/ml*220*dt,my/ml*220*dt,13,this.walkObstacles);this.moving=Math.hypot(pos.x-this.x,pos.y-this.y)>.01;this.x=pos.x;this.y=pos.y;
    if(Phaser.Input.Keyboard.JustDown(this.keys.E)&&this.bombs>0){this.bombs--;this.blastX=this.x;this.blastY=this.y;this.blastUntil=t+250;blastObstacles(this.x,this.y,110,this.room.obstacles);for(const e of this.enemies)if(Math.hypot(e.x-this.x,e.y-this.y)<110)e.hp-=4;for(const [dx,dy,px,py] of [[-1,0,55,330],[1,0,905,330],[0,-1,480,95],[0,1,480,565]]){const n=this.neighbor(dx,dy);if(n?.hidden&&Math.hypot(this.x-px,this.y-py)<110)n.hidden=false;}}
    if(this.room.cleared){
      const exits=[[-1,0, this.x<60&&Math.abs(this.y-330)<55, 880,this.y],[1,0,this.x>900&&Math.abs(this.y-330)<55,80,this.y],[0,-1,this.y<100&&Math.abs(this.x-480)<55,this.x,540],[0,1,this.y>560&&Math.abs(this.x-480)<55,this.x,120]] as const;
      for(const [dx,dy,hit,x,y] of exits){const n=this.neighbor(dx,dy);if(hit&&n&&!n.hidden){if(n.locked){if(!this.keyCount)continue;this.keyCount--;n.locked=false;}this.enter(n,x,y);break;}}
    }
    this.x=Phaser.Math.Clamp(this.x,55,905);this.y=Phaser.Math.Clamp(this.y,95,565);
    if(this.room.trap&&trapState(t,this.room.trap.phase)==='active'&&Math.hypot(this.x-this.room.trap.x,this.y-this.room.trap.y)<42)this.hurt(t);
    let ax=Number(this.keys.RIGHT.isDown)-Number(this.keys.LEFT.isDown),ay=Number(this.keys.DOWN.isDown)-Number(this.keys.UP.isDown);
    if(this.input.activePointer.isDown){ax=this.input.activePointer.worldX-this.x;ay=this.input.activePointer.worldY-this.y;}
    if((ax||ay)&&t>=this.nextShot){this.nextShot=t+this.attack.cooldown;const a=Math.atan2(ay,ax);this.lastAim=a;this.shotAt=t;this.recoilUntil=t+90;for(const off of this.attack.offsets)this.shots.push(makeShot(this.x,this.y,a+off,this.attack));}
    this.shots=this.shots.filter(s=>!blocked(s.x+s.vx*dt,s.y+s.vy*dt,5,this.room.obstacles));
    const before=this.enemies.map(e=>({e,hp:e.hp}));this.shots=stepShots(this.shots,this.enemies,dt);
    for(const {e,hp} of before)if(e.hp<hp){this.burst(e.x,e.y,e.hp<=0?0xd69a91:this.attack.color,e.hp<=0?18:6);const v=this.actorVisual.get(e)??{moving:false,angle:0,attackAt:-1000,hurtAt:-1000};v.hurtAt=t;this.actorVisual.set(e,v);}
    this.enemies=this.enemies.filter(e=>e.hp>0);
    for(const e of this.enemies){const ox=e.x,oy=e.y,count=this.bullets.length;stepActor(e,this.x,this.y,dt,this.walkObstacles,this.bullets);const v=this.actorVisual.get(e)??{moving:false,angle:0,attackAt:-1000,hurtAt:-1000};v.moving=Math.hypot(e.x-ox,e.y-oy)>.01;v.angle=Math.atan2(this.y-e.y,this.x-e.x);if(this.bullets.length>count)v.attackAt=t;this.actorVisual.set(e,v);if(Math.hypot(this.x-e.x,this.y-e.y)<(e.boss?43:27)&&t>this.hurtUntil){this.hurt(t);}}
    const hostile=stepBullets(this.bullets,dt,this.room.obstacles,this.x,this.y);this.bullets=hostile.bullets;if(hostile.hit&&t>this.hurtUntil){this.hurt(t);}
    if(!this.enemies.length&&!this.room.cleared){this.room.cleared=true;this.bullets=[];this.coins+=this.room.coins??0;this.room.coins=0;}
    if(this.room.cleared&&this.room.key&&Math.hypot(this.x-480,this.y-280)<30){this.keyCount++;this.room.key=false;}
    if(this.room.cleared&&(!this.room.puzzle||this.room.puzzle.solved)&&this.room.reward&&Math.hypot(this.x-480,this.y-330)<30&&(this.room.kind!=='shop'||(this.coins>=4&&Phaser.Input.Keyboard.JustDown(this.keys.F)))){if(this.room.kind==='shop')this.coins-=4;this.notice.setText(catalog[this.room.reward].name);this.noticeUntil=t+1800;this.burst(480,330,0xf3d28c,20);const previous=transformations(this.items);this.items.add(this.room.reward);const unlocked=transformations(this.items).filter(c=>!previous.includes(c));if(unlocked.length){this.notice.setText('METAMORPHOSIS: '+unlocked.map(c=>forms[c]).join(' + '));this.noticeUntil=t+3000;this.burst(this.x,this.y,0xbca5d5,40);}this.attack=compileAttack(this.items);delete this.room.reward;}
    for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;}this.particles=this.particles.filter(p=>p.life>0);this.notice.setVisible(t<this.noticeUntil);
    this.draw(t);
    if(this.hp<=0){this.ended=true;this.banner.setText('SPECIMEN LOST\nPress R to restart');}
    else if(this.room.boss&&this.room.cleared&&this.rooms.filter(r=>r.kind==='combat'||r.kind==='boss').every(r=>r.cleared)){this.ended=true;this.banner.setText('COLLECTION CLEARED\nPress R to restart');}
  }
  draw(t:number){const g=this.art;g.clear();g.fillStyle(0x211b29);g.fillRect(0,0,W,H);floor(g,this.seed+this.room.x*31+this.room.y*97);
    const env=this.room.environment;if(env){for(const p of env.pits){g.fillStyle(0x110d19);g.fillRect(p.x-p.w/2,p.y-p.h/2,p.w,p.h);g.lineStyle(4,0x66505c);g.strokeRect(p.x-p.w/2,p.y-p.h/2,p.w,p.h);g.fillStyle(0x291c32);g.fillRect(p.x-p.w/2+5,p.y-p.h/2+5,p.w-10,7);}for(const b of env.bridges){g.fillStyle(0x815e48);g.fillRect(b.x-b.w/2,b.y-b.h/2,b.w,b.h);g.lineStyle(2,0x4c3540);for(let y=b.y-b.h/2;y<b.y+b.h/2;y+=14)g.lineBetween(b.x-b.w/2,y,b.x+b.w/2,y);}for(const d of env.decor){if(d.kind==='crayon'){g.fillStyle(0x9d596a);g.fillRect(d.x-8,d.y-3,16,6);g.fillTriangle(d.x+8,d.y-3,d.x+8,d.y+3,d.x+13,d.y);}else if(d.kind==='button'){g.fillStyle(0x8476a0);g.fillCircle(d.x,d.y,6);g.fillStyle(0x302735);g.fillCircle(d.x-2,d.y,1);g.fillCircle(d.x+2,d.y,1);}else if(d.kind==='paper'){g.fillStyle(0x9a8874,.65);g.fillRect(d.x-7,d.y-5,14,10);}else{g.fillStyle(0x7c8d71);g.fillRect(d.x-6,d.y-6,12,12);}}}
    const doors=[[-1,0,40,280,22,100],[1,0,898,280,22,100],[0,-1,430,80,100,22],[0,1,430,558,100,22]];
    for(const [dx,dy,x,y,w,h] of doors){const n=this.neighbor(dx,dy);if(n){g.fillStyle(n.hidden?0x574650:n.locked?0x718eb0:n.kind==='shop'?0x54a691:n.kind==='puzzle'?0xa58abf:this.room.cleared?0xb99460:0x8b414e);g.fillRect(x,y,w,h);}}
    if(this.room.puzzle){const p=this.room.puzzle;g.fillStyle(p.solved?0x73a984:0x7d6846);g.fillRect(p.x-29,p.y-29,58,58);g.lineStyle(2,0xe8c477);g.strokeRect(p.x-29,p.y-29,58,58);}
    if(this.room.trap){const p=this.room.trap,state=trapState(t,p.phase);g.fillStyle(state==='active'?0xd65c66:state==='warning'?0xdca85d:0x62515c,.8);g.fillCircle(p.x,p.y,42);if(state==='active'){g.fillStyle(0xe8d7ad);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)g.fillTriangle(p.x+i*20-5,p.y+j*20+6,p.x+i*20+5,p.y+j*20+6,p.x+i*20,p.y+j*20-9);}}
    for(const o of this.room.obstacles)if(!o.destroyed){if(env?.rocks.includes(o)){g.fillStyle(0x514b59);g.fillRoundedRect(o.x-o.w/2,o.y-o.h/2,o.w,o.h,8);g.fillStyle(0x817685);g.fillRoundedRect(o.x-o.w/2+4,o.y-o.h/2+3,o.w-9,o.h-12,6);if(o.breakable){g.lineStyle(2,0x433443);g.lineBetween(o.x-8,o.y-12,o.x+3,o.y);g.lineBetween(o.x+3,o.y,o.x-4,o.y+12);}}else obstacleArt(g,o.x,o.y,o.w,o.h,o.breakable);if(o.movable){g.lineStyle(3,0xc8aa77);g.strokeRect(o.x-o.w/2,o.y-o.h/2,o.w,o.h);}}
    if(this.room.cleared&&this.room.key){g.fillStyle(0xf0cd70);g.fillCircle(480,280,8);g.fillRect(480,278,17,5);}
    if(t<this.blastUntil){g.fillStyle(0xe9a45d,.3);g.fillCircle(this.blastX,this.blastY,110);}
    if(this.room.cleared&&(!this.room.puzzle||this.room.puzzle.solved)&&this.room.reward){g.fillStyle(this.room.kind==='shop'?0x54a691:0xe8c477);g.fillRect(464,342,32,6);itemSprite(g,this.room.reward,480,330+Math.round(Math.sin(t/180)*3));}
    for(const e of this.enemies){g.fillStyle(0x120e18,.45);g.fillEllipse(e.x,e.y+(e.boss?25:13),e.boss?68:34,12);if((e.kind==='soldier'||e.boss)&&e.cooldown<.35){g.lineStyle(2,0xe8ad75,.75);g.strokeCircle(e.x,e.y,e.boss?40:23);}if(e.kind==='jack'&&e.age%3>1.45&&e.age%3<1.8){g.lineStyle(2,0xe8ad75,.8);g.strokeCircle(e.x,e.y,24);}const v=this.actorVisual.get(e);const face=facing(v?.angle??0);const windup=((e.kind==='soldier'||e.boss)&&e.cooldown<.35)||(e.kind==='jack'&&e.age%3>1.45&&e.age%3<1.8);const attack=t-(v?.attackAt??-1000)<180||(e.kind==='jack'&&e.age%3>=1.8&&e.age%3<2.05);const hurt=t-(v?.hurtAt??-1000)<195;const pose:Pose=hurt?'hurt':attack?'attack':windup?'windup':v?.moving?'walk':'idle';const elapsed=pose==='hurt'?t-(v?.hurtAt??t):pose==='attack'?(e.kind==='jack'?(e.age%3-1.8)*1000:t-(v?.attackAt??t)):pose==='windup'?Math.max(0,350-e.cooldown*1000):t;sprite(g,e.kind,e.x,e.y,e.boss?6:3,elapsed,e.kind==='friend'&&e.age%2.8<1.1?.35:1,face.flip,pose,face.direction);if(e.boss){g.fillStyle(0x241c2d);g.fillRect(330,86,300,8);g.fillStyle(0xb94e76);g.fillRect(330,86,300*Math.max(0,e.hp/e.maxHp),8);}}
    for(const b of this.bullets){g.fillStyle(0xf08c73);g.fillCircle(b.x,b.y,6);}
    for(const s of this.shots){g.fillStyle(s.attack.color);g.fillCircle(s.x,s.y,5);}
    for(const p of this.particles){g.fillStyle(p.color,Math.min(1,p.life*4));g.fillRect(p.x,p.y,4,4);}
    g.fillStyle(0x120e18,.5);g.fillEllipse(this.x,this.y+12,30,10);const bob=this.moving?Math.sin(t/65)*2:0;const recoil=t<this.recoilUntil?3:0;const px=this.x-Math.cos(this.lastAim)*recoil,py=this.y+bob-Math.sin(this.lastAim)*recoil;
    const attacking=t-this.shotAt<180;const injured=t-this.hurtAt<195;const face=facing(attacking?this.lastAim:this.moveAim);const pose:Pose=injured?'hurt':attacking?'attack':this.moving?'walk':'idle';sprite(g,'player',px,py,3,injured?t-this.hurtAt:attacking?t-this.shotAt:t,t<this.hurtUntil&&Math.floor(t/80)%2?.45:1,face.flip,pose,face.direction,this.items);
    for(const r of this.rooms){if(r.hidden||(!r.visited&&r.kind==='secret'))continue;g.fillStyle(r===this.room?0xe8c477:r.kind==='treasure'?0x718eb0:r.kind==='shop'?0x54a691:r.kind==='puzzle'?0xa58abf:r.kind==='boss'?0x923a65:r.cleared?0x827366:0x514657);g.fillRect(790+r.x*15,40+r.y*12,12,10);}
    this.hud.setText('INFANTIA   |   '+this.room.kind.toUpperCase()+'     Seed '+this.seed+'\n                              K '+this.keyCount+'     $ '+this.coins+'     B '+this.bombs);
    for(let i=0;i<6;i++){const x=30+i*24,y=52;g.fillStyle(i<this.hp?0xc45c77:0x51404d);g.fillCircle(x-4,y-3,5);g.fillCircle(x+4,y-3,5);g.fillTriangle(x-9,y-1,x+9,y-1,x,y+9);}
    g.fillStyle(0x211b29);g.fillRect(0,590,W,50);
    [...this.items].forEach((id,i)=>itemSprite(g,id,500+i*28,55));
    if(!this.children.getByName('controls'))this.add.text(24,603,'WASD Move   Arrows / Mouse Attack   E Bomb   F Buy (4 coins)   R Restart',{fontFamily:'monospace',fontSize:'15px',color:'#b9a7a1'}).setName('controls');
  }
}
new Phaser.Game({type:Phaser.AUTO,width:W,height:H,parent:'game',backgroundColor:'#211b29',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:Museum});
