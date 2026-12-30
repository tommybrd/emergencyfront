// Tickets 34, 36, 42 à 47 et 50 : dispositif prévisionnel tenu par le chef d'agrès, brancard, équipage affiché et moteur.
import assert from 'node:assert/strict';
import './game-environment.mjs';
let clock=0;Object.defineProperty(performance,'now',{value:()=>clock,configurable:true});
let seed=41;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const game=await import('../dist/scene.js');const {state,engines}=game;
const {evolveIncident}=await import('../dist/incident-evolution.js'),{tickSurveillance}=await import('../dist/surveillance.js'),{duePrevention}=await import('../dist/prevention.js'),{vehicleSoundLevels}=await import('../dist/vehicle-sounds.js');
const frames=n=>{for(let i=0;i<n;i++){clock+=50;globalThis.frame(clock);}},run=(until,limit=6000)=>{for(let i=0;i<limit&&!until();i++)game.advanceSimulation(.25);return until();},kit=()=>document.getElementById('agresKit').innerHTML,tablet=()=>document.getElementById('rolePanel').innerHTML;
const ok=(name,test)=>{try{test();console.log('PASS '+name);}catch(error){process.exitCode=1;console.log('ÉCHEC '+name+' : '+error.message.split('\n')[0]);}};

ok('34 : la file qui s’étend n’est plus annoncée',()=>{const c={type:'AVP',receivedAt:0,status:'active'};assert.deepEqual(evolveIncident(c,30),[]);assert(c.trafficEscalated);});
ok('47 : deux malaises d’un même dispositif ne se superposent pas',()=>{
 const c={id:1,status:'active',setting:'mall',surveillance:{from:0,to:200,incidents:[20,21],incident:'Malaise',held:0}},e={call:1,status:'scene'};
 assert.equal(tickSurveillance(c,[e],22,1).incidents.length,1);assert.equal(tickSurveillance(c,[e],23,1,true).incidents.length,0);assert.equal(tickSurveillance(c,[e],60,1,false).incidents.length,1);});
ok('46 : pas de visite de sécurité là où se tient un dispositif',()=>{for(let day=0;day<3;day++){const s={minute:day*1440+14*60+1,shiftStart:day*1440+480,calls:[{status:'active',setting:'mall',surveillance:{}}]};for(const v of duePrevention(s))assert.notEqual(v.setting,'mall');}});
ok('43 : moteur coupé, plus de bruit à l’arrêt',()=>{const e={kind:'VSAV',crew:3,status:'scene',model:{}},level=()=>vehicleSoundLevels([e],[],()=>1).engine;assert(level()>0);e.engineManual=false;assert.equal(level(),0);e.path=[];assert(level()>0,'il tourne dès que l’engin roule');});

// Chef d'agrès du VSAV sur un dispositif.
state.schedule=[];state.next=0;state.calls.length=0;state.nextMaintenanceAt=Infinity;state.policePlan=[];state.specialistPlan={at:Infinity,key:'x'};state.preventionDone=Array.from({length:4000},(_,i)=>String(i));state.shiftEnd=100000;state.sportDay=0;state.minute=11*60;state.paused=false;
const from=state.minute+120,to=from+180;state.surveillancePlan=[{kind:'surv-braderie',from,to,noticeAt:state.minute,key:'essai',incidents:[from+30,from+31]}];state.surveillanceDone=[];
const own=engines.find(e=>e.kind==='VSAV'&&!e.external&&!e.localVolunteer&&e.status==='ready');state.role='agres';state.agresChoice=own.id;state.playerEngine=own.id;state.agresAboard=null;
game.advanceSimulation(.25);const d=state.calls.find(c=>c.surveillance);d.forUnit=own.id;game.dispatchUnits([own.id],d);state.agresAboard=own.id;assert(run(()=>own.status==='scene',12000));frames(2);
game.agresKitAction('tab','action');
ok('44 : heure de fin affichée',()=>assert.match(tablet(),/jusqu’à 16:00|13:00 à 16:00/));
ok('42 : on peut quitter le dispositif',()=>assert.match(kit(),/data-agres="leave"/));
const at=[own.model.position.x,own.model.position.z];let away=false;
assert(run(()=>state.calls.some(c=>c.fromSurveillance===d.id),4000));const sick=state.calls.find(c=>c.fromSurveillance===d.id);
run(()=>{away||=['departing','enroute'].includes(own.status);return engines.some(e=>e.call===sick.id&&e.status==='scene');},8000);
ok('45 : le VSAV du dispositif prend la victime sans reprendre la route',()=>{assert.equal(own.call,sick.id);assert.equal(own.status,'scene');assert(!away);assert.deepEqual([own.model.position.x,own.model.position.z],at);assert.equal(engines.filter(e=>e.kind==='VSAV'&&e.call===sick.id).length,1);});
own.call=null;own.status='ready';own.patientAssigned=false;own.path=null;sick.status='closed';d.status='closed';
if(own.crew){const {releaseCrew}=await import('../dist/crew.js');releaseCrew(state,own);}

