import * as T from 'three';
const FOURGON=Object.freeze({'fpt-midlum-francoisg':'Renault Midlum · François.G',origine:'Modèle dessiné du jeu'});
// Modèles 3D importés, par type d'engin. « origine » est le modèle dessiné par le jeu : secours si un fichier manque.
export const VEHICLE_MODELS=Object.freeze({VSAV:Object.freeze({'vsav-master-alkis':'Renault Master VSAV · Alkis'}),FPT:FOURGON,FPTSR:FOURGON,
 FPTL:Object.freeze({'fptl-d12-alkis':'Renault D12 · Alkis',origine:'Modèle dessiné du jeu'}),
 VSR:Object.freeze({'vsr-midlum-francoisg':'Renault Midlum · François.G',origine:'Modèle dessiné du jeu'}),
 CCF:Object.freeze({'ccfm-losol3d':'Renault Midlum · Losol3D',origine:'Modèle dessiné du jeu'}),
 EPA:Object.freeze({'epa-bspp-vmodding':'Renault D · VModding x ITXZ',origine:'Modèle dessiné du jeu'}),
 VTU:Object.freeze({'vtu-master-kwanon':'Renault Master · Kwanon',origine:'Modèle dessiné du jeu'}),
 VPL:Object.freeze({'vpl-sprinter-timlct':'Mercedes Sprinter · timlct',origine:'Modèle dessiné du jeu'}),
 PC:Object.freeze({'vpc-atego-ze45':'Mercedes Atego · ZE45_GaminG',origine:'Modèle dessiné du jeu'})});
