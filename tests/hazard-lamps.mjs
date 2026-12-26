import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {fleet,medicalSupportFleet} from '../dist/sim.js';
import {vehicle} from '../dist/models.js';
import {loadVehicleModels} from '../dist/vehicle-models.js';
import {updateHazardLamps,HAZARD_PERIOD} from '../dist/hazard-lamps.js';
// Les feux de détresse s'allument dans les optiques du véhicule, jamais à côté.
await loadVehicleModels([{kind:'VSAV'}]);
const list=[...fleet,...medicalSupportFleet,{id:'Duster',kind:'VLCG',commandVehicle:'duster'},{id:'Police',kind:'POLICE',policeCar:true}],report=[];
for(const e of list){
 const g=vehicle(new T.Scene(),e.kind,undefined,e);let before=0;g.traverse(()=>before++);updateHazardLamps(g,false,0);let idle=0;g.traverse(()=>idle++);assert.equal(idle,before,'Rien de créé tant que les feux sont coupés');
 updateHazardLamps(g,true,0);g.updateMatrixWorld(true);const lamps=g.userData.hazardLamps;assert(lamps.length>=2,e.id);
 const places=new Set();for(const {mesh,glow}of lamps){assert(mesh.visible&&glow.visible,e.id);const b=new T.Box3().setFromObject(mesh),c=b.getCenter(new T.Vector3());places.add(Math.sign(c.x)+'|'+Math.sign(c.z));
  const host=mesh.parent;assert(host.isMesh);const optic=host.geometry.boundingBox.clone().applyMatrix4(host.matrixWorld).expandByScalar(.02);assert(optic.containsBox(b),e.id+' : le clignotant reste dans son optique');}
 assert(places.has('1|1')&&places.has('-1|1'),e.id+' avant');report.push(e.id+':'+places.size);
 updateHazardLamps(g,true,HAZARD_PERIOD*.8);assert(lamps.every(l=>!l.mesh.visible&&!l.glow.visible));updateHazardLamps(g,false,0);assert(lamps.every(l=>!l.mesh.visible));
}
console.log('PASS clignotants dans les optiques : '+report.join(' '));
