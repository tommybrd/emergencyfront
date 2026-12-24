import assert from 'node:assert/strict';
import './game-environment.mjs';
const game=await import('../dist/scene.js');
const {state,engines,dispatchUnits,onCall,advanceSimulation}=game;
// Rue barrée près de l'intervention : un seul retour de sécurité, puis arrêt au plus près.
state.paused=false;state.ended=false;state.allowRandom=false;
const e=engines.find(x=>x.kind==='FPT'&&!x.external&&!x.lightPump),wall=engines.filter(x=>['CCF','EPA','VPCE'].includes(x.kind)&&!x.external).slice(0,2);
const c={id:901,type:'INC',name:'Feu d’appartement',setting:'house',scene:'fire',requires:'FPT',casualties:'none',severity:1,at:state.minute,status:'waiting',duration:20,progress:0,allowComplications:false};
state.calls.push(c);onCall(c);state.freeStaff=14;dispatchUnits([e.id],c);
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
assert(Math.hypot(e.model.position.x-c.target[0],e.model.position.z-c.target[1])<=60);
console.log('PASS rue barrée : '+resets+' retour de sécurité puis arrêt au plus près');
