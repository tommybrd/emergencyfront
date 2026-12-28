import {vehicle,addPenetrationLights} from './models.js';
import {updateTailLights} from './tail-lights.js';
import {installBlueLedEffects,installRotaryBeacons,installAmberEffects} from './rotary-beacons.js';
import {disposeObject} from './dispose.js';
import {CIS_YARD_PARKING} from './station-layout.js';
import {applyServiceSignals} from './service-signals.js';
import {updateBlueLedEffects,updateRotaryBeacons,updateAmberEffects} from './rotary-beacons.js';
export const PLAYER_PARKING=Object.freeze({point:[-30,92],yaw:0,entry:[-21,102.9],exit:[-21,107.1]});
export const playerBasePoint=e=>e.kind==='VLCG'&&e.cisParked?CIS_YARD_PARKING.point:e.kind==='VLCG'&&e.model.userData.playerVehicle==='car'?PLAYER_PARKING.point:e.home;
export const playerBaseYaw=e=>e.kind==='VLCG'&&e.cisParked?CIS_YARD_PARKING.yaw:e.baseYaw??(e.kind==='VLCG'&&e.model.userData.playerVehicle==='car'?PLAYER_PARKING.yaw:0);
export function canChangePlayerVehicle(e){const home=e&&playerBasePoint(e);return e?.kind==='VLCG'&&e.status==='ready'&&!e.atResidence&&!e.crew&&!e.path&&Math.hypot(e.model.position.x-home[0],e.model.position.z-home[1])<1;}
function lightsOff(model){
 model.userData.headlights.forEach(l=>l.material.emissiveIntensity=0);updateTailLights(model,false);model.userData.beacons.forEach(l=>l.material.emissiveIntensity=0);model.userData.penetrationLights?.forEach(l=>{l.material.emissiveIntensity=0;if(l.userData.glow)l.userData.glow.visible=false;});model.userData.light.visible=false;model.userData.ring.visible=false;
 updateBlueLedEffects(model,false,0,false);updateRotaryBeacons(model,false,0,model.position);updateAmberEffects(model,false,'alternate',0,false);
}
function initialize(e){
 if(e.playerVehicles)return;
 e.playerVehicles={[e.model.userData.playerVehicle||'van']:e.model};
 e.model.position.set(e.home[0],.2,e.home[1]);e.model.rotation.y=e.baseYaw??0;
 applyServiceSignals(e.model,'van');lightsOff(e.model);e.basePoint=e.home;e.parkedActors=[];
}
export const parkedPlayerVehicles=e=>(e?.parkedActors||[]).filter(v=>v.model!==e.model);
export function syncPlayerVehicle(e,profile){
 if(e?.kind!=='VLCG')return false;initialize(e);
 const wanted=['duster','scenic','hilux'].includes(profile?.vehicle)?profile.vehicle:'van';
 if(e.model.userData.playerVehicle===wanted||!canChangePlayerVehicle(e))return false;
 const old=e.model,parent=old.parent,position=old.position.clone(),yaw=old.rotation.y;
 const model=vehicle(parent,'VLCG',undefined,{commandVehicle:wanted});
 model.position.copy(position);model.rotation.y=yaw;applyServiceSignals(model,'van');addPenetrationLights(model);installRotaryBeacons(model);installBlueLedEffects(model);installAmberEffects(model);lightsOff(model);
 e.model=model;e.commandVehicle=wanted;e.playerVehicles={[wanted]:model};e.parkedActors=[];disposeObject(old);return true;
}