export const modelChoices=type=>VEHICLE_MODELS[type]||null;
// Sans choix du joueur, l'engin prend ce modèle.
const DEFAULT_MODELS=Object.freeze({VSAV:'vsav-master-alkis','POLICE-PN':'police-5008-alkis','POLICE-PM':'scenic-skotaz','POLICE-BAC':'scenic-skotaz','POLICE-GN':'scenic-skotaz',VLCG:'vlcg-kangoo-ze45',VSR:'vsr-midlum-francoisg',FPT:'fpt-midlum-francoisg',FPTSR:'fpt-midlum-francoisg',CCF:'ccfm-losol3d',EPA:'epa-bspp-vmodding',FPTL:'fptl-d12-alkis','AR-SMUR':'ar-smur-timlct','VLM-SMUR':'vlm-ranger-kadowxy','VSAV-1':'vsav-tib-itxz',VTU:'vtu-master-kwanon',VPL:'vpl-sprinter-timlct',PC:'vpc-atego-ze45'});
export const normalizeModel=(type,value)=>value&&VEHICLE_MODELS[type]&&Object.hasOwn(VEHICLE_MODELS[type],value)?value:DEFAULT_MODELS[type]||'origine';
// Modèle d'un engin ou d'une ligne de « Composer les CIS » ; la cellule de premiers secours garde le sien.
// Le modèle de CCF est un CCFM : le léger et le 8 000 L gardent leur propre silhouette. Le fourgon léger (FPTL) et les deux véhicules du SMUR ont aussi le leur, comme le VSAV 1 du Centre, seul Master à cellule carrée.
const typeOf=spec=>spec?.force?'POLICE-'+spec.force:spec?.type||(spec?.kind==='CCF'&&(spec.lightForest||spec.longChassis||spec.tankCapacity>=8000)?'CCF-AUTRE':spec?.kind==='FPT'&&spec.lightPump?'FPTL':spec?.kind==='SAMU'?(spec.medicalAmbulance?'AR-SMUR':'VLM-SMUR'):spec?.kind==='VSAV'&&spec.id==='VSAV 1'&&!spec.localVolunteer?'VSAV-1':spec?.kind);
export const modelFor=spec=>spec?.firstAid?'origine':normalizeModel(typeOf(spec),spec?.model3d);
const loaders={'scenic-skotaz':()=>import('./vehicules/scenic-skotaz.js'),'vsav-tib-itxz':()=>import('./vehicules/vsav-tib-itxz.js'),'vtu-master-kwanon':()=>import('./vehicules/vtu-master-kwanon.js'),'vpl-sprinter-timlct':()=>import('./vehicules/vpl-sprinter-timlct.js'),'vpc-atego-ze45':()=>import('./vehicules/vpc-atego-ze45.js'),'vlm-ranger-kadowxy':()=>import('./vehicules/vlm-ranger-kadowxy.js'),'fptl-d12-alkis':()=>import('./vehicules/fptl-d12-alkis.js'),'ar-smur-timlct':()=>import('./vehicules/ar-smur-timlct.js'),'fpt-midlum-francoisg':()=>import('./vehicules/fpt-midlum-francoisg.js'),'vlcg-kangoo-ze45':()=>import('./vehicules/vlcg-kangoo-ze45.js'),'vsr-midlum-francoisg':()=>import('./vehicules/vsr-midlum-francoisg.js'),'ccfm-losol3d':()=>import('./vehicules/ccfm-losol3d.js'),'epa-bspp-vmodding':()=>import('./vehicules/epa-bspp-vmodding.js'),'police-5008-alkis':()=>import('./vehicules/police-5008-alkis.js'),'vsav-master-alkis':()=>import('./vehicules/vsav-master-alkis.js')};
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
// Vitres opaques : les cabines n'ont plus d'intérieur (tools/vehicules/alleger.mjs), rien ne doit se voir au travers.
const glazing=()=>{if(!glass){glass=new T.MeshStandardMaterial({color:'#141a1d',roughness:.15,side:T.DoubleSide});glass.userData.shared=true;}return glass;};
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
const tint=()=>{if(!cover){cover=new T.MeshStandardMaterial({color:'#1546d8',transparent:true,opacity:.5,roughness:.12,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});cover.userData.shared=true;}return cover;};
let clear=null;
const clearCover=()=>{if(!clear){clear=new T.MeshStandardMaterial({color:'#dfe8ec',transparent:true,opacity:.16,roughness:.08,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});clear.userData.shared=true;}return clear;};
// Petits feux de calandre, posés seulement sur les modèles qui n'en ont pas (demande du 26/12/2026) : boîtier noir et bloc de LED, un de chaque côté du logo.
const grilleLamps=(g,[x,y,z])=>[1,-1].map(side=>{
 const place=o=>{o.position.set(side*x,y+LIFT,z);g.add(o);return o;};
 place(new T.Mesh(new T.BoxGeometry(.15,.056,.03),new T.MeshStandardMaterial({color:'#101315',roughness:.6}))).name='Boîtier de feu de calandre';
 const lamp=place(new T.Mesh(new T.BoxGeometry(.124,.034,.012),new T.MeshStandardMaterial({color:'#1a3f8f',emissive:'#0a3cff',emissiveIntensity:0,roughness:.3})));lamp.position.z+=.018;lamp.name='Feu de calandre ajouté';lamp.userData.halo=[.36,.24,.05];return lamp;
});
// Fiche de montage de chaque modèle. Fidèle à l'original : hors calandre, aucun feu absent du modèle n'est ajouté.
// Modèle d'Alkis : livrée en image, cellule et brancard du modèle, trois feux orange au centre de la rampe arrière.
const SPECS={'vsav-master-alkis':{
 name:'VSAV · Renault Master (Alkis)',bodyStyle:'renault-master-alkis',grille:[.3,.8,2.985],origin:'alkis-urgencesmods',hinge:.927,rear:-2.645,
 door:{y:1.63},lamp:led('#0a3cff'),amberLamp:led('#ff6a00'),covers:{Front:'capotAvant',Rear:'capotArriere'},
 interior(g){
  const group=new T.Group(),source=ready.get('vsav-master-alkis');group.name='Intérieur cellule sanitaire';g.add(group);
  part(group,source,'cellule','Cellule aménagée').castShadow=false;const cot=part(group,source,'brancard','Brancard dans la cellule');cot.castShadow=false;g.userData.cot=cot;
  g.userData.interior=group;group.visible=false;
 },
 blueMounts:{Front:{y:2.62,z:.52},Rear:{y:2.62,z:-2.2}},amberMountY:2.62,amberTop:2.68,rearSurfaceZ:-2.7,
 identity:{x:1.045,y:1,z:-.74,scale:.62,nameY:1,nameZ:-1.06,nameScale:.66},plates:[.42,.44,.83,-2.73],
},
// Ambulance de réanimation du SMUR : rampes à verre incolore, quatre feux bleus de cellule et deux de calandre d'origine.
'ar-smur-timlct':{
 name:'SMUR 2 · Renault Master (timlct)',kind:'SAMU',bodyStyle:'renault-master-smur',origin:'timlct-urgencesmods',hinge:1.05,rear:-2.98,
 door:{y:1.46},lamp:led('#0a3cff'),amberLamp:led('#ff6a00'),covers:{Front:'capotAvant',Rear:'capotArriere'},clearCovers:true,
 interior(g){const group=new T.Group();group.name='Intérieur cellule sanitaire';g.add(group);part(group,ready.get('ar-smur-timlct'),'cellule','Cellule aménagée').castShadow=false;g.userData.interior=group;group.visible=false;},
 blueMounts:{Front:{y:2.66,z:1.1},Rear:{y:2.66,z:-3.13}},amberMountY:2.6,amberTop:2.7,rearSurfaceZ:-3.24,plates:[.47,0,.62,-3.08],
},
// VSAV 1 du Centre : Master à cellule carrée, cabochons d'angle, rampe arrière bleue et orange, deux feux de calandre d'origine.
'vsav-tib-itxz':{
 name:'VSAV 1 · Renault Master à cellule (ITXZ)',bodyStyle:'renault-master-tib',origin:'itxz-urgencesmods',hinge:1.05,rear:-2.98,
 door:{y:1.42},lamp:led('#0a3cff'),amberLamp:led('#ff6a00'),covers:{Front:'capotAvant',Rear:'capotArriere'},
 interior(g){const group=new T.Group();group.name='Intérieur cellule sanitaire';g.add(group);part(group,ready.get('vsav-tib-itxz'),'cellule','Cellule aménagée').castShadow=false;const cot=part(group,ready.get('vsav-tib-itxz'),'brancard','Brancard dans la cellule');cot.castShadow=false;g.userData.cot=cot;g.userData.interior=group;group.visible=false;},
 blueMounts:{Front:{y:2.56,z:1.1},Rear:{y:2.66,z:-3.09}},amberMountY:2.52,amberTop:2.62,rearSurfaceZ:-3.08,
 identity:{x:1.06,y:1.02,z:1.5,scale:.5,nameY:.76,nameZ:1.5,nameScale:.6},plates:[.5,.48,.62,-3.02],
}};
// Pièces communes aux véhicules importés.
const rollers=(g,source)=>source.data.wheels.map(([x,y,z,radius,name='roue'])=>{const rig=new T.Group();rig.name='Roue complète · pneu et jante';rig.position.set(x,y,z);rig.userData.wheelRadius=radius;g.add(rig);part(rig,source,name,'Pneu et jante').rotation.y=x>0?0:Math.PI;return rig;});
const headlamps=(g,source)=>['phareGauche','phareDroit'].map(name=>{const o=middle(source,name);return at(part(g,source,name,'Phare',{origin:o,material:new T.MeshStandardMaterial({color:'#a7b2b6',emissive:'#fff1b3',emissiveIntensity:0,roughness:.25,side:T.DoubleSide})}),o);});
// Feux arrière rouges, isolés de la carrosserie par tools/vehicules/feux-rouges.mjs.
const taillamps=(g,source)=>['rougeGauche','rougeDroit'].filter(name=>source.data.parts[name]).map(name=>{const o=middle(source,name);return at(part(g,source,name,'Feu arrière',{origin:o,material:new T.MeshStandardMaterial({vertexColors:true,emissive:'#f20d08',emissiveIntensity:0,roughness:.3,side:T.DoubleSide}),tinted:true}),o);});
const lampsOf=(g,source,prefix,label,build)=>Object.keys(source.data.parts).filter(k=>k.startsWith(prefix)).map(name=>{const o=middle(source,name);return at(part(g,source,name,label,{origin:o,material:build(),tinted:true}),o);});
const cap=(g,source,name,clear)=>{const m=part(g,source,name,'Capot de rampe',{material:clear?clearCover():tint()});m.castShadow=false;return m;};
const windows=(g,source)=>{const m=part(g,source,'vitres','Vitres',{material:glazing()});m.castShadow=m.receiveShadow=false;};
// Peugeot 5008 de la Police nationale : rampe de toit à LED bleues, cinq modules orange tournés vers l'arrière, deux feux bleus dans la calandre.
const amberTint=()=>{if(!amberCover){amberCover=tint().clone();amberCover.color.set('#e08a1c');amberCover.userData.shared=true;}return amberCover;};let amberCover=null;
export function importedPolice(parent){
 const id='police-5008-alkis',source=ready.get(id),g=new T.Group(),[,,length]=source.data.size,front=length/2;g.name='Peugeot 5008 · Police nationale';parent.add(g);
 part(g,source,'corps','Carrosserie 5008');part(g,source,'marquage','Livrée Police nationale',{material:skin(source)});windows(g,source);
 const wheels=rollers(g,source),headlights=headlamps(g,source),tailLights=taillamps(g,source),blue=led('#0a3cff'),roof=lampsOf(g,source,'feuAvant','Feu bleu',blue),grille=lampsOf(g,source,'calandre','Feu de calandre',blue),rearAmber=lampsOf(g,source,'orange','Balisage orange',led('#ff6a00')),beacons=[...roof,...grille],bar=[part(g,source,'socleAvant','Rampe de toit'),cap(g,source,'capotAvant')];
 for(const l of rearAmber){l.userData.amberPart=true;l.userData.halo=[.42,.3,-.1];}roof.forEach(l=>{l.userData.halo=[.5,.38,l.position.z>-.35?.16:-.12];l.userData.sousCapot=true;});for(const l of grille)l.userData.halo=[.4,.32,.1];
 for(const name of Object.keys(source.data.parts).filter(k=>/^(cligno|signature)/.test(k)))part(g,source,name,name.startsWith('signature')?'Signature lumineuse':'Clignotant').userData.indicator=true;
 const light=new T.PointLight('#0754ff',0,15,2);light.position.set(0,2.3,-.35);const ring=new T.Mesh(new T.RingGeometry(3,3.08,32),new T.MeshBasicMaterial({color:'#83d3e6',transparent:true,opacity:.65}));ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=light.visible=false;g.add(light,ring);
 g.userData={kind:'VLCG',bodyStyle:'peugeot-5008',modelOrigin:'alkis-urgencesmods',length,wheels,rollingWheels:true,headlights,tailLights,beacons,frontBlue:beacons,rearBlue:[],blueParts:[...beacons,...bar],nativeBlue:{Front:{lamps:beacons,parts:[...beacons,...bar]},Rear:{lamps:[],parts:[]}},blueMounts:{Front:{y:1.68,z:-.35},Rear:{y:1.68,z:-1.5}},
  rearAmber,amberMountY:1.68,amberTop:1.7,rearSurfaceZ:-front+.2,penetrationLights:[],noPenetrationLights:true,platePositions:[[0,.55,front+.01],[0,.6,-front+.08]],light,ring};
 return g;
}
// Renault Scénic IV : une seule carrosserie, peinte ensuite aux couleurs du service. Voiture banalisée : ni rampe ni feux de calandre, un gyrophare aimanté.
export const SCENIC='scenic-skotaz';
export function importedScenic(parent,color,{unmarked=false,paint}={}){
 const source=ready.get(SCENIC),g=new T.Group(),length=source.data.size[2],front=length/2;g.name='Renault Scénic';parent.add(g);
 part(g,source,'corps','Carrosserie Scénic');const body=part(g,source,'marquage','Livrée Scénic',{material:paint(null,null,color)});body.userData.marking=true;windows(g,source);
 const wheels=rollers(g,source),headlights=headlamps(g,source),tailLights=taillamps(g,source),blue=led('#0a3cff');let beacons,bar,rearAmber=[];
 if(unmarked){const base=new T.Mesh(new T.CylinderGeometry(.095,.11,.03,18),new T.MeshStandardMaterial({color:'#14181b',roughness:.6})),lamp=new T.Mesh(new T.LatheGeometry([[0,-.06],[.09,-.06],[.085,.02],[.065,.055],[0,.065]].map(p=>new T.Vector2(...p)),18),new T.MeshStandardMaterial({color:'#2f55d4',emissive:'#0a3cff',emissiveIntensity:0,roughness:.2}));base.position.set(.36,1.695,.02);lamp.position.set(.36,1.77,.02);base.name='Embase aimantée';lamp.name='Gyrophare aimanté';lamp.userData.rotatif=true;lamp.userData.halo=[.5,.42,0];g.add(base,lamp);beacons=[lamp];bar=[base];}
 else{
  const roof=lampsOf(g,source,'feuAvant','Feu bleu',blue),grille=lampsOf(g,source,'calandre','Feu de calandre',blue);rearAmber=lampsOf(g,source,'orange','Balisage orange',led('#ff6a00'));beacons=[...roof,...grille];bar=[part(g,source,'socleAvant','Rampe de toit'),part(g,source,'boitierCalandre','Boîtiers de calandre'),cap(g,source,'capotAvant')];
  for(const l of roof){l.userData.halo=[.5,.38,.12];l.userData.sousCapot=true;}for(const l of grille)l.userData.halo=[.36,.26,.08];for(const l of rearAmber){l.userData.amberPart=true;l.userData.halo=[.42,.3,-.1];}
 }
 for(const name of Object.keys(source.data.parts).filter(k=>k.startsWith('cligno')))part(g,source,name,'Clignotant').userData.indicator=true;
 const light=new T.PointLight('#0754ff',0,15,2);light.position.set(0,2.3,0);const ring=new T.Mesh(new T.RingGeometry(3,3.08,32),new T.MeshBasicMaterial({color:'#83d3e6',transparent:true,opacity:.65}));ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=light.visible=false;g.add(light,ring);
 g.userData={kind:'VLCG',bodyStyle:'renault-scenic',modelOrigin:'skotaz-urgencesmods',length,wheels,rollingWheels:true,headlights,tailLights,beacons,frontBlue:beacons,rearBlue:[],blueParts:[...beacons,...bar],nativeBlue:{Front:{lamps:beacons,parts:[...beacons,...bar]},Rear:{lamps:[],parts:[]}},blueMounts:{Front:{y:1.68,z:-.05},Rear:{y:1.68,z:-1.4}},
  rearAmber,amberMountY:1.68,amberTop:1.7,rearSurfaceZ:-front+.2,penetrationLights:[],noPenetrationLights:true,platePositions:[[0,.33,front+.01],[0,.72,-front+.08]],light,ring};
 // La fonction n'est pas énumérable : l'état du véhicule reste une simple donnée.
 Object.defineProperty(g.userData,'dress',{value:(key,skin)=>{body.material=paint(key,skin,color);},enumerable:false});
 return g;
}
// VSAV importé : portes arrière articulées, intérieur et feux gérés comme sur la cellule d'origine.
export function importedVehicle(parent,id){
 const source=ready.get(id),spec=SPECS[id],{data}=source,g=new T.Group(),length=data.size[2],front=length/2,{hinge,rear,door}=spec;g.name=spec.name;parent.add(g);
 const painted={marking:true,material:skin(source)};
 part(g,source,'corps','Carrosserie Master');part(g,source,'marquage','Marquages Master',painted);
 windows(g,source);
 const wheels=rollers(g,source),headlights=headlamps(g,source),tailLights=taillamps(g,source);
 // Feux bleus : le montage d'origine du modèle, remplaçable par les choix de « Composer les CIS ».
 const frontBlue=lampsOf(g,source,'feuAvant','Feu bleu',spec.lamp),rearBlue=lampsOf(g,source,'feuArriere','Feu bleu',spec.lamp),rearAmber=lampsOf(g,source,'orange','Balisage orange',spec.amberLamp),base=(name,label,zone)=>[...(data.parts[name]?[part(g,source,name,label)]:[]),cap(g,source,spec.covers[zone],spec.clearCovers)],bases={Front:base('socleAvant','Embases des gyrophares','Front'),Rear:base('socleArriere','Rampe arrière','Rear')};
 // Modules à deux couleurs : la LED bleue passe juste derrière l'orange, qui reste visible au repos.
 for(const l of lampsOf(g,source,'feuCentre','Feu bleu',spec.lamp)){l.position.z+=.004;rearBlue.push(l);}
 for(const l of [...frontBlue,...rearBlue])l.userData.halo=l.position.z>-1?[.62,.42,.14]:[.9,.42,-.14];for(const l of frontBlue)l.userData.sousCapot=true;
 const extraBlue=spec.kind==='SAMU'?[...lampsOf(g,source,'cote','Feu bleu latéral',spec.lamp),...lampsOf(g,source,'calandre','Feu de calandre',spec.lamp)]:lampsOf(g,source,'calandre','Feu de calandre',spec.lamp);for(const l of extraBlue){const side=l.name==='Feu bleu latéral';l.userData.halo=side?[.26,.2,0]:[.4,.32,.1];frontBlue.push(l);}
 for(const name of Object.keys(data.parts).filter(k=>k.startsWith('cligno')))part(g,source,name,'Clignotant').userData.indicator=true;
 for(const lamp of rearAmber)lamp.userData.amberPart=true;
 spec.interior(g);const {interior,cot=null}=g.userData;
 const rearDoors=[1,-1].map(side=>{
  const name=side>0?'porteGauche':'porteDroite',origin=[side*hinge,door.y,rear],pivot=new T.Group();pivot.name='Porte arrière Master';pivot.position.set(...origin);g.add(pivot);
  part(pivot,source,name,'Battant arrière',{origin});part(pivot,source,name+'Marquage','Chevrons du battant',{...painted,origin});
  return{pivot,side};
 });
 for(const o of g.children)o.position.y+=LIFT;
 const grilleLights=spec.grille?grilleLamps(g,spec.grille):[];
 const light=new T.PointLight('#0754ff',0,15,2);light.position.set(0,2.9,.8);const ring=new T.Mesh(new T.RingGeometry(4,4.08,32),new T.MeshBasicMaterial({color:'#83d3e6',transparent:true,opacity:.65}));ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=light.visible=false;g.add(light,ring);
 const lift=m=>({...m,y:m.y+LIFT}),[py,rx,ry,rz]=spec.plates;
 g.userData={kind:spec.kind||'VSAV',...(spec.kind==='SAMU'?{medicalAmbulance:true}:{}),bodyStyle:spec.bodyStyle,model3d:id,modelOrigin:spec.origin,length,wheels,rollingWheels:true,headlights,tailLights,beacons:[...frontBlue,...rearBlue],frontBlue,rearBlue,blueParts:[...frontBlue,...rearBlue,...bases.Front,...bases.Rear],
  nativeBlue:{Front:{lamps:frontBlue,parts:[...frontBlue,...bases.Front]},Rear:{lamps:rearBlue,parts:[...rearBlue,...bases.Rear]}},blueMounts:{Front:lift(spec.blueMounts.Front),Rear:lift(spec.blueMounts.Rear)},
  rearAmber,amberMountY:spec.amberMountY+LIFT,amberTop:spec.amberTop+LIFT,rearSurfaceZ:spec.rearSurfaceZ,rearDoors,interior,cot,identityAt:spec.identity&&{...lift(spec.identity),nameY:spec.identity.nameY+LIFT},penetrationLights:[],noPenetrationLights:true,grilleLights,
  platePositions:[[0,py+LIFT,front+.02],[rx,ry+LIFT,rz]],light,ring};
 return g;
}
// Engins d'incendie, de secours routier et de commandement importés. « labels » : écusson et nom du centre sur la porte ; « plates » : plaques avant puis arrière.
// « rotatifs » : pièces qui sont de vrais gyrophares ronds, animés en rotation ; les autres sont des rampes à LED.
const ENGINES={
 'vlcg-kangoo-ze45':{kind:'VLCG',name:'Renault Kangoo · chef de groupe',body:'Carrosserie Kangoo',bodyStyle:'renault-kangoo',origin:'ze45-urgencesmods',player:'van',grille:[.27,.835,2.065],painted:true,front:/^feu/,rear:/^$/,caps:{Front:['capotAvant'],Rear:[]},base:'socleAvant',
  halo:l=>[.42,.3,l.position.z>-.24?.12:-.12],mounts:[{y:1.86,z:-.23},{y:1.86,z:-1.5}],amber:{y:1.72,top:1.88,z:-2.02},labels:{x:.9,y:.74,z:.7,scale:.42,nameY:.5,nameZ:.1,nameScale:.72},plates:[[0,.5,2.17],[.36,.82,-2.1]],top:2.2,ring:3},
 'vsr-midlum-francoisg':{kind:'VSR',name:'VSR · Renault Midlum',body:'Carrosserie Midlum VSR',bodyStyle:'renault-midlum-vsr',rotatifs:/^feuArriere/,origin:'francoisg-urgencesmods',painted:true,front:/^(feuAvant|calandre)/,rear:/^feuArriere/,orange:/^orange/,caps:{Front:['capotAvant'],Rear:['capotArriere']},amberCap:'capotOrange',
  halo:l=>l.name==='Feu de calandre'?[.5,.36,.1]:[.75,.6,0],amberHalo:l=>[.4,.3,l.position.z>0?.12:-.12],mounts:[{y:3.02,z:3.6},{y:3.12,z:-3.4}],amber:{y:2.9,top:3.14,z:-3.55},labels:{x:1.2,y:1.34,z:2.22,scale:.6,nameY:1.34,nameZ:1.72,nameScale:.62},plates:[[0,.56,4.47],[0,.8,-3.53]],top:3.4,ring:5.4,sign:[3.3,-3.2],mast:[0,2.95,-1]},
 'fpt-midlum-francoisg':{kind:'FPT',name:'FPT · Renault Midlum',body:'Carrosserie Midlum FPT',bodyStyle:'renault-midlum-fpt',rotatifs:/^feu/,origin:'francoisg-urgencesmods',painted:true,front:/^(feuAvant|calandre)/,rear:/^feuArriere/,orange:/^orange/,caps:{Front:['capotAvant'],Rear:['capotArriere']},native:{Front:['standard','round'],Rear:['standard','round-single']},
  halo:l=>l.name==='Feu de calandre'?[.45,.33,.1]:[.75,.6,0],amberHalo:()=>[.36,.28,-.1],mounts:[{y:2.95,z:3.4},{y:2.74,z:-3.5}],amber:{y:2.68,top:2.82,z:-3.68},labels:{x:1.205,y:1.42,z:1.98,scale:.62,nameY:1.42,nameZ:1.5,nameScale:.6},plates:[[0,.56,4.09],[0,.95,-3.88]],top:3.4,ring:5.2,shutters:'rideaux',reels:['devidoir',1.63,.65],mast:[0,2.76,-3.2]},
 'fptl-d12-alkis':{kind:'FPT',name:'FPTL · Renault D12',body:'Carrosserie Renault D12',bodyStyle:'renault-d-fptl',rotatifs:/^feuArriere/,origin:'alkis-urgencesmods',painted:true,front:/^(feuAvant|calandre)/,rear:/^feuArriere/,caps:{Front:['capotAvant'],Rear:['capotArriere']},native:{Front:['standard','round'],Rear:['standard','round-single']},
  halo:l=>l.name==='Feu de calandre'?[.45,.33,.1]:l.position.z>0?[.6,.42,l.userData.part?.02:0]:[.6,.5,-.05],mounts:[{y:3.1,z:2.3},{y:2.8,z:-3.2}],amber:{y:2.5,top:2.7,z:-3.42},labels:{x:1.17,y:1.5,z:1.35,scale:.5,nameY:1.5,nameZ:.95,nameScale:.5},plates:[[0,.72,3.3],[-.05,1.0,-3.42]],top:3.4,ring:4.6,shutters:'rideaux',reels:['devidoirG',0,.9,'devidoirD']},
 'ccfm-losol3d':{kind:'CCF',name:'CCFM · Renault Midlum',body:'Carrosserie Midlum CCFM',bodyStyle:'renault-midlum-ccfm',rotatifs:/^feu/,origin:'losol3d-urgencesmods',painted:false,front:/^(feuAvant|calandre)/,rear:/^feuArriere/,caps:{Front:['capotAvant'],Rear:['capotArriere']},native:['standard','round'],
  halo:l=>l.name==='Feu de calandre'?[.42,.32,.1]:[.7,.55,0],mounts:[{y:3.12,z:2.6},{y:2.62,z:-2.35}],amber:{y:2.42,top:2.62,z:-2.55},labels:{x:1.215,y:1.62,z:2.62,scale:.62,nameY:1.32,nameZ:2.62,nameScale:.72},plates:[[0,.78,3.42],[0,.9,-3.0]],top:3.5,ring:4.6},
 'epa-bspp-vmodding':{kind:'EPA',name:'EPA · Renault D',body:'Carrosserie Renault D',bodyStyle:'renault-d-epa',rotatifs:/^feu/,bulb:true,origin:'vmodding-urgencesmods',painted:true,front:/^(feuAvant|calandre)/,rear:/^feuArriere/,caps:{Front:['capotAvant'],Rear:['capotArriere']},native:['standard','round-single'],
  halo:l=>l.name==='Feu de calandre'?[.5,.36,.1]:[.85,.7,0],mounts:[{y:3.0,z:2.6},{y:1.72,z:-4.55}],amber:{y:1.62,top:1.72,z:-4.72},labels:{x:1.215,y:1.62,z:3.0,scale:.62,nameY:1.64,nameZ:3.42,nameScale:.5},plates:[[0,.62,3.97],[0,.74,-4.73]],top:3.9,ring:5.8,rig:aerialRig},
 // VTU : un gyrophare à éclats à chaque bout de la galerie ; deux petits feux de calandre ajoutés, le modèle n'en a pas.
 'vtu-master-kwanon':{kind:'VTU',name:'VTU · Renault Master',body:'Carrosserie Master VTU',bodyStyle:'renault-master-vtu',rotatifs:/^feu/,origin:'kwanon-urgencesmods',grille:[.3,.93,2.7],painted:true,front:/^feuAvant/,rear:/^feuArriere/,caps:{Front:['capotAvant'],Rear:['capotArriere']},native:['standard','round','round-single'],
  halo:()=>[.62,.5,0],mounts:[{y:2.45,z:.84},{y:2.45,z:-2.4}],amber:{y:2.3,top:2.42,z:-2.72},labels:{x:1.0,y:1.02,z:1.05,scale:.46,nameY:.76,nameZ:1.05,nameScale:.62},plates:[[0,.56,2.8],[0,.62,-2.72]],top:3,ring:3.7},
 'vpl-sprinter-timlct':{kind:'VPL',name:'VPL · Mercedes Sprinter',body:'Carrosserie Sprinter VPL',bodyStyle:'mercedes-sprinter-vpl',origin:'timlct-urgencesmods',painted:true,front:/^(feuAvant|calandre)/,rear:/^feuArriere/,orange:/^orange/,caps:{Front:['capotAvant'],Rear:['capotArriere']},
  halo:l=>l.name==='Feu de calandre'?[.42,.32,.1]:l.position.z>0?[.55,.4,.12]:[.8,.42,-.14],amberHalo:()=>[.36,.28,-.12],mounts:[{y:2.72,z:.28},{y:2.7,z:-2.5}],amber:{y:2.6,top:2.72,z:-2.98},labels:{x:1.03,y:1.02,z:1.0,scale:.46,nameY:.76,nameZ:1.0,nameScale:.62},plates:[[0,.52,3.06],[0,.62,-3.14]],top:3,ring:4.2},
 // VPC : escalier et mât d'antenne sortis sur les lieux (command-post.js).
 'vpc-atego-ze45':{kind:'PC',name:'VPC · Mercedes Atego',body:'Carrosserie Atego VPC',bodyStyle:'mercedes-atego-vpc',rotatifs:/^feuArriere/,origin:'ze45-urgencesmods',grille:[.42,1.2,4.06],painted:true,front:/^feuAvant/,rear:/^feuArriere/,caps:{Front:['capotAvant'],Rear:[]},native:['standard','round-single'],
  halo:l=>l.position.z>0?[.7,.55,.1]:[.7,.6,0],mounts:[{y:2.82,z:3.4},{y:3.4,z:-3.9}],amber:{y:3.2,top:3.45,z:-4.12},labels:{x:1.25,y:1.5,z:3.0,scale:.56,nameY:1.28,nameZ:3.0,nameScale:.5},plates:[[0,.5,4.12],[0,.66,-4.17]],top:3.6,ring:5.2,
  rig(g,source){const stairs=part(g,source,'escalier','Escalier d’accès'),mast=part(g,source,'mat','Mât et antenne');stairs.position.y=mast.position.y=LIFT;stairs.visible=false;g.userData.commandPost={stairs,mast,rest:LIFT,progress:0};}},
 // SMUR 1 : rampe de toit, deux feux de calandre et deux feux de hayon d'origine.
 'vlm-ranger-kadowxy':{kind:'SAMU',name:'SMUR 1 · Ford Ranger',body:'Carrosserie Ranger',bodyStyle:'ford-ranger-smur',origin:'kadowxy-urgencesmods',painted:false,front:/^(feuAvant|feuArriere|calandre)/,rear:/^feuHayon/,caps:{Front:['capotAvant'],Rear:[]},base:'socleAvant',
  halo:l=>l.name==='Feu de calandre'?[.4,.32,.1]:l.position.z<-1?[.34,.28,-.1]:[.6,.4,l.position.z>.04?.12:-.12],mounts:[{y:1.86,z:.04},{y:1.86,z:-.6}],amber:{y:1.5,top:1.9,z:-2.5},labels:{x:.98,y:.95,z:.6},plates:[[0,.56,2.86],[0,.62,-2.8]],top:2.3,ring:3.6}};
