import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {fleet} from '../dist/sim.js';
import {vehicle,addAmbulanceDoors,addPenetrationLights} from '../dist/models.js';
import {VEHICLE_MODELS,modelChoices,normalizeModel,loadVehicleModels,modelReady,modelSettled} from '../dist/vehicle-models.js';
import {defaultComposition,normalizeComposition,saveComposition,loadComposition,composedFleet,CATALOG} from '../dist/station-config.js';
import {applyStationComposition} from '../dist/station-live.js';
import {installBlueLedEffects,updateBlueLedEffects,installAmberEffects} from '../dist/rotary-beacons.js';
import {applyVehicleLivery} from '../dist/vehicle-livery.js';
import {rollWheels} from '../dist/wheel-motion.js';
for(const type of Object.keys(VEHICLE_MODELS)){assert(CATALOG[type]);assert('origine'in modelChoices(type));}
assert.equal(modelChoices('FPT'),null);assert.equal(normalizeModel('VSAV','inconnu'),'origine');assert.equal(normalizeModel('FPT','vsav-master'),'origine');
// Tant que le modèle n'est pas chargé, l'engin garde sa forme d'origine : jamais d'engin absent.
assert(!modelReady('vsav-master')&&!modelSettled('vsav-master')&&modelSettled(undefined));
assert.equal(vehicle(new T.Scene(),'VSAV',undefined,{model3d:'vsav-master'}).userData.bodyStyle,'renault-cell-ambulance');
assert(await loadVehicleModels([{model3d:'vsav-master'},{}]));assert(modelReady('vsav-master'));
const make=options=>{const g=vehicle(new T.Scene(),'VSAV',undefined,{id:'VSAV 1',model3d:'vsav-master',...options});installBlueLedEffects(g);installAmberEffects(g);addPenetrationLights(g);addAmbulanceDoors(g);return g;};
const g=make({}),u=g.userData,size=new T.Box3().setFromObject(g.children.find(o=>o.name==='Carrosserie Master')).getSize(new T.Vector3());
assert.equal(u.bodyStyle,'renault-master-vsav');assert(Math.abs(size.z-u.length)<.05&&size.x>2.3&&size.x<2.6&&size.y>2.2,'Vraies dimensions : '+size.toArray());
assert.equal(u.wheels.length,4);assert(u.wheels.every(w=>Math.abs(w.position.y-.1-w.userData.wheelRadius)<.03),'Roues posées au sol');rollWheels(g,1);assert(u.wheels.every(w=>w.rotation.x>1));
assert.equal(u.headlights.length,2);assert(u.headlights.every(l=>l.position.z>2.3));assert.equal(u.penetrationLights.length,0,'Pas de feux de calandre : le modèle d’origine n’en a pas');
assert.equal(u.frontBlue.length,2);assert.equal(u.rearBlue.length,8);assert(u.frontBlue.every(l=>l.position.y>2.4&&l.position.z>0)&&u.rearBlue.every(l=>l.position.y>2.4&&l.position.z<-2));
const seen=new Set();for(let t=0;t<8000;t+=20){updateBlueLedEffects(g,true,t);u.beacons.forEach((l,i)=>l.material.emissiveIntensity>1&&seen.add(i));}assert.equal(seen.size,10,'Tous les feux bleus clignotent');
assert.equal(u.rearDoors.length,2);for(const {pivot,side}of u.rearDoors){const before=new T.Box3().setFromObject(pivot);assert(side*before.getCenter(new T.Vector3()).x>.3);pivot.rotation.y=-side*1.75;pivot.updateMatrixWorld(true);const after=new T.Box3().setFromObject(pivot);assert(after.min.z<-3.4,'Le battant s’ouvre vers l’extérieur');pivot.rotation.y=0;}
assert(g.getObjectByName('Intérieur cellule sanitaire'));assert.equal(u.registrationPlates.length,2);assert.equal(u.registrationPlates[1].parent.name,'Porte arrière Master');assert.equal(u.station,'CIS Centre');
let badges=0;g.traverse(o=>{if(o.name==='Écusson CIS Centre')badges++;});assert.equal(badges,2);
const markings=[];g.traverse(o=>{if(o.userData.marking)markings.push(o);});assert.equal(markings.length,3);applyVehicleLivery(g,'plain');assert(markings.every(o=>o.material===u.plainLiveryMaterial));applyVehicleLivery(g,'service');assert(markings.every(o=>o.material.vertexColors));
// Les réglages de feux de « Composer les CIS » s'appliquent aussi au Master.
const round=make({signalFront:'round-double',signalRear:'none',signalAmber:'none'});assert(round.userData.frontBlue.every(l=>l.geometry.type==='CylinderGeometry')&&round.userData.frontBlue.length===2);assert.equal(round.userData.rearBlue.length,0);assert.equal(round.userData.rearAmber.length,0);assert(!round.children.some(o=>o.name==='Rampe arrière'));
assert.equal(u.rearAmber.length,0,'Pas de rampe orange d’origine');assert.equal(make({signalAmber:'wide'}).userData.rearAmber.length,8,'Rampe orange ajoutée au choix');const same=make({signalFront:'standard',signalRear:'standard',signalAmber:'standard'});assert.equal(same.userData.beacons.length,10);assert(same.children.some(o=>o.name==='Rampe arrière'));
console.log('PASS VSAV Master : dimensions, roues, feux, portes, plaques, livrée et choix des gyrophares');
const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},rows=defaultComposition(fleet),i=rows.findIndex(r=>r.type==='VSAV'),j=rows.findIndex(r=>r.type==='FPTL');
rows[i]={...rows[i],model3d:'vsav-master'};rows[j]={...rows[j],model3d:'vsav-master'};assert(!saveComposition(rows,fleet,storage).error);
const kept=loadComposition(fleet,storage);assert.equal(kept[i].model3d,'vsav-master');assert.equal(kept[j].model3d,undefined);assert.equal(normalizeComposition([{type:'VSAV'}],fleet)[0].model3d,undefined);
const specs=composedFleet(fleet,kept);assert.equal(specs.filter(e=>e.model3d==='vsav-master').length,1,'Un seul VSAV change');
const body=s=>({...s,status:'ready',crew:0,model:{position:{x:s.home[0],z:s.home[1]}}}),engines=composedFleet(fleet,normalizeComposition(null,fleet)).map(body),hooks={create:body,remove:()=>{}};
const target=engines.find(e=>e.home.join()===specs.find(s=>s.model3d).home.join());target.status='scene';assert.deepEqual(applyStationComposition(engines,fleet,kept,hooks),{changed:0,pending:1});
target.status='ready';assert.deepEqual(applyStationComposition(engines,fleet,kept,hooks),{changed:1,pending:0});assert.equal(engines.find(e=>e.model3d).id,target.id,'L’engin garde son nom');
console.log('PASS choix du modèle : enregistré par engin, appliqué au retour en remise');
