import assert from 'node:assert/strict';
import './game-environment.mjs';
import {canEngage,engagementError} from '../dist/operations.js';
import {recommendDeparture,earlierUnits} from '../dist/guard-campaign.js';
import {sportPosition} from '../dist/crew.js';
const {engines,state,onCall,dispatchUnits,advanceSimulation}=await import('../dist/scene.js');
state.schedule=[];state.next=0;for(const c of state.calls)c.status='closed';state.paused=false;state.role=null;state.nextMaintenanceAt=Infinity;state.policePlan=[];state.surveillancePlan=[];state.specialistPlan={at:Infinity,key:'x'};
const call=extra=>{const c={id:++state.received,type:'OD',status:'waiting',progress:0,at:state.minute,radio:[],requires:'VTU',name:'Fuite',...extra};state.calls.push(c);onCall(c);return c;};
const until=(test,label,limit=12000)=>{for(let i=0;i<limit&&!test();i++)advanceSimulation(.25);assert(test(),label);};
const crewOf=e=>state.roster.filter(p=>p.engine===e.id),out=()=>engines.filter(e=>e.outing),free=()=>state.roster.filter(p=>p.present&&!p.engine&&!p.role).length;
const morning=day=>{state.minute=day*1440+599;state.paused=false;};
const day=Math.floor(state.minute/1440);morning(day);const staff=state.freeStaff;
until(()=>out().length,'La séance démarre à 10 h');
const gone=out();assert.deepEqual(gone.map(e=>e.kind).sort(),['FPT','VSAV']);assert(free()>=3,'Une équipe reste au CIS');assert.equal(state.freeStaff,staff,'Les sportifs restent comptés disponibles');
assert(gone.every(e=>canEngage(e)&&e.crew===e.size),'Engins armés et disponibles');
until(()=>gone.every(e=>e.outing.phase==='play'),'Les deux engins arrivent au stade');
for(const e of gone){const p=e.model.position;assert(Math.hypot(p.x-291,p.z-96)<70,e.id+' garé près du stade : '+[p.x,p.z]);assert.equal(e.status,'idle');}
assert(Math.hypot(gone[0].model.position.x-gone[1].model.position.x,gone[0].model.position.z-gone[1].model.position.z)>8,'Deux places distinctes');
advanceSimulation(3);const player=crewOf(gone[0])[0];assert(sportPosition(player,state.minute)[0]>300,'Sur la pelouse');assert(state.roster.filter(p=>!p.engine).every(p=>!sportPosition(p,state.minute)),'Les autres restent au CIS');
// Un appel loin du stade, plus près de la caserne : le VSAV 1 au sport part quand même avant les VSAV 2 et 3 restés en remise.
{const v=n=>engines.find(e=>e.id==='VSAV '+n);assert(v(1).outing,'VSAV 1 au stade');assert.equal(v(3).status,'ready');const far={type:'SUAP',status:'waiting',requires:'VSAV',target:[-60,95],patients:[],at:state.minute,radio:[]};
 assert.deepEqual(recommendDeparture(far,engines,state).filter(id=>/VSAV/.test(id)),['VSAV 1'],'ordre des numéros, sport compris');assert.deepEqual(earlierUnits(v(3),engines).map(e=>e.id),['VSAV 1','VSAV 2']);}
