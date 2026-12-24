import assert from 'node:assert/strict';
import './game-environment.mjs';
const {state,onCall,advanceSimulation,specialists,trafficControl}=await import('../dist/scene.js');
// Une équipe spécialisée n'apparaît jamais dans un carrefour, la caserne ou l'entrée d'une piste.
assert(specialists.entries.length>=10);
for(const p of specialists.entries)for(const z of trafficControl.zones)assert(!z.contains(p.x,p.z,4),`Entrée ${p.x.toFixed(0)},${p.z.toFixed(0)} dans ${z.id}`);
state.schedule=[];state.next=0;state.paused=false;state.role=null;state.nextMaintenanceAt=Infinity;state.policePlan=[];state.surveillancePlan=[];state.specialistPlan={at:Infinity,key:'x'};
// Le cas qui bloquait le carrefour de la piste : une source radioactive près de la Piste des Pins.
const c={id:++state.received,type:'OD',status:'waiting',progress:0,at:state.minute,radio:[],requires:'FPT',name:'Source radioactive',target:[10,-150],specialty:{team:'RAD',done:false,progress:0}};
state.calls.push(c);onCall(c);assert(!specialists.request(state,c).error);
const unit=specialists.units.at(-1);let i=0;while(unit.status==='called'&&i++<4000)advanceSimulation(.25);
assert.equal(unit.status,'enroute');const {x,z}=unit.model.position;
assert(!trafficControl.zones.some(q=>q.id!=='station'&&q.contains(x,z,2)),`Entrée hors carrefour (${x.toFixed(1)}, ${z.toFixed(1)})`);
i=0;while(unit.status==='enroute'&&i++<9000)advanceSimulation(.25);
assert.equal(unit.status,'scene','L’équipe arrive sur les lieux');
console.log('PASS équipes spécialisées : entrée en ville hors des carrefours, arrivée sur les lieux');
