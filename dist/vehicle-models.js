import * as T from 'three';
import {box,cylinder,ambulanceInterior} from './models.js';
// Modèles 3D au choix, par type d'engin. « origine » est le modèle dessiné par le jeu : aucun chargement, secours si un fichier manque.
export const VEHICLE_MODELS=Object.freeze({VSAV:Object.freeze({'vsav-master-alkis':'Renault Master VSAV · Alkis',origine:'Valmont · cellule','vsav-master':'Renault Master · fourgon tôlé','vsav-master-2019':'Renault Master 2019 · fourgon tôlé','vsav-sdis78':'Renault Master · cellule'})});
export const modelChoices=type=>VEHICLE_MODELS[type]||null;
// Sans choix du joueur, l'engin prend ce modèle.
const DEFAULT_MODELS=Object.freeze({VSAV:'vsav-master-alkis'});
export const normalizeModel=(type,value)=>value&&VEHICLE_MODELS[type]&&Object.hasOwn(VEHICLE_MODELS[type],value)?value:DEFAULT_MODELS[type]||'origine';
// Modèle d'un engin ou d'une ligne de « Composer les CIS » ; la cellule de premiers secours garde le sien.
export const modelFor=spec=>spec?.firstAid?'origine':normalizeModel(spec?.type||spec?.kind,spec?.model3d);
const loaders={'vsav-master':()=>import('./vehicules/vsav-master.js'),'vsav-master-2019':()=>import('./vehicules/vsav-master-2019.js'),'vsav-sdis78':()=>import('./vehicules/vsav-sdis78.js'),'vsav-master-alkis':()=>import('./vehicules/vsav-master-alkis.js'),'interieur-vsav':()=>import('./vehicules/interieur-vsav.js')};
// Pièces partagées à charger avec un modèle.
const needs={'vsav-sdis78':['interieur-vsav']};
const ready=new Map(),failed=new Set();
// Charge seulement les modèles demandés. En cas d'échec réseau, l'engin garde le modèle d'origine.
export async function loadVehicleModels(rows){
 const wanted=[...new Set((rows||[]).map(modelFor).filter(id=>loaders[id]).flatMap(id=>[id,...needs[id]||[]]).filter(id=>!ready.has(id)))];
 await Promise.all(wanted.map(async id=>{try{ready.set(id,unpack((await loaders[id]()).default));}catch(error){failed.add(id);console.warn('Modèle indisponible : '+id,error);}}));
 return wanted.every(id=>ready.has(id));
}
export const modelReady=id=>ready.has(id)&&(needs[id]||[]).every(n=>ready.has(n));
export const modelSettled=id=>!loaders[id]||[id,...needs[id]||[]].every(n=>ready.has(n)||failed.has(n));
const bytes=text=>{const raw=atob(text),out=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);return out.buffer;};
function unpack(data){
 const position=new Int16Array(bytes(data.position)),normal=new Int8Array(bytes(data.normal)),color=new Uint8Array(bytes(data.color)),index=new Uint16Array(bytes(data.index)),palette=data.palette.map(c=>new T.Color(c)),uv=data.uv?new Uint16Array(bytes(data.uv)):null;
 return {data,position,normal,color,index,palette,uv,skin:null,parts:new Map()};
}
// Géométrie d'une pièce, centrée sur « origin » ; partagée par tous les engins du même modèle.
function geometry(source,name,origin,tinted){
 const key=name+'|'+origin.join()+tinted;if(source.parts.has(key))return source.parts.get(key);
 const [start,count]=source.data.parts[name],map=new Map(),p=[],n=[],c=[],uv=[],index=[];
 for(let i=start;i<start+count;i++){const v=source.index[i];if(!map.has(v)){map.set(v,map.size);for(let k=0;k<3;k++){p.push(source.position[v*3+k]/source.data.scale-origin[k]);n.push(source.normal[v*3+k]/127);}source.palette[source.color[v]].toArray(c,c.length);if(source.uv)uv.push(source.uv[v*2]/32767,1-source.uv[v*2+1]/32767);}index.push(map.get(v));}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));if(tinted)g.setAttribute('color',new T.Float32BufferAttribute(c,3));if(source.uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeBoundingBox();g.computeBoundingSphere();
 source.parts.set(key,g);return g;
}
const middle=(source,name)=>{const [start,count]=source.data.parts[name],a=[1/0,1/0,1/0],b=[-1/0,-1/0,-1/0];for(let i=start;i<start+count;i++)for(let k=0;k<3;k++){const v=source.position[source.index[i]*3+k]/source.data.scale;a[k]=Math.min(a[k],v);b[k]=Math.max(b[k],v);}return a.map((v,k)=>(v+b[k])/2);};
let paint=null;
const paintwork=()=>{if(!paint){paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,side:T.DoubleSide});paint.userData.shared=true;}return paint;};
// Livrée en image, partagée par tous les engins du même modèle.
function skin(source){
 if(source.skin)return source.skin;const map=document.createElementNS?new T.TextureLoader().load(source.data.image):new T.Texture();map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=8;
 source.skin=new T.MeshStandardMaterial({map,roughness:.5,side:T.DoubleSide});source.skin.userData.shared=true;return source.skin;
}
let glass=null;
const glazing=()=>{if(!glass){glass=new T.MeshStandardMaterial({color:'#20282c',transparent:true,opacity:.5,roughness:.15,depthWrite:false,side:T.DoubleSide});glass.userData.shared=true;}return glass;};
function part(parent,source,name,label,{origin=[0,0,0],material=null,marking=false,tinted=!material}={}){
 const mesh=new T.Mesh(geometry(source,name,origin,tinted),material||paintwork());mesh.name=label;mesh.castShadow=true;mesh.receiveShadow=true;if(marking)mesh.userData.marking=true;parent.add(mesh);return mesh;
}
const at=(mesh,origin)=>{mesh.position.set(...origin);return mesh;};
// Hauteur du sol des cours et remises au-dessus de l'origine des engins.
const LIFT=.1;
const blue=()=>new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:0,roughness:.2,side:T.DoubleSide});
// Un module de rampe garde les couleurs du modèle éteint et rayonne en bleu allumé.
const litBlue=()=>new T.MeshStandardMaterial({vertexColors:true,emissive:'#0754ff',emissiveIntensity:0,roughness:.35,side:T.DoubleSide});
const amber=()=>new T.MeshStandardMaterial({color:'#e8850c',emissive:'#ff8a00',emissiveIntensity:.03,roughness:.3,side:T.DoubleSide});
const FRAME='#23292c',SILL='#aeb4b4';
// Fiche de montage de chaque modèle. Fidèle à l'original : aucun feu absent du modèle n'est ajouté ;
// la rampe orange reste possible par « Composer les CIS ».
const SPECS={
 'vsav-master':{
  name:'VSAV · Renault Master',bodyStyle:'renault-master-vsav',origin:'kive365-3dwarehouse',hinge:.885,rear:-2.72,
  door:{y:1.48,height:1.74,lean:.073,lining:.11,joint:true},lamp:blue,
  interior(g){
   ambulanceInterior(g,{x0:-.87,x1:.87,y0:.7,y1:2.33,back:this.rear+.22,depth:2.75});
   // Encadrement : ferme le jour entre la tôle et la cellule, visible portes ouvertes.
   for(const side of[-1,1])box(g,.03,1.6,.2,FRAME,side*.878,1.47,this.rear+.2).name='Encadrement de porte';box(g,1.72,.07,.2,FRAME,0,2.35,this.rear+.2).name='Encadrement de porte';box(g,1.74,.13,.3,SILL,0,.645,this.rear+.17).name='Seuil de chargement';
  },
  blueMounts:{Front:{y:2.46,z:.75},Rear:{y:2.45,z:-2.4}},amberMountY:2.4,amberTop:2.46,rearSurfaceZ:-2.665,
  identity:{x:1.108,y:1.05,z:1.24,nameY:.768},plates:[.42,.44,.83,-2.835],
 },
 'vsav-sdis78':{
  name:'VSAV · Renault Master cellule',bodyStyle:'renault-master-cellule',origin:'joachim-3dwarehouse',hinge:.967,rear:-2.8,
  door:{y:1.2525,height:1.9,lean:0,lining:.05,joint:false},lamp:litBlue,
  interior(g){
   const group=new T.Group(),source=ready.get('interieur-vsav');group.name='Intérieur cellule sanitaire';g.add(group);
   const put=(name,label)=>{const m=part(group,source,name,label);m.position.set(0,.45,-.92);m.castShadow=false;return m;};
   put('cellule','Cellule aménagée');g.userData.cot=put('brancard','Brancard dans la cellule');
   // Fond clair derrière les fenêtres de la cellule, cadre et seuil de chargement.
   for(const side of[-1,1])box(group,.02,1.9,3.55,'#dfe5e4',side*.985,1.32,-.95);box(group,1.97,1.86,.012,'#e6eae8',0,1.37,.924);
   box(group,1.97,.02,3.6,new T.MeshStandardMaterial({color:'#edf0eb',emissive:'#dfe4e0',emissiveIntensity:.45}),0,2.26,-.94).name='Plafond';box(group,1.97,.02,.2,SILL,0,.452,this.rear+.12);
   box(group,.8,.02,1.7,new T.MeshStandardMaterial({color:'#fffbe6',emissive:'#fff4cc',emissiveIntensity:.6}),0,2.235,-1.1).name='Plafonnier';
   box(group,1.93,.16,.12,SILL,0,.37,this.rear+.08).name='Seuil de chargement';
   g.userData.interior=group;group.visible=false;
  },
  blueMounts:{Front:{y:2.36,z:1.21},Rear:{y:2.4,z:-2.6}},amberMountY:2.36,amberTop:2.4,rearSurfaceZ:-2.8,
  identity:{x:1.046,y:1.62,z:.36,nameY:1.28,left:{z:.52,y:1.86,nameY:1.57,nameScale:.8}},plates:[.52,.5,.62,-2.83],
  pictograms:[[1,-1.31,1.63,1],[-1,-.955,1.85,.7]],bodyRed:'#c71712',hazardRear:{x:.83,y:.31,z:-2.89},
 },
};
// Modèle d'Alkis : livrée en image, cellule et brancard du modèle, trois feux orange au centre de la rampe arrière.
SPECS['vsav-master-alkis']={
 name:'VSAV · Renault Master (Alkis)',bodyStyle:'renault-master-alkis',origin:'alkis-urgencesmods',hinge:.927,rear:-2.645,
 door:{y:1.63},lamp:litBlue,amberLamp:()=>new T.MeshStandardMaterial({vertexColors:true,emissive:'#ff7a00',emissiveIntensity:0,roughness:.35,side:T.DoubleSide}),
 interior(g){
  const group=new T.Group(),source=ready.get('vsav-master-alkis');group.name='Intérieur cellule sanitaire';g.add(group);
  part(group,source,'cellule','Cellule aménagée').castShadow=false;const cot=part(group,source,'brancard','Brancard dans la cellule');cot.castShadow=false;g.userData.cot=cot;
  g.userData.interior=group;group.visible=false;
 },
 blueMounts:{Front:{y:2.62,z:.52},Rear:{y:2.62,z:-2.2}},amberMountY:2.62,amberTop:2.68,rearSurfaceZ:-2.7,
 identity:{x:1.045,y:1,z:-.74,scale:.62,nameY:1,nameZ:-1.06,nameScale:.66},plates:[.42,.44,.83,-2.73],
};
// Master 2019 : même cellule et mêmes portes que le fourgon, face avant et feux dessinés pour Valmont.
SPECS['vsav-master-2019']={...SPECS['vsav-master'],name:'VSAV · Renault Master 2019',bodyStyle:'renault-master-2019',origin:'kive365-3dwarehouse-valmont',grilleLamp:litBlue,amberMountY:2.515,rearSurfaceZ:-2.42,plates:[.5,.44,.83,-2.835],
 lettering:[['urgence','URGENCE',.95,.13,0,true],['pompiersGauche','SAPEURS-POMPIERS',1.75,.12,1],['pompiersDroit','SAPEURS-POMPIERS',1.75,.12,-1]]};
