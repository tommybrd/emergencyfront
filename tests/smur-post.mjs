import assert from 'node:assert/strict';
import './game-environment.mjs';
let clock=0;Object.defineProperty(performance,'now',{value:()=>clock,configurable:true});
let later=0;const realNow=Date.now;Date.now=()=>realNow()+later;
let seed=41;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const game=await import('../dist/scene.js');
const {chooseRole,rolePicker,callLead}=await import('../dist/player-role.js');
const {smurStep}=await import('../dist/smur-post.js');
const {state,engines,agresAction,agresKitAction,agresBody}=game;
const html=id=>document.getElementById(id).innerHTML,frames=(n,test=()=>false)=>{for(let i=0;i<n&&!test();i++){clock+=50;globalThis.frame(clock);}};
const quiet=()=>{state.policePlan=[];state.surveillancePlan=[];state.specialistPlan={at:Infinity,key:'x'};state.nextMaintenanceAt=Infinity;};
// Prise de poste : service puis véhicule.
{const p=rolePicker('agres',engines,'SMUR');for(const id of['SMUR 1','SMUR 2'])assert(new RegExp(`value="${id}" checked`).test(p),id+' coché');assert(!/value="VSAV 1" checked/.test(p));assert(/value="VSAV 1" checked/.test(rolePicker('agres',engines)));}
assert.equal(callLead({id:1},[{id:'SMUR 1',kind:'SAMU',call:1,status:'scene',sceneSince:1},{id:'VSAV 1',kind:'VSAV',call:1,status:'scene',sceneSince:5}]).id,'VSAV 1','les pompiers commandent l’intervention');
const open=tab=>{if(game.agresKitState().tab!==tab)agresKitAction('tab',tab);else agresKitAction('');};
const say=()=>{game.renderRolePanel();};
function play(id,choice){
 quiet();for(const c of state.calls)c.status='closed';state.incoming=[];state.schedule=[];state.next=0;state.paused=false;state.minute=Math.max(state.minute,600);
 chooseRole(state,'agres',id);state.agresAboard=null;const own=engines.find(e=>e.id===id);assert.equal(own.status,'ready');frames(2);
 say();assert.match(html('rolePanel'),/Médecin SMUR/);assert.match(html('rolePanel'),/SMUR · SAMU 41/);assert.match(html('rolePanel'),/Le Centre 15 vous engage/);assert.equal(game.agresKitState().outfit,'smur');
 agresAction('next');assert(game.timeLapse.active(),'« Prochain départ » disponible');let now=clock;for(let i=0;i<3000&&game.timeLapse.active();i++){clock+=16;game.timeLapse.tick(clock);}
 assert(own.call!=null,id+' engagé par la régulation');const c=state.calls.find(c=>c.id===own.call);assert(c.patients.every(p=>p.severe),'détresse vitale');
 // Victime accessible d'emblée : le sauvetage à l'échelle a son propre test.
 c.elevatedRescue=null;for(const p of c.patients){p.trapped=false;p.aerialRescue=false;}

 assert.equal(game.agresKitState().tab,'pager');agresKitAction('go');frames(400,()=>!!agresBody().aboard);assert.equal(agresBody().aboard,id);
 for(let i=0;i<9000&&own.status!=='scene';i++)game.advanceSimulation(.25);assert.equal(own.status,'scene','arrivé sur les lieux');
 for(let i=0;i<4000&&smurStep(own,c,engines)==='wait';i++)game.advanceSimulation(.25);assert.equal(smurStep(own,c,engines),'exam');
 open('action');assert.match(html('agresKit'),/data-agres="smur:exam"/);assert.doesNotMatch(html('agresKit'),/data-agres="(recon|bilan)"/,'ni reconnaissance ni bilan pompiers');say();assert.match(html('rolePanel'),/Examen de la victime/);
 const p=c.patients[0];for(let i=0;i<40;i++)game.advanceSimulation(.25);assert(!p.medicalProgress,'les soins attendent le médecin');
 agresAction('smur:exam');assert.equal(p.medicalUnit,id);for(let i=0;i<4000&&smurStep(own,c,engines)!=='care';i++)game.advanceSimulation(.25);assert.equal(smurStep(own,c,engines),'care');
 agresAction('smur:care');for(let i=0;i<4000&&smurStep(own,c,engines)==='work';i++)game.advanceSimulation(.25);assert(p.medicalComplete);
 if(p.evacuated)return {own,c,p};
 assert.equal(smurStep(own,c,engines),'report');later+=10000;open('action');assert.doesNotMatch(html('agresKit'),/smur:report/);open('radio');assert.match(html('agresKit'),/<span>Bilan médical</);agresAction('smur:report');open('radio');assert.doesNotMatch(html('agresKit'),/<span>Bilan médical</);assert.match(c.radio.at(-1).transmission,/^Centre 15, ici SMUR/);assert.equal(smurStep(own,c,engines),'choice');
 open('radio');assert.match(html('agresKit'),/CENTRE 15/);open('action');if(choice==='leave'){agresAction('alight');assert.equal(agresBody().aboard,null);}agresAction('smur:'+choice);
 return {own,c,p};
}
const home=(own,c)=>{for(let i=0;i<20000&&!(own.status==='ready'&&c.status==='closed');i++){game.advanceSimulation(.25);if(own.status==='transport'&&!agresBody().aboard){assert(own.escortVehicle);agresAction('board');frames(200,()=>!!agresBody().aboard);}}frames(2);assert.equal(own.status,'ready','de retour à l’hôpital');assert.equal(own.call,null);};
{const {own,c,p}=play('SMUR 1','escort');let escorted=false;for(let i=0;i<9000&&!escorted;i++){game.advanceSimulation(.25);escorted=!!own.escortVehicle;}assert(escorted,'le SMUR escorte le VSAV');home(own,c);assert(p.deliveredAt!=null);}
{const {own,c,p}=play('SMUR 1','leave');if(!p.evacuated){assert.notEqual(own.status,'scene','le SMUR repart');assert.equal(own.call,null);for(let i=0;i<40;i++)game.advanceSimulation(.25);assert.equal(own.status,'returning');assert.match(own.controlWaiting,/médecin à bord/);agresAction('board');frames(400,()=>!!agresBody().aboard);assert.equal(agresBody().aboard,'SMUR 1','le médecin remonte pour le retour');home(own,c);assert(p.deliveredAt!=null,'le VSAV emmène la victime');}}
{const {own,c,p}=play('SMUR 2','carry');let gone=false;for(let i=0;i<9000&&!gone;i++){game.advanceSimulation(.25);gone=p.evacuated;}assert(gone);home(own,c);assert(p.deliveredAt!=null);}
// Les deux véhicules sont au médecin : la régulation engage l'un puis l'autre.
{const used=[];for(let n=0;n<2;n++){quiet();for(const c of state.calls)c.status='closed';state.incoming=[];state.schedule=[];state.next=0;chooseRole(state,'agres','SMUR');state.agresAboard=null;frames(2);say();assert.match(html('rolePanel'),/SMUR 1 et 2/);
 agresAction('next');for(let i=0;i<3000&&game.timeLapse.active();i++){clock+=16;game.timeLapse.tick(clock);}
 const own=engines.find(e=>e.id===state.playerEngine);assert(own.call!=null,'le véhicule engagé est celui du médecin');used.push(own.id);agresKitAction('go');frames(400,()=>!!agresBody().aboard);assert.equal(agresBody().aboard,own.id);
 const c=state.calls.find(c=>c.id===own.call);for(let i=0;i<9000&&own.status!=='scene'&&own.call!=null;i++)game.advanceSimulation(.25);game.smurRegulation?.leave(own);c.status='closed';for(let i=0;i<20000&&own.status!=='ready';i++)game.advanceSimulation(.25);frames(2);assert.equal(own.status,'ready');}
 assert.notEqual(used[0],used[1],'SMUR 1 puis SMUR 2');}
