import {describe,it,expect} from 'vitest';
import {splitClip,cloneClipsAt,clipVolumeAt,clipOpacityAt} from './model';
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
describe('cloneClipsAt',()=>{
 it('duplicates a group at the playhead and preserves relative timing',()=>{
  const second={...clip,id:'y',start:15};
  const ids=['copy-a','copy-b'];
  const copies=cloneClipsAt([clip,second],20,()=>ids.shift()!);
  expect(copies.map(c=>c.start)).toEqual([20,33]);
  expect(copies.map(c=>c.id)).toEqual(['copy-a','copy-b']);
 });
 it('returns an empty group for empty input',()=>expect(cloneClipsAt([],5,()=> 'unused')).toEqual([]));
});

describe('clipVolumeAt',()=>{
 const audio={id:'a',name:'voice.wav',kind:'audio' as const,url:'blob:a',start:10,duration:8,sourceDuration:8,volume:0.8,fadeIn:2,fadeOut:4};
 it('ramps up during fade-in and reaches the clip volume',()=>{
  expect(clipVolumeAt(audio,10)).toBe(0);
  expect(clipVolumeAt(audio,11)).toBeCloseTo(0.4);
  expect(clipVolumeAt(audio,12)).toBeCloseTo(0.8);
 });
 it('ramps down during fade-out and is silent at the end',()=>{
  expect(clipVolumeAt(audio,14)).toBeCloseTo(0.8);
  expect(clipVolumeAt(audio,16)).toBeCloseTo(0.4);
  expect(clipVolumeAt(audio,18)).toBe(0);
 });
 it('keeps legacy clips at their original volume',()=>{
  expect(clipVolumeAt({...audio,fadeIn:0,fadeOut:0},13)).toBeCloseTo(0.8);
 });
});

describe('clipOpacityAt',()=>{
 const visual={...clip,visualFadeIn:2,visualFadeOut:4};
 it('fades visuals in from black',()=>{expect(clipOpacityAt(visual,2)).toBe(0);expect(clipOpacityAt(visual,3)).toBeCloseTo(.5);expect(clipOpacityAt(visual,4)).toBe(1);});
 it('fades visuals out to black',()=>{expect(clipOpacityAt(visual,10)).toBe(1);expect(clipOpacityAt(visual,12)).toBeCloseTo(.5);expect(clipOpacityAt(visual,14)).toBe(0);});
 it('keeps legacy visuals fully opaque',()=>expect(clipOpacityAt(clip,7)).toBe(1));
});
