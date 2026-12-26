import * as T from 'three';

// Feux de détresse : quatre clignotants orange aux angles de l'engin, créés au premier allumage.
export const HAZARD_PERIOD=760;
export const hazardLit=now=>now%HAZARD_PERIOD<HAZARD_PERIOD*.55;
const box=new T.Box3(),center=new T.Vector3(),size=new T.Vector3(),origin=new T.Vector3(),direction=new T.Vector3();

function lamp(model,x,y,z,side,forward){
 const material=new T.MeshStandardMaterial({color:'#d9660a',emissive:'#ff6a00',emissiveIntensity:0,roughness:.3});
 const lens=new T.Mesh(new T.BoxGeometry(.2,.13,.07),material);lens.name='Feu de détresse';lens.position.set(x,y,z);model.add(lens);
 const glow=new T.Mesh(new T.CircleGeometry(.19,18),new T.MeshBasicMaterial({color:'#ff7a00',transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide}));
 glow.position.set(x+side*.02,y,z+forward*.05);glow.visible=false;model.add(glow);
 return {lens,glow};
}
// La face arrière se lit sur la carrosserie : les modèles n'ont pas tous le même repère de longueur.
function rearFace(model,x,y,length){
 const solids=[];model.traverse(m=>{if(m.isMesh&&m.visible&&m.material?.isMeshStandardMaterial)solids.push(m);});
 model.updateWorldMatrix(true,true);
 origin.set(x,y,-length).applyMatrix4(model.matrixWorld);direction.set(0,0,1).transformDirection(model.matrixWorld);
 const hit=new T.Raycaster(origin,direction,0,length).intersectObjects(solids,false)[0];
 return hit?hit.distance-length-.03:-length/2-.02;
}
function install(model){
 const lamps=[],length=model.userData.length||6;
 for(const head of model.userData.headlights||[]){
  head.geometry.computeBoundingBox();head.updateMatrix();box.copy(head.geometry.boundingBox).applyMatrix4(head.matrix);box.getCenter(center);box.getSize(size);
  const side=Math.sign(center.x)||1,x=center.x+side*Math.min(.12,size.x*.3),y=center.y-size.y/2-.09;
  lamps.push(lamp(model,x,y,box.max.z,side,1),model.userData.hazardRear?lamp(model,side*model.userData.hazardRear.x,model.userData.hazardRear.y,model.userData.hazardRear.z,side,-1):lamp(model,x,y,rearFace(model,x,y,length),side,-1));
 }
 return lamps;
}
export function updateHazardLamps(model,on,now){
 let lamps=model.userData.hazardLamps;
 if(!on&&!lamps)return;
 lamps??=model.userData.hazardLamps=install(model);
 const lit=on&&hazardLit(now);
 for(const {lens,glow} of lamps){lens.visible=on;lens.material.emissiveIntensity=lit?1.8:0;glow.visible=lit;}
}
