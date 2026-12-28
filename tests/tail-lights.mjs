import assert from 'node:assert/strict';import fs from 'node:fs';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {vehicle} from '../dist/models.js';
import {loadVehicleModels} from '../dist/vehicle-models.js';
import {updateTailLights} from '../dist/tail-lights.js';
import {amberDefault,amberPatternFor} from '../dist/signalling.js';
import {installBlueLedEffects,updateBlueLedEffects,updateRotaryBeacons} from '../dist/rotary-beacons.js';
import {applyServiceSignals} from '../dist/service-signals.js';
import {FEUX,isoler} from '../tools/vehicules/feux-rouges.mjs';
// Chaque modèle publié a ses deux feux rouges, du bon côté et tout à l'arrière.
const files=fs.readdirSync(new URL('../dist/vehicules/',import.meta.url)).filter(f=>f.endsWith('.js'));assert.deepEqual(files.map(f=>f.slice(0,-3)).sort(),Object.keys(FEUX).sort());
for(const file of files){const {default:d}=await import('../dist/vehicules/'+file);assert(d.parts.rougeGauche?.[1]>0&&d.parts.rougeDroit?.[1]>0,d.id+' : feux arrière');assert.equal(isoler(d),d,'déjà isolé : rien ne change');assert(d.vertices<65536);
 // Plus aucun verre opaque devant un phare : à la hauteur d'un phare, rien des vitres ne le recouvre.
 const buf=(t,Type)=>{const b=Buffer.from(t,'base64');return new Type(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));},P=buf(d.position,Int16Array),I=buf(d.index,Uint16Array),mid=i=>[0,1,2].map(k=>(P[I[i]*3+k]+P[I[i+1]*3+k]+P[I[i+2]*3+k])/3/d.scale);
 for(const lamp of['phareGauche','phareDroit']){const [s,n]=d.parts[lamp],c=[0,0,0];for(let i=s;i<s+n;i+=3)mid(i).forEach((v,k)=>c[k]+=v/(n/3));const [vs,vn]=d.parts.vitres;let near=0;for(let i=vs;i<vs+vn;i+=3){const q=mid(i);if(Math.hypot(q[0]-c[0],q[1]-c[1],q[2]-c[2])<.12)near++;}assert.equal(near,0,d.id+' : verre opaque devant '+lamp);}}
await loadVehicleModels([{kind:'VSAV',id:'VSAV 3'},{kind:'FPT',id:'FPT 1'},{force:'BAC'}]);
const world=new T.Group();
for(const [kind,id]of[['VSAV','VSAV 3'],['FPT','FPT 1']]){
 const g=vehicle(world,kind,undefined,{id}),lamps=g.userData.tailLights,lights=()=>{let n=0;g.traverse(o=>{if(o.isLight)n++;});return n;},before=lights();assert.equal(lamps.length,2);
 g.updateMatrixWorld(true);for(const l of lamps)assert(new T.Box3().setFromObject(l).max.z<-1.5,'à l’arrière');assert(lamps[0].position.x*lamps[1].position.x<0,'un de chaque côté');
 updateTailLights(g,false);assert(lamps.every(l=>l.material.emissiveIntensity===0));
 updateTailLights(g,true,true);assert(lamps.every(l=>l.material.emissiveIntensity>0&&l.userData.glow.visible));const night=lamps[0].userData.glow.material.opacity;
 updateTailLights(g,true,false);assert(lamps[0].userData.glow.material.opacity<night,'halo plus discret le jour');
 updateTailLights(g,false);assert(lamps.every(l=>l.material.emissiveIntensity===0&&!l.userData.glow.visible));assert.equal(lights(),before,'aucune lampe ajoutée à la scène');
}
// Gyrophare aimanté de la BAC : il tourne et ne clignote pas.
const bac=vehicle(world,'VLCG','#30353a',{force:'BAC',policeCar:true,unmarked:true,id:'BAC:1'});bac.userData.kind='POLICE';applyServiceSignals(bac,'police');installBlueLedEffects(bac);
const rig=bac.userData.blueLedEffects,eye=new T.Vector3(0,4,12),angles=new Set();assert.equal(rig.domes.length,1);assert.equal(rig.lamps.length,0);
for(let t=0;t<2;t+=.05){updateBlueLedEffects(bac,true,t*1000,true);updateRotaryBeacons(bac,true,t,eye);assert(rig.domes[0].lamp.material.emissiveIntensity>1,'jamais éteint pendant le tour');assert(rig.domes[0].rotor.visible);angles.add(rig.domes[0].rotor.rotation.y.toFixed(1));}
assert(angles.size>20,'le faisceau fait le tour');updateRotaryBeacons(bac,false,0,eye);assert(!rig.domes[0].rotor.visible);
// Orange : éteint au départ et en route, allumé sur les lieux, et le choix du joueur prime.
for(const status of['departing','enroute','returning','ready'])assert.equal(amberDefault({status,beacons:true}),false,status);
assert.equal(amberDefault({status:'scene'}),true);assert.equal(amberDefault({status:'enroute',beacons:true,amber:true}),true);assert.equal(amberDefault({status:'scene',amber:false}),false);assert.equal(amberPatternFor({status:'enroute',beacons:true,amber:true,amberPattern:'left'}),'left');
console.log('PASS feux arrière, optiques dégagées, gyrophare de la BAC et orange éteint au départ');
