import * as T from 'three';
// Modèles 3D importés, par type d'engin. « origine » est le modèle dessiné par le jeu : secours si un fichier manque.
export const VEHICLE_MODELS=Object.freeze({VSAV:Object.freeze({'vsav-master-alkis':'Renault Master VSAV · Alkis'})});
export const modelChoices=type=>VEHICLE_MODELS[type]||null;
// Sans choix du joueur, l'engin prend ce modèle.
const DEFAULT_MODELS=Object.freeze({VSAV:'vsav-master-alkis','POLICE-PN':'police-5008-alkis'});
export const normalizeModel=(type,value)=>value&&VEHICLE_MODELS[type]&&Object.hasOwn(VEHICLE_MODELS[type],value)?value:DEFAULT_MODELS[type]||'origine';
// Modèle d'un engin ou d'une ligne de « Composer les CIS » ; la cellule de premiers secours garde le sien.
export const modelFor=spec=>spec?.firstAid?'origine':normalizeModel(spec?.force?'POLICE-'+spec.force:spec?.type||spec?.kind,spec?.model3d);
const loaders={'police-5008-alkis':()=>import('./vehicules/police-5008-alkis.js'),'vsav-master-alkis':()=>import('./vehicules/vsav-master-alkis.js')};
const ready=new Map(),failed=new Set();
// Charge seulement les modèles demandés. En cas d'échec réseau, l'engin garde le modèle d'origine.
export async function loadVehicleModels(rows){
 const wanted=[...new Set((rows||[]).map(modelFor).filter(id=>loaders[id]&&!ready.has(id)))];
 await Promise.all(wanted.map(async id=>{try{ready.set(id,unpack((await loaders[id]()).default));}catch(error){failed.add(id);console.warn('Modèle indisponible : '+id,error);}}));
 return wanted.every(id=>ready.has(id));
}
export const modelReady=id=>ready.has(id);
export const modelSettled=id=>!loaders[id]||ready.has(id)||failed.has(id);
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
// LED d'une rampe : pastille claire éteinte, couleur franche allumée.
const led=color=>()=>new T.MeshStandardMaterial({vertexColors:true,emissive:color,emissiveIntensity:0,roughness:.35,side:T.DoubleSide});
// Capot bleu translucide au-dessus des LED.
let cover=null;
const tint=()=>{if(!cover){cover=new T.MeshStandardMaterial({color:'#1546d8',transparent:true,opacity:.5,roughness:.12,depthWrite:false,side:T.DoubleSide});cover.userData.shared=true;}return cover;};
// Fiche de montage de chaque modèle. Fidèle à l'original : aucun feu absent du modèle n'est ajouté.
// Modèle d'Alkis : livrée en image, cellule et brancard du modèle, trois feux orange au centre de la rampe arrière.
const SPECS={'vsav-master-alkis':{
 name:'VSAV · Renault Master (Alkis)',bodyStyle:'renault-master-alkis',origin:'alkis-urgencesmods',hinge:.927,rear:-2.645,
 door:{y:1.63},lamp:led('#0a3cff'),amberLamp:led('#ff6a00'),covers:{Front:'capotAvant',Rear:'capotArriere'},
 interior(g){
  const group=new T.Group(),source=ready.get('vsav-master-alkis');group.name='Intérieur cellule sanitaire';g.add(group);
  part(group,source,'cellule','Cellule aménagée').castShadow=false;const cot=part(group,source,'brancard','Brancard dans la cellule');cot.castShadow=false;g.userData.cot=cot;
  g.userData.interior=group;group.visible=false;
 },
 blueMounts:{Front:{y:2.62,z:.52},Rear:{y:2.62,z:-2.2}},amberMountY:2.62,amberTop:2.68,rearSurfaceZ:-2.7,
 identity:{x:1.045,y:1,z:-.74,scale:.62,nameY:1,nameZ:-1.06,nameScale:.66},plates:[.42,.44,.83,-2.73],
}};
// Pièces communes aux véhicules importés.
const rollers=(g,source)=>source.data.wheels.map(([x,y,z,radius])=>{const rig=new T.Group();rig.name='Roue complète · pneu et jante';rig.position.set(x,y,z);rig.userData.wheelRadius=radius;g.add(rig);part(rig,source,'roue','Pneu et jante').rotation.y=x>0?0:Math.PI;return rig;});
const headlamps=(g,source)=>['phareGauche','phareDroit'].map(name=>{const o=middle(source,name);return at(part(g,source,name,'Phare',{origin:o,material:new T.MeshStandardMaterial({color:'#a7b2b6',emissive:'#fff1b3',emissiveIntensity:0,roughness:.25,side:T.DoubleSide})}),o);});
const lampsOf=(g,source,prefix,label,build)=>Object.keys(source.data.parts).filter(k=>k.startsWith(prefix)).map(name=>{const o=middle(source,name);return at(part(g,source,name,label,{origin:o,material:build(),tinted:true}),o);});
const cap=(g,source,name)=>{const m=part(g,source,name,'Capot de rampe',{material:tint()});m.castShadow=false;return m;};
const windows=(g,source)=>{const m=part(g,source,'vitres','Vitres',{material:glazing()});m.castShadow=m.receiveShadow=false;};
// Peugeot 5008 de la Police nationale : rampe de toit à LED bleues, cinq modules orange tournés vers l'arrière, deux feux bleus dans la calandre.
export function importedPolice(parent){
 const id='police-5008-alkis',source=ready.get(id),g=new T.Group(),[,,length]=source.data.size,front=length/2;g.name='Peugeot 5008 · Police nationale';parent.add(g);
 part(g,source,'corps','Carrosserie 5008');part(g,source,'marquage','Livrée Police nationale',{material:skin(source)});windows(g,source);
 const wheels=rollers(g,source),headlights=headlamps(g,source),blue=led('#0a3cff'),roof=lampsOf(g,source,'feuAvant','Feu bleu',blue),grille=lampsOf(g,source,'calandre','Feu de calandre',blue),rearAmber=lampsOf(g,source,'orange','Balisage orange',led('#ff6a00')),beacons=[...roof,...grille],bar=[part(g,source,'socleAvant','Rampe de toit'),cap(g,source,'capotAvant')];
 for(const l of rearAmber){l.userData.amberPart=true;l.userData.halo=[.42,.3,-.1];}roof.forEach(l=>l.userData.halo=[.5,.38,l.position.z>-.35?.16:-.12]);for(const l of grille)l.userData.halo=[.4,.32,.1];
 for(const name of Object.keys(source.data.parts).filter(k=>/^(cligno|signature)/.test(k)))part(g,source,name,name.startsWith('signature')?'Signature lumineuse':'Clignotant').userData.indicator=true;
 const light=new T.PointLight('#0754ff',0,15,2);light.position.set(0,2.3,-.35);const ring=new T.Mesh(new T.RingGeometry(3,3.08,32),new T.MeshBasicMaterial({color:'#83d3e6',transparent:true,opacity:.65}));ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=light.visible=false;g.add(light,ring);
 g.userData={kind:'VLCG',bodyStyle:'peugeot-5008',modelOrigin:'alkis-urgencesmods',length,wheels,rollingWheels:true,headlights,beacons,frontBlue:beacons,rearBlue:[],blueParts:[...beacons,...bar],nativeBlue:{Front:{lamps:beacons,parts:[...beacons,...bar]},Rear:{lamps:[],parts:[]}},blueMounts:{Front:{y:1.68,z:-.35},Rear:{y:1.68,z:-1.5}},
  rearAmber,amberMountY:1.68,amberTop:1.7,rearSurfaceZ:-front+.2,penetrationLights:[],noPenetrationLights:true,platePositions:[[0,.55,front+.01],[0,.6,-front+.08]],light,ring};
 return g;
}
// VSAV importé : portes arrière articulées, intérieur et feux gérés comme sur la cellule d'origine.
export function importedVehicle(parent,id){
 const source=ready.get(id),spec=SPECS[id],{data}=source,g=new T.Group(),length=data.size[2],front=length/2,{hinge,rear,door}=spec;g.name=spec.name;parent.add(g);
 const painted={marking:true,material:skin(source)};
 part(g,source,'corps','Carrosserie Master');part(g,source,'marquage','Marquages Master',painted);
 windows(g,source);
 const wheels=rollers(g,source),headlights=headlamps(g,source);
 // Feux bleus : le montage d'origine du modèle, remplaçable par les choix de « Composer les CIS ».
 const frontBlue=lampsOf(g,source,'feuAvant','Feu bleu',spec.lamp),rearBlue=lampsOf(g,source,'feuArriere','Feu bleu',spec.lamp),rearAmber=lampsOf(g,source,'orange','Balisage orange',spec.amberLamp),base=(name,label,zone)=>[part(g,source,name,label),cap(g,source,spec.covers[zone])],bases={Front:base('socleAvant','Embases des gyrophares','Front'),Rear:base('socleArriere','Rampe arrière','Rear')};
 for(const l of [...frontBlue,...rearBlue])l.userData.glowWidth=l.position.z>0?.7:1.15;for(const name of Object.keys(data.parts).filter(k=>k.startsWith('cligno')))part(g,source,name,'Clignotant').userData.indicator=true;
 for(const lamp of rearAmber)lamp.userData.amberPart=true;
 spec.interior(g);const {interior,cot}=g.userData;
 const rearDoors=[1,-1].map(side=>{
  const name=side>0?'porteGauche':'porteDroite',origin=[side*hinge,door.y,rear],pivot=new T.Group();pivot.name='Porte arrière Master';pivot.position.set(...origin);g.add(pivot);
  part(pivot,source,name,'Battant arrière',{origin});part(pivot,source,name+'Marquage','Chevrons du battant',{...painted,origin});
  return{pivot,side};
 });
 for(const o of g.children)o.position.y+=LIFT;
 const light=new T.PointLight('#0754ff',0,15,2);light.position.set(0,2.9,.8);const ring=new T.Mesh(new T.RingGeometry(4,4.08,32),new T.MeshBasicMaterial({color:'#83d3e6',transparent:true,opacity:.65}));ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=light.visible=false;g.add(light,ring);
 const lift=m=>({...m,y:m.y+LIFT}),[py,rx,ry,rz]=spec.plates;
 g.userData={kind:'VSAV',bodyStyle:spec.bodyStyle,model3d:id,modelOrigin:spec.origin,length,wheels,rollingWheels:true,headlights,beacons:[...frontBlue,...rearBlue],frontBlue,rearBlue,blueParts:[...frontBlue,...rearBlue,...bases.Front,...bases.Rear],
  nativeBlue:{Front:{lamps:frontBlue,parts:[...frontBlue,...bases.Front]},Rear:{lamps:rearBlue,parts:[...rearBlue,...bases.Rear]}},blueMounts:{Front:lift(spec.blueMounts.Front),Rear:lift(spec.blueMounts.Rear)},
  rearAmber,amberMountY:spec.amberMountY+LIFT,amberTop:spec.amberTop+LIFT,rearSurfaceZ:spec.rearSurfaceZ,rearDoors,interior,cot,identityAt:{...lift(spec.identity),nameY:spec.identity.nameY+LIFT},penetrationLights:[],noPenetrationLights:true,
  platePositions:[[0,py+LIFT,front+.02],[rx,ry+LIFT,rz]],light,ring};
 return g;
}
// Intérieur détaillé : dessiné seulement portes ouvertes, et sans son brancard quand l'équipage l'a sorti.
export function showInterior(model,opening,cotOut){const {interior,cot}=model.userData;if(interior)interior.visible=opening>0;if(cot)cot.visible=!cotOut;}
// La plaque arrière suit le battant gauche quand il s'ouvre.
export function mountImportedPlate(g){const plate=g.userData.registrationPlates?.[1],door=g.userData.rearDoors.find(d=>d.side>0).pivot;if(!plate)return;plate.position.sub(door.position);door.add(plate);}
