import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {fleet} from '../dist/sim.js';
import {vehicle,addAmbulanceDoors,addPenetrationLights} from '../dist/models.js';
import {VEHICLE_MODELS,modelChoices,normalizeModel,loadVehicleModels,modelFor,modelReady,modelSettled,showInterior} from '../dist/vehicle-models.js';
import {defaultComposition,saveComposition,loadComposition,composedFleet,CATALOG} from '../dist/station-config.js';
import {installBlueLedEffects,updateBlueLedEffects,installAmberEffects} from '../dist/rotary-beacons.js';
import {applyVehicleLivery} from '../dist/vehicle-livery.js';
import {rollWheels} from '../dist/wheel-motion.js';
for(const type of Object.keys(VEHICLE_MODELS))assert(CATALOG[type]);
// Un seul modèle pour tous les VSAV ; une ancienne sauvegarde y revient, et rien d'autre ne change.
assert.deepEqual(Object.keys(modelChoices('VSAV')),['vsav-master-alkis']);assert.deepEqual(Object.keys(modelChoices('FPTL')),['fptl-d12-alkis','origine']);for(const old of ['inconnu','origine','vsav-master','vsav-master-2019','vsav-sdis78',undefined])assert.equal(normalizeModel('VSAV',old),'vsav-master-alkis');
assert.equal(modelFor({kind:'VSAV'}),'vsav-master-alkis');assert.equal(modelFor({kind:'VSAV',firstAid:true}),'origine');assert.equal(modelFor({kind:'SAMU'}),'vlm-ranger-kadowxy');for(const [spec,id]of [[{id:'VSAV 1'},'vsav-tib-itxz'],[{id:'VSAV 2'},'vsav-master-alkis'],[{id:'VSAV 1',localVolunteer:true},'vsav-master-alkis'],[{id:'VSAV Sud',localVolunteer:true},'vsav-master-alkis'],[{id:'VSAV 1',firstAid:true},'origine']])assert.equal(modelFor({kind:'VSAV',...spec}),id,'cellule carrée : VSAV 1 du Centre seulement');assert.equal(modelFor({kind:'SAMU',medicalAmbulance:true}),'ar-smur-timlct');assert.equal(normalizeModel('FPT','vsav-master-alkis'),'fpt-midlum-francoisg');
// Tant que le modèle n'est pas chargé, l'engin garde sa forme d'origine : jamais d'engin absent.
assert(!modelReady('vsav-master-alkis')&&!modelSettled('vsav-master-alkis')&&modelSettled(undefined));assert.equal(vehicle(new T.Scene(),'VSAV').userData.bodyStyle,'renault-cell-ambulance');
const make=options=>{const g=vehicle(new T.Scene(),'VSAV',undefined,{id:'VSAV 2',...options});installBlueLedEffects(g);installAmberEffects(g);addPenetrationLights(g);addAmbulanceDoors(g);return g;};
// Renault Master d'Alkis : livrée en image, trois feux orange au centre de la rampe arrière, aucun feu de calandre.
assert(await loadVehicleModels([{kind:'VSAV'}]));const k=make({}),ku=k.userData;assert.equal(ku.bodyStyle,'renault-master-alkis');
// Petits feux de calandre ajoutés (le modèle n'en a pas) : ils clignotent avec la rampe et restent quand on change celle-ci.
{const g=make({}),none=make({signalFront:'none',signalRear:'none'});for(const m of [g,none]){assert.equal(m.userData.grilleLights.length,2);assert(m.userData.grilleLights.every(l=>l.position.z>m.userData.length/2-.12&&l.position.y<1.1));let lit=0;for(let t=0;t<1900;t+=20){updateBlueLedEffects(m,true,t);if(m.userData.grilleLights.some(l=>l.material.emissiveIntensity>1))lit++;}assert(lit>5);updateBlueLedEffects(m,false,0);assert(m.userData.grilleLights.every(l=>l.material.emissiveIntensity<.1));}}
assert.deepEqual([ku.frontBlue.length,ku.rearBlue.length,ku.rearAmber.length,ku.penetrationLights.length],[2,2,3,0]);assert(ku.rearAmber.every(l=>Math.abs(l.position.x)<.3&&l.position.z<-2&&l.position.y>2.5));
assert(ku.wheels.length===4&&ku.wheels.every(w=>Math.abs(w.position.y-.1-w.userData.wheelRadius)<.01));assert(ku.headlights.every(l=>l.position.z>2.4));
const flash=new Set();for(let t=0;t<8000;t+=20){updateBlueLedEffects(k,true,t);ku.beacons.forEach((l,i)=>l.material.emissiveIntensity>1&&flash.add(i));}assert.equal(flash.size,4);
assert(!ku.interior.visible);showInterior(k,.5,true);assert(ku.interior.visible&&!ku.cot.visible);showInterior(k,.5,false);assert(ku.cot.visible);showInterior(k,0,false);
for(const {pivot,side}of ku.rearDoors){pivot.rotation.y=-side*1.75;pivot.updateMatrixWorld(true);assert(new T.Box3().setFromObject(pivot).min.z<-3.2);pivot.rotation.y=0;}
const skins=[];k.traverse(o=>{if(o.userData.marking)skins.push(o);});assert.equal(skins.length,3);assert(skins.every(o=>o.material.map&&o.geometry.attributes.uv));applyVehicleLivery(k,'plain');assert(skins.every(o=>o.material===ku.plainLiveryMaterial));applyVehicleLivery(k,'service');assert(skins.every(o=>o.material.map));
const size=new T.Box3().setFromObject(k.children.find(o=>o.name==='Carrosserie Master')).getSize(new T.Vector3());assert(Math.abs(size.z-ku.length)<.05&&size.x>2&&size.x<2.7,'Vraies dimensions : '+size.toArray());rollWheels(k,1);assert(ku.wheels.every(w=>w.rotation.x>1));
assert.equal(ku.registrationPlates[1].parent.name,'Porte arrière Master');assert.equal(ku.station,'CIS Centre');
// Les LED sont sous le capot bleu translucide, et gardent une couleur franche une fois allumées.
k.updateMatrixWorld(true);const area=o=>new T.Box3().setFromObject(o),covers=k.children.filter(o=>o.name==='Capot de rampe');assert.equal(covers.length,2);assert(covers.every(o=>o.material.transparent&&!o.material.depthWrite));
for(const lamp of [...ku.beacons,...ku.rearAmber]){const b=area(lamp),over=area(covers.find(o=>(area(o).max.z>0)===(b.max.z>0)));assert(b.max.y<over.max.y&&b.min.x>over.min.x-.01&&b.max.x<over.max.x+.01,'LED sous le capot');assert.equal(lamp.material.toneMapped,false);}
// Les choix de feux de « Composer les CIS » retirent la rampe entière et la remettent.
const round=make({signalFront:'round-double',signalRear:'none',signalAmber:'none'});assert(round.userData.frontBlue.length===2&&round.userData.frontBlue.every(l=>l.geometry.type==='CylinderGeometry'));assert.deepEqual([round.userData.rearBlue.length,round.userData.rearAmber.length],[0,0]);assert(!round.children.some(o=>/^(Rampe|Balisage|Capot de rampe|Embases)/.test(o.name)));
const same=make({signalFront:'standard',signalRear:'standard',signalAmber:'standard'});assert.deepEqual([same.userData.beacons.length,same.userData.rearAmber.length,same.children.filter(o=>o.name==='Capot de rampe').length],[4,3,2]);
console.log('PASS VSAV Master d’Alkis : feux bleus et orange, livrée, cellule, brancard et portes');
const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},rows=defaultComposition(fleet),i=rows.findIndex(r=>r.type==='VSAV'),j=rows.findIndex(r=>r.type==='FPTL');
rows[i]={...rows[i],model3d:'vsav-sdis78'};rows[j]={...rows[j],model3d:'vsav-master'};assert(!saveComposition(rows,fleet,storage).error);
const kept=loadComposition(fleet,storage);assert(kept.every(r=>r.model3d===undefined),'Un modèle retiré du jeu disparaît de la sauvegarde');assert(composedFleet(fleet,kept).filter(e=>e.kind==='VSAV'&&!e.firstAid).every(e=>modelFor(e)===(e.id==='VSAV 1'?'vsav-tib-itxz':'vsav-master-alkis')));
console.log('PASS VSAV 1 à cellule carrée, fourgon pour les autres, anciennes sauvegardes comprises');
