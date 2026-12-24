import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {vehicle} from '../dist/models.js';
import {locateIncident} from '../dist/incident-location.js';
import {reserveParking,parkingManeuversClear} from '../dist/parking.js';
import {footprint,overlaps} from '../dist/vehicle-spacing.js';
// Sur les lieux, les engins se garent près les uns des autres, sans se toucher ni s'enfermer.
const world=new T.Scene(),make=()=>[['VSAV',vehicle(world,'VSAV')],['FPT',vehicle(world,'FPT')],['SAMU',vehicle(world,'SAMU')],['POLICE',vehicle(world,'VLCG','#fff',{policeCar:true})]].map(([kind,model])=>({kind,model,parking:null}));
let total=0,count=0,started=performance.now();
for(let i=0;i<24;i++){
 const c={id:i,name:'Malaise',type:'SUAP',setting:['home','shop','street'][i%3]};locateIncident(c,()=>(i+.3)/24);
 const units=make();for(const e of units)e.parking=reserveParking(e,c,units,[]);
 const at=units.map(e=>({position:{x:e.parking.target[0],z:e.parking.target[1]},rotation:{y:e.parking.yaw},scale:e.model.scale,userData:e.model.userData,visible:true}));
 for(const [n,e]of units.entries()){
  for(const o of units.slice(n+1))assert(!overlaps(footprint(e.model,...e.parking.target,e.parking.yaw),footprint(o.model,...o.parking.target,o.parking.yaw)));
  assert(parkingManeuversClear(e.model,e.parking,at.filter((_,k)=>k!==n),true),`${e.kind} peut entrer et repartir (${c.address})`);
  const near=Math.min(...units.filter(o=>o!==e).map(o=>Math.hypot(o.parking.target[0]-e.parking.target[0],o.parking.target[1]-e.parking.target[1])));total+=near;count++;
 }
}
const mean=total/count;assert(mean<17,`écart moyen ${mean.toFixed(1)} m`);
console.log(`PASS stationnement serré : ${mean.toFixed(1)} m en moyenne entre voisins, chacun peut repartir (${Math.round((performance.now()-started)/96)} ms par place)`);
