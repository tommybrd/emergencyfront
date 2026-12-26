import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {fleet} from '../dist/sim.js';
import {vehicle,addAmbulanceDoors,addPenetrationLights} from '../dist/models.js';
import {VEHICLE_MODELS,modelChoices,normalizeModel,loadVehicleModels,modelFor,modelReady,modelSettled,showInterior} from '../dist/vehicle-models.js';
import {defaultComposition,normalizeComposition,saveComposition,loadComposition,composedFleet,CATALOG} from '../dist/station-config.js';
import {applyStationComposition} from '../dist/station-live.js';
import {installBlueLedEffects,updateBlueLedEffects,installAmberEffects} from '../dist/rotary-beacons.js';
import {applyVehicleLivery} from '../dist/vehicle-livery.js';
import {rollWheels} from '../dist/wheel-motion.js';
for(const type of Object.keys(VEHICLE_MODELS)){assert(CATALOG[type]);assert('origine'in modelChoices(type));}
assert.equal(modelChoices('FPT'),null);assert.equal(normalizeModel('VSAV','inconnu'),'vsav-master-alkis');assert.equal(normalizeModel('VSAV','origine'),'origine');assert.equal(modelFor({kind:'VSAV'}),'vsav-master-alkis');assert.equal(modelFor({kind:'VSAV',firstAid:true}),'origine');assert.equal(modelFor({kind:'SAMU'}),'origine');assert.equal(normalizeModel('FPT','vsav-master'),'origine');
// Tant que le modèle n'est pas chargé, l'engin garde sa forme d'origine : jamais d'engin absent.
assert(!modelReady('vsav-master')&&!modelSettled('vsav-master')&&modelSettled(undefined));
assert.equal(vehicle(new T.Scene(),'VSAV',undefined,{model3d:'vsav-master'}).userData.bodyStyle,'renault-cell-ambulance');
assert(await loadVehicleModels([{type:'VSAV',model3d:'vsav-master'},{}]));assert(modelReady('vsav-master'));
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
// Renault Master cellule : rampes et feux de calandre d'origine, intérieur partagé chargé avec le modèle.
assert(!modelReady('vsav-sdis78')&&!modelReady('interieur-vsav'));assert(await loadVehicleModels([{kind:'VSAV',model3d:'vsav-sdis78'}]));assert(modelReady('vsav-sdis78')&&modelReady('interieur-vsav'));
const c=make({model3d:'vsav-sdis78'}),cu=c.userData;assert.equal(cu.bodyStyle,'renault-master-cellule');assert.equal(cu.wheels.length,4);assert(cu.wheels.every(w=>Math.abs(w.position.y-.1-w.userData.wheelRadius)<.03),'Roues posées au sol');
assert.equal(cu.frontBlue.length,8);assert.equal(cu.rearBlue.length,8);assert.equal(cu.penetrationLights.length,2,'Feux de calandre présents sur le modèle');assert(cu.penetrationLights.every(l=>l.position.z>2.8&&l.position.y<1.1));assert.equal(cu.rearAmber.length,0);
const lit=new Set();for(let t=0;t<8000;t+=20){updateBlueLedEffects(c,true,t);cu.beacons.forEach((l,i)=>l.material.emissiveIntensity>1&&lit.add(i));}assert.equal(lit.size,16,'Tous les modules des rampes clignotent');
for(const {pivot,side}of cu.rearDoors){pivot.rotation.y=-side*1.75;pivot.updateMatrixWorld(true);assert(new T.Box3().setFromObject(pivot).min.z<-3.4);pivot.rotation.y=0;}
assert(!cu.interior.visible,'Intérieur non dessiné portes fermées');showInterior(c,.5,true);assert(cu.interior.visible&&!cu.cot.visible,'Le brancard sorti ne reste pas dans la cellule');showInterior(c,.5,false);assert(cu.cot.visible);showInterior(c,0,false);assert(!cu.interior.visible);showInterior(g,1,true);
assert.equal(cu.registrationPlates[1].parent.name,'Porte arrière Master');applyVehicleLivery(c,'plain');assert.equal(cu.plainLiveryMaterial.color.getHexString(),'c71712');let shown=0;c.traverse(o=>{if(o.name==='Pictogramme 18 / 112'&&o.visible)shown++;});assert.equal(shown,0);applyVehicleLivery(c,'service');
assert.equal(make({model3d:'vsav-sdis78',signalFront:'round-double',signalRear:'none'}).userData.beacons.length,2);
console.log('PASS VSAV Master cellule : rampes, calandre, intérieur, brancard, portes et livrée');
// Renault Master 2019 : face avant et feux dessinés pour Valmont sur la carrosserie du fourgon.
assert(await loadVehicleModels([{kind:'VSAV',model3d:'vsav-master-2019'}]));const n=make({model3d:'vsav-master-2019'}),nu=n.userData;assert.equal(nu.bodyStyle,'renault-master-2019');
const shape=new T.Box3().setFromObject(n.children.find(o=>o.name==='Carrosserie Master')).getSize(new T.Vector3());assert(Math.abs(shape.z-nu.length)<.12&&shape.x>2.3&&shape.x<2.6,'Vraies dimensions : '+shape.toArray());
assert(nu.wheels.length===4&&nu.wheels.every(w=>Math.abs(w.position.y-.1-w.userData.wheelRadius)<.03));assert(nu.headlights.length===2&&nu.headlights.every(l=>l.position.z>2.6));
assert.deepEqual([nu.frontBlue.length,nu.rearBlue.length,nu.penetrationLights.length,nu.rearAmber.length],[2,2,2,8]);assert(nu.penetrationLights.every(l=>l.position.z>2.8&&l.position.y<1.2));
const on=new Set();for(let t=0;t<8000;t+=20){updateBlueLedEffects(n,true,t);nu.beacons.forEach((l,i)=>l.material.emissiveIntensity>1&&on.add(i));}assert.equal(on.size,4);
const texts=()=>{let k=0;n.traverse(o=>{if(/^Inscription (URGENCE|SAPEURS)/.test(o.name)&&o.visible)k++;});return k;};assert.equal(texts(),3);n.traverse(o=>{if(/^Inscription (URGENCE|SAPEURS)/.test(o.name))assert.equal(o.geometry.attributes.uv.count,o.geometry.attributes.position.count);});applyVehicleLivery(n,'plain');assert.equal(texts(),0);applyVehicleLivery(n,'service');assert.equal(texts(),3);
for(const {pivot,side}of nu.rearDoors){pivot.rotation.y=-side*1.75;pivot.updateMatrixWorld(true);assert(new T.Box3().setFromObject(pivot).min.z<-3.4);pivot.rotation.y=0;}
const bare=make({model3d:'vsav-master-2019',signalRear:'none',signalAmber:'none'});assert.equal(bare.userData.rearAmber.length,0);assert(!bare.children.some(o=>/^(Rampe|Balisage)/.test(o.name)),'Rampe entièrement retirée au choix');
const kept2019=make({model3d:'vsav-master-2019',signalFront:'standard',signalRear:'standard',signalAmber:'standard'}).userData;assert.deepEqual([kept2019.beacons.length,kept2019.rearAmber.length],[4,8]);
console.log('PASS VSAV Master 2019 : face avant, feux, rampe orange, inscriptions, portes et livrée');
// Renault Master d'Alkis : livrée en image, trois feux orange au centre de la rampe arrière, aucun feu de calandre.
assert(await loadVehicleModels([{kind:'VSAV'}]));const k=make({model3d:undefined}),ku=k.userData;assert.equal(ku.bodyStyle,'renault-master-alkis');
assert.deepEqual([ku.frontBlue.length,ku.rearBlue.length,ku.rearAmber.length,ku.penetrationLights.length],[2,2,3,0]);assert(ku.rearAmber.every(l=>Math.abs(l.position.x)<.3&&l.position.z<-2&&l.position.y>2.5));
assert(ku.wheels.length===4&&ku.wheels.every(w=>Math.abs(w.position.y-.1-w.userData.wheelRadius)<.01));assert(ku.headlights.every(l=>l.position.z>2.4));
const flash=new Set();for(let t=0;t<8000;t+=20){updateBlueLedEffects(k,true,t);ku.beacons.forEach((l,i)=>l.material.emissiveIntensity>1&&flash.add(i));}assert.equal(flash.size,4);
assert(!ku.interior.visible);showInterior(k,.5,true);assert(ku.interior.visible&&!ku.cot.visible);showInterior(k,.5,false);assert(ku.cot.visible);showInterior(k,0,false);
for(const {pivot,side}of ku.rearDoors){pivot.rotation.y=-side*1.75;pivot.updateMatrixWorld(true);assert(new T.Box3().setFromObject(pivot).min.z<-3.2);pivot.rotation.y=0;}
const skins=[];k.traverse(o=>{if(o.userData.marking)skins.push(o);});assert.equal(skins.length,3);assert(skins.every(o=>o.material.map&&o.geometry.attributes.uv));applyVehicleLivery(k,'plain');assert(skins.every(o=>o.material===ku.plainLiveryMaterial));applyVehicleLivery(k,'service');assert(skins.every(o=>o.material.map));
console.log('PASS VSAV Master d’Alkis : feux bleus et orange, livrée, cellule, brancard et portes');
const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},rows=defaultComposition(fleet),i=rows.findIndex(r=>r.type==='VSAV'),j=rows.findIndex(r=>r.type==='FPTL');
rows[i]={...rows[i],model3d:'vsav-master'};rows[j]={...rows[j],model3d:'vsav-master'};assert(!saveComposition(rows,fleet,storage).error);
const kept=loadComposition(fleet,storage);assert.equal(kept[i].model3d,'vsav-master');assert.equal(kept[j].model3d,undefined);assert.equal(normalizeComposition([{type:'VSAV'}],fleet)[0].model3d,undefined);const byHand=normalizeComposition(rows.map((r,q)=>q===i?{...r,model3d:'origine'}:r),fleet);assert.equal(byHand[i].model3d,'origine','Le modèle dessiné par le jeu reste au choix');assert.equal(make({model3d:'origine'}).userData.bodyStyle,'renault-cell-ambulance');
const specs=composedFleet(fleet,kept);assert.equal(specs.filter(e=>e.model3d==='vsav-master').length,1,'Un seul VSAV change');
const body=s=>({...s,status:'ready',crew:0,model:{position:{x:s.home[0],z:s.home[1]}}}),engines=composedFleet(fleet,normalizeComposition(null,fleet)).map(body),hooks={create:body,remove:()=>{}};
const target=engines.find(e=>e.home.join()===specs.find(s=>s.model3d).home.join());target.status='scene';assert.deepEqual(applyStationComposition(engines,fleet,kept,hooks),{changed:0,pending:1});
target.status='ready';assert.deepEqual(applyStationComposition(engines,fleet,kept,hooks),{changed:1,pending:0});assert.equal(engines.find(e=>e.model3d).id,target.id,'L’engin garde son nom');
console.log('PASS choix du modèle : enregistré par engin, appliqué au retour en remise');
