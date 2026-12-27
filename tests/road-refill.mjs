import assert from 'node:assert/strict';
import './game-environment.mjs';
import {canRoadRefill} from '../dist/road-refill.js';
import {canEngage} from '../dist/operations.js';
import {refillOrder,agresHandset,sceneOrders} from '../dist/agres-view.js';
import {createRadioVoice} from '../dist/radio-voice.js';
const {engines,state,onCall,dispatchUnits,advanceSimulation,returnEngine,agresAction}=await import('../dist/scene.js');
const own=engines.filter(e=>!e.external&&!e.mutualAid&&!e.localVolunteer),fpt=own.find(e=>e.kind==='FPT'),ccf=own.find(e=>e.kind==='CCF');
// Journée calme : ni panne, ni mission de fond tirée au sort pendant le test.
state.schedule=[];state.next=0;state.paused=false;state.role=null;state.nextMaintenanceAt=Infinity;state.policePlan=[];state.surveillancePlan=[];state.specialistPlan={at:Infinity,key:'x'};
const call=extra=>{const c={id:++state.received,type:'OD',status:'waiting',progress:0,at:state.minute,radio:[],requires:'VTU',name:'Fuite',...extra};state.calls.push(c);onCall(c);return c;};
const until=(test,limit=9000)=>{for(let i=0;i<limit&&!test();i++)advanceSimulation(.25);return test();};
// Engin placé sur la route du retour, citerne entamée.
function returning(e,x=70,z=-25){const c=call({type:'INC',requires:e.kind,name:'Feu de poubelle',target:[x,z]});assert.equal(dispatchUnits([e.id],c),null);assert(until(()=>e.status==='scene'),e.id+' on scene');returnEngine(e);c.status='closed';assert(until(()=>e.status==='returning'),e.id+' returns');e.water=e.capacity*.4;}
returning(fpt);
assert(canRoadRefill(fpt));assert.match(refillOrder(fpt).html,/data-agres="refill"[^>]*>Remplir la citerne · 40 %/);
state.role='agres';state.agresChoice=fpt.id;state.playerEngine=fpt.id;state.agresAboard=fpt.id;
// Ordre donné avant d'avoir quitté sa place : la sortie de stationnement reste la même.
const exit=fpt.leaving?.exit.slice();assert(exit,'Still leaving its parking place');
agresAction('refill');
assert(fpt.path.some(p=>Math.hypot(p[0]-exit[0],p[1]-exit[1])<.01),'The exit manoeuvre is kept');
assert.equal(fpt.refillRun?.phase,'outbound');assert.equal(fpt.status,'moving');assert(canEngage(fpt),'Available on the way to the hydrant');
assert(until(()=>fpt.refillRun?.phase==='fill'),'Connected to a hydrant');assert(canEngage(fpt),'Available while filling');assert(fpt.hydrant);
assert(until(()=>!fpt.refillRun));assert.equal(fpt.water,fpt.capacity);assert.equal(fpt.status,'returning','Full tank, back to the station');assert.equal(refillOrder(fpt),null);
assert(until(()=>fpt.status==='ready'),'Home without a second refill');
// Urgence pendant le plein : le tuyau est débranché, l'engin repart de là où il est.
state.role=null;state.playerEngine=null;state.agresAboard=null;
returning(ccf);ccf.water=0;state.role='agres';state.playerEngine=ccf.id;state.agresAboard=ccf.id;agresAction('refill');
assert(canEngage(ccf),'Even an empty tank stays available during the refill');
assert(until(()=>ccf.refillRun?.phase==='fill'));
const urgent=call({type:'INC',requires:'CCF',name:'Feu de broussailles',target:[40,20]});assert.equal(dispatchUnits([ccf.id],urgent),null);
assert(!ccf.refillRun&&!ccf.hydrant&&ccf.supplyProgress===0);assert.equal(ccf.call,urgent.id);assert(until(()=>ccf.status==='enroute'));
// Ondes : une voix à la fois.
{
 let now=0;const said=[],voice=createRadioVoice({synth:{speak:u=>said.push(u),cancel(){},getVoices:()=>[]},Utterance:class{constructor(t){this.text=t;}},now:()=>now,gap:1800});
 voice.activate();voice.enqueue('Radio · VSAV 1 : Sur les lieux.');voice.enqueue('Radio · EPA : Sur les lieux.');assert(voice.speaking());
 said[0].onend();assert(!voice.speaking(),'A gap lets the player speak');voice.sync();assert.equal(said.length,1);now=1900;voice.sync();assert.equal(said.length,2);
 const radio=[{message:'Secours suffisants.'}];
 assert.match(agresHandset({radio,busy:true}),/data-kit-talk disabled/);assert.match(agresHandset({radio,busy:true}),/Ondes occupées/);assert.doesNotMatch(agresHandset({radio}),/data-kit-talk disabled/);
 const e={id:'FPT 1',status:'scene',hoses:[],nozzles:{lance:0}},c={id:1,reconComplete:true,type:'OD'};
 const orders=sceneOrders(e,c,[]);assert.doesNotMatch(orders.html,/bilan/,'le bilan se passe à la radio');assert.equal(orders.reports[0].key,'bilan');assert.match(agresHandset({reports:orders.reports}),/<span>Bilan<\/span><\/button><\/div>/,'pas de croix : il reste à transmettre');assert.match(agresHandset({reports:orders.reports,busy:true}),/data-kit-talk disabled/);
}
console.log('PASS plein au poteau sur le retour, engin disponible, ondes occupées');
