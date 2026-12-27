import assert from 'node:assert/strict';
// Deux adresses rejouées : une piste étroite, où l'engin attendait sans fin, puis une rue où il trouve une place plus loin.
const wantedTarget=process.env.TEST_TARGET?.split(',').map(Number);
import './game-environment.mjs';
const game=await import('../dist/scene.js');
const {state,engines,dispatchUnits,onCall,advanceSimulation}=game;
// Rue barrée près de l'intervention : un seul retour de sécurité, puis arrêt au plus près.
state.paused=false;state.ended=false;state.allowRandom=false;
const e=engines.find(x=>x.kind==='FPT'&&!x.external&&!x.lightPump),wall=engines.filter(x=>['CCF','EPA','VPCE'].includes(x.kind)&&!x.external).slice(0,2);
const c={id:901,type:'INC',name:'Feu d’appartement',setting:'house',scene:'fire',requires:'FPT',casualties:'none',severity:1,at:state.minute,status:'waiting',duration:20,progress:0,allowComplications:false};
state.calls.push(c);onCall(c);
if(wantedTarget){let ok=false;for(let k=0;k<3000&&!ok;k++){for(const key of ['target','accessTarget','actionPoint','site'])delete c[key];onCall(c);ok=wantedTarget.every((v,i)=>Math.abs(c.target[i]-v)<1);}assert(ok,'adresse introuvable');}state.freeStaff=14;dispatchUnits([e.id],c);
let resets=0,last=null,steps=0;
for(;steps<20000&&e.status!=='scene';steps++){
 const p=e.model.position,near=e.status==='enroute'&&Math.hypot(p.x-c.target[0],p.z-c.target[1])<45;
 // Deux engins garés en travers, juste devant : la voie reste fermée.
 if(near&&!last){last=[p.x,p.z];const yaw=e.model.rotation.y;wall.forEach((w,i)=>{w.status='scene';w.path=null;w.model.visible=true;w.wall=[p.x+Math.sin(yaw)*(9+i*3),p.z+Math.cos(yaw)*(9+i*3),yaw+Math.PI/2];});}
 if(last)for(const w of wall){w.model.position.set(w.wall[0],.2,w.wall[1]);w.model.rotation.y=w.wall[2];}
 const before=e.status;advanceSimulation(.25);if(last&&before==='enroute'&&e.status==='departing')resets++;
}
assert.equal(e.status,'scene','l’engin finit par travailler au lieu de tourner en boucle');
assert(resets<=1,'un seul retour de sécurité au CIS, pas '+resets);
// Soit il s'arrête au plus près, soit il gagne une place de stationnement libre.
const near=Math.hypot(e.model.position.x-c.target[0],e.model.position.z-c.target[1]),slot=Math.hypot(e.model.position.x-e.parking.target[0],e.model.position.z-e.parking.target[1]);assert(near<=100&&slot<1,`arrêt à ${near.toFixed(0)} m`);
console.log('PASS rue barrée : '+resets+' retour de sécurité puis arrêt au plus près');
if(!wantedTarget){const {spawnSync}=await import('node:child_process');for(const target of ['47,-68','117,12']){const r=spawnSync(process.execPath,[...process.execArgv,process.argv[1]],{env:{...process.env,TEST_TARGET:target},encoding:'utf8'});assert.equal(r.status,0,target+' : '+r.stderr);}}
