import * as T from 'three';
import {box,cylinder,ambulanceInterior} from './models.js';
// Modèles 3D au choix, par type d'engin. « origine » reste le modèle du jeu et ne demande aucun chargement.
export const VEHICLE_MODELS=Object.freeze({VSAV:Object.freeze({origine:'Valmont · cellule','vsav-master':'Renault Master · fourgon tôlé'})});
export const modelChoices=type=>VEHICLE_MODELS[type]||null;
export const normalizeModel=(type,value)=>value&&VEHICLE_MODELS[type]&&Object.hasOwn(VEHICLE_MODELS[type],value)?value:'origine';
const loaders={'vsav-master':()=>import('./vehicules/vsav-master.js')};
const ready=new Map(),failed=new Set();
// Charge seulement les modèles demandés. En cas d'échec réseau, l'engin garde le modèle d'origine.
export async function loadVehicleModels(rows){
 const wanted=[...new Set((rows||[]).map(r=>r?.model3d).filter(id=>loaders[id]&&!ready.has(id)))];
 await Promise.all(wanted.map(async id=>{try{ready.set(id,unpack((await loaders[id]()).default));}catch(error){failed.add(id);console.warn('Modèle indisponible : '+id,error);}}));
 return wanted.every(id=>ready.has(id));
}
export const modelReady=id=>ready.has(id);
export const modelSettled=id=>!loaders[id]||ready.has(id)||failed.has(id);
const bytes=text=>{const raw=atob(text),out=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);return out.buffer;};
function unpack(data){
 const position=new Int16Array(bytes(data.position)),normal=new Int8Array(bytes(data.normal)),color=new Uint8Array(bytes(data.color)),index=new Uint16Array(bytes(data.index)),palette=data.palette.map(c=>new T.Color(c));
 return {data,position,normal,color,index,palette,parts:new Map()};
}
// Géométrie d'une pièce, centrée sur « origin » ; partagée par tous les engins du même modèle.
function geometry(source,name,origin,tinted){
 const key=name+'|'+origin.join();if(source.parts.has(key))return source.parts.get(key);
 const [start,count]=source.data.parts[name],map=new Map(),p=[],n=[],c=[],index=[];
 for(let i=start;i<start+count;i++){const v=source.index[i];if(!map.has(v)){map.set(v,map.size);for(let k=0;k<3;k++){p.push(source.position[v*3+k]/source.data.scale-origin[k]);n.push(source.normal[v*3+k]/127);}source.palette[source.color[v]].toArray(c,c.length);}index.push(map.get(v));}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));if(tinted)g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(index);g.computeBoundingBox();g.computeBoundingSphere();
 source.parts.set(key,g);return g;
}
const middle=(source,name)=>{const [start,count]=source.data.parts[name],a=[1/0,1/0,1/0],b=[-1/0,-1/0,-1/0];for(let i=start;i<start+count;i++)for(let k=0;k<3;k++){const v=source.position[source.index[i]*3+k]/source.data.scale;a[k]=Math.min(a[k],v);b[k]=Math.max(b[k],v);}return a.map((v,k)=>(v+b[k])/2);};
let paint=null;
const paintwork=()=>{if(!paint){paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,side:T.DoubleSide});paint.userData.shared=true;}return paint;};
function part(parent,source,name,label,{origin=[0,0,0],material=null,marking=false}={}){
 const mesh=new T.Mesh(geometry(source,name,origin,!material),material||paintwork());mesh.name=label;mesh.castShadow=true;mesh.receiveShadow=true;if(marking)mesh.userData.marking=true;parent.add(mesh);return mesh;
}
const at=(mesh,origin)=>{mesh.position.set(...origin);return mesh;};
// Hauteur du sol des cours et remises au-dessus de l'origine des engins.
const LIFT=.1;
const blue=()=>new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:0,roughness:.2,side:T.DoubleSide});
// VSAV en fourgon tôlé : portes arrière articulées, intérieur et feux gérés comme sur la cellule d'origine.
export function importedVehicle(parent,id){
 const source=ready.get(id),{data}=source,g=new T.Group(),length=data.size[2],front=length/2,hinge=.885,rear=-2.72;g.name='VSAV · Renault Master';parent.add(g);
 part(g,source,'corps','Carrosserie Master');part(g,source,'marquage','Marquages Master',{marking:true});
 const wheels=data.wheels.map(([x,y,z,radius],i)=>{const rig=new T.Group();rig.name='Roue complète · pneu et jante';rig.position.set(x,y,z);rig.userData.wheelRadius=radius;g.add(rig);part(rig,source,'roue'+i,'Pneu et jante',{origin:[x,y,z]});return rig;});
 const headlights=['phareGauche','phareDroit'].map(name=>{const o=middle(source,name);return at(part(g,source,name,'Phare',{origin:o,material:new T.MeshStandardMaterial({color:'#a7b2b6',emissive:'#fff1b3',emissiveIntensity:0,roughness:.25,side:T.DoubleSide})}),o);});
 // Feux bleus : le montage d'origine du modèle, remplaçable par les choix de « Composer les CIS ».
 const lamps=prefix=>Object.keys(data.parts).filter(k=>k.startsWith(prefix)).map(name=>{const o=middle(source,name);return at(part(g,source,name,'Feu bleu',{origin:o,material:blue()}),o);});
 const frontBlue=lamps('feuAvant'),rearBlue=lamps('feuArriere'),bases=[part(g,source,'socleAvant','Embases des gyrophares'),part(g,source,'socleArriere','Rampe arrière')];
 ambulanceInterior(g,{x0:-.87,x1:.87,y0:.7,y1:2.33,back:rear+.22,depth:2.75});
 // Encadrement : ferme le jour entre la tôle et la cellule, visible portes ouvertes.
 const frame='#23292c';for(const side of[-1,1])box(g,.03,1.6,.2,frame,side*.878,1.47,rear+.2).name='Encadrement de porte';box(g,1.72,.07,.2,frame,0,2.35,rear+.2).name='Encadrement de porte';box(g,1.74,.13,.3,'#aeb4b4',0,.645,rear+.17).name='Seuil de chargement';
 const rearDoors=[1,-1].map(side=>{
  const name=side>0?'porteGauche':'porteDroite',origin=[side*hinge,1.48,rear],pivot=new T.Group();pivot.name='Porte arrière Master';pivot.position.set(...origin);g.add(pivot);
  part(pivot,source,name,'Battant arrière',{origin});part(pivot,source,name+'Marquage','Chevrons du battant',{origin,marking:true});
  const lining=box(pivot,hinge-.03,1.74,.05,'#edf0eb',-side*hinge/2,0,.11);lining.name='Garniture intérieure blanche';lining.rotation.x=.073;
  const joint=box(pivot,.012,1.76,.2,'#14191c',-side*(hinge-.006),0,.012);joint.name='Joint central';joint.rotation.x=.073;
  return{pivot,side};
 });
 const rearAmber=Array.from({length:8},(_,i)=>{const lamp=box(g,.13,.032,.03,new T.MeshStandardMaterial({color:'#dc971f',emissive:'#ffa415',emissiveIntensity:.03,roughness:.23}),-.539+i*.154,2.4,-2.72);lamp.userData.amberPart=true;return lamp;});
 for(const o of g.children)o.position.y+=LIFT;
 const light=new T.PointLight('#0754ff',0,15,2);light.position.set(0,2.9,.8);const ring=new T.Mesh(new T.RingGeometry(4,4.08,32),new T.MeshBasicMaterial({color:'#83d3e6',transparent:true,opacity:.65}));ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=light.visible=false;g.add(light,ring);
 g.userData={kind:'VSAV',bodyStyle:'renault-master-vsav',model3d:id,modelOrigin:'kive365-3dwarehouse',length,wheels,rollingWheels:true,headlights,beacons:[...frontBlue,...rearBlue],frontBlue,rearBlue,blueParts:[...frontBlue,...rearBlue,...bases],
  nativeBlue:{Front:{lamps:frontBlue,parts:[...frontBlue,bases[0]]},Rear:{lamps:rearBlue,parts:[...rearBlue,bases[1]]}},blueMounts:{Front:{y:2.46+LIFT,z:.75},Rear:{y:2.45+LIFT,z:-2.4}},
  rearAmber,amberMountY:2.4+LIFT,amberTop:2.46+LIFT,rearSurfaceZ:-2.665,rearDoors,identityAt:{x:1.108,y:1.05+LIFT,z:1.24,nameY:.768+LIFT},penetrationY:.94+LIFT,penetrationX:.42,penetrationOffset:-.105,
  platePositions:[[0,.42+LIFT,front+.02],[.44,.83+LIFT,-2.835]],light,ring};
 return g;
}
// La plaque arrière suit le battant gauche quand il s'ouvre.
export function mountImportedPlate(g){const plate=g.userData.registrationPlates?.[1],door=g.userData.rearDoors.find(d=>d.side>0).pivot;if(!plate)return;plate.position.sub(door.position);door.add(plate);}
