import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {vehicle} from '../dist/models.js';
import {loadVehicleModels,modelFor,modelReady} from '../dist/vehicle-models.js';
import {createPolice} from '../dist/police.js';
import {installBlueLedEffects,updateBlueLedEffects,installAmberEffects,updateAmberEffects} from '../dist/rotary-beacons.js';
import {updateHazardLamps} from '../dist/hazard-lamps.js';
import {applyServiceSignals,loadServiceSignals} from '../dist/service-signals.js';
import {scenicLivery} from '../dist/scenic.js';
import {rollWheels} from '../dist/wheel-motion.js';
// Peugeot 5008 pour la Police nationale seulement ; le Scénic sert de secours et reste la voiture des autres forces.
const car=(force,options={})=>vehicle(new T.Scene(),'VLCG','#e8ebee',{policeCar:true,force,id:force+':0',...options});
assert.deepEqual(['PN','PM','BAC','GN'].map(force=>modelFor({force})),['police-5008-alkis','scenic-skotaz','scenic-skotaz','scenic-skotaz']);assert(!modelReady('police-5008-alkis'));assert.equal(car('PN').userData.bodyStyle,'renault-scenic');
assert(await loadVehicleModels([{force:'PN'}]));for(const force of ['PM','BAC','GN'])assert.equal(car(force).userData.bodyStyle,'renault-scenic');
const g=car('PN'),u=g.userData;assert.equal(u.bodyStyle,'peugeot-5008');installBlueLedEffects(g);installAmberEffects(g);g.updateMatrixWorld(true);
const size=new T.Box3().setFromObject(g.getObjectByName('Carrosserie 5008')).getSize(new T.Vector3());assert(Math.abs(size.z-4.65)<.1&&size.x<2.2,'Vraies dimensions : '+size.toArray());
assert(u.wheels.length===4&&u.wheels.every(w=>Math.abs(w.position.y-w.userData.wheelRadius)<.01));rollWheels(g,1);assert(u.wheels.every(w=>w.rotation.x>1));assert.equal(u.registrationPlates.length,2);
assert.deepEqual([u.beacons.length,u.rearAmber.length],[10,5]);const area=o=>new T.Box3().setFromObject(o),cover=area(g.getObjectByName('Capot de rampe'));for(const l of [...u.beacons.slice(0,8),...u.rearAmber]){const b=area(l);assert(b.min.x>cover.min.x-.01&&b.max.x<cover.max.x+.01&&b.max.y<cover.max.y+.005,'LED sous le capot');}assert(u.beacons.slice(8).every(l=>l.position.z>2&&l.position.y<1),'Deux feux dans la calandre');
const seen=new Set();for(let t=0;t<9000;t+=20){updateBlueLedEffects(g,true,t);u.beacons.forEach((l,i)=>l.material.emissiveIntensity>1&&seen.add(i));}assert.equal(seen.size,10);updateBlueLedEffects(g,false,0);assert(u.beacons.every(l=>l.material.emissiveIntensity<.1));
updateAmberEffects(g,true,'alternate',0,false);assert(u.rearAmber.some(l=>l.material.emissiveIntensity>1));
updateHazardLamps(g,true,0);assert(u.hazardLamps.length===6&&u.hazardLamps.every(l=>l.mesh.visible));updateHazardLamps(g,false,0);
// Le réglage « Police » du jeu remplace la rampe entière puis la remet.
const config=loadServiceSignals();config.police={signalFront:'none',signalRear:'none',signalAmber:'none'};applyServiceSignals(g,'police',config);assert.equal(u.beacons.length+u.rearAmber.length,0);assert(!g.getObjectByName('Capot de rampe')&&!g.getObjectByName('Balisage orange'));
config.police={signalFront:'standard',signalRear:'standard',signalAmber:'standard'};applyServiceSignals(g,'police',config);assert.deepEqual([u.beacons.length,u.rearAmber.length],[10,5]);assert(g.getObjectByName('Capot de rampe'));
const police=createPolice(new T.Scene(),{advance:()=>false,actors:()=>[],release:()=>{}});assert(police.units.every(v=>v.model.userData.bodyStyle===(v.force==='PN'?'peugeot-5008':'renault-scenic')&&v.model.userData.kind==='POLICE'));assert.equal(police.standing('PM').model.userData.bodyStyle,'renault-scenic');
police.units[0].status='scene';police.units[0].call=1;police.lights(1,true);assert(police.units[0].model.userData.rearAmber.some(l=>l.material.emissiveIntensity>1),'Balisage orange sur les lieux');
// Scénic importé : une carrosserie, peinte par service ; la BAC garde une voiture unie à gyrophare aimanté.
{const drawn=car('GN');assert.equal(drawn.userData.modelOrigin,undefined,'Scénic dessiné en secours');assert(await loadVehicleModels([{force:'GN'}]));
const gn=scenicLivery(car('GN'),'GN'),pm=scenicLivery(car('PM'),'PM'),bac=car('BAC',{unmarked:true}),v=gn.userData;assert.equal(v.modelOrigin,'skotaz-urgencesmods');assert.equal(v.bodyStyle,'renault-scenic');
const paint=o=>o.getObjectByName('Livrée Scénic').material;assert.notEqual(paint(gn),paint(pm));assert.equal(paint(gn),paint(scenicLivery(car('GN'),'GN')),'Peinture partagée');assert(paint(gn).map&&!paint(bac).map);
const dims=new T.Box3().setFromObject(gn.getObjectByName('Carrosserie Scénic')).getSize(new T.Vector3());assert(Math.abs(dims.z-4.6)<.15&&dims.x<2.3,'Dimensions Scénic : '+dims.toArray());
assert.equal(v.wheels.length,4);assert(v.wheels.every(w=>Math.abs(w.position.y-w.userData.wheelRadius)<.01));assert.deepEqual([v.beacons.length,v.rearAmber.length,bac.userData.beacons.length,bac.userData.rearAmber.length],[10,4,1,0]);
{const m=gn;installBlueLedEffects(m);const on=new Set();for(let t=0;t<9000;t+=20){updateBlueLedEffects(m,true,t);m.userData.beacons.forEach((l,i)=>l.material.emissiveIntensity>1&&on.add(i));}assert.equal(on.size,m.userData.beacons.length,'Tous les feux clignotent');}
installBlueLedEffects(bac);assert.deepEqual([bac.userData.blueLedEffects.domes.length,bac.userData.blueLedEffects.lamps.length],[1,0],'BAC : gyrophare tournant, pas de LED');
installAmberEffects(gn);assert(v.amberEffects.beam.position.z<-2.2,'Lueur orange derrière la voiture');
updateHazardLamps(gn,true,0);assert(v.hazardLamps.length>=4&&v.hazardLamps.every(l=>l.mesh.visible));updateHazardLamps(gn,false,0);assert(!bac.getObjectByName('Capot de rampe'));}
console.log('PASS Peugeot 5008 Police nationale : dimensions, rampe, calandre, balisage, clignotants, réglages et autres forces inchangées');
