import assert from 'node:assert/strict';
import './game-environment.mjs';
let seed=41;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const game=await import('../dist/scene.js');
const {state,engines}=game;state.schedule=[];state.shiftEnd=100000;
const vsav=engines.find(e=>e.id==='VSAV 1'),smur=engines.find(e=>e.id==='SMUR 1');
// Le SMUR présent sur les lieux escorte le VSAV dans tous les cas : victime légère vers le CH, traumatisé grave vers le CHU.
function scenario(id,call,patient){
 const c={id,type:'SUAP',name:'Malaise',catalogId:'sap-malaise-travail',setting:'office',at:state.minute,status:'waiting',duration:10000,progress:0,allowComplications:false,...call};
 state.calls.push(c);game.onCall(c);game.selectIncident(id);assert.equal(game.engageUnits([vsav.id]),null);
 for(let i=0;i<4000&&vsav.status!=='scene';i++)game.advanceSimulation(.25);assert.equal(vsav.status,'scene');
 Object.assign(smur,{call:id,status:'scene',crew:smur.size,path:null});smur.model.position.set(vsav.model.position.x+9,.2,vsav.model.position.z);
 c.reconComplete=true;c.patients=[{health:80,transportRequired:true,assignedTo:vsav.id,medicalUnit:smur.id,medicalComplete:true,...patient}];c.victimCount=1;c.evacuated=0;vsav.patientAssigned=true;
 game.finishCall(c,vsav);
 assert.equal(smur.escortVehicle,vsav.id,'SMUR escorts the departing VSAV');assert.equal(smur.status,'transport');assert.equal(vsav.escortLead,smur.id);
 let atHospital=false,hidden=false;
 for(let i=0;i<9000&&!(vsav.status==='ready'&&smur.status==='ready');i++){const before=[smur,vsav].map(e=>[e,e.status,e.model.position.clone()]);game.advanceSimulation(.25);for(const [e,was,p]of before)if(was==='transport')assert(p.distanceTo(e.model.position)<25,`${e.id} ne saute pas à l’hôpital : ${e.controlWaiting}`);atHospital||=smur.status==='hospital';hidden||=smur.model.visible===false;}
 assert(atHospital,'SMUR reaches the hospital with the VSAV');assert.equal(vsav.status,'ready');assert.equal(smur.status,'ready');assert.equal(smur.call,null);assert.equal(smur.escortVehicle,null);
 assert(Math.hypot(smur.model.position.x-smur.home[0],smur.model.position.z-smur.home[1])<1,'SMUR back at its CH base');assert(smur.model.visible!==false);
 assert(c.patients[0].deliveredAt);return {c,hidden};
}
const ch=scenario(91,{},{severe:false});
assert.equal(ch.c.patients[0].destination,'ch');assert(state.logs.some(l=>l.message.includes('Escortons VSAV 1 vers le CH.')),'light victim: SMUR escort to the CH');
const chu=scenario(92,{type:'AVP',name:'Accident de la route',catalogId:undefined,setting:undefined},{severe:true});
assert.equal(chu.c.patients[0].destination,'chu');assert(chu.hidden,'SMUR leaves the map with the VSAV towards the CHU');assert(state.logs.some(l=>l.message.includes('Escortons VSAV 1 vers le CHU.')));
console.log('PASS SMUR on scene always escorts the VSAV (light victim to the CH, severe trauma to the CHU) and returns to its CH base');
