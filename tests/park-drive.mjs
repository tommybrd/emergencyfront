import assert from 'node:assert/strict';
import './game-environment.mjs';
let clock=0;Object.defineProperty(performance,'now',{value:()=>clock,configurable:true});
let later=0;const realNow=Date.now;Date.now=()=>realNow()+later;
let seed=17;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const game=await import('../dist/scene.js');
const {chooseRole}=await import('../dist/player-role.js');
const {driveStep,parkedAt,PARK_REACH}=await import('../dist/park-drive.js');
const {overlaps,footprint}=await import('../dist/vehicle-spacing.js');
const {block}=await import('../dist/roads.js');
const {state,engines,police,agresAction,agresKitAction}=game;
const html=id=>document.getElementById(id).innerHTML,frames=(n,test=()=>false)=>{for(let i=0;i<n&&!test();i++){clock+=50;globalThis.frame(clock);}};
const run=(n,test)=>{for(let i=0;i<n&&!test();i++)game.advanceSimulation(.25);return test();};
const open=()=>{if(game.agresKitState().tab!=='action')agresKitAction('tab','action');else agresKitAction('');return html('agresKit');};
const quiet=()=>{state.policePlan=[];state.surveillancePlan=[];state.specialistPlan={at:Infinity,key:'x'};state.nextMaintenanceAt=Infinity;for(const c of state.calls)c.status='closed';state.incoming=[];state.schedule=[];state.next=0;state.shiftEnd=1e9;};
const add=c=>{Object.assign(c,{status:'waiting',progress:0,at:state.minute,allowComplications:false});state.calls.push(c);game.onCall(c);return c;};
const pose=e=>[e.model.position.x,e.model.position.z,e.model.rotation.y],gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const clean=e=>!block.buildings.some(b=>overlaps(footprint(e.model),{x:b.x,z:b.z,yaw:0,width:b.w,length:b.d}));
const press=(keys,n)=>{for(const k of keys)game.agresKey(k);frames(n);for(const k of keys)game.agresKey(k,false);};
const click=selector=>document.getElementById('vehiclePanel').onclick({target:{closest:s=>s===selector?{dataset:{}}:null}});
const heard=v=>game.policeSiren(v);
// Manœuvre : avance, recule et braque comme une voiture ; un obstacle ou la limite de la zone l'arrête.
{
 const T=await import('three'),model=new T.Group();model.userData.length=4.45;model.position.set(-1000,.2,-1000);const motion={},go=(keys,n,options)=>{let r;for(let i=0;i<n;i++)r=driveStep(model,motion,new Set(keys),.05,options)||r;return r;};
 go(['ArrowUp'],40);assert(model.position.z>-995&&Math.abs(model.position.x+1000)<.01,'marche avant dans l’axe');go([],20);const z=model.position.z;go(['ArrowLeft'],20);assert.equal(model.position.z,z,'braquer à l’arrêt ne déplace rien');
 go(['ArrowDown'],40);assert(model.position.z<z,'marche arrière');go([],20);const yaw=model.rotation.y;go(['ArrowUp','ArrowLeft'],30);assert(model.rotation.y>yaw+.2,'virage à gauche');
 model.position.set(-1000,.2,-1000);model.rotation.y=0;motion.speed=0;motion.steer=0;const wall=new T.Group();wall.userData.length=4.45;wall.position.set(-1000,.2,-990);assert.match(go(['ArrowUp'],200,{others:[wall]}),/Obstacle/);assert(!overlaps(footprint(model),footprint(wall)),'pas de contact');
 model.position.set(-1000,.2,-1000);motion.speed=0;assert.match(go(['ArrowUp'],600,{center:[-1000,-1000]}),/Trop loin/);assert(model.position.z+1000<=PARK_REACH+.5);
}
// Police 1 : la sirène se coupe en route et reste coupée, puis la voiture se gare aux flèches sur place.
{
 quiet();game.advanceSimulation(.25);chooseRole(state,'agres','Police 1');game.applyRoleView(true);const own=police.units.find(v=>v.id===state.playerEngine);frames(3);
 const c=add({id:801,type:'AVP',name:'Collision entre deux voitures',catalogId:'avp-collision',duration:4000,victimCount:1});assert(run(200,()=>own.call===c.id&&own.status==='enroute'));
 game.selectEngine(own);frames(2);assert(heard(own),'sirène au départ');click('[data-unit-siren]');assert(!heard(own),'coupée au bouton');run(20,()=>false);assert(!heard(own),'elle ne repart pas seule');assert(own.beacons!==false,'gyrophares conservés');
 click('[data-unit-siren]');assert(heard(own),'rallumée');click('[data-unit-siren]');assert(!heard(own));
 assert(run(12000,()=>own.status==='scene'));run(1,()=>false);
 assert.match(open(),/data-agres="park"[^>]*>Déplacer l’engin/);agresAction('park');assert.match(html('agresKit'),/Flèches[^]*Se garer ici/);assert.doesNotMatch(html('agresKit'),/data-agres="alight"/);
 const from=pose(own);press(['ArrowDown','ArrowLeft'],50);press(['ArrowUp'],25);const to=pose(own);assert(gap(from,to)>.5||Math.abs(from[2]-to[2])>.05,'la voiture bouge');assert(clean(own));frames(20);assert(gap(pose(own),to)<1.5,'freinage court');
 const kept=pose(own);frames(10);assert(gap(pose(own),kept)<.001,'arrêt touches relâchées');agresAction('park');assert.deepEqual(own.parking.target,kept.slice(0,2));run(60,()=>false);assert(gap(pose(own),kept)<.01,'la place est gardée, même si un engin attend');
 press(['ArrowUp'],20);assert(gap(pose(own),kept)<.01,'sans manœuvre, les flèches ne déplacent plus l’engin');
 c.status='closed';assert(run(60,()=>own.status==='patrol'&&!!own.path));
}
// Pompiers : lance établie, l'engin reste en place ; sinon il se gare, et repart de sa nouvelle place.
{
 quiet();const own=engines.find(e=>e.kind==='VSAV'&&!e.external&&e.status==='ready');chooseRole(state,'agres',own.id);game.applyRoleView(true);frames(3);state.freeStaff=14;
 const c=add({id:802,type:'SUAP',name:'Malaise sur la voie publique',setting:'sidewalk',scene:'patient',requires:'VSAV',casualties:'single',severity:0,duration:4000});if(own.call!==c.id)game.dispatchUnits([own.id],c);agresKitAction('go');
 // Il vient à pied du dernier lieu d'intervention de la police, tiré au sort : jusqu'à la largeur de la ville.
 frames(4000,()=>!!game.agresBody().aboard);assert.equal(game.agresBody().aboard,own.id,'à bord avant le départ');assert(run(20000,()=>own.status==='scene'),JSON.stringify([own.id,own.status,own.controlWaiting,own.crew,own.boardingProgress,pose(own)]));
 const assigned=own.patientAssigned;own.patientAssigned=false;own.hydrant={};assert.match(open(),/data-agres="park"[^>]*disabled/);own.hydrant=null;assert.match(open(),/data-agres="park"/);
 agresAction('park');const from=pose(own);press(['ArrowDown'],40);press(['ArrowUp','ArrowRight'],30);assert(gap(from,pose(own))>.3||Math.abs(from[2]-own.model.rotation.y)>.03);assert(clean(own));
 const kept=pose(own);agresAction('alight');assert.equal(game.agresBody().aboard,null);assert.deepEqual(own.sceneParking.target,pose(own).slice(0,2),'descendre valide la place');assert(gap(kept,pose(own))<1);
 own.patientAssigned=assigned;const exit=parkedAt(own.model);assert(gap(exit.exit,exit.target)<30);
 agresAction('board');frames(600,()=>!!game.agresBody().aboard);own.patientAssigned=false;const at=pose(own);game.returnEngine(own);assert(run(4000,()=>!!own.path),'retour engagé');assert(gap(own.path[0],at)<.5,'il repart de là où il est garé');assert(run(4000,()=>gap(pose(own),at)>25),'il sort de sa place');
}
console.log('PASS sirène coupée au bouton, engin garé aux flèches : obstacles, limite, place gardée et départ');
