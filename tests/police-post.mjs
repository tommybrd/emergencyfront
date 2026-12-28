import assert from 'node:assert/strict';
import './game-environment.mjs';
let clock=0;Object.defineProperty(performance,'now',{value:()=>clock,configurable:true});
let later=0;const realNow=Date.now;Date.now=()=>realNow()+later;
let seed=17;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const game=await import('../dist/scene.js');
const {chooseRole,rolePicker,playerRuns}=await import('../dist/player-role.js');
const {policeNext}=await import('../dist/police-post.js');
const {securityPending,POLICE_MISSIONS,policeMissionCall}=await import('../dist/police-missions.js');
const {policeArea}=await import('../dist/police.js');
const {state,engines,police,agresAction,agresKitAction,agresBody}=game;
const html=id=>document.getElementById(id).innerHTML,frames=(n,test=()=>false)=>{for(let i=0;i<n&&!test();i++){clock+=50;globalThis.frame(clock);}};
const run=(n,test)=>{for(let i=0;i<n&&!test();i++)game.advanceSimulation(.25);return test();};
const open=tab=>{if(game.agresKitState().tab!==tab)agresKitAction('tab',tab);else agresKitAction('');};
const quiet=()=>{state.policePlan=[];state.surveillancePlan=[];state.specialistPlan={at:Infinity,key:'x'};state.nextMaintenanceAt=Infinity;for(const c of state.calls)c.status='closed';state.incoming=[];state.schedule=[];state.next=0;state.shiftEnd=1e9;};
{const p=rolePicker('agres',engines,'BAC 1');assert(/title="BAC 1 · anti-criminalité"><input[^>]*value="BAC 1" checked/.test(p));assert(!/value="Police 1" checked/.test(p));assert(p.includes('GN 1 · Gendarmerie'));assert(!p.includes('municipale'));}
function start(id){
 quiet();game.advanceSimulation(.25);chooseRole(state,'agres',id);game.applyRoleView(true);const own=police.units.find(v=>v.id===state.playerEngine);assert(own&&!own.requested,'patrouille permanente');frames(3);
 assert.equal(agresBody().aboard,own.id,'la garde commence à bord');assert(playerRuns(state,own));
 game.renderRolePanel();assert.match(html('rolePanel'),/Chef de bord/);assert.match(html('rolePanel'),/En patrouille/);assert.match(html('rolePanel'),/CENTRE 17/);return own;
}
const moved=v=>{const a=v.model.position.clone();run(80,()=>false);return a.distanceTo(v.model.position);};
const arrive=(own,c)=>{assert(run(200,()=>own.call===c.id),own.id+' envoyée');assert.equal(game.agresKitState().tab,'pager');agresKitAction('go');assert(run(12000,()=>own.status==='scene'),own.id+' sur les lieux');run(1,()=>false);};
const add=c=>{Object.assign(c,{id:c.id,status:'waiting',progress:0,at:state.minute});state.calls.push(c);game.onCall(c);return c;};
const step=(own,c,key,label)=>{later+=20000;open('action');assert.match(html('agresKit'),new RegExp(`data-agres="police:${key}"[^>]*>${label}`));later+=20000;agresAction('police:'+key);};
const tell=(own,c,key,title)=>{later+=20000;open('action');assert.doesNotMatch(html('agresKit'),new RegExp('police:'+key),'pas dans Action');open('radio');assert.match(html('agresKit'),new RegExp(`data-kit-pick[^>]*><span>${title}</span></button></div>`),title+' sur la radio, sans croix');agresAction('police:'+key);};
// Accident en ville : la patrouille du joueur part seule du commissariat au 17, dans l'ordre voulu par le joueur.
{
 const own=start('Police 1');assert.equal(own.force,'PN');assert.equal(game.agresKitState().outfit,'police');assert(moved(own)>5,'la patrouille roule');
 const c=add({id:701,type:'AVP',name:'Collision entre deux voitures',catalogId:'avp-collision',duration:4000,victimCount:1,allowComplications:false});assert.equal(policeArea(c),'city');
 arrive(own,c);assert.equal(own.officers.filter(p=>p.visible).length,1,'le joueur remplace un des deux policiers');
 agresAction('alight');assert.equal(agresBody().aboard,null);frames(2);assert(agresBody().visible);
 assert.equal(policeNext(c),'zone');step(own,c,'zone','Sécuriser la zone');game.renderRolePanel();assert.match(html('rolePanel'),/Zone sécurisée/);assert(run(4000,()=>policeNext(c)==='crowd'));
 step(own,c,'crowd','Écarter les curieux');assert(run(4000,()=>policeNext(c)==='breath'));assert(c.policeAccident.crowd);
 step(own,c,'breath','Dépister le conducteur');assert(run(4000,()=>policeNext(c)==='report'));assert(['positive','negative'].includes(c.policeAccident.breath));
 open('radio');assert.match(html('agresKit'),/CENTRE 17/);tell(own,c,'report','Compte rendu');assert.match(c.radio.at(-1).transmission,/^Centre 17, ici Police 1/);assert.match(c.radio.at(-1).message,/dépistage/);
 step(own,c,'quit','Reprendre la patrouille');assert.equal(own.call,null);assert.equal(own.status,'patrol');
 run(120,()=>false);assert(own.controlWaiting?.includes('chef de bord à bord'),'la voiture attend le joueur');assert(own.model.visible!==false);assert(!police.units.some(v=>v.call===c.id),'aucune autre patrouille à sa place');
 agresAction('board');frames(600,()=>!!agresBody().aboard);assert.equal(agresBody().aboard,own.id);assert(moved(own)>3,'la patrouille reprend');
}
// Rixe : les secours attendent la sécurisation ordonnée par le joueur ; sans ordre, l'équipage la fait seul.
{
 const own=start('Police 1'),c=add({...policeMissionCall(POLICE_MISSIONS.find(m=>m.id==='pol-rixe'),state.minute),id:702});
 // Coincée en route, la voiture est replacée plus loin et garde sa mission.
 assert(run(200,()=>own.call===c.id));own.model.visible=false;own.path=null;own.respawnAt=state.minute;assert(run(400,()=>own.model.visible),'voiture replacée');assert.equal(own.call,c.id,'mission gardée après un blocage');assert.equal(own.status,'enroute');
 arrive(own,c);
 run(40,()=>false);assert(securityPending(c),'zone non sécurisée sans ordre');step(own,c,'zone','Sécuriser la zone');assert(run(4000,()=>!securityPending(c)));assert.equal(c.security.securedBy,own.id);
 run(4,()=>false);assert(!c.security.opjRequested,'l’OPJ attend la demande');tell(own,c,'opj','Demande d’un OPJ');assert.match(c.radio.at(-1).message,/OPJ/);run(2,()=>false);assert(c.security.opjRequested);assert(police.units.some(v=>v.opj&&v.call===c.id));
}
{
 const own=start('Police 1'),c=add({...policeMissionCall(POLICE_MISSIONS.find(m=>m.id==='pol-agressif'),state.minute),id:703});arrive(own,c);assert(run(400,()=>!securityPending(c)),'sans ordre, l’équipage sécurise seul');assert(c.policePost.done.zone);
}
// Situation dégradée : la police nationale demande la BAC.
{
 const own=start('Police 1'),c=add({...policeMissionCall(POLICE_MISSIONS.find(m=>m.id==='pol-rixe'),state.minute),id:704});arrive(own,c);c.security.force='BAC';open('action');assert.match(html('agresKit'),/data-agres="police:zone" disabled/);
 tell(own,c,'bac','Demande de la BAC');assert(police.units.some(v=>v.force==='BAC'&&v.call===c.id));open('radio');assert.doesNotMatch(html('agresKit'),/Demande de la BAC/);
}
// BAC et gendarmerie : « Prochain départ » amène une mission de leur force et de leur zone.
for(const [id,outfit,check]of[['BAC 1','bac',c=>c.security],['GN 1','gendarme',c=>c.type==='AVP'&&policeArea(c)==='rural']]){
 const own=start(id);assert.equal(game.agresKitState().outfit,outfit);
 game.agresAction('next');assert(game.timeLapse.active(),id+' : prochain départ');for(let i=0;i<4000&&game.timeLapse.active();i++){clock+=16;game.timeLapse.tick(clock);}
 assert(run(400,()=>own.call!=null),id+' envoyée');const c=state.calls.find(c=>c.id===own.call);assert(check(c),id+' : mission adaptée');assert(run(12000,()=>own.status==='scene'),id+' sur les lieux');
}
// Changer de poste en cours de route ne bloque ni la patrouille ni les secours.
{const own=police.units.find(v=>v.id===state.playerEngine),c=state.calls.find(c=>c.id===own.call);chooseRole(state,null);run(400,()=>false);assert(own.model.position.y>=0);assert(!c||c.status);}
console.log('PASS poste Police : patrouille, gestes sur accident, zone sécurisée sur ordre, OPJ, BAC, gendarmerie et relais automatique');
