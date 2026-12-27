import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {vehicle} from '../dist/models.js';
import {rollWheels} from '../dist/wheel-motion.js';
import {person,medicalResponder} from '../dist/models.js';
import {updateWalkers} from '../dist/walk-animation.js';
for(const [kind,options]of[['VSAV',{}],['VSAV',{ambulanceModel:'master'}],['VSAV',{ambulanceModel:'man'}],['CCF',{}],['FPT',{}],['VLCG',{}],['VLI',{}],['EPA',{}],['PC',{}],['VPCE',{}]]){
 const model=vehicle(new T.Scene(),kind,undefined,options),wheel=model.userData.wheels[0],r=wheel.userData.wheelRadius;
 assert(wheel.isGroup&&wheel.children.length>=4,'tyre, hub and details rotate together');const detail=wheel.children.find(m=>Math.hypot(m.position.y,m.position.z)>.01);assert(detail);
 model.updateMatrixWorld(true);const before=detail.getWorldPosition(new T.Vector3());rollWheels(model,r*.4);model.updateMatrixWorld(true);assert(Math.abs(wheel.rotation.x-.4)<1e-8);assert(detail.getWorldPosition(new T.Vector3()).distanceTo(before)>.001);
 const angle=wheel.rotation.x;rollWheels(model,0);assert.equal(wheel.rotation.x,angle);rollWheels(model,-r*.4);assert(Math.abs(wheel.rotation.x)<1e-8);model.scale.setScalar(.5);rollWheels(model,r*.2);assert(Math.abs(wheel.rotation.x-.4)<1e-8);
}
// Marche : jambes et bras balancés depuis la hanche quand la personne avance, retour au repos à l'arrêt, bras posé respecté.
{const scene=new T.Scene(),walker=medicalResponder(scene,0,0),firefighter=person(scene,5,0,'',true),[leftLeg,rightLeg]=[walker.children[1],walker.children[2]],fixedArm=firefighter.children[4];fixedArm.rotation.x=-1;
 updateWalkers(.016);for(let i=0;i<20;i++){walker.position.z+=.05;firefighter.position.z+=.05;updateWalkers(.033);}
 assert(Math.abs(leftLeg.rotation.x)>.05&&Math.sign(leftLeg.rotation.x)===-Math.sign(rightLeg.rotation.x),'legs swing in opposition while walking');
 walker.updateMatrixWorld(true);const box=new T.Box3().setFromObject(leftLeg);assert(Math.abs(leftLeg.position.y-.9116)<.03&&box.max.y>.85&&box.max.y<1,'the leg pivots at the hip');
 assert.equal(fixedArm.rotation.x,-1,'a posed arm (hose, stretcher) is left alone');
 for(let i=0;i<40;i++)updateWalkers(.033);assert(Math.abs(leftLeg.rotation.x)<1e-6&&Math.abs(leftLeg.rotation.z)<1e-6,'back to rest when standing still');}
console.log('PASS wheel rigs: tyres/rims/bolts/treads move together, distance/radius rotation, stop, reverse and vehicle scale; walking legs and arms swing from hip and shoulder');
