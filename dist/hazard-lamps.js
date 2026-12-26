import * as T from 'three';
import {lampGlow} from './rotary-beacons.js';

// Feux de détresse : ce sont les clignotants du véhicule lui-même qui s'allument, dans ses optiques.
// Aucun feu n'est ajouté à côté : sans clignotant dessiné, l'extrémité du phare ou du feu arrière clignote.
export const HAZARD_PERIOD=760;
export const hazardLit=now=>now%HAZARD_PERIOD<HAZARD_PERIOD*.55;
let lens=null;
const material=()=>lens??=Object.assign(new T.MeshBasicMaterial({color:'#ff8a0a',toneMapped:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-10}),{userData:{shared:true}});
const bounds=mesh=>{mesh.geometry.computeBoundingBox();return mesh.geometry.boundingBox;};
const centre=(model,mesh)=>model.worldToLocal(mesh.localToWorld(bounds(mesh).getCenter(new T.Vector3())));

// Bout avant ou arrière de l'optique : le halo s'y place, même si la pièce englobe un répétiteur de rétroviseur.
function tip(model,mesh,forward){
 const p=mesh.geometry.attributes.position,v=new T.Vector3(),points=[];for(let i=0;i<p.count;i++)points.push(model.worldToLocal(mesh.localToWorld(v.fromBufferAttribute(p,i))).clone());
 const edge=Math.max(...points.map(q=>q.z*forward)),near=points.filter(q=>q.z*forward>edge-.3);return near.reduce((s,q)=>s.add(q),new T.Vector3()).divideScalar(near.length);
}
// Même surface que la pièce d'origine, allumée par-dessus.
function overlay(mesh){const m=new T.Mesh(mesh.geometry,material());m.scale.setScalar(mesh.geometry.type==='BoxGeometry'?1.02:1);return m;}
// Tiers extérieur d'un phare ou d'un feu.
function outerThird(mesh,side){
 const b=bounds(mesh),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),m=new T.Mesh(new T.BoxGeometry(s.x*.34,s.y*1.02,s.z*1.04),material());m.position.set(c.x+side*s.x*.335,c.y,c.z);return m;
}
function install(model){
 model.updateWorldMatrix(true,true);const lamps=[],covered=new Set(),u=model.userData;
 const add=(parent,mesh,side,forward)=>{
  mesh.name='Clignotant allumé';mesh.visible=false;parent.add(mesh);mesh.updateWorldMatrix(true,false);covered.add(side+'|'+forward);
  const at=tip(model,mesh,forward),glow=lampGlow('#ff8a1a',.5);glow.position.set(at.x+side*.03,at.y,at.z+forward*.1);glow.visible=false;model.add(glow);lamps.push({mesh,glow});
 };
 const drawn=[];model.traverse(o=>{if(o.isMesh&&o.userData.indicator)drawn.push(o);});
 for(const mesh of drawn){const c=centre(model,mesh);add(mesh,overlay(mesh),Math.sign(c.x)||1,Math.sign(c.z)||1);}
 for(const head of u.headlights||[]){const side=Math.sign(centre(model,head).x)||1;if(!covered.has(side+'|1'))add(head,outerThird(head,side),side,1);}
 // À défaut de feu arrière dessiné, les deux modules extrêmes du balisage orange d'origine.
 const rear=(u.rearAmber||[]).filter(l=>l.parent).map(l=>({l,c:centre(model,l)})).sort((a,b)=>a.c.x-b.c.x);
 if(rear.length>1)for(const [side,{l}]of[[-1,rear[0]],[1,rear.at(-1)]])if(!covered.has(side+'|-1'))add(l,overlay(l),side,-1);
 return lamps;
}
export function updateHazardLamps(model,on,now){
 let lamps=model.userData.hazardLamps;
 if(!on&&!lamps)return;
 lamps??=model.userData.hazardLamps=install(model);
 const lit=!!on&&hazardLit(now);
 for(const {mesh,glow}of lamps)mesh.visible=glow.visible=lit;
}