// Brancard et équipage affiché, joueur descendu de l'engin.
const c={id:950,type:'SUAP',catalogId:'sap-malaise-travail',name:'Malaise sur le lieu de travail',setting:'sidewalk',scene:'patient',requires:'VSAV',casualties:'single',severity:0,at:state.minute,status:'waiting',duration:20,progress:0,allowComplications:false};
state.calls.push(c);game.onCall(c);state.agresAboard=null;assert(!game.dispatchUnits([own.id],c));state.agresAboard=own.id;assert(run(()=>own.status==='scene',12000));game.agresAction('alight');c.reconComplete=true;c.reconLaunched=true;frames(2);
const drawn=()=>{let n=0;const walk=o=>{if(!o.visible)return;if(own.crewIds.includes(o.userData.personId)){n++;return;}o.children.forEach(walk);};walk(own.model.parent);return n;};
const show=(p,walking)=>{own.patientAssigned=true;own.patientTransportRequired=true;own.patientWalking=walking;own.patientProgress=p;c.patients[0].assignedTo=own.id;frames(2);};
state.paused=true;
ok('50 : trois pompiers au VSAV, joueur compris, quand la victime marche',()=>{for(const p of[.55,.7,.85]){show(p,true);assert.equal(drawn(),3,'à '+p);}});
ok('36 : le brancard se prend au VSAV, vide, avant la victime',()=>{
 const s=own.stretcherModel,rear=()=>Math.hypot(s.position.x-own.model.position.x,s.position.z-own.model.position.z);
 show(.35,false);assert(!s.visible,'encore dans le VSAV');assert.equal(drawn(),3);show(.41,false);assert(s.visible&&!s.userData.patient.visible,'sorti vide');const goal=c.actionPoint||c.target,gap=()=>Math.hypot(s.position.x-goal[0],s.position.z-goal[1]),out=gap();show(.495,false);assert(gap()<out&&gap()<1,`apporté vers la victime : ${out.toFixed(1)} puis ${gap().toFixed(1)} m`);assert(!s.userData.patient.visible);show(.55,false);assert(s.userData.patient.visible,'victime installée');});
ok('42 : retour après « Quitter le dispositif »',()=>{Object.assign(d,{status:'active',leftBy:[]});d.surveillance.ended=false;own.patientAssigned=false;c.status='closed';own.call=d.id;own.status='scene';game.agresAction('leave');assert.equal(own.call,null);assert.equal(own.status,'reconditioning');assert.deepEqual(d.leftBy,[own.id]);});
ok('51 : le chef d’agrès du VSAV fait ouvrir la porte par le VSR arrivé sur place',()=>{
 const door={...c,id:951,status:'active',accessClosed:true,accessTask:null,reconComplete:true,patients:[]};state.calls.push(door);own.call=door.id;own.status='scene';
 if(game.agresKitState().tab!=='action')game.agresKitAction('tab','action');game.renderRolePanel();assert.match(kit(),/data-agres="access" disabled/,'sans engin d’ouverture, pas de bouton trompeur');game.agresAction('access');assert(!door.accessTask);
 const vsr=engines.find(e=>['VSR','VTU'].includes(e.kind)&&!e.external),kept={call:vsr.call,status:vsr.status,crew:vsr.crew};Object.assign(vsr,{call:door.id,status:'scene',crew:3});game.renderRolePanel();
 assert(kit().includes(`Faire ouvrir la porte par ${vsr.id}`));game.agresAction('access');assert.equal(door.accessTask?.unit,vsr.id);Object.assign(vsr,kept);door.status='closed';});
process.exit(process.exitCode||0);