// Départ pour l'engin du stade : il part de là-bas avec son équipage.
const vsav=gone.find(e=>e.kind==='VSAV'),fpt=gone.find(e=>e.kind==='FPT'),team=crewOf(vsav).map(p=>p.id);
const near=call({type:'SUAP',requires:'VSAV',name:'Malaise',target:[280,75],patients:[]});near.target=near.accessTarget=near.actionPoint=[280,75];assert(recommendDeparture(near,engines,state).includes(vsav.id),'Le VSAV du stade est proposé');
const spot=vsav.model.position.clone();assert.equal(dispatchUnits([vsav.id],near),null);assert(!vsav.outing&&!vsav.wasAtStation);assert.deepEqual(crewOf(vsav).map(p=>p.id),team);assert.equal(state.freeStaff,staff-vsav.size);
until(()=>vsav.status==='enroute','Il prend la route');assert(vsav.model.position.distanceTo(spot)<12,'Depuis le stade');assert(state.minute-vsav.alertAt<4,'Départ rapide');advanceSimulation(.25);assert(crewOf(vsav).every(p=>!p.stadium));
// Les trois du CIS arment un autre VSAV, puis il faut l'EPA : le fourgon ramène ses hommes.
const other=engines.find(e=>e.kind==='VSAV'&&e.status==='ready'&&!e.external),second=call({type:'SUAP',requires:'VSAV',name:'Chute',target:[70,-25],patients:[]});assert.equal(dispatchUnits([other.id],second),null);assert(!fpt.outing.short,'Les pompiers restés au CIS partent les premiers');
const epa=engines.find(e=>e.kind==='EPA'),fire=call({type:'INC',requires:'FPT',name:'Feu',target:[70,-25],site:{kind:'building',height:9}});
assert.match(engagementError([fpt,epa],fire,state.freeStaff,state.roster)||'',/Effectif insuffisant/,'Le même équipage ne compte pas deux fois');
assert.equal(dispatchUnits([epa.id],fire),null);assert.equal(crewOf(epa).length,epa.size);assert(crewOf(epa).every(p=>p.ride===fpt.id));
until(()=>fpt.outing?.short,'Le fourgon est rappelé');assert(!canEngage(fpt));assert.equal(epa.status,'departing');
until(()=>fpt.status==='returning','Il rentre');assert.equal(fpt.beacons,true);assert.equal(epa.status,'departing','L’échelle attend');
until(()=>fpt.status==='ready','Retour au CIS');advanceSimulation(.25);assert(!fpt.outing);until(()=>!crewOf(epa).some(p=>p.ride),'Équipage passé sur l’échelle');assert.equal(fpt.crew,0);assert.equal(epa.boarding.length,epa.size);assert(canEngage(fpt));assert.equal(state.freeStaff,free());
until(()=>epa.status==='enroute','L’échelle part');assert(state.roster.every(p=>!p.outing&&!p.ride&&!p.stadium));
// Journée sans départ : tout le monde rentre ensemble, une seule sortie par jour.
for(const c of state.calls)c.status='closed';for(const e of engines)if(!e.external&&e.status!=='ready'){e.path=null;}
const back=engines.filter(e=>!e.external&&!['ready'].includes(e.status));for(const e of back){e.status='returning';e.path=[[e.model.position.x,e.model.position.z],e.home];e.segment=1;}
until(()=>engines.every(e=>e.external||e.status==='ready'||e.kind==='VLCG'),'Tous rentrés');state.schedule=[];for(const c of state.calls)c.status='closed';state.ended=false;delete state.sportDay;morning(day);
until(()=>{for(const c of state.calls)if(c.status==='waiting')c.status='closed';return out().length===2;},'Nouvelle séance');const next=out();until(()=>next.every(e=>e.outing?.phase==='play'),'Au stade');until(()=>next.every(e=>e.status==='ready'),'Retour en remise');advanceSimulation(.25);
assert(state.minute%1440<960,'Rentrés dans l’après-midi : '+state.minute%1440);assert(next.every(e=>!e.crew&&!e.outing));advanceSimulation(5);assert.equal(out().length,0);assert.equal(state.freeStaff,free());
// Chef d'agrès : son engin ne part pas au sport ; s'il y est déjà, il le retrouve en remise.
{delete state.sportDay;morning(day);until(()=>{for(const c of state.calls)if(c.status==='waiting')c.status='closed';return out().some(e=>e.outing.phase==='outbound');},'Troisième séance');const own=out().find(e=>e.outing.phase==='outbound');state.role='agres';state.agresChoice=state.playerEngine=own.id;state.agresPosts=[];advanceSimulation(.25);
assert(!own.outing);assert.equal(own.status,'ready');assert(Math.hypot(own.model.position.x-own.home[0],own.model.position.z-own.home[1])<1);assert.equal(own.crew,0);assert.equal(state.freeStaff,staff);}
console.log('PASS sortie sport : engins au stade, départ direct, retour et changement d’engin, retour en début d’après-midi');
