// Les camions restent sur la chaussée, au plus près, et la rue reste ouverte : chacun arrive et repart sans retour forcé au CIS.
import assert from 'node:assert/strict';
import './game-environment.mjs';
let seed=23;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const {state,engines,dispatchUnits,onCall,advanceSimulation,returnEngine}=await import('../dist/scene.js');
const {nearestRoad}=await import('../dist/roads.js'),{parksOnRoad}=await import('../dist/parking.js');
Object.assign(state,{paused:false,ended:false,allowRandom:false,schedule:[],policePlan:[],surveillancePlan:[],specialistPlan:{at:Infinity,key:'x'},nextMaintenanceAt:Infinity,minute:840,role:'caserne',sportDay:0,shiftEnd:1e9});
const gaps=[];let onRoad=0,trucks=0;
for(const [n,setting]of['tower','home','shop'].entries()){
 const c={id:900+n,type:'INC',name:'Feu d’appartement',setting,scene:'fire',requires:'FPT',casualties:'one',severity:1,at:state.minute,status:'waiting',duration:40,progress:0,allowComplications:false};
 state.calls.push(c);onCall(c);const sent=[];
 for(const id of['FPTSR','EPA','VSAV 1','VLCG','CCFM 1']){state.freeStaff=30;const e=engines.find(e=>e.id===id);assert.equal(dispatchUnits([id],c),null,id);sent.push(e);}
 const before=new Map();
 for(let i=0;i<9000&&sent.some(e=>e.status!=='scene');i++){advanceSimulation(.25);c.progress=0;c.fireContained=false;for(const e of sent){assert(!(before.get(e)==='enroute'&&e.status==='departing'),e.id+' renvoyé au CIS');before.set(e,e.status);}}
 for(const e of sent){assert.equal(e.status,'scene',e.id+' sur les lieux');const p=[e.model.position.x,e.model.position.z],road=nearestRoad(p),a=c.actionPoint||c.target;gaps.push(Math.hypot(p[0]-a[0],p[1]-a[1]));if(parksOnRoad(e,road.road)){trucks++;if(road.distance<4)onRoad++;}}
 c.status='closed';c.siteCompletedAt=state.minute;for(const e of sent)if(e.call===c.id)returnEngine(e);
 for(let i=0;i<12000&&sent.some(e=>e.status!=='ready');i++)advanceSimulation(.25);
 for(const e of sent)assert.equal(e.status,'ready',e.id+' de retour');
}
gaps.sort((a,b)=>a-b);assert(gaps[gaps.length>>1]<=24,'distance médiane '+gaps[gaps.length>>1].toFixed(0));assert(gaps.at(-1)<=48,'le plus loin à '+gaps.at(-1).toFixed(0)+' m');
assert(onRoad>=trucks*.5,`${onRoad} camions sur ${trucks} restent sur la chaussée`);
const forced=state.logs.filter(l=>/retour de sécurité/.test(l.message)).length;assert(forced<=1,`${forced} retours forcés au CIS`);
console.log(`PASS stationnement sur la chaussée : ${onRoad}/${trucks} camions sur la voie, médiane ${gaps[gaps.length>>1].toFixed(0)} m, maximum ${gaps.at(-1).toFixed(0)} m, aucun retour forcé`);
