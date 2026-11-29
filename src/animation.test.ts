import {describe,it,expect} from 'vitest';
import {facing,poseFrame,motion} from './animation';
describe('character animation',()=>{
 it('resolves four directions',()=>{expect(facing(0)).toEqual({direction:'side',flip:false});expect(facing(Math.PI)).toEqual({direction:'side',flip:true});expect(facing(-Math.PI/2).direction).toBe('back');expect(facing(Math.PI/2).direction).toBe('front');});
 it('loops walk and idle',()=>{expect(poseFrame('walk',540)).toBe(0);expect(poseFrame('idle',960)).toBe(0);expect(poseFrame('walk',180)).toBe(2);});
 it('clamps non-looping poses',()=>{expect(poseFrame('attack',500)).toBe(3);expect(poseFrame('hurt',500)).toBe(2);expect(poseFrame('windup',500)).toBe(2);});
 it('articulates feet and attack arms',()=>{expect(motion('walk',180).stride).toBe(2);expect(motion('attack',45).arm).toBe(4);expect(motion('idle',0).stride).toBe(0);});
});
