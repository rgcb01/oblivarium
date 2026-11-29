import {describe,it,expect} from 'vitest';
import {chapterOf,chapterFloor} from './chapters';
import {createFloor,canDescend} from './floors';
import {floorFrame,wallFrame} from './visualStyle';
import {bossPatterns,bossMove} from './boss';
import {spawn,stepActor,type Bullet} from './enemies';
describe('Domestica preview',()=>{
 it('keeps Infantia as three floors and Domestica as a separate preview',()=>{expect(chapterOf().floors).toHaveLength(3);expect(chapterOf('domestica').floors).toHaveLength(1);expect(chapterFloor('domestica',1).boss).toBe('hollowHearth');expect(floorFrame(4,6,3)).toBe(111);expect(wallFrame(4,3)).toBe(15);});
 it('generates reproducible independent domestic encounters and respects relic ownership',()=>{for(let seed=0;seed<100;seed++){const a=createFloor(seed,1,['prism'],'domestica');expect(a).toEqual(createFloor(seed,1,['prism'],'domestica'));expect(a).not.toEqual(createFloor(seed,1,['prism']));expect(a.every(r=>r.reward!=='prism')).toBe(true);for(const r of a.filter(r=>r.kind==='combat'))expect(r.encounter!.enemies.every(k=>k==='dustMite'||k==='kettle')).toBe(true);const boss=a.find(r=>r.boss)!;boss.cleared=true;expect(canDescend(boss,1,'domestica')).toBe(false);}});
 it('gives the hearth unique attacks and valid telegraphs',()=>{const e=spawn('hollowHearth',480,330);expect(e.boss).toBe(true);for(const phase of [1,2,3])for(const id of bossPatterns('hollowHearth',phase)){const m=bossMove(id,0);expect(m.windup).toBeGreaterThan(0);expect(m.duration).toBeGreaterThanOrEqual((m.waves-1)*m.interval);}});
 it('domestic enemies are regular enemies and kettle telegraphs its volleys',()=>{expect(spawn('dustMite',100,100).boss).toBe(false);const e=spawn('kettle',300,330),b:Bullet[]=[];e.cooldown=0;stepActor(e,500,330,.1,[],b);expect(e.state).toBe('windup');expect(b).toHaveLength(0);stepActor(e,500,330,.7,[],b);expect(b).toHaveLength(3);});
});
