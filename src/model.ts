export type MediaKind='video'|'audio'|'image';
export interface Clip {
 id:string; name:string; kind:MediaKind; url:string;
 /** Stable key for the binary asset stored in IndexedDB. */ mediaId?:string;
 start:number; duration:number; sourceDuration:number;
 /** Per-clip playback gain from 0 (silent) to 1 (full volume). */ volume?:number;
}
export interface StoredClip extends Omit<Clip,'url'> {}
export function splitClip(clip:Clip,at:number):[Clip,Clip] {
 const cut=Math.max(0.05,Math.min(clip.duration-0.05,at-clip.start));
 return [
  {...clip,id:crypto.randomUUID(),duration:cut},
  {...clip,id:crypto.randomUUID(),start:clip.start+cut,duration:clip.duration-cut}
 ];
}
/** Duplicate a group of clips at a timeline position, preserving their relative offsets. */
export function cloneClipsAt(clips:Clip[],at:number,idFactory:()=>string=()=>crypto.randomUUID()):Clip[]{
 if(!clips.length)return [];
 const origin=Math.min(...clips.map(clip=>clip.start));
 return clips.map(clip=>({...clip,id:idFactory(),start:Math.max(0,at)+(clip.start-origin)}));
}
