// Blocages signalés en jeu : SMUR arrêté en travers devant une épave, escorte à contresens, carrefours voisins qui s'attendent.
import assert from 'node:assert/strict';
import {els} from './game-environment.mjs';
let seed=+(process.env.TEST_SEED||11);Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const S=await import('../dist/scene.js');const {state,engines,dispatchUnits,onCall,advanceSimulation,police}=S;
Object.assign(state,{paused:false,ended:false,allowRandom:false,schedule:[],policePlan:[],surveillancePlan:[],specialistPlan:{at:Infinity,key:'x'},nextMaintenanceAt:Infinity,minute:1020,role:'salle',sportDay:0,shiftEnd:1e9});
if(!process.env.TEST_SEED){
 const {joinsAhead}=await import('../dist/escort-convoy.js');
 assert(joinsAhead([[0,0],[20,0]],[20,0],[30,0],18),'rejoint devant, dans le même sens');
 assert(!joinsAhead([[40,0],[20,0]],[20,0],[30,0],18),'arrive face au VSAV');
 assert(!joinsAhead([[0,0],[0,90],[20,90],[20,0]],[20,0],[30,0],18),'détour trop long');
 // Deux carrefours voisins, chacun tenu par un engin qui attend l'autre.
 const {createTrafficControl}=await import('../dist/traffic-control.js');
 const car=(id,x,z,to)=>({id,status:'returning',segment:1,path:[[x,z],to],model:{position:{x,z},rotation:{y:Math.atan2(to[0]-x,to[1]-z)},scale:{x:1},userData:{length:6},visible:true}});
 const a=car('A',-19,-2,[60,-2]),b=car('B',45,2,[-40,2]),t=createTrafficControl([[0,0],[26,0]]);
 t.update([a,b],0);const [one,two]=['junction-0','junction-1'].map(k=>t.records.get(k));one.owner=a;two.owner=b;one.shared.clear();two.shared.clear();
 a.model.position.x=7.4;b.model.position.x=18.6;t.update([a,b],1);assert(one.owner===two.owner&&one.owner,'un seul engin tient les deux passages');
 // Débloquer : SMUR et police ont la même touche que les pompiers.
 const {canManualRecovery}=await import('../dist/traffic-recovery.js');const patrol=police.units.find(v=>!v.retired);
 state.role='caserne';for(let i=0;i<4000&&!patrol.path;i++)advanceSimulation(.25);state.role='salle';assert(patrol.path,'patrouille en route');patrol.trafficWaiting=true;patrol.model.visible=true;assert(canManualRecovery(patrol));
 const tap=key=>({target:{closest:s=>s===`[${key}]`?{dataset:{policeUnit:patrol.id,engine:'SMUR 1'}}:null}}),panel=els.get('vehiclePanel');
 els.get('fleet').onclick(tap('data-police-unit'));assert.match(panel.innerHTML,/data-unblock[^>]*aria-pressed="true"/);
 const from=patrol.model.position.clone();panel.onclick(tap('data-unblock'));const moved=from.distanceTo(patrol.model.position);assert(moved>0&&moved<=12.001&&!patrol.trafficWaiting,'patrouille replacée de quelques mètres');
 els.get('fleet').onclick(tap('data-engine'));assert.match(panel.innerHTML,/SMUR 1[\s\S]*data-unblock/);
}
// L'accident du 27/12 : VSR et VSAV 2 sur place, puis SMUR et VSAV Sud dans la même rue.
const c={id:907,type:'AVP',name:'Collision entre deux voitures',setting:'road',scene:'collision',requires:'VSAV',casualties:'multiple',severity:1,at:state.minute,status:'waiting',duration:20,progress:0,allowComplications:false};
state.calls.push(c);let found=false;for(let k=0;k<6000&&!found;k++){for(const key of['target','accessTarget','actionPoint','site'])delete c[key];onCall(c);found=Math.hypot(c.target[0]-109,c.target[1]+30)<4;}assert(found,'adresse retrouvée');
state.freeStaff=30;const team=['FPTSR','VSAV 2','SMUR 1','VSAV Sud'].map(id=>engines.find(e=>e.id===id));
assert.equal(dispatchUnits(['FPTSR','VSAV 2'],c),null);let sent=false,worst=0,who='';
for(let i=0;i<14000&&c.status!=='closed';i++){
 advanceSimulation(.25);if(!sent&&team[0].status==='scene'){sent=true;c.smurCalled=true;assert.equal(dispatchUnits(['SMUR 1'],c),null);state.freeStaff=30;assert.equal(dispatchUnits(['VSAV Sud'],c),null);}
 for(const e of team)if((e.blockedSeconds||0)>worst){worst=e.blockedSeconds;who=e.id;}
}
assert.equal(c.status,'closed');assert(worst<45,`${who} bloqué ${worst.toFixed(0)} s`);assert(!state.logs.some(l=>/blocage persistant/.test(l.message)),'aucun engin déplacé d’office');
console.log(`PASS accident à quatre engins : attente la plus longue ${worst.toFixed(0)} s, aucun retour ni transfert forcé`);
if(!process.env.TEST_SEED){const {spawnSync}=await import('node:child_process');for(const s of['23','83']){const r=spawnSync(process.execPath,[...process.execArgv,process.argv[1]],{env:{...process.env,TEST_SEED:s},encoding:'utf8'});assert.equal(r.status,0,`tirage ${s} : ${r.stderr}`);}}
