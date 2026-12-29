// Personne ne s'enfonce dans les dalles : cour, garages et parvis sont à leur vraie hauteur sous les pieds.
import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from 'three';
const S=await import('../dist/scene.js'),{person}=await import('../dist/models.js'),{updateCrowd}=await import('../dist/human-model.js');
let world=S.engines[0].model;while(world.parent)world=world.parent;world.updateMatrixWorld(true);
// Contrôle indépendant : un rayon vers le bas, sur le décor opaque seulement.
const solid=[];(function walk(o){if(!o.visible||o.userData.person||S.engines.some(e=>e.model===o))return;if(o.isMesh&&!o.material.transparent)solid.push(o);o.children.forEach(walk);})(world);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),real=(x,z)=>{ray.set(new T.Vector3(x,.5,z),down);return ray.intersectObjects(solid,false)[0]?.point.y??0;};
const bay=S.engines.find(e=>e.id==='EPA').home,worst=[];
for(let dz=0;dz<=30;dz+=3)for(const dx of[-7.5,0,1.7,12,20]){const x=bay[0]+dx,z=71+dz,gap=S.groundHeight(x,z)-real(x,z);if(Math.abs(gap)>.06)worst.push([x.toFixed(1),z,gap.toFixed(2)]);}
assert.deepEqual(worst,[],'écart entre le sol calculé et le sol dessiné');
assert(S.groundHeight(bay[0],92)>.3,'la cour est surélevée');assert.equal(S.groundHeight(2000,2000),0);
const walker=person(world,bay[0],92);walker.updateMatrixWorld(true);const camera=new T.PerspectiveCamera();camera.position.set(bay[0],8,100);updateCrowd(camera,true);world.updateMatrixWorld(true);
const feet=new T.Box3().setFromObject(walker).min.y;assert(Math.abs(feet-real(bay[0],92))<.03,'pieds au sol : '+feet.toFixed(3));
console.log('PASS hauteur du sol : pieds posés dans la cour et les garages');process.exit(0);
