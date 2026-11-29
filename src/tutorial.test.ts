import {describe,it,expect,beforeEach} from 'vitest';
import {Tutorial,lessons,decodeLessons,lessonCandidates,resetTutorial,type TutorialContext} from './tutorial';
import {decodeSettings,defaults} from './settings';
const context=():TutorialContext=>({room:{x:0,y:0,kind:'start',cleared:true,obstacles:[]},moving:false,shooting:false,nearLocked:false,floor:1,x:480,y:330});
describe('progressive tutorial',()=>{
 beforeEach(resetTutorial);
 it('teaches movement, then shooting, then stays quiet',()=>{const t=new Tutorial(),c=context();expect(t.step(0,c,true)).toBe(lessons.move);c.moving=true;expect(t.step(100,c,true)).toBe(lessons.shoot);c.shooting=true;expect(t.step(200,c,true)).toBe('');});
 it('does not repeat acknowledged tips in subsequent expeditions',()=>{const c=context(),t=new Tutorial();t.step(0,c,true);t.step(7000,c,true);expect(new Tutorial().step(0,c,true)).toBe(lessons.shoot);});
 it('teaches context without blocking play or exposing secrets',()=>{const c=context();c.room={x:1,y:0,kind:'boss',boss:true,cleared:false,obstacles:[]};expect(lessonCandidates(c)[0]).toBe('boss');c.room.cleared=true;expect(lessonCandidates(c)).toContain('descend');c.floor=3;expect(lessonCandidates(c)).not.toContain('descend');});
 it('disables tips without marking them read and validates persisted ids',()=>{const t=new Tutorial(),c=context();expect(t.step(0,c,false)).toBe('');expect(t.step(100,c,true)).toBe(lessons.move);expect(decodeLessons('["move","bad","move"]')).toEqual(['move']);expect(decodeLessons('broken')).toEqual([]);});
});
describe('accessibility settings',()=>{
 it('migrates old settings without changing existing values',()=>{expect(decodeSettings({lighting:false,shake:false,musicVolume:.3})).toEqual({...defaults,lighting:false,shake:false,musicVolume:.3});});
 it('validates accessibility toggles and clamps volumes',()=>{const s=decodeSettings({highContrast:true,lowEffects:true,reducedMotion:'yes',tutorial:false,sfxVolume:8});expect(s.highContrast).toBe(true);expect(s.lowEffects).toBe(true);expect(s.reducedMotion).toBe(false);expect(s.tutorial).toBe(false);expect(s.sfxVolume).toBe(1);});
});
