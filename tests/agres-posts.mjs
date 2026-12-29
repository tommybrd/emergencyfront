import assert from 'node:assert/strict';
import './game-environment.mjs';
let clock=0;Object.defineProperty(performance,'now',{value:()=>clock,configurable:true});
let later=0;const realNow=Date.now;Date.now=()=>realNow()+later;
let seed=29;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const game=await import('../dist/scene.js');
const {chooseRole,rolePicker,postIds,manyPosts,nextPosts,markPost,loadRole,saveRole,ANY_ENGINE,MANY,agresChoices}=await import('../dist/player-role.js');
const {serviceOf}=await import('../dist/services.js');
const {state,engines,police,agresAction,agresKitAction,agresBody}=game;
const html=id=>document.getElementById(id).innerHTML,frames=(n,test=()=>false)=>{for(let i=0;i<n&&!test();i++){clock+=50;globalThis.frame(clock);}};
const run=(n,test=()=>false)=>{for(let i=0;i<n&&!test();i++)game.advanceSimulation(.25);return test();};
const quiet=()=>{state.policePlan=[];state.surveillancePlan=[];state.specialistPlan={at:Infinity,key:'x'};state.nextMaintenanceAt=Infinity;for(const c of state.calls)c.status='closed';state.incoming=[];state.schedule=[];state.next=0;state.shiftEnd=1e9;state.paused=false;state.minute=Math.max(state.minute,600);};
const own=()=>[...engines,...police.units].find(e=>e.id===state.playerEngine);
// Le choix : liste, anciens réglages relus, un seul engin ou les deux SMUR gardent leur jeu.
{
 const fire=agresChoices(engines).map(e=>e.id),store={v:null,getItem(){return this.v;},setItem(k,v){this.v=v;}};
 assert.deepEqual(postIds(ANY_ENGINE,engines),fire);assert.deepEqual(postIds('SMUR',engines),['SMUR 1','SMUR 2']);assert.deepEqual(postIds('GN 1',engines),['GN 1']);assert.deepEqual(postIds(['VSAV 1','inconnu','BAC 1'],engines),['VSAV 1','BAC 1']);
 saveRole('agres',['VSAV 1','SMUR 1'],store);assert.deepEqual(loadRole(store).engine,['VSAV 1','SMUR 1']);
 const s={};chooseRole(s,'agres',['VSAV 1']);assert.equal(s.agresChoice,'VSAV 1');assert.equal(manyPosts(s),null);chooseRole(s,'agres',['SMUR 1','SMUR 2']);assert.equal(s.agresChoice,'SMUR');
 chooseRole(s,'agres',['SMUR 1','Police 1']);assert.equal(s.agresChoice,MANY);assert.equal(s.playerEngine,'SMUR 1');chooseRole(s,'agres',['BAC 1','VSAV 1']);assert.equal(s.playerEngine,null);chooseRole(s,'salle',['VSAV 1','BAC 1']);assert.equal(s.agresPosts,null);
 const p=rolePicker('agres',engines,['VSAV 2','Police 1']);assert.equal(p.match(/name="playerPost"[^>]*checked/g).length,2);assert.equal(p.match(/data-posts-all=/g).length,3);
 chooseRole(s,'agres',['VSAV 1','SMUR 1','Police 1']);const units=[{id:'VSAV 1',kind:'VSAV'},{id:'SMUR 1',kind:'SAMU'},{id:'Police 1',kind:'POLICE'}],turns=[];for(let i=0;i<4;i++){const e=nextPosts(s,units)[0];turns.push(e.id);markPost(s,e.id);}assert.deepEqual(turns,['VSAV 1','SMUR 1','Police 1','VSAV 1'],'chacun son tour');
}
// Mélange : trois « Prochain départ » font passer le joueur du VSAV au SMUR puis à la patrouille.
quiet();for(let i=0;i<4;i++)game.advanceSimulation(.25);for(const e of engines)assert.equal(e.call??null,null,'flotte libre');
chooseRole(state,'agres',['VSAV 2','SMUR 2','BAC 1']);game.applyRoleView(true);frames(3);game.renderRolePanel();
assert.match(html('rolePanel'),/3 piquets armés/);for(const id of['VSAV 2','SMUR 2','BAC 1'])assert(html('rolePanel').includes(`>${id}</span>`));assert.equal(state.playerEngine,null);
const outfits=[],seen=[];
for(let n=0;n<3;n++){
 quiet();agresAction('next');assert(game.timeLapse.active(),'« Prochain départ » disponible : '+n);for(let i=0;i<6000&&game.timeLapse.active();i++){clock+=16;game.timeLapse.tick(clock);}
 assert(run(800,()=>own()?.call!=null),'un piquet part');const e=own(),c=state.calls.find(c=>c.id===e.call);seen.push(e.id);assert.equal(c.forPost,e.id);
 assert.equal(game.agresKitState().tab,'pager');frames(2);outfits.push(game.agresKitState().outfit);
 if(e.kind!=='POLICE'){const p=agresBody().position,d=Math.hypot(p[0]-e.model.position.x,p[1]-e.model.position.z);assert(d<80,`le personnage est près de ${e.id} (${d})`);}
 agresKitAction('go');frames(900,()=>agresBody().aboard===e.id);assert.equal(agresBody().aboard,e.id);
 assert(run(12000,()=>e.status==='scene'),e.id+' sur les lieux');
 // Pendant l'intervention, un autre piquet déclenché part sans le joueur.
 if(e.kind==='SAMU'){const other=engines.find(x=>x.id==='VSAV 2');if(other.status==='ready'&&other.call==null){const c2={id:930,type:'SUAP',catalogId:'sap-malaise-commerce',name:'Malaise',setting:'sidewalk',scene:'patient',requires:'VSAV',casualties:'single',severity:0,at:state.minute,status:'waiting',duration:12,progress:0,allowComplications:false};/* Les VSAV partent dans l'ordre 1, 2, 3, et l'appel peut tomber au sud : on immobilise les autres pour ne tester que le piquet armé. */const autres=engines.filter(x=>x.kind==='VSAV'&&x!==other&&x.status==='ready');for(const x of autres)x.status='maintenance';state.calls.push(c2);game.onCall(c2);run(400,()=>other.call===930);for(const x of autres)x.status='ready';assert.equal(other.call,930,'le second piquet armé est engagé');assert.equal(state.playerEngine,e.id);assert(run(2000,()=>other.status!=='departing'),'il part avec son équipage');}}
 if(e.kind!=='POLICE'){for(const x of state.calls)x.status='closed';game.returnEngine(e,true);for(let i=0;i<30000&&e.status!=='ready';i++)game.advanceSimulation(.25);assert.equal(e.status,'ready');run(4);if(e.kind==='VSAV')assert.equal(state.playerEngine,null,'libre au retour');}
}
assert.deepEqual(seen,['VSAV 2','SMUR 2','BAC 1']);assert.deepEqual(outfits.slice(1),['smur','bac']);
// Accident : avec un piquet pompiers, la patrouille ne passe pas devant lui deux fois de suite.
{
 quiet();run(4);chooseRole(state,'agres',['FPTSR','Police 1']);state.agresAboard=null;run(4);
 const c={id:931,type:'AVP',name:'Collision entre deux voitures',catalogId:'avp-collision',duration:4000,victimCount:1,allowComplications:false,status:'waiting',progress:0,at:state.minute};state.calls.push(c);game.onCall(c);
 // La désincarcération est tirée au sort : on l'impose pour que l'appel réclame toujours le FPTSR.
 c.extrication||={patient:0,progress:0,approach:0,packing:0,unitId:null,done:false};
 assert(run(2000,()=>state.playerEngine));assert.equal(state.playerEngine,'FPTSR','l’engin pompiers d’abord');
}
// Appel avancé pour le VSAV 3, mais plus assez de monde pour l'armer : l'autre piquet qui part à sa place emmène le joueur.
{
 quiet();for(const x of engines)if(x.call!=null&&!x.external)game.returnEngine(x,true);run(30000,()=>engines.every(x=>x.external||x.status==='ready'));for(const c of state.calls)c.status='closed';
 const leave=(id,c)=>{state.calls.push(c);assert.equal(game.dispatchUnits([id],c),null,id);};
 const fire=(id,more)=>({id,type:'INC',name:'Feu de cuisine',scene:'kitchen',setting:'building',duration:4000,allowComplications:false,status:'waiting',progress:0,at:state.minute,target:[-139,25],...more});
 const post=engines.find(x=>x.kind==='FPT'&&!x.external).id;
 chooseRole(state,'agres',['VSAV 3',post]);state.agresAboard=null;run(4);assert.equal(state.playerEngine,null);
 leave(post,fire(940,{forPost:'VSAV 3'}));assert.equal(state.playerEngine,post,'le piquet qui part emmène le joueur');
 // Le SMUR réservé est engagé plus tard par le Centre 15 : l'ambulance partie avant lui ne prend pas le joueur.
 chooseRole(state,'agres',['VSAV 3','SMUR 2']);state.agresAboard=null;run(4);
 leave('VSAV 3',fire(941,{type:'SUAP',name:'Malaise',scene:'patient',forPost:'SMUR 2'}));assert.equal(state.playerEngine,null,'la place au SMUR reste réservée');
}
console.log('PASS mes piquets : choix multiple, tour de rôle VSAV / SMUR / BAC, personnage replacé, autres piquets avec leur équipage');
