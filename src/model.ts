export type MediaKind='video'|'audio'|'image';
export interface Clip {
 id:string; name:string; kind:MediaKind; url:string;
 /** Stable key for the binary asset stored in IndexedDB. */ mediaId?:string;
 start:number; duration:number; sourceDuration:number;
 /** Per-clip playback gain from 0 (silent) to 1 (full volume). */ volume?:number;
 /** Fade durations in seconds. */ fadeIn?:number; fadeOut?:number;
 /** Visual opacity transition durations in seconds. */ visualFadeIn?:number; visualFadeOut?:number;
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

/** Calculate the clip's effective gain at a timeline position, including fades. */
export function clipVolumeAt(clip:Clip,time:number):number {
 const local=Math.max(0,Math.min(clip.duration,time-clip.start));
 const fadeIn=Math.max(0,Math.min(clip.duration,clip.fadeIn??0));
 const fadeOut=Math.max(0,Math.min(clip.duration,clip.fadeOut??0));
 const fadeInGain=fadeIn>0?Math.min(1,local/fadeIn):1;
 const remaining=clip.duration-local;
 const fadeOutGain=fadeOut>0?Math.min(1,remaining/fadeOut):1;
 return Math.max(0,Math.min(1,clip.volume??1))*Math.min(fadeInGain,fadeOutGain);
}

/** Calculate visual opacity for a clip's fade-to/from-black transitions. */
export function clipOpacityAt(clip:Clip,time:number):number {
 const local=Math.max(0,Math.min(clip.duration,time-clip.start));
 const fadeIn=Math.max(0,Math.min(clip.duration,clip.visualFadeIn??0));
 const fadeOut=Math.max(0,Math.min(clip.duration,clip.visualFadeOut??0));
 const fadeInOpacity=fadeIn>0?Math.min(1,local/fadeIn):1;
 const remaining=clip.duration-local;
 const fadeOutOpacity=fadeOut>0?Math.min(1,remaining/fadeOut):1;
 return Math.max(0,Math.min(fadeInOpacity,fadeOutOpacity));
}