// Inscription dessinée par le jeu sur un support plaqué à la tôle ; « miroir » se lit dans un rétroviseur.
const letterings=new Map();
function letteringMaterial(text,w,h){
 if(letterings.has(text))return letterings.get(text);const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const x=c.getContext('2d');x.fillStyle='#ffffff';x.textAlign='center';x.textBaseline='middle';x.font=`700 ${Math.round(c.height*.92)}px Georgia, serif`;x.fillText(text,512,c.height*.52,1000);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;const m=new T.MeshStandardMaterial({map,transparent:true,roughness:.6,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});m.userData.shared=true;letterings.set(text,m);return m;
}
function lettering(g,source,[name,text,w,h,side,mirror]){
 const mesh=part(g,source,name,'Inscription '+text,{material:letteringMaterial(text,w,h)}),{position,uv}=mesh.geometry.attributes,b=mesh.geometry.boundingBox;mesh.castShadow=false;mesh.userData.liveryDecal=true;if(uv)return;
 const out=[];for(let i=0;i<position.count;i++){const u=side?(position.getZ(i)-b.min.z)/(b.max.z-b.min.z):(position.getX(i)-b.min.x)/(b.max.x-b.min.x);out.push(side>0||mirror?1-u:u,(position.getY(i)-b.min.y)/(b.max.y-b.min.y));}
 mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(out,2));
}
// Pictogramme « 18 / 112 » des flancs, dessiné par le jeu.
let pictogram=null;
function pictogramMaterial(){
 if(pictogram)return pictogram;const c=document.createElement('canvas');c.width=192;c.height=248;const x=c.getContext('2d');
 x.fillStyle='#d8231d';x.fillRect(0,0,192,248);x.fillStyle='#ffffff';x.fillRect(8,8,176,232);x.fillStyle='#d8231d';x.fillRect(14,14,164,220);x.strokeStyle=x.fillStyle='#ffffff';x.font='bold 58px Arial, sans-serif';x.textAlign='left';x.fillText('18',20,66);x.textAlign='right';x.fillText('112',174,226);
 if(x.beginPath){x.lineWidth=20;x.lineCap='round';x.beginPath();x.moveTo(48,176);for(const [a,b]of[[56,150],[72,124],[102,103],[146,92]])x.lineTo(a,b);x.stroke();x.lineWidth=34;x.beginPath();x.moveTo(42,178);x.lineTo(56,190);x.moveTo(142,88);x.lineTo(156,102);x.stroke();}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;pictogram=new T.MeshStandardMaterial({map,roughness:.6});pictogram.userData.shared=true;return pictogram;
}
// VSAV importé : portes arrière articulées, intérieur et feux gérés comme sur la cellule d'origine.
export function importedVehicle(parent,id){
 const source=ready.get(id),spec=SPECS[id],{data}=source,g=new T.Group(),length=data.size[2],front=length/2,{hinge,rear,door}=spec;g.name=spec.name;parent.add(g);
 const painted=data.image?{marking:true,material:skin(source)}:{marking:true};
 part(g,source,'corps','Carrosserie Master');part(g,source,'marquage','Marquages Master',painted);
 if(data.parts.vitres){const m=part(g,source,'vitres','Vitres',{material:glazing()});m.castShadow=m.receiveShadow=false;}
 const wheels=data.wheels.map(([x,y,z,radius],i)=>{const rig=new T.Group();rig.name='Roue complète · pneu et jante';rig.position.set(x,y,z);rig.userData.wheelRadius=radius;g.add(rig);if(data.parts['roue'+i])part(rig,source,'roue'+i,'Pneu et jante',{origin:[x,y,z]});else part(rig,source,'roue','Pneu et jante').rotation.y=x>0?0:Math.PI;return rig;});
 const headlights=['phareGauche','phareDroit'].map(name=>{const o=middle(source,name);return at(part(g,source,name,'Phare',{origin:o,material:new T.MeshStandardMaterial({color:'#a7b2b6',emissive:'#fff1b3',emissiveIntensity:0,roughness:.25,side:T.DoubleSide})}),o);});
 // Feux bleus : le montage d'origine du modèle, remplaçable par les choix de « Composer les CIS ».
 const lamps=(prefix,label='Feu bleu',build=spec.lamp)=>Object.keys(data.parts).filter(k=>k.startsWith(prefix)).map(name=>{const o=middle(source,name),material=build();return at(part(g,source,name,label,{origin:o,material,tinted:material.vertexColors}),o);});
 const frontBlue=lamps('feuAvant'),rearBlue=lamps('feuArriere'),penetrationLights=lamps('calandre','Feu de pénétration',spec.grilleLamp),rearAmber=lamps('orange','Balisage orange',spec.amberLamp||amber),bases=[part(g,source,'socleAvant','Embases des gyrophares'),part(g,source,'socleArriere','Rampe arrière')];
 if(data.parts.socleOrange)part(g,source,'socleOrange','Rampe orange').userData.amberPart=true;for(const lamp of rearAmber)lamp.userData.amberPart=true;
 for(const text of spec.lettering||[])lettering(g,source,text);
 spec.interior(g);const {interior,cot}=g.userData;
 const rearDoors=[1,-1].map(side=>{
  const name=side>0?'porteGauche':'porteDroite',origin=[side*hinge,door.y,rear],pivot=new T.Group();pivot.name='Porte arrière Master';pivot.position.set(...origin);g.add(pivot);
  part(pivot,source,name,'Battant arrière',{origin});part(pivot,source,name+'Marquage','Chevrons du battant',{...painted,origin});
  if(door.height){const lining=box(pivot,hinge-.03,door.height,.05,'#edf0eb',-side*hinge/2,0,door.lining);lining.name='Garniture intérieure blanche';lining.rotation.x=door.lean;}
  if(door.joint){const joint=box(pivot,.012,1.76,.2,'#14191c',-side*(hinge-.006),0,.012);joint.name='Joint central';joint.rotation.x=door.lean;}
  return{pivot,side};
 });
 for(const [side,z,y,scale]of spec.pictograms||[]){const m=new T.Mesh(new T.PlaneGeometry(.31*scale,.4*scale),pictogramMaterial());m.name='Pictogramme 18 / 112';m.position.set(side*1.05,y,z);m.rotation.y=side*Math.PI/2;m.userData.liveryDecal=true;g.add(m);}
 for(const o of g.children)o.position.y+=LIFT;
 const light=new T.PointLight('#0754ff',0,15,2);light.position.set(0,2.9,.8);const ring=new T.Mesh(new T.RingGeometry(4,4.08,32),new T.MeshBasicMaterial({color:'#83d3e6',transparent:true,opacity:.65}));ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=light.visible=false;g.add(light,ring);
 const lift=m=>({...m,y:m.y+LIFT}),[py,rx,ry,rz]=spec.plates;
 g.userData={kind:'VSAV',bodyStyle:spec.bodyStyle,model3d:id,modelOrigin:spec.origin,length,wheels,rollingWheels:true,headlights,beacons:[...frontBlue,...rearBlue],frontBlue,rearBlue,blueParts:[...frontBlue,...rearBlue,...bases],
  nativeBlue:{Front:{lamps:frontBlue,parts:[...frontBlue,bases[0]]},Rear:{lamps:rearBlue,parts:[...rearBlue,bases[1]]}},blueMounts:{Front:lift(spec.blueMounts.Front),Rear:lift(spec.blueMounts.Rear)},
  rearAmber,amberMountY:spec.amberMountY+LIFT,amberTop:spec.amberTop+LIFT,rearSurfaceZ:spec.rearSurfaceZ,rearDoors,interior,cot,bodyRed:spec.bodyRed,hazardRear:spec.hazardRear,identityAt:{...lift(spec.identity),nameY:spec.identity.nameY+LIFT},penetrationLights,noPenetrationLights:!penetrationLights.length,
  platePositions:[[0,py+LIFT,front+.02],[rx,ry+LIFT,rz]],light,ring};
 return g;
}
// Intérieur détaillé : dessiné seulement portes ouvertes, et sans son brancard quand l'équipage l'a sorti.
export function showInterior(model,opening,cotOut){const {interior,cot}=model.userData;if(interior)interior.visible=opening>0;if(cot)cot.visible=!cotOut;}
// La plaque arrière suit le battant gauche quand il s'ouvre.
export function mountImportedPlate(g){const plate=g.userData.registrationPlates?.[1],door=g.userData.rearDoors.find(d=>d.side>0).pivot;if(!plate)return;plate.position.sub(door.position);door.add(plate);}
