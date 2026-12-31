import {openDB,type DBSchema} from 'idb';
import type {Clip,StoredClip} from './model';

export interface ProjectSummary { id:string; name:string; createdAt:number; updatedAt:number; clipCount:number; }
interface StoredProject { version:number; name:string; clips:StoredClip[]; createdAt:number; updatedAt:number; }
const DB='cubo-studio'; const VERSION=3;
interface CuboDB extends DBSchema {
 projects:{key:string;value:StoredProject};
 media:{key:string;value:{id:string;name:string;type:string;blob:Blob;updatedAt:number}};
}
async function database(){
 return openDB<CuboDB>(DB,VERSION,{upgrade(db,oldVersion){
  if(!db.objectStoreNames.contains('projects'))db.createObjectStore('projects');
  if(!db.objectStoreNames.contains('media'))db.createObjectStore('media',{keyPath:'id'});
  // Version 2 stored one project under "current". It remains readable and is migrated lazily.
  if(oldVersion<3){/* schema-compatible metadata migration occurs in listProjects */ }
 }});
}
const clean=(clips:Clip[]):StoredClip[]=>clips.map(({url:_url,...clip})=>clip);
async function hydrate(clips:StoredClip[]):Promise<Clip[]>{
 const db=await database();
 return Promise.all(clips.map(async clip=>{const blob=clip.mediaId?await db.get('media',clip.mediaId):undefined;return {...clip,url:blob?URL.createObjectURL(blob.blob):''} as Clip;}));
}
export async function storeMedia(id:string,file:File){const db=await database();await db.put('media',{id,name:file.name,type:file.type,blob:file,updatedAt:Date.now()});}
export async function readMedia(id:string):Promise<Blob|undefined>{const db=await database();return (await db.get('media',id))?.blob;}
export async function listProjects():Promise<ProjectSummary[]>{
 const db=await database();const legacy=await db.get('projects','current');
 if(legacy){
  const id=crypto.randomUUID();const now=legacy.updatedAt||Date.now();
  await db.put('projects',{version:3,name:'Meu primeiro projeto',clips:legacy.clips,createdAt:now,updatedAt:now},id);
  await db.delete('projects','current');
 }
 const keys=await db.getAllKeys('projects');const items:ProjectSummary[]=[];
 for(const id of keys){if(id==='current')continue;const p=await db.get('projects',id);if(p)items.push({id:String(id),name:p.name||'Projeto sem título',createdAt:p.createdAt||p.updatedAt,updatedAt:p.updatedAt,clipCount:p.clips.length});}
 return items.sort((a,b)=>b.updatedAt-a.updatedAt);
}
export async function createProject(name:string):Promise<ProjectSummary>{
 const db=await database();const id=crypto.randomUUID();const now=Date.now();const p:StoredProject={version:3,name,clips:[],createdAt:now,updatedAt:now};await db.put('projects',p,id);return{id,name,createdAt:now,updatedAt:now,clipCount:0};
}
export async function loadProject(id:string):Promise<Clip[]>{
 const db=await database();const project=await db.get('projects',id);return project?hydrate(project.clips):[];
}
export async function saveProject(id:string,clips:Clip[]){
 const db=await database();const old=await db.get('projects',id);if(!old)return;
 await db.put('projects',{...old,version:3,clips:clean(clips),updatedAt:Date.now()},id);
}
export async function renameProject(id:string,name:string){const db=await database();const p=await db.get('projects',id);if(p)await db.put('projects',{...p,name,updatedAt:Date.now()},id);}
export async function duplicateProject(id:string):Promise<ProjectSummary|null>{
 const db=await database();const p=await db.get('projects',id);if(!p)return null;const nextId=crypto.randomUUID();const now=Date.now();const copy:StoredProject={...p,name:p.name+' — cópia',clips:p.clips.map(c=>({...c,id:crypto.randomUUID()})),createdAt:now,updatedAt:now};await db.put('projects',copy,nextId);return{id:nextId,name:copy.name,createdAt:now,updatedAt:now,clipCount:copy.clips.length};
}
export async function deleteProject(id:string){const db=await database();await db.delete('projects',id);}
export async function requestPersistentStorage():Promise<boolean>{if(!navigator.storage?.persist)return false;return navigator.storage.persist();}
