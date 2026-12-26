import assert from 'node:assert/strict';
import './game-environment.mjs';
let seed=55;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const {state,engines,onCall,selectIncident,engageUnits,tickEngines,returnEngine,notifySmur}=await import('../dist/scene.js');
const {tickNursing,tickMedical,nursingMultiplier}=await import('../dist/nursing.js');
const {assignCrew,releaseCrew}=await import('../dist/crew.js');
const {smurResponder}=await import('../dist/models.js');
state.schedule=[];state.shiftEnd=100000;
const nurse=engines.find(e=>e.kind==='VLI'),vsav=engines.find(e=>e.id==='VSAV 1'),smur=engines.find(e=>e.kind==='SAMU');
assert.equal(nurse.model.userData.bodyStyle,'hilux-pickup');assert.equal(nurse.model.userData.length,5.2);assert.equal(engines.find(e=>e.kind==='VLCG').model.userData.bodyStyle,'renault-kangoo');
assert.equal(smur.id,'SMUR 1');assert.equal(smur.model.userData.bodyStyle,'renault-scenic');assert.equal(smur.model.userData.kind,'SAMU');assert(smur.external);const smurMarks=smur.model.children.filter(o=>/SAMU/.test(o.userData.signText||''));assert(smurMarks.length>=4,'marquage SAMU sur les deux flancs, le capot et l’arrière');assert.equal(smurMarks.filter(o=>o.userData.signText==='SMUR · SAMU 41').length,2);assert.equal(smur.model.userData.penetrationLights.length,2);
for(const team of engines.filter(e=>e.kind==='SAMU')){team.status='doctorTransit';team.doctorAway=true;}
assignCrew(state,vsav);assert(!vsav.crewIds.includes(12));releaseCrew(state,vsav);
const c={id:1,type:'SUAP',name:'Personne inconsciente',requires:'VSAV',at:state.minute,status:'waiting',duration:32,progress:0,victimCount:1,patients:[{severe:true,evacuated:false,assignedTo:null}]};state.calls.push(c);onCall(c);selectIncident(1);assert.equal(engageUnits([nurse.id]),null);assert.deepEqual(nurse.crewIds,[12]);assert.equal(state.freeStaff,11);
const step=()=>{state.minute+=.25;tickEngines(.25);};for(let i=0;i<4000&&!c.patients[0].nursingComplete;i++)step();assert(c.patients[0].nursingComplete);assert.equal(nursingMultiplier(c.patients[0]),1.25);assert.equal(c.evacuated,0);assert.notEqual(c.status,'closed');globalThis.frame(performance.now());
selectIncident(1);assert.equal(engageUnits([vsav.id]),null);for(let i=0;i<4000&&c.status!=='closed';i++)step();assert.equal(c.evacuated,1);assert.equal(vsav.status,'returning');assert(c.patients[0].deliveredAt!=null);for(let i=0;i<4000&&nurse.status!=='ready';i++)step();assert.equal(nurse.status,'ready');assert.equal(state.roster.find(p=>p.role==='nurse').engine,null);
const trapped={reconComplete:true,patients:[{severe:true,trapped:true}]};tickNursing(nurse,trapped,20,()=>{});assert(!trapped.patients[0].nursingComplete);
tickMedical(smur,trapped,20,()=>{});assert(!trapped.patients[0].medicalComplete);
smur.status='ready';smur.doctorAway=false;
const critical={id:2,type:'SUAP',name:'Détresse vitale',requires:'VSAV',at:state.minute,status:'waiting',duration:1000,progress:0,victimCount:1,patients:[{severe:true,health:55,evacuated:false,assignedTo:null}]};state.calls.push(critical);onCall(critical);selectIncident(2);state.regulatedSmur=true;assert.match(engageUnits([smur.id]),/Notifier SMUR/,'SMUR cannot be ordered by the player');assert.equal(notifySmur(critical),null);assert.equal(smur.status,'ready','A notification is not a dispatch');selectIncident(c.id); // La décision médicale doit rester liée au bon appel, même si le joueur consulte une autre fiche.

for(let i=0;i<5000&&!critical.patients[0].medicalComplete;i++)step();assert.equal(smur.status,'scene');assert.equal(smur.call,critical.id,'Independent dispatch does not use the player-selected incident');assert(critical.patients[0].medicalComplete);assert.equal(nursingMultiplier(critical.patients[0]),1.55);assert(critical.patients[0].health>=67);returnEngine(smur);assert.equal(smur.status,'scene','Player cannot order the SMUR return');for(let i=0;i<400;i++)step();assert.equal(smur.status,'scene','The team stays on scene while the intervention is open');critical.siteCompletedAt=state.minute;
for(let i=0;i<5000&&smur.status!=='ready';i++)step();assert.equal(smur.status,'ready','The team returns once the intervention ends');assert(Math.hypot(smur.model.position.x-smur.home[0],smur.model.position.z-smur.home[1])<.1);
console.log('PASS dedicated nurse, close-care support, VLI-based regulated SMUR dispatch, automatic medicalization and autonomous physical CH return');