// Ampoule ronde à sommet bombé : sur l'EPA, la pièce d'origine est un pavé, qui se voyait comme un carré bleu une fois allumé.
let roundBulb;
const bulb=()=>{if(!roundBulb){roundBulb=new T.LatheGeometry([[0,-.055],[.082,-.055],[.082,.015],[.074,.04],[.05,.058],[0,.066]].map(p=>new T.Vector2(...p)),20);roundBulb.userData.shared=true;}return roundBulb;};
export function importedEngine(parent,id){
 const source=ready.get(id),spec=ENGINES[id],g=new T.Group(),length=source.data.size[2],names=Object.keys(source.data.parts),blue=led('#0a3cff');g.name=spec.name;parent.add(g);
 part(g,source,'corps',spec.body);part(g,source,'marquage','Livrée',{material:skin(source),marking:spec.painted});windows(g,source);
 // Rideaux des coffres : lames dessinées dans l'image, gardées même sans livrée.
 if(spec.shutters)part(g,source,spec.shutters,'Rideaux des coffres',{material:skin(source)});
 // Dévidoirs arrière : le second est le premier décalé, et l'un des deux descend avec l'équipe d'alimentation.
 const reels=(spec.reels?[0,spec.reels[1]]:[]).map((x,i)=>{const reel=new T.Group();reel.name='Dévidoir arrière';reel.position.x=x;g.add(reel);part(reel,source,i&&spec.reels[3]||spec.reels[0],'Dévidoir');return reel;});
 const wheels=rollers(g,source),headlights=headlamps(g,source),tailLights=taillamps(g,source),pick=(test,label,build)=>names.filter(k=>test.test(k)).flatMap(k=>{const o=middle(source,k),lamp=at(part(g,source,k,label,{origin:o,material:build(),tinted:true}),o);lamp.userData.part=k;return lamp;});
 const frontBlue=pick(spec.front,'Feu bleu',blue),rearBlue=pick(spec.rear,'Feu bleu',blue),rearAmber=spec.orange?pick(spec.orange,'Balisage orange',led('#ff6a00')):[];
 for(const l of frontBlue)if(l.userData.part.startsWith('calandre'))l.name='Feu de calandre';for(const l of [...frontBlue,...rearBlue]){l.userData.halo=spec.halo(l);l.userData.sousCapot=l.name!=='Feu de calandre'&&!l.userData.part.startsWith('feuHayon');l.userData.rotatif=!!spec.rotatifs?.test(l.userData.part);if(spec.bulb&&l.userData.rotatif)l.geometry=bulb();}
 for(const l of rearAmber){l.userData.amberPart=true;l.userData.halo=spec.amberHalo(l);}
 const caps={Front:spec.caps.Front.map(k=>cap(g,source,k)),Rear:spec.caps.Rear.map(k=>cap(g,source,k))};if(spec.base)caps.Front.push(part(g,source,spec.base,'Rampe de toit'));
 if(spec.amberCap){const m=part(g,source,spec.amberCap,'Capot orange de rampe',{material:amberTint()});m.castShadow=false;m.userData.amberPart=true;}
 for(const name of names.filter(k=>k.startsWith('cligno')))part(g,source,name,'Clignotant').userData.indicator=true;
 for(const o of g.children)o.position.y+=LIFT;
 const grilleLights=spec.grille?grilleLamps(g,spec.grille):[];
 const light=new T.PointLight('#0754ff',0,15,2);light.position.set(0,spec.top,length*.35);const ring=new T.Mesh(new T.RingGeometry(spec.ring,spec.ring+.08,48),new T.MeshBasicMaterial({color:'#83d3e6',transparent:true,opacity:.65,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=light.visible=false;g.add(light,ring);
 const lift=m=>({...m,y:m.y+LIFT}),zone=(lamps,extra,name)=>({lamps,parts:[...lamps,...extra],choices:spec.native?.[name]||spec.native});
 g.userData={kind:spec.kind,bodyStyle:spec.bodyStyle,modelOrigin:spec.origin,playerVehicle:spec.player,...(spec.kind==='SAMU'?{}:{bodyRed:'#c60406'}),length,wheels,rollingWheels:true,headlights,tailLights,frontBlue,rearBlue,beacons:[...frontBlue,...rearBlue],blueParts:[...frontBlue,...rearBlue,...caps.Front,...caps.Rear],
  nativeBlue:{Front:zone(frontBlue,caps.Front,'Front'),Rear:zone(rearBlue,caps.Rear,'Rear')},blueMounts:{Front:lift(spec.mounts[0]),Rear:lift(spec.mounts[1])},rearAmber,amberMountY:spec.amber.y+LIFT,amberTop:spec.amber.top+LIFT,rearSurfaceZ:spec.amber.z,
  identityAt:{...lift(spec.labels),nameY:spec.labels.nameY+LIFT},platePositions:spec.plates.map(([x,y,z])=>[x,y+LIFT,z]),penetrationLights:[],noPenetrationLights:true,grilleLights,signMount:spec.sign&&[spec.sign[0]+LIFT,spec.sign[1]],light,ring};
 if(reels.length){g.userData.carriedHoseReels=reels;g.userData.rearOverhang=spec.reels[2];}if(spec.mast)g.userData.mastMount=[spec.mast[0],spec.mast[1]+LIFT,spec.mast[2]];
 spec.rig?.(g,source,{rearBlue,cover:caps.Rear});return g;
}
// Échelle de l'EPA : tourelle, plans coulissants et nacelle du modèle, articulés comme l'échelle dessinée. Les deux plans doublés ne se voient qu'une fois l'échelle déployée.
function aerialRig(g,source,{rearBlue,cover}){
 const axis=[0,2.8,-2.77],hinge=[0,2.8,-4.395],floor=[0,3.13,4.27],turret=new T.Group(),pivot=new T.Group(),basket=new T.Group(),sections=[],back=axis[2]-hinge[2],reach=floor[2]-hinge[2];
 turret.name='Tourelle EPA';turret.position.set(axis[0],axis[1]+LIFT,axis[2]);g.add(turret);part(turret,source,'tourelle','Tourelle et poste de commande',{origin:axis});pivot.position.set(0,0,-back);turret.add(pivot);
 for(const [name,width,spare]of[['echelle0',1],['echelle1',1],['echelle1',.92,true],['echelle2',1.09,true],['echelle2',1]]){const s=new T.Group();s.name='Plan d’échelle';s.userData.spare=!!spare;s.visible=!spare;pivot.add(s);part(s,source,name,'Plan d’échelle EPA',{origin:hinge}).scale.x=width;sections.push(s);}
 const rest=[0,floor[1]-hinge[1],reach];basket.name='Nacelle EPA';basket.position.set(...rest);pivot.add(basket);part(basket,source,'nacelle','Nacelle',{origin:floor});part(basket,source,'nacelleMarquage','Chevrons de la nacelle',{origin:floor,material:skin(source),marking:true});
 const stabilizers=[1,-1].map(side=>{const k=side>0?'G':'D',leg=new T.Group(),stowed=part(g,source,'cale'+k,'Stabilisateurs repliés');stowed.position.y=LIFT;leg.name='Stabilisateurs déployés';leg.visible=false;g.add(leg);part(leg,source,'bequille'+k,'Vérin de stabilisateur');
  return {leg,side,place(d){stowed.visible=d<=0;leg.visible=d>0;leg.position.x=-side*(1-Math.min(1,d/.65))*1.15;leg.position.y=LIFT+(1-Math.max(0,Math.min(1,(d-.65)/.35)))*.4;}};});
 // Le gyrophare arrière est fixé à la tourelle : il tourne avec elle.
 const mounted=[...rearBlue,...cover].map(mesh=>({mesh,x:mesh.position.x,z:mesh.position.z-axis[2]}));
 const follow=yaw=>{const c=Math.cos(yaw),s=Math.sin(yaw);for(const {mesh,x,z}of mounted){if(mesh.parent!==g)continue;mesh.position.x=x*c+z*s;mesh.position.z=axis[2]+z*c-x*s;mesh.rotation.y=yaw;const glow=g.userData.blueLedEffects?.lamps.find(l=>l.lamp===mesh)?.glow;if(glow){glow.position.x=mesh.position.x;glow.position.z=mesh.position.z;}}};
 g.userData.aerialOrigin=turret.position.toArray();g.userData.ladder=pivot;g.userData.aerialRig={turret,pivot,sections,basket,stabilizers,follow,rest,floor:rest[1],setback:back,retracted:reach,side:1.36};
}
// Intérieur détaillé : dessiné seulement portes ouvertes, et sans son brancard quand l'équipage l'a sorti.
export function showInterior(model,opening,cotOut){const {interior,cot}=model.userData;if(interior)interior.visible=opening>0;if(cot)cot.visible=!cotOut;}
// La plaque arrière suit le battant gauche quand il s'ouvre.
export function mountImportedPlate(g){const plate=g.userData.registrationPlates?.[1],door=g.userData.rearDoors.find(d=>d.side>0).pivot;if(!plate)return;plate.position.sub(door.position);door.add(plate);}
