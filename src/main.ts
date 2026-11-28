import Phaser from 'phaser';

type Item = 'prism' | 'battery' | 'mushroom';
type Room = { x:number; y:number; cleared:boolean; reward?:Item; boss?:boolean };
type Enemy = { x:number; y:number; hp:number; boss:boolean };
type Shot = { x:number; y:number; vx:number; vy:number; life:number };
const W=960,H=640;
const names:Record<Item,string>={prism:'Broken Prism',battery:'Lost Battery',mushroom:'Toxic Mushroom'};
class Museum extends Phaser.Scene {
  keys!:Record<string,Phaser.Input.Keyboard.Key>;
  art!:Phaser.GameObjects.Graphics;
  hud!:Phaser.GameObjects.Text;
  banner!:Phaser.GameObjects.Text;
  rooms:Room[]=[]; room!:Room; enemies:Enemy[]=[]; shots:Shot[]=[];
  items=new Set<Item>(); x=480;y=330;hp=6;nextShot=0;hurtUntil=0; ended=false; seed=0;
  create(){
    this.rooms=[];this.items.clear();this.shots=[];this.hp=6;this.ended=false;this.nextShot=0;this.hurtUntil=0;
    this.keys=this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,R') as Record<string,Phaser.Input.Keyboard.Key>;
    this.art=this.add.graphics();this.hud=this.add.text(24,18,'',{fontFamily:'monospace',fontSize:'18px',color:'#e6d8b7'});
    this.banner=this.add.text(W/2,H/2,'',{fontFamily:'monospace',fontSize:'27px',color:'#fff1d0',align:'center',backgroundColor:'#241c2d'}).setOrigin(.5).setDepth(2);
    this.seed=Number(new URLSearchParams(location.search).get('seed') ?? Date.now())>>>0;
    const rng=new Phaser.Math.RandomDataGenerator([String(this.seed)]);
    this.rooms=[{x:0,y:0,cleared:true}];
    const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
    while(this.rooms.length<8){const p=rng.pick(this.rooms),d=rng.pick(dirs),x=p.x+d[0],y=p.y+d[1];if(!this.rooms.some(q=>q.x===x&&q.y===y))this.rooms.push({x,y,cleared:false});}
    const ordered=this.rooms.slice(1).sort((a,b)=>Math.abs(b.x)+Math.abs(b.y)-Math.abs(a.x)-Math.abs(a.y));
    ordered[0].boss=true;const rewards:Item[]=['prism','battery','mushroom'];ordered.slice(1,4).forEach((q,i)=>q.reward=rewards[i]);
    this.enter(this.rooms[0],480,330);
  }
  enter(room:Room,x:number,y:number){this.room=room;this.x=x;this.y=y;this.shots=[];this.enemies=[];
    if(!room.cleared){const rng=new Phaser.Math.RandomDataGenerator([this.seed+':'+room.x+':'+room.y]);for(let i=0;i<(room.boss?1:4);i++)this.enemies.push({x:rng.between(230,730),y:rng.between(180,480),hp:room.boss?35:3,boss:!!room.boss});}
  }
  neighbor(dx:number,dy:number){return this.rooms.find(r=>r.x===this.room.x+dx&&r.y===this.room.y+dy);}
  update(t:number,delta:number){
    if(Phaser.Input.Keyboard.JustDown(this.keys.R)){this.scene.restart();return;}
    if(this.ended)return;
    const dt=Math.min(delta,40)/1000;
    const mx=Number(this.keys.D.isDown)-Number(this.keys.A.isDown),my=Number(this.keys.S.isDown)-Number(this.keys.W.isDown);
    const ml=Math.hypot(mx,my)||1;this.x+=mx/ml*220*dt;this.y+=my/ml*220*dt;
    if(this.room.cleared){
      const exits=[[-1,0, this.x<60&&Math.abs(this.y-330)<55, 880,this.y],[1,0,this.x>900&&Math.abs(this.y-330)<55,80,this.y],[0,-1,this.y<100&&Math.abs(this.x-480)<55,this.x,540],[0,1,this.y>560&&Math.abs(this.x-480)<55,this.x,120]] as const;
      for(const [dx,dy,hit,x,y] of exits){const n=this.neighbor(dx,dy);if(hit&&n){this.enter(n,x,y);break;}}
    }
    this.x=Phaser.Math.Clamp(this.x,55,905);this.y=Phaser.Math.Clamp(this.y,95,565);
    let ax=Number(this.keys.RIGHT.isDown)-Number(this.keys.LEFT.isDown),ay=Number(this.keys.DOWN.isDown)-Number(this.keys.UP.isDown);
    if(this.input.activePointer.isDown){ax=this.input.activePointer.worldX-this.x;ay=this.input.activePointer.worldY-this.y;}
    if((ax||ay)&&t>=this.nextShot){this.nextShot=t+240;const a=Math.atan2(ay,ax);for(const off of this.items.has('prism')?[-.24,0,.24]:[0])this.shots.push({x:this.x,y:this.y,vx:Math.cos(a+off)*440,vy:Math.sin(a+off)*440,life:1.3});}
    for(const s of this.shots){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;for(const e of this.enemies){if(e.hp>0&&Math.hypot(s.x-e.x,s.y-e.y)<(e.boss?32:16)){e.hp-=this.items.has('mushroom')?2:1;s.life=0;if(this.items.has('battery'))for(const other of this.enemies)if(other!==e&&Math.hypot(other.x-e.x,other.y-e.y)<120)other.hp-=1;break;}}}
    this.shots=this.shots.filter(s=>s.life>0&&s.x>40&&s.x<920&&s.y>80&&s.y<580);
    this.enemies=this.enemies.filter(e=>e.hp>0);
    for(const e of this.enemies){const dx=this.x-e.x,dy=this.y-e.y,d=Math.hypot(dx,dy)||1;const speed=e.boss?85:105;e.x+=dx/d*speed*dt;e.y+=dy/d*speed*dt;if(d<(e.boss?43:27)&&t>this.hurtUntil){this.hp--;this.hurtUntil=t+1000;}}
    if(!this.enemies.length)this.room.cleared=true;
    if(this.room.cleared&&this.room.reward&&Math.hypot(this.x-480,this.y-330)<30){this.items.add(this.room.reward);delete this.room.reward;}
    this.draw(t);
    if(this.hp<=0){this.ended=true;this.banner.setText('SPECIMEN LOST\nPress R to restart');}
    else if(this.rooms.every(r=>r.cleared)){this.ended=true;this.banner.setText('COLLECTION CLEARED\nPress R to restart');}
  }
  draw(t:number){const g=this.art;g.clear();g.fillStyle(0x211b29);g.fillRect(0,0,W,H);g.fillStyle(0x382c3c);g.fillRect(40,80,880,500);
    for(let x=40;x<920;x+=40)for(let y=80;y<580;y+=40){g.lineStyle(1,0x46384a,.6);g.strokeRect(x,y,40,40);}
    g.lineStyle(5,0x75604e);g.strokeRect(40,80,880,500);
    const doors=[[-1,0,40,280,22,100],[1,0,898,280,22,100],[0,-1,430,80,100,22],[0,1,430,558,100,22]];
    for(const [dx,dy,x,y,w,h] of doors)if(this.neighbor(dx,dy)){g.fillStyle(this.room.cleared?0xb99460:0x8b414e);g.fillRect(x,y,w,h);}
    if(this.room.cleared&&this.room.reward){g.fillStyle(0xe8c477);g.fillRect(468,318,24,24);}
    for(const e of this.enemies){g.fillStyle(e.boss?0x923a65:0xa96470);g.fillCircle(e.x,e.y,e.boss?32:16);g.fillStyle(0xf5d7ae);g.fillCircle(e.x-5,e.y-4,3);g.fillCircle(e.x+5,e.y-4,3);}
    for(const s of this.shots){g.fillStyle(this.items.has('battery')?0x8deaff:this.items.has('mushroom')?0x92c96a:0xe8d7ad);g.fillCircle(s.x,s.y,5);}
    g.fillStyle(t<this.hurtUntil&&Math.floor(t/80)%2?0xc46a76:0xe8dfce);g.fillCircle(this.x,this.y,13);g.fillStyle(0x292032);g.fillCircle(this.x-4,this.y-3,2);g.fillCircle(this.x+4,this.y-3,2);
    if(this.items.has('mushroom')){g.fillStyle(0x79a55c);g.fillCircle(this.x,this.y-13,8);}
    if(this.items.has('battery')){g.lineStyle(2,0x8deaff);g.strokeCircle(this.x,this.y,17);}
    for(const r of this.rooms){g.fillStyle(r===this.room?0xe8c477:r.cleared?0x827366:0x514657);g.fillRect(790+r.x*15,40+r.y*12,12,10);}
    this.hud.setText('OBLIVARIUM / INFANTIA    HP '+this.hp+' / 6\n'+([...this.items].map(i=>names[i]).join(' + ')||'Specimen 000')+'    Seed '+this.seed);
    g.fillStyle(0x211b29);g.fillRect(0,590,W,50);
    if(!this.children.getByName('controls'))this.add.text(24,603,'WASD Move   Arrows / Mouse Attack   R Restart   Gold doors open after combat',{fontFamily:'monospace',fontSize:'15px',color:'#b9a7a1'}).setName('controls');
  }
}
new Phaser.Game({type:Phaser.AUTO,width:W,height:H,parent:'game',backgroundColor:'#211b29',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:Museum});
