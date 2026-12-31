export type MediaKind='video'|'audio'|'image';
export interface Clip {
 id:string; name:string; kind:MediaKind; url:string;
 /** Stable key for the binary asset stored in IndexedDB. */ mediaId?:string;
 start:number; duration:number; sourceDuration:number;
}
export interface StoredClip extends Omit<Clip,'url'> {}
export function splitClip(clip:Clip,at:number):[Clip,Clip] {
 const cut=Math.max(0.05,Math.min(clip.duration-0.05,at-clip.start));
 return [
  {...clip,id:`${clip.id}-a`,duration:cut},
  {...clip,id:`${clip.id}-b`,start:clip.start+cut,duration:clip.duration-cut}
 ];
}