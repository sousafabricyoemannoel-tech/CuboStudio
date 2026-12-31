import {describe,it,expect} from 'vitest';
import {splitClip} from './model';
const clip={id:'x',name:'sample.mp4',kind:'video' as const,url:'blob:x',start:2,duration:10,sourceDuration:10};
describe('splitClip',()=>{
 it('splits at playhead and preserves total duration',()=>{
  const [a,b]=splitClip(clip,7);
  expect(a.duration).toBe(5); expect(b.start).toBe(7); expect(a.duration+b.duration).toBe(10);
 });
 it('clamps cuts away from zero-length segments',()=>{
  const [a,b]=splitClip(clip,2);
  expect(a.duration).toBeGreaterThan(0); expect(b.duration).toBeGreaterThan(0);
 });
});