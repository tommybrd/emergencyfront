import assert from 'node:assert/strict';
import './game-environment.mjs';
import {POLICE_POSTS,POLICE_BAYS,policeGate,policeGround,policeYard,policeBuilding,toLocal} from '../dist/police-layout.js';
import {roads,block,nearestRoad} from '../dist/roads.js';
import {footprint,overlaps} from '../dist/vehicle-spacing.js';
let seed=57;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const before=block.buildings.length,game=await import('../dist/scene.js'),{state,police,district}=game;
// Trois terrains libres : ni bâtiment, ni chaussée, ni arbre, ni borne devant le portail.
assert.deepEqual(Object.keys(POLICE_POSTS),['PN','PM','GN']);assert.equal(block.buildings.length,before+3);
for(const [key,S]of Object.entries(POLICE_POSTS)){
 const own=policeBuilding(key),turned=Math.abs(Math.sin(S.yaw))>.5,lot={x:S.x,z:S.z,yaw:0,width:turned?S.P:S.L,length:turned?S.L:S.P};
 assert(block.buildings.some(b=>b.post===key));for(const b of block.buildings)if(!b.post)assert(!overlaps(lot,{x:b.x,z:b.z,yaw:0,width:b.w,length:b.d}),key+' : terrain libre');
 for(const r of roads)for(let i=0;i<=40;i++){const x=r.a[0]+(r.b[0]-r.a[0])*i/40,z=r.a[1]+(r.b[1]-r.a[1])*i/40;assert(policeYard(x,z,r.express?9:4.5)!==key,key+' : hors de la chaussée '+r.name);}
 assert(nearestRoad(policeGate(key)).distance<10,key+' : portail sur la rue');
 for(const [,slot]of S.autos)assert(slot>0);const [bx]=toLocal(S,own.x,own.z);assert(bx<0,'bâtiment à gauche, parking à droite');
}
district.root.updateMatrixWorld(true);for(const h of district.hydrants)assert(!policeGround(h.position.x,h.position.z,.3),'Aucune borne devant un portail');
district.root.traverse(o=>{if(o.userData.treeClearance)assert(!policeYard(o.position.x,o.position.z),'Aucun arbre sur le parking');});
// Chaque voiture à sa place, sans chevauchement ; une seule patrouille roule.
assert.deepEqual(Object.fromEntries(['PN','BAC','PM','GN'].map(f=>[f,police.units.filter(v=>v.force===f).length])),{PN:3,BAC:2,PM:2,GN:3});assert.equal(POLICE_BAYS.length,10);
for(const a of police.units)for(const b of police.units)if(a!==b)assert(!overlaps(footprint(a.model),footprint(b.model)),a.id+' / '+b.id);
state.schedule=[];state.policePlan=[];state.nextMaintenanceAt=Infinity;state.minute=14*60;const step=n=>{for(let i=0;i<n;i++){state.minute+=.25;game.tickEngines(.25);}};
step(200);assert.deepEqual(police.units.filter(v=>!v.parked).map(v=>v.id),['Police 1']);
// Aller et retour de chaque voiture : par le portail, sans traverser son bâtiment, puis à la même place.
let id=900;
for(const v of police.units.filter(v=>v.parked)){
 state.minute=Math.ceil(state.minute/1440)*1440+10*60;state.shiftEnd=1e9;
 const S=POLICE_POSTS[v.post],site=policeBuilding(v.post),c={id:++id,type:'SUAP',name:v.force==='GN'?'Collision sur la voie rapide':'Malaise sur la voie publique',setting:'sidewalk',at:state.minute,status:'waiting',duration:1e5,progress:0,allowComplications:false};if(v.force==='GN')Object.assign(c,{type:'AVP',target:[200,-220],setting:undefined});
 state.calls.push(c);game.onCall(c);if(!police.units.some(u=>u.call===c.id)){const r=police.request(state,c,v.force);assert(!r.error,v.id+' : '+r.error);}const unit=police.units.find(u=>u.call===c.id&&u.force===v.force);assert(unit?.home,'une voiture du parking');
 const safe=()=>{if(unit.model.visible===false)return;const p=unit.model.position,[x,z]=toLocal(S,p.x,p.z);assert(!overlaps(footprint(unit.model),{x:site.x,z:site.z,yaw:0,width:site.w,length:site.d}),unit.id+' : mur');for(const o of police.units)if(o!==unit&&o.parked)assert(!overlaps(footprint(unit.model),footprint(o.model)),unit.id+' touche '+o.id+' ('+unit.status+(unit.docking?' '+unit.docking.t.toFixed(2):'')+')');if(Math.abs(z-S.z0)<.4&&Math.abs(x)<S.L/2)assert(Math.abs(x-S.gx)<2.7,unit.id+' : passe par le portail '+x.toFixed(1));};
 for(let i=0;i<9000&&unit.status!=='scene';i++){step(1);safe();}assert.equal(unit.status,'scene',unit.id);
 c.status='closed';step(1);assert.equal(unit.status,'returning');for(let i=0;i<9000&&!unit.parked;i++){step(1);safe();}
 assert(unit.parked&&unit.status==='patrol'&&!unit.requested,unit.id+' garée');assert(Math.hypot(unit.model.position.x-unit.home.point[0],unit.model.position.z-unit.home.point[1])<.01&&unit.model.rotation.y===unit.home.yaw);
}
assert(!police.units.some(v=>v.retired),'aucune voiture de remplacement');
console.log('PASS postes de police : terrains libres, dix voitures à leur place, sorties et retours par le portail');
