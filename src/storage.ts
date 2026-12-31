import {openDB,type DBSchema} from 'idb';
import type {Clip,StoredClip} from './model';
const DB='cubo-studio'; const VERSION=2;
interface CuboDB extends DBSchema {
 projects:{key:string;value:{version:number;clips:StoredClip[];updatedAt:number}};
 media:{key:string;value:{id:string;name:string;type:string;blob:Blob;updatedAt:number}};
}
async function database(){return openDB<CuboDB>(DB,VERSION,{upgrade(db){
 if(!db.objectStoreNames.contains('projects'))db.createObjectStore('projects');
 if(!db.objectStoreNames.contains('media'))db.createObjectStore('media',{keyPath:'id'});
}});}
export async function storeMedia(id:string,file:File){const db=await database();await db.put('media',{id,name:file.name,type:file.type,blob:file,updatedAt:Date.now()});}
export async function readMedia(id:string):Promise<Blob|undefined>{const db=await database();return (await db.get('media',id))?.blob;}
export async function saveProject(clips:Clip[]){const db=await database();const stored:StoredClip[]=clips.map(({url:_url,...clip})=>clip);await db.put('projects',{version:2,clips:stored,updatedAt:Date.now()},'current');}
export async function loadProject():Promise<Clip[]>{const db=await database();const project=await db.get('projects','current');if(!project)return [];return Promise.all(project.clips.map(async clip=>{const blob=clip.mediaId?await readMedia(clip.mediaId):undefined;return {...clip,url:blob?URL.createObjectURL(blob):''} as Clip;}));}
export async function requestPersistentStorage():Promise<boolean>{if(!navigator.storage?.persist)return false;return navigator.storage.persist();}