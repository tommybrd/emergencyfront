import {upgradeStationBoarding,syncCrew} from './crew.js';
import {playerBasePoint,playerBaseYaw} from './player-vehicle.js';
import {normalizeProfile} from './player-profile.js';
import {migrateStationBay,stationPath,bayYaw} from './station-routing.js';
import {streetRoute} from './roads.js';
import {migrateLances} from './hydraulics.js';
import * as T from 'three';
export const SAVE_KEY='valmont.guard.v1',RESUME_KEY='valmont.resume.v1';
// Only simulation data is persisted; GPU resources and visual rigs are rebuilt.
const visualKeys=new Set(['playerVehicles','parkedActors','serviceSignalOriginal','model','officer','hoseVisuals','zoneLightRig','refillVisual','supplyCrew','rig','blueParts','rearDoors']);
export function encodeGuard(value,references=new Map()){
 const seen=new Map(),nodes=[];
 function encode(v){
  if(v==null||typeof v==='string'||typeof v==='boolean')return v;
  if(typeof v==='number')return Number.isFinite(v)?v:{$number:String(v)};
  if(typeof v!=='object')return undefined;
  if(references.has(v))return {$external:references.get(v)};
  if(v.isVector3)return {$vector:[v.x,v.y,v.z]};
  if(v.isObject3D||v.isMaterial||v.isBufferGeometry||v.isTexture)return undefined;
  if(seen.has(v))return {$ref:seen.get(v)};
  const id=nodes.length;seen.set(v,id);const node={array:Array.isArray(v),data:{}};nodes.push(node);
  for(const [key,item]of Object.entries(v)){if(visualKeys.has(key)||['__proto__','constructor','prototype'].includes(key))continue;const encoded=encode(item);if(encoded!==undefined)node.data[key]=encoded;}
  return {$ref:id};
 }
 const root=encode(value);return {root,nodes};
}
export function decodeGuard(graph,references=new Map()){
 if(!Array.isArray(graph?.nodes)||graph.nodes.length>100000)throw Error('Sauvegarde invalide.');
 const objects=graph.nodes.map(n=>n.array?[]:{});
 function decode(v){if(v==null||typeof v!=='object')return v;if('$ref'in v){if(!objects[v.$ref])throw Error('Référence invalide.');return objects[v.$ref];}if('$external'in v)return references.get(v.$external)||null;if('$vector'in v)return new T.Vector3(...v.$vector);if('$number'in v)return v.$number==='Infinity'?Infinity:v.$number==='-Infinity'?-Infinity:NaN;throw Error('Donnée invalide.');}
 graph.nodes.forEach((node,i)=>{for(const [key,value]of Object.entries(node.data)){if(['__proto__','constructor','prototype'].includes(key))continue;objects[i][key]=decode(value);}});return decode(graph.root);
}
// v281 : le VLI quitte le CIS Centre et le CCFS devient le deuxième CCFM. v282 : plus de VPCE, le PC s'appelle VPC. Valable aussi pour une garde en cours.
const retired=e=>e.kind==='VLI'||e.kind==='VPCE';
export function migrateFleet(data){
 if(data.specs.some(s=>s.id==='CCFS 2')&&!data.specs.some(s=>s.id==='CCFM 2'))data=JSON.parse(JSON.stringify(data).replaceAll('CCFS 2','CCFM 2'));
 for(const s of data.specs)if(s.kind==='PC'&&/^PC\b/.test(s.id)){const id=s.id.replace(/^PC(?: 41| 1)?$/,'VPC').replace(/^PC /,'VPC ');data=JSON.parse(JSON.stringify(data).replace(new RegExp('(?<![\\wÀ-ÿ])'+s.id+'(?![\\wÀ-ÿ])','g'),id));}
 data.specs=data.specs.filter(s=>!retired(s));
 for(const s of data.specs)if(s.kind==='PC')s.name='Véhicule poste de commandement';
 for(const s of data.specs)if(s.id==='CCFM 2'&&s.tankCapacity>=8000)Object.assign(s,{tankCapacity:undefined,longChassis:undefined,name:'Camion-citerne feux de forêts'});
 return data;
}
function migrateSnapshot(snapshot){
 const gone=new Set(snapshot.engines.filter(e=>e.kind==='VPCE').map(e=>e.id));
 snapshot.engines=snapshot.engines.filter(e=>!retired(e));
 for(const e of snapshot.engines){
  if(/^VLI\b/.test(e.escortLead||''))e.escortLead=null;
  if(e.kind==='PC')e.name='Véhicule poste de commandement';
  if(gone.has(e.longSupplyProvider)){e.longSupplyProvider=null;delete e.supplyReach;e.hydrant=null;}
  if(e.id==='CCFM 2'&&e.tankCapacity>=8000){delete e.tankCapacity;delete e.longChassis;delete e.name;e.capacity=4000;e.water=Math.min(e.water??4000,4000);}
 }
 for(const c of snapshot.state.calls||[])for(const p of c.patients||[])if(/^VLI\b/.test(p.nursingUnit||''))p.nursingUnit=null;
 if(gone.size&&snapshot.state.roster){for(const p of snapshot.state.roster)if(gone.has(p.engine))p.engine=null;syncCrew(snapshot.state);}
 for(const p of snapshot.state.roster||[])if(p.role==='nurse'){delete p.role;if(/^VLI\b/.test(p.engine||''))p.engine=null;}
}
export function readGuard(storage=globalThis.localStorage){try{const data=JSON.parse((storage?.getItem(SAVE_KEY)||'null').replaceAll('VSAV Jardins','VSAV Sud').replaceAll('FPTL Jardins','FPTL Sud').replaceAll('CCFM Jardins','CCFM Sud').replaceAll('CIS des Jardins','CIS Sud'));return data?.version===1&&Array.isArray(data.specs)&&data.specs.length<=40&&data.graph?.nodes?migrateFleet(data):null;}catch{return null;}}
export function takeResume(storage=globalThis.localStorage,session=globalThis.sessionStorage){try{if(session?.getItem(RESUME_KEY)!=='1')return null;session.removeItem(RESUME_KEY);return readGuard(storage);}catch{return null;}}
export function requestResume(session=globalThis.sessionStorage){session.setItem(RESUME_KEY,'1');}
export function guardReferences(engines,hydrants){const pairs=engines.map(e=>[e.model,'vehicle:'+e.id]);hydrants.forEach((h,i)=>pairs.push([h,'hydrant:'+i]));return pairs;}
export function saveGuard(state,engines,hydrants,camera,controls,storage=globalThis.localStorage){
 const refs=new Map(guardReferences(engines,hydrants));
 const specs=engines.map(e=>Object.fromEntries(['localVolunteer','localIndex','baseYaw','id','kind','commandVehicle','home','size','name','dedicated','external','mutualAid','base','mobilization','lightForest','longChassis','lightPump','roadRescueEquipment','tankCapacity','firstAid','ambulanceModel','medicalAmbulance','medicalTransport','livery','model3d','signalStyle','signalFront','signalRear','signalAmber','foamEnabled','lightingEnabled'].filter(k=>e[k]!==undefined).map(k=>[k,e[k]])));
 const data={version:1,at:Date.now(),minute:state.minute,citySeed:state.citySeed,specs,graph:encodeGuard({state,engines:engines.map(e=>({...e,position:e.model.position.clone(),yaw:e.model.rotation.y})),camera:camera.position.clone(),target:controls.target.clone()},refs)};
 try{storage.setItem(SAVE_KEY,JSON.stringify(data));return null;}catch{return 'Sauvegarde impossible : stockage du navigateur plein ou indisponible.';}
}
export function restoreGuard(data,state,engines,hydrants,camera,controls,rebuild){
 const refs=new Map(guardReferences(engines,hydrants).map(([object,key])=>[key,object])),snapshot=decodeGuard(data.graph,refs);
 if(Array.isArray(snapshot.engines)&&snapshot.state)migrateSnapshot(snapshot);
 if(!Number.isFinite(snapshot.state?.minute)||snapshot.engines.length>engines.length||engines.some(e=>!e.localVolunteer&&!e.external&&!snapshot.engines.some(saved=>saved.id===e.id)))throw Error('Sauvegarde incompatible.');
 Object.assign(state,snapshot.state);state.speedMode='auto';state.playerProfile=normalizeProfile(state.playerProfile);state.paused=true;state.composingStation=false;
 for(const saved of snapshot.engines){const e=engines.find(e=>e.id===saved.id);if(!e)throw Error('Engin manquant dans la sauvegarde.');const {position,yaw,...runtime}=saved;Object.assign(e,runtime);e.buildingCrew=0;e.buildingTask=null;e.protectNeighbor=false;e.reliefFrom=null;e.relievedBy=null;if(e.kind==='VSAV'&&!e.firstAid){e.ambulanceModel='cell';e.name='Secours et assistance aux victimes';}if(e.kind==='CCF')e.size=4;migrateLances(e);e.model.position.copy(position);e.model.rotation.y=yaw;if(e.kind==='VLCG'){e.playerProfile=state.playerProfile;e.basePoint=[...playerBasePoint(e)];if(e.status==='ready'&&!e.atResidence){e.model.position.set(e.basePoint[0],.2,e.basePoint[1]);e.model.rotation.y=playerBaseYaw(e);}else if(e.status==='returning'&&e.returnTo!=='home'){e.path=stationPath(e,[position.x,position.z],e.home,'returning',streetRoute);e.segment=1;}}
 if(migrateStationBay(e)){
  if(e.model.userData.playerVehicle!=='car')e.basePoint=[...e.home];
  for(const actor of e.parkedActors||[])if(actor.model!==e.model&&actor.model.userData.playerVehicle!=='car'){actor.model.position.set(e.home[0],.2,e.home[1]);actor.model.rotation.y=0;}
  if(['ready','refilling','maintenance','unavailable'].includes(e.status)&&!e.atResidence&&e.model.userData.playerVehicle!=='car'){e.model.position.set(e.home[0],.2,e.home[1]);e.model.rotation.y=bayYaw(e);}
  else if(e.status==='returning'&&e.returnTo!=='home'){e.path=stationPath(e,[position.x,position.z],e.home,'returning',streetRoute);e.segment=1;}
 }
 }
 for(const e of engines)upgradeStationBoarding(state,e);
 for(const c of state.calls){if(['Situation non stabilisée','Opération étendue'].includes(c.evolutionState))c.evolutionState=null;delete c.buildingActions;c.cutaway=false;c.thermalUntil=0;c.thermalChecked=false;c.neighborProtected=false;if(c.status!=='closed')rebuild(c);}
 camera.position.copy(snapshot.camera);controls.target.copy(snapshot.target);
 return snapshot;
}