// Appel annulé avant le départ : l'équipe déjà à l'hôpital n'attend pas le médecin.
{const own=engines.find(e=>e.id==='SMUR 1');chooseRole(state,'agres','SMUR 1');state.agresAboard=null;Object.assign(own,{status:'enroute',call:null,path:[[389,-141],[372,-141]],crew:3});game.returnEngine(own,true);assert.equal(own.status,'ready','disponible sans monter à bord');}
// Sans ordre, l'équipe poursuit seule.
{quiet();const own=engines.find(e=>e.id==='SMUR 1'),c={id:900,type:'SUAP',name:'Personne inconsciente',catalogId:'sap-inconscient',setting:'home',at:state.minute,status:'active',duration:400,progress:0,severity:1,allowComplications:false};
 chooseRole(state,'agres','SMUR 1');state.calls.push(c);game.onCall(c);Object.assign(own,{call:900,status:'scene',crew:3,path:null});state.agresAboard='SMUR 1';c.reconComplete=true;
 for(let i=0;i<60;i++)game.advanceSimulation(.25);assert.equal(smurStep(own,c,engines),'exam');for(let i=0;i<80;i++)game.advanceSimulation(.25);assert(c.patients[0].medicalProgress>0,'examen lancé sans le joueur');}
{const {smurSteps}=await import('../dist/smur-post.js');const p={severe:true,trapped:true},own={id:'SMUR 1',kind:'SAMU'};assert.equal(smurSteps(own,{id:1,reconComplete:true,patients:[p]},[own])[0].title,'Victime pas encore accessible');}
console.log('PASS poste SAMU : choix du service, bip, examen, soins, bilan au Centre 15, escorte, transport ou départ laissé au VSAV');
