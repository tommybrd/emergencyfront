import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from 'three';
import {roundMessage,roundFree} from '../dist/hydrant-care.js';
import {responseHeadlights} from '../dist/scene-lighting.js';
import {updateHazardLamps,HAZARD_PERIOD} from '../dist/hazard-lamps.js';
import {vehicle} from '../dist/models.js';
import {planDeparture} from '../dist/guard-campaign.js';
import {vehicleConsole} from '../dist/vehicle-console.js';
const {engines,state,onCall,dispatchUnits,advanceSimulation}=await import('../dist/scene.js');
// Les deux seuls messages d'une tournée.
{
 const units=[{id:'VTU 1',onRound:true},{id:'FPT 1'}],calls=[{id:7,hydrantRound:{}},{id:8}],say=m=>roundMessage(m,units,calls);
 assert.equal(say('VTU 1 prend le départ — en route sur les lieux.'),'VTU 1 — Départ pour tournée poteaux.');
 assert.equal(say('VTU 1 — Retour CIS.'),'VTU 1 — Retour caserne.');
 for(const m of ['VTU 1 engagé sur l’intervention n°7. Sélectif','VTU 1 arrivé sur les lieux.','VTU 1 rentré au CIS — disponible en remise.','Intervention n°7 terminée.','Prévention n°7 : Tournée','Tournée n°7 · 4 poteaux','18 / 112 — Tournée de contrôle des poteaux · Stade, rue X.'])assert.equal(say(m),null,m);
 for(const m of ['FPT 1 prend le départ — en route.','Intervention n°8 terminée.','VTU 1 : matériel épuisé'])assert.equal(say(m),m);
}
// Partie réelle : le chef d'agrès part avec son VTU sans alerte et prend une urgence en route.
{
 const vtu=engines.find(e=>e.kind==='VTU'&&!e.external&&!e.mutualAid&&!e.localVolunteer);
 state.schedule=[];state.next=0;/* aucun appel réel ne vient reprendre le VTU */state.role='agres';state.agresChoice=vtu.id;state.playerEngine=vtu.id;state.paused=false;
 const call=(extra)=>{const c={id:++state.received,type:'OD',status:'waiting',progress:0,at:state.minute,radio:[],...extra};state.calls.push(c);onCall(c);return c;};
 const from=state.logs.length,round=call({name:'Tournée de contrôle des poteaux · Centre-ville',requires:'VTU',duration:30,prevention:true,allowComplications:false,target:[70,-25],hydrantRound:{sector:'Centre-ville',center:[70,-25]}});
 assert.equal(dispatchUnits([vtu.id],round),null);
 assert(vtu.onRound&&roundFree(vtu));assert.equal(state.agresAboard,vtu.id,'The player leaves with the crew');
 for(let i=0;i<4000&&vtu.status!=='scene';i++)advanceSimulation(.25);
 assert.equal(vtu.status,'scene','The round starts without any order');
 const said=state.logs.slice(from).map(l=>l.message).filter(m=>m.includes(vtu.id)||/tournée/i.test(m));
 assert.deepEqual(said,[`${vtu.id} — Départ pour tournée poteaux.`]);assert(!vtu.pendingStatus&&!vtu.pendingRadio?.length,'Nothing waits on the radio');
 const urgent=call({name:'Fuite d’eau',requires:'VTU',duration:20,target:[40,20]});
 const visit={...urgent,id:999,name:'Visite de sécurité',prevention:true};assert(!planDeparture(visit,engines,state).ids.includes(vtu.id),'A visit never takes the engine from its round');
 assert.equal(dispatchUnits([vtu.id],urgent),null,'Free for an emergency');assert(!vtu.onRound);assert.equal(vtu.call,urgent.id);assert.equal(state.agresAboard,vtu.id);
}
// Phares : automatiques ou forcés ; feux de détresse aux quatre angles, clignotants.
assert(responseHeadlights({status:'enroute',headlightsOn:null}));assert(!responseHeadlights({status:'enroute',headlightsOn:false}));assert(responseHeadlights({status:'ready',headlightsOn:true}));
for(const kind of ['FPT','VSAV','VTU','CCF','EPA','VLCG']){
 const m=vehicle(new T.Scene(),kind);updateHazardLamps(m,false,0);assert(!m.userData.hazardLamps);
 updateHazardLamps(m,true,0);const lamps=m.userData.hazardLamps;assert.equal(lamps.length,4,kind);assert(lamps.every(l=>l.glow.visible));
 assert.equal(new Set(lamps.map(l=>Math.sign(l.lens.position.x)+':'+Math.sign(l.lens.position.z))).size,4,kind+' has one lamp per corner');
 updateHazardLamps(m,true,HAZARD_PERIOD*.8);assert(lamps.every(l=>!l.glow.visible));updateHazardLamps(m,false,0);assert(lamps.every(l=>!l.lens.visible));
}
{
 const e=engines.find(e=>e.kind==='FPT'),html=vehicleConsole({...e,hazards:true},{headlights:true});
 assert.match(html,/data-headlights[^>]*aria-pressed="true"/);assert.match(html,/data-hazards[^>]*aria-pressed="true"/);assert.doesNotMatch(html,/L\/min max|lance\(s\) demandée/);
}
console.log('PASS tournée poteaux en deux messages, engin disponible, phares et feux de détresse');
