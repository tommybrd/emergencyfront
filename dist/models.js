import {dusterModel} from './duster.js';import {scenicModel,scenicLivery,SCENIC_SKINS} from './scenic.js';import {masterModel} from './master.js';
import {equipmentLocker} from './equipment-maneuvers.js';
import {installVehicleLivery} from './vehicle-livery.js';
import {applyPersonInsignia} from './crew-insignia.js';
import {installRollingWheels} from './wheel-motion.js';
import {importedVehicle,importedPolice,importedEngine,modelFor,modelReady,mountImportedPlate} from './vehicle-models.js';
import {registerWalker} from './walk-animation.js';
import * as T from 'three';
import {DEFAULT_PROFILE} from './player-profile.js';
import {batchVehicle,batchStatic} from './batching.js';
import {disposeObject} from './dispose.js';
const mats=new Map(),panelMats=new Map();export const mat=(color,roughness=.75,metalness=0)=>{const key=color+':'+roughness+':'+metalness;if(!mats.has(key))mats.set(key,Object.assign(new T.MeshStandardMaterial({color,roughness,metalness}),{userData:{shared:true}}));return mats.get(key);};
// Clignotant dessiné sur le modèle : c'est lui qui s'allume avec les feux de détresse.
const indicator=(mesh,on)=>{if(on)mesh.userData.indicator=true;return mesh;};
export function box(parent,w,h,d,color,x=0,y=0,z=0){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),typeof color==='object'?color:mat(color));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
export function cylinder(parent,r1,r2,h,color,x=0,y=0,z=0,n=12){const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),typeof color==='object'?color:mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
export function textTexture(text,{background='#cf372a',color='#ffffff',size=64,width=512,height=128}={}){const c=document.createElement('canvas');c.width=width;c.height=height;const x=c.getContext('2d');if(background){x.fillStyle=background;x.fillRect(0,0,width,height);}x.fillStyle=color;x.font=`bold ${size}px Arial`;x.textAlign='center';x.textBaseline='middle';x.fillText(text,width/2,height/2,width-16);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
export function sign(parent,text,w,h,x,y,z,bg='#f0e7d3',fg='#32393a'){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:textTexture(text,{background:bg,color:fg}),transparent:bg===null,depthWrite:bg!==null,side:T.DoubleSide}));m.position.set(x,y,z);m.userData.signText=text;m.userData.signStyle={background:bg,color:fg};m.userData.liveryDecal=/CIS CENTRE|SAPEURS-POMPIERS|AMBULANCE|INFIRMIER|SMUR|SAMU|CHEF DE GARDE|POSTE DE COMMANDEMENT|BERCE ALIMENTATION|SECOURS ROUTIER|CCGC/.test(text);parent.add(m);return m;}
export function tree(parent,x,z,size=1,type=0){const g=new T.Group();g.userData.treeClearance=1.15*size;g.position.set(x,0,z);g.scale.setScalar(size);size=1;parent.add(g);cylinder(g,.2*size,.32*size,3*size,'#6c5745',0,1.5*size,0,6);const palette=['#53754b','#718b50','#3e6b58','#89924c'];for(let i=0;i<3;i++){const m=new T.Mesh(new T.IcosahedronGeometry((1.65-i*.28)*size,1),mat(palette[type%4]));m.position.set(i===1?.65*size:i===2?-.55*size:0,(3.6+i*.6)*size,i===2?.5*size:0);m.scale.y=1.1;m.castShadow=true;g.add(m);}return g;}
export function person(parent,x,z,color='#394e66',firefighter=false){const g=new T.Group();g.position.set(x,0,z);parent.add(g);g.userData.person=true;registerWalker(g);const body=box(g,.52,.73,.3,firefighter?'#323b39':color,0,1.06,0);box(g,.2,.63,.23,'#273039',-.15,.43,0);box(g,.2,.63,.23,'#273039',.15,.43,0);box(g,.14,.64,.18,firefighter?'#323b39':color,-.36,1.01,0);const arm=box(g,.14,.64,.18,firefighter?'#323b39':color,.36,1.01,0);const head=new T.Mesh(new T.SphereGeometry(.23,8,6),mat('#c99775'));head.position.y=1.65;g.add(head);if(firefighter){g.userData.interventionHelmet=helmetF1(g);box(g,.54,.09,.32,'#dad474',0,.98,0);box(g,.22,.11,.25,'#dbd77c',-.15,.43,0);box(g,.22,.11,.25,'#dbd77c',.15,.43,0);breathingApparatus(g);arm.rotation.x=-1;}return g;}
// ARI : dossard noir, bouteille et sangles posés PAR-DESSUS le gilet (z ±.22), masque pendu sur la poitrine.
export function breathingApparatus(g){const a=new T.Group();a.name='Appareil respiratoire isolant';g.add(a);g.userData.breathingApparatus=a;
 box(a,.36,.62,.05,'#1f2528',0,1.08,-.245);cylinder(a,.12,.12,.56,'#c8ced0',0,1.04,-.36,10);cylinder(a,.122,.122,.06,'#d23b2f',0,1.29,-.36,10);cylinder(a,.04,.04,.1,'#2b3134',0,1.37,-.36,6);
 for(const x of[-.15,.15]){box(a,.06,.6,.03,'#1f2528',x,1.1,.235);box(a,.06,.05,.47,'#1f2528',x,1.39,0);}box(a,.5,.07,.03,'#1f2528',0,.86,.235);
 box(a,.2,.17,.07,'#2b3134',0,1.18,.27);box(a,.15,.1,.03,'#9fb7bf',0,1.21,.31);return a;}
export function forestResponder(parent,x=0,z=0){
 const g=person(parent,x,z,'#c97932');g.name='Sapeur-pompier · feux de forêt';g.userData.uniform='forest';
 for(const side of[-1,1]){box(g,.22,.08,.25,'#e2dd8b',side*.15,.43,0);box(g,.16,.07,.2,'#e2dd8b',side*.36,1.02,0);}
 box(g,.54,.08,.32,'#e2dd8b',0,.99,0);box(g,.05,.51,.025,'#555046',0,1.12,.165);
 const helmet=new T.Group();helmet.name='Casque léger feux de forêt';g.add(helmet);g.userData.interventionHelmet=helmet;
 const shell=new T.Mesh(new T.SphereGeometry(.265,12,8,0,Math.PI*2,0,Math.PI*.57),mat('#e0c13b'));shell.position.y=1.76;helmet.add(shell);
 box(helmet,.51,.045,.35,'#e0c13b',0,1.76,.1);
 box(helmet,.41,.28,.035,'#827653',0,1.57,-.23);
 box(helmet,.4,.12,.035,'#293d44',0,1.83,.23);box(helmet,.32,.07,.045,'#93b0b1',0,1.83,.25);
 for(const side of[-1,1])box(helmet,.028,.2,.025,'#4d4d40',side*.18,1.6,.1);
 return g;
}
export function vehicle(parent,kind='FPT',color='#bd292b',options={}){
 if(kind==='VSAV')options={...options,ambulanceModel:'cell'};
 // Renault Scénic en service : voiture du SMUR, VL du chef de groupe au choix, VL CODIS.
 const scenic=options.scenic||(kind==='SAMU'&&!options.medicalAmbulance?'SAMU':kind==='VLCG'&&options.commandVehicle==='scenic'?'VLCG':null);
 if(scenic)return scenicVehicle(parent,kind,scenic,options);
 const engine=!options.policeCar&&!options.serviceCar&&!options.firstAid&&color==='#bd292b'&&['VLCG','VSR','FPT','CCF','EPA'].includes(kind)&&!['duster','hilux'].includes(options.commandVehicle)&&modelReady(modelFor({...options,kind}))?modelFor({...options,kind}):null;
 const g=engine?importedEngine(parent,engine):options.policeCar?(options.force&&modelReady(modelFor({force:options.force}))?importedPolice(parent):scenicModel(parent,color,options)):kind==='VTU'&&!options.legacyVan?masterModel(parent,color):kind==='VLCG'&&options.commandVehicle==='duster'?dusterModel(parent):kind==='SAMU'&&options.medicalAmbulance?(modelReady(modelFor({...options,kind}))?importedVehicle(parent,modelFor({...options,kind})):cellAmbulance(parent,{...options,smur:true})):['PC','VPCE'].includes(kind)?supportTruck(parent,kind,color):(['VLI','SAMU'].includes(kind)||kind==='VLCG'&&color==='#bd292b'&&!options.serviceCar)?pickupModel(parent,kind,options.commandVehicle==='hilux'):kind==='VSAV'?(options.firstAid?truckModel(parent,'PS',color,options):modelReady(modelFor({...options,kind}))?importedVehicle(parent,modelFor({...options,kind})):cellAmbulance(parent,options)):['PS','FPT','CCF','EPA','CCGC','VSR','PC','VPCE'].includes(kind)?truckModel(parent,kind,color,options):vanModel(parent,kind,color,options);if(options.signalFront||options.signalRear||options.signalStyle==='round')configureBlueZones(g,kind,options);if(options.signalAmber&&options.signalAmber!=='standard')configureAmber(g,kind,options.signalAmber);if(!options.serviceCar&&kind!=='SAMU'&&(color==='#bd292b'||kind==='VSAV'))stationIdentity(g,kind);if(options.localVolunteer){g.userData.station='CIS Sud';g.traverse(o=>{if(o.userData.signText?.includes('CIS CENTRE')){o.material.map.dispose();o.userData.signText=o.userData.signText.replaceAll('CIS CENTRE','CIS SUD');o.material.map=textTexture(o.userData.signText,o.userData.signStyle);o.material.needsUpdate=true;}if(o.name.includes('CIS Centre'))o.name=o.name.replaceAll('CIS Centre','CIS Sud');});}if(color==='#bd292b'||['VSAV','SAMU','POLICE'].includes(kind)||options.policeCar)installRegistration(g,options.policeCar?'POLICE':kind,options);if(g.userData.platePositions)g.userData.registrationPlates?.forEach((h,i)=>h.position.set(...g.userData.platePositions[i]));if(g.userData.model3d)mountImportedPlate(g);if(!options.serviceCar&&kind!=='SAMU'&&(color==='#bd292b'||kind==='VSAV'))installVehicleLivery(g,options.livery);installRollingWheels(g);batchVehicle(g);return g;
}
function scenicVehicle(parent,kind,key,options){
 const g=scenicModel(parent,SCENIC_SKINS[key].color,{signal:'bar'});g.userData.kind=kind;g.name=`Renault Scénic · ${SCENIC_SKINS[key].mark}`;
 if(kind==='VLCG')g.userData.playerVehicle='scenic';
 installRegistration(g,kind,options);g.userData.registrationPlates?.forEach((h,i)=>h.position.set(...g.userData.platePositions[i]));
 installRollingWheels(g);batchVehicle(g);return scenicLivery(g,key);
}
export function configureBlueZones(g,kind,options){
 if(g.userData.medicalAmbulance)kind='VSAV';else if(g.userData.firstAid)kind='PS';else if(g.userData.bodyStyle==='hilux-pickup'&&kind!=='SAMU')kind='VLCG';
 const old=g.userData.blueLayout||(g.userData.blueLayout=(g.userData.beacons||[]).map(p=>({position:p.position.clone(),geometry:p.geometry}))),length=g.userData.length,front=old.filter(p=>p.position.z>=0),rear=old.filter(p=>p.position.z<0);
 const build=(zone,lamps)=>{
  const choice=options['signal'+zone]||options.signalStyle||'standard',technology=['FPT','EPA'].includes(kind)&&zone==='Rear'&&choice!=='none'&&!choice.startsWith('round')?'round-single':kind==='CCF'&&choice!=='none'&&!choice.startsWith('round')?'round':choice;if(technology==='none')return [];
  const native=g.userData.nativeBlue?.[zone];if(native&&(native.choices||['standard']).includes(technology)){for(const part of native.parts)g.add(part);return native.lamps;}
  const defaults=technology==='standard';if(defaults&&!lamps.length)return [];
  const round=technology.startsWith('round')||defaults&&lamps.length&&lamps.every(p=>p.geometry.type==='CylinderGeometry');
  let y=lamps.length?Math.max(...lamps.map(p=>p.position.y)):(old.length?Math.max(...old.map(p=>p.position.y)):2.8);
  let z=lamps.length?lamps.reduce((n,p)=>n+p.position.z,0)/lamps.length:zone==='Front'?length/2-.7:g.userData.playerVehicle==='car'||kind==='POLICE'?-.6:-length/2+.35;
  const car=g.userData.playerVehicle==='car'||kind==='POLICE';
  let mount=null;
  const slim=kind==='VSAV';
  if(slim){mount=zone==='Front'?2.765:2.99;z=zone==='Front'?.85:-length/2+.14;}
  else if(g.userData.bodyStyle==='renault-scenic'){mount=1.68;z=zone==='Front'?.05:-1.5;}
  else if(car){mount=1.54;z=zone==='Front'?.3:-.5;}
  else if(kind==='VLI'||kind==='SAMU'){mount=2.065;z=zone==='Front'?.25:-length/2+.45;}
  else if(g.userData.bodyStyle==='renault-master'){mount=2.5;z=zone==='Front'?.84:-length/2+.17;}
  else if(g.userData.bodyStyle==='dacia-duster'){mount=1.85;z=zone==='Front'?.21:-1.25;}
  else if(kind==='VLCG'){mount=2.205;z=zone==='Front'?.1:-1.45;}
  if(kind==='FPT'&&zone==='Rear'){mount=3.19;z=-length/2+.08;}if(kind==='EPA'&&zone==='Rear'){mount=2.12;z=-length/2+.1;}
  if(g.userData.blueMounts){mount=g.userData.blueMounts[zone].y;z=g.userData.blueMounts[zone].z;}
  if(mount!==null)y=mount+(slim?(round?.115:.07):round?.155:.11);
  const rig=new T.Group();rig.name='Gyrophares '+(zone==='Front'?'avant':'arrière');g.add(rig);const lights=[];
  const material=()=>new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:0,roughness:.2});
  if(round){for(const x of technology==='round-single'?(kind==='EPA'&&zone==='Rear'?[-.99,.99]:[kind==='FPT'&&zone==='Rear'?-.99:0]):technology==='round-double'?[-.65,.65]:defaults?lamps.map(l=>l.position.x):kind==='CCF'&&zone==='Rear'?[0]:slim&&zone==='Rear'?[-.88,.88]:[-.65,.65]){if(slim){cylinder(rig,.15,.16,.04,'#263439',x,y-.095,z,16);lights.push(cylinder(rig,.12,.14,.15,material(),x,y,z,18));}else{cylinder(rig,.20,.21,.05,'#263439',x,y-.13,z,16);lights.push(cylinder(rig,.17,.19,.22,material(),x,y,z,18));}}}
  else{const width=technology==='short'?.95:technology==='wide'?(car||['VLI','SAMU'].includes(kind)?1.7:1.95):1.65;const h=slim?.07:.12,d=slim?.2:.28;box(rig,width,slim?.03:.045,d+.02,'#263439',0,y-h/2-(slim?.015:.025),z);for(let i=0;i<8;i++)lights.push(box(rig,width/8-.025,h,d,material(),-width/2+width*(i+.5)/8,y,z));box(rig,width,slim?.02:.025,d+.02,'#b3c2c7',0,y+h/2+.015,z);}
  // Effect installers expect the lamp coordinates in the vehicle frame.
  for(const part of [...rig.children]){g.add(part);part.userData.configuredBlue=true;}g.remove(rig);
  return lights;
 };
 for(const part of [...g.children])if(part.userData.configuredBlue||(g.userData.blueParts||g.userData.beacons||[]).includes(part))g.remove(part);
 g.userData.frontBlue=build('Front',front);g.userData.rearBlue=build('Rear',rear);
 g.userData.beacons=[...g.userData.frontBlue,...g.userData.rearBlue];
 g.userData.signalFront=options.signalFront||(kind==='CCF'?'round':options.signalStyle||'standard');g.userData.signalRear=kind==='FPT'&&!['none','round-single','round-double'].includes(options.signalRear)?'round-single':options.signalRear||(kind==='CCF'?'round':options.signalStyle||'standard');
}
function stationIdentity(g,kind){
 if(g.userData.medicalAmbulance)kind='VSAV';else if(g.userData.firstAid)kind='PS';
 const heavy=['PS','FPT','CCF','EPA','CCGC','VSR','PC','VPCE'].includes(kind),raise=kind==='CCF'?.38:0;
 const master=g.userData.bodyStyle==='renault-master';const x=master?1.035:heavy?1.305:kind==='VSAV'?1.135:g.userData.bodyStyle==='service-car'?.99:['VLI','VLCG'].includes(kind)&&g.userData.bodyStyle!=='hilux-pickup'?.98:1.09,y=master?1.12:heavy?1.54+raise:kind==='VSAV'?1.15:.98,z=master?1.42:heavy?(['PS','CCF','FPT','VSR'].includes(kind)?g.userData.length/2-2.15:g.userData.length/2-.65):kind==='VSAV'?1.05:.48;
 const spot=g.userData.identityAt;
 for(const side of[-1,1]){
  const badge=new T.Group();badge.name='Écusson CIS Centre';badge.userData.liveryDecal=true;const at={...spot,...(side<0?spot?.left:null)};badge.position.set(side*(at.x??x),at.y??y,at.z??z);badge.rotation.y=side*Math.PI/2;badge.scale.setScalar(at.scale??1);g.add(badge);
  panel(badge,[[-.16,.2,0],[.16,.2,0],[.15,-.09,0],[0,-.22,0],[-.15,-.09,0]],'#edcc75');
  panel(badge,[[-.135,.17,.004],[.135,.17,.004],[.127,-.075,.004],[0,-.19,.004],[-.127,-.075,.004]],'#203e50');
  panel(badge,[[-.11,-.03,.008],[-.035,.055,.008],[.02,-.005,.008],[.075,.09,.008],[.11,-.03,.008]],'#d4dddb');
  panel(badge,[[0,-.13,.012],[.06,-.05,.012],[.025,.045,.012],[-.015,-.01,.012],[-.05,-.065,.012]],'#e45038');
  const name=sign(g,'CIS CENTRE',heavy?.95:.73,.12,side*((at.x??x)+.006),at.nameY??y-.34,at.nameZ??at.z??z,null,'#fff0d0');name.rotation.y=side*Math.PI/2;if(at.nameScale)name.scale.multiplyScalar(at.nameScale);name.name='Inscription CIS Centre';
 }
 g.userData.station='CIS Centre';
}
function profile(parent,points,width,color){const shape=new T.Shape();points.forEach(([z,y],i)=>i?shape.lineTo(z,y):shape.moveTo(z,y));shape.closePath();const geometry=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false});geometry.rotateY(-Math.PI/2);geometry.translate(width/2,0,0);const m=new T.Mesh(geometry,typeof color==='object'?color:mat(color));m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function softenedProfile(parent,draw,width,color,bevel=.045){const shape=new T.Shape();draw(shape);shape.closePath();const geometry=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:bevel,bevelThickness:bevel});geometry.rotateY(-Math.PI/2);geometry.translate(width/2,0,0);const m=new T.Mesh(geometry,typeof color==='object'?color:mat(color,.54,.05));m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function panel(parent,points,color){const vertices=[];for(let i=1;i<points.length-1;i++)vertices.push(...points[0],...points[i],...points[i+1]);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();if(!panelMats.has(color)){const material=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.2,metalness:.25});material.userData.shared=true;panelMats.set(color,material);}const m=new T.Mesh(geo,panelMats.get(color));parent.add(m);return m;}
// Clip reflective bands to the body panel: no floating bars or protruding ends.
export function reflectiveBands(mesh,x0,x1,y0,y1,slope,offsets,band,z){
 mesh.userData.liveryDecal=true;
 const vertices=[];
 for(const offset of offsets){let poly=[[x0,offset+slope*x0],[x1,offset+slope*x1],[x1,offset+band+slope*x1],[x0,offset+band+slope*x0]];
  for(const [edge,above]of [[y0,true],[y1,false]]){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ina=above?a[1]>=edge:a[1]<=edge,inb=above?b[1]>=edge:b[1]<=edge;if(ina)out.push(a);if(ina!==inb){const t=(edge-a[1])/(b[1]-a[1]);out.push([a[0]+(b[0]-a[0])*t,edge]);}}poly=out;}
  for(let i=1;i<poly.length-1;i++)for(const p of[poly[0],poly[i],poly[i+1]])vertices.push(p[0],p[1],z);
 }
 const geo=mesh.geometry;geo.setIndex(null);geo.deleteAttribute('normal');geo.deleteAttribute('uv');geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();geo.computeBoundingSphere();mesh.position.set(0,0,0);mesh.rotation.set(0,0,0);mesh.material.side=T.DoubleSide;return mesh;
}
function chevronPanel(parent,half,y0,y1,z,color){
 const pieces=[];for(const side of[-1,1]){const mesh=box(parent,1,1,1,color);mesh.name='Chevrons réfléchissants ajustés';reflectiveBands(mesh,side<0?-half:0,side<0?0:half,y0,y1,side*.65,Array.from({length:30},(_,i)=>y0-half-1+i*.38),.19,z);pieces.push(mesh);}return pieces;
}
function pickupModel(parent,kind='VLCG',hilux=false){
 const g=new T.Group();parent.add(g);const smur=kind==='SAMU',red=smur?'#e5ed35':'#cb3030',yellow=smur?'#175a9d':'#e7e83e',black='#263137',glass='#28414b',silver='#b9c4c4',front=2.6,back=-2.6;
 box(g,1.9,.28,5.1,black,0,.55,0);profile(g,[[-.85,.72],[front,.72],[front,1.18],[2.3,1.38],[1.3,1.45],[.7,2.08],[-.85,2.08]],1.96,red);
 panel(g,[[-.84,1.47,1.31],[.84,1.47,1.31],[.82,2.09,.7],[-.82,2.09,.7]],glass);box(g,1.9,.08,1.55,red,0,2.09,-.08);
 box(g,1.96,.75,1.72,red,0,1.08,-1.74);box(g,1.95,.57,1.7,red,0,1.73,-1.74);box(g,2,.08,1.78,smur?red:yellow,0,2.05,-1.74);
 const wheels=[],headlights=[],beacons=[],rearAmber=[];
 for(const side of[-1,1]){const x=side*.99;for(const [a,b]of[[.68,.05],[-.04,-.78]])panel(g,[[x,1.45,a+.1],[x,2,a],[x,2,b],[x,1.45,b]],glass);box(g,.025,.9,.025,black,x,1.3,-.02);for(const z of[.15,-.61])box(g,.04,.06,.18,black,x,1.4,z);box(g,.16,.18,.25,black,side*1.1,1.58,1.05);box(g,.12,.07,2.8,silver,side*1.03,.61,-.1);box(g,.03,.085,4.7,yellow,x,1.12,-.15);const label=sign(g,smur?'SAMU 41':kind==='VLI'?'INFIRMIER':'CHEF DE GARDE',smur?2.12:1.55,smur?.46:.22,x+side*.024,1.29,.2,red,smur?'#174d91':'#f5ebdc');label.rotation.y=side*Math.PI/2;if(smur){label.material.map.dispose();label.material.map=textTexture('SAMU 41',{background:red,color:'#174d91',size:86});}label.name=smur?'Grand marquage SAMU 41 · flanc':'Marquage véhicule';if(smur){const unit=sign(g,'SMUR 41',1.38,.30,x+side*.028,1.82,-1.7,red,'#174d91');unit.rotation.y=side*Math.PI/2;unit.material.map.dispose();unit.material.map=textTexture('SMUR 41',{background:red,color:'#174d91',size:86});unit.name='Grand marquage SMUR 41 · cellule';const medical=sign(g,'✚',.42,.42,x+side*.031,1.43,-1.7,'#174d91','#ffffff');medical.rotation.y=side*Math.PI/2;medical.material.map.dispose();medical.material.map=textTexture('✚',{background:'#174d91',color:'#ffffff',width:128,height:128,size:94});medical.name='Emblème médical SMUR';}box(g,.03,.28,.95,glass,x,1.76,-1.7);
 for(const z of[1.64,-1.66]){const w=cylinder(g,.46,.46,.25,black,side*1.02,.56,z,16);w.rotation.z=Math.PI/2;wheels.push(w);cylinder(g,.27,.27,.27,silver,side*1.03,.56,z,12).rotation.z=Math.PI/2;const arch=new T.Mesh(new T.TorusGeometry(.5,.08,5,16,Math.PI),mat(black));arch.rotation.y=Math.PI/2;arch.position.set(side*1.02,.56,z);g.add(arch);}
 headlights.push(box(g,.4,.18,.04,new T.MeshStandardMaterial({color:'#eef0dd',emissive:'#fff1b3',emissiveIntensity:0}),side*.72,1.24,front+.04));box(g,.14,.42,.045,'#d34332',side*.86,1.15,back-.04);}
 frontBumper(g,1.96,.82,.36,front,yellow);box(g,.94,.26,.04,black,0,1.25,front+.045);for(const y of[1.16,1.25,1.34])box(g,.85,.025,.025,silver,0,y,front+.075);box(g,1.9,.18,.19,black,0,.72,back-.05);box(g,1.65,.4,.035,yellow,0,1.18,back-.04);box(g,.35,.04,.05,black,0,1.4,back-.08);
 if(smur){const hood=sign(g,'SMUR',1.62,.58,0,1.535,1.72,red,'#174d91');hood.rotation.x=-Math.PI/2-.06;hood.name='Grand marquage SMUR · capot';const roof=sign(g,'SMUR 41',1.76,.72,0,2.098,-1.72,red,'#174d91');roof.rotation.x=-Math.PI/2;roof.name='Grand marquage SMUR 41 · toit';const rear=sign(g,'SMUR 41',1.48,.34,0,1.22,back-.071,red,'#174d91');rear.rotation.y=Math.PI;rear.name='Grand marquage SMUR 41 · arrière';const rearMedical=sign(g,'✚',.38,.38,.62,1.67,back-.072,'#174d91','#ffffff');rearMedical.rotation.y=Math.PI;rearMedical.material.map.dispose();rearMedical.material.map=textTexture('✚',{background:'#174d91',color:'#ffffff',width:128,height:128,size:94});rearMedical.name='Emblème médical SMUR · arrière';}
 chevronPanel(g,.80,.99,1.37,back-.061,smur?'#d73535':red);
 if(!smur){const hoodBands=chevronPanel(g,.86,1.36,2.28,0,yellow);for(const mesh of hoodBands){const a=mesh.geometry.attributes.position;for(let i=0;i<a.count;i++){const z=a.getY(i);a.setXYZ(i,a.getX(i),1.456-(z-1.3)*.07,z);}mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();}}
 const blueStart=g.children.length;box(g,1.52,.055,.38,black,0,2.17,.08);for(let i=0;i<8;i++){const x=-.665+i*.19;beacons.push(box(g,.17,.14,.25,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:0}),x,2.26,.1));rearAmber.push(box(g,.16,.09,.04,new T.MeshStandardMaterial({color:'#dba441',emissive:'#ff9d16',emissiveIntensity:0}),x,1.95,back-.05));}
 const light=new T.PointLight('#0754ff',0,15,2),ring=new T.Mesh(new T.RingGeometry(3.5,3.58,32),mat('#83d3e6'));light.position.set(0,2.5,.1);ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=light.visible=false;g.add(light,ring);g.userData={blueParts:g.children.slice(blueStart).filter(p=>p.geometry&&(beacons.includes(p)||p.position.y>2.1)),kind,bodyStyle:'hilux-pickup',playerVehicle:kind==='VLCG'?(hilux?'hilux':'van'):undefined,length:5.2,wheels,headlights,beacons,rearAmber,light,ring};return g;
}
export function helmetF1(parent,color='#c5cece'){
 const h=new T.Group();h.name='Casque F1';parent.add(h);
 const shell=new T.Mesh(new T.SphereGeometry(.3,12,8,0,Math.PI*2,0,Math.PI*.67),mat(color,.28,.55));shell.position.set(0,1.73,-.035);shell.scale.set(1,1.04,1.08);h.add(shell);
 box(h,.12,.055,.38,color,0,2.015,-.04);box(h,.5,.065,.12,'#303b3e',0,1.79,.22);
 for(const side of[-1,1]){box(h,.09,.2,.23,color,side*.255,1.62,-.07);box(h,.06,.12,.07,'#262e33',side*.23,1.47,.03);}
 const visor=new T.Mesh(new T.SphereGeometry(.285,12,5,-.88,1.76,.75,.92),mat('#9a8751',.22,.6));visor.position.set(0,1.73,.005);h.add(visor);box(h,.42,.26,.055,'#555e5c',0,1.43,-.245);return h;
}
function frontBumper(g,width,y,height,front,color){
 const w=width/2,depth=.24,shape=new T.Shape();
 shape.moveTo(-w+.12,-height/2);shape.lineTo(w-.12,-height/2);shape.lineTo(w,-height*.22);shape.lineTo(w,height*.28);shape.lineTo(w-.12,height/2);shape.lineTo(-w+.12,height/2);shape.lineTo(-w,height*.28);shape.lineTo(-w,-height*.22);shape.closePath();
 const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.035,bevelThickness:.025});
 const shell=new T.Mesh(geometry,mat(color));shell.position.set(0,y,front-.1);shell.castShadow=true;g.add(shell);
 box(g,width*.48,height*.28,.025,'#263136',0,y+.045,front+.17);
 box(g,width*.81,.055,.14,'#354044',0,y-height*.45,front+.045);
 for(const side of[-1,1]){box(g,width*.15,height*.45,.025,'#303b40',side*width*.37,y,front+.17);box(g,width*.09,height*.15,.025,'#e1e5dc',side*width*.37,y+.025,front+.187);}
 box(g,.49,.115,.026,'#e5e8dc',0,y-height*.27,front+.176);
}
function vanModel(parent,kind,color,options={}){const g=new T.Group();parent.add(g);const compact=kind==='VLCG'||kind==='VLI'||kind==='SAMU',ambulance=kind.startsWith('VSAV'),civilian=kind==='VLCG'&&color!=='#bd292b',car=kind==='VLCG'&&options.serviceCar===true,smallNose=kind==='VLI',red=kind==='SAMU'?'#eeeeda':ambulance?'#d32628':color,fluoro=kind==='SAMU'?'#258dcc':ambulance?'#eaf21d':'#dfec36',rubber='#20282b',glass='#263e48',silver=mat('#b7c0c0',.25,.7);const length=compact?4.45:6.25,width=compact?1.88:2.12,front=length/2,back=-length/2,w=width/2;const wheelR=compact?.37:.46,axleFront=compact?1.32:1.94,axleBack=compact?-1.35:-1.95;const wheels=[],headlights=[];
box(g,width-.15,.22,length-.15,rubber,0,.53,0);
const top=car?1.52:compact?1.97:2.65,hood=car?1.02:compact?1.17:1.38,windBase=compact?1.66:2.4,windTop=car?.78:compact?.91:1.59;
profile(g,car?[[back,.58],[front,.58],[front,.9],[front-.25,hood],[windBase,hood+.08],[windTop,top-.09],[windTop-.2,top],[-1.75,top-.02],[back+.06,1.12],[back,1]]:[[back,.65],[front,.65],[front,hood-.15],[front-.25,hood],[windBase,hood+.15],[windTop,top-.16],[windTop-.2,top],[ambulance?-.15:back+.18,top],[back,top-.14]],width,red);
if(ambulance){
 // Renault cellule: cabine distincte et pavillon de cellule légèrement galbé,
 // avec un raccord incliné au lieu du parallélépipède posé sur le châssis.
 profile(g,[[back,.72],[.74,.72],[.74,2.48],[.54,2.73],[.32,2.82],[back+.18,2.82],[back,2.62]],width+.1,red);
 box(g,width+.02,.08,3.42,red,0,2.85,back+1.73);box(g,.85,.16,.85,'#edeedf',0,3.01,back+2.65);ambulanceSides(g,w,back,red,fluoro);
 const ambulanceLabel=sign(g,'AMBULANCE',1.62,.23,0,2.52,front-.33,red,fluoro);ambulanceLabel.rotation.x=-.36;
 const badge=box(g,.2,.2,.025,'#d8ded9',0,1.18,front+.085);badge.rotation.z=Math.PI/4;
}
const roofLength=car?2.3:ambulance?1.22:length-1.25;box(g,width-.06,car?.07:.13,roofLength,red,0,top+.02,car?-.585:ambulance?1.12:back+roofLength/2+.1);
// Pare-brise incliné, capot court et calandre abaissée : silhouette utilitaire.
panel(g,[[-w+.15,hood+(car?.09:.17),windBase+.02],[w-.15,hood+(car?.09:.17),windBase+.02],[w-.18,top-(car?.1:.19),windTop+.02],[-w+.18,top-(car?.1:.19),windTop+.02]],glass);
if(car)panel(g,[[-w+.15,1.161,-2.135],[w-.15,1.161,-2.135],[w-.16,1.454,-1.815],[-w+.16,1.454,-1.815]],glass);
for(const side of[-1,1]){const xx=side*(w+.016);panel(g,car?[[xx,1.1,windBase-.09],[xx,top-.1,windTop-.07],[xx,top-.1,.08],[xx,1.1,.08]]:[[xx,hood+.22,windBase-.08],[xx,top-.23,windTop-.08],[xx,top-.23,compact?.17:.56],[xx,hood+.22,compact?.09:.48]],glass);if(car){panel(g,[[xx,1.1,-.02],[xx,top-.1,-.02],[xx,top-.1,-.95],[xx,1.1,-.95]],glass);panel(g,[[xx,1.1,-1.03],[xx,top-.1,-1.03],[xx,top-.13,-1.66],[xx,1.13,-1.98]],glass);box(g,.03,.035,2.2,rubber,side*(w-.14),top+.075,-.6);box(g,.025,.46,.025,rubber,xx,.85,.02);}box(g,.06,.07,.27,rubber,xx,car?1.04:hood+.03,compact?-.5:-.3);if(car)box(g,.06,.05,.24,rubber,xx,1.04,.35);box(g,.045,car?.14:.35,compact?2.8:1.55,rubber,xx,car?.62:.87,compact?-.15:.63);box(g,.15,car?.15:.23,.29,rubber,side*(w+.16),hood+(car?.17:.35),windBase-.18);box(g,.15,.08,.35,rubber,side*(w+.06),hood+(car?.11:.26),windBase-.2);if(!civilian&&!car){box(g,.045,.07,ambulance?1.7:length-.35,fluoro,side*(w+.035),car?.93:1.18,ambulance?.86:0);if(compact){for(let i=0;i<12;i++)for(let row=0;row<2;row++)if((i+row)%2===0)box(g,.04,car?.11:.15,.27,fluoro,side*(w+.045),(car?.77:1.05)+row*(car?.12:.16),-1.85+i*.31);}const sig=sign(g,kind==='VTU'?'VTU • SAPEURS-POMPIERS':compact?(kind==='SAMU'?'SAMU 15':kind==='VLI'?'INFIRMIER • SAPEURS-POMPIERS':car?'SAPEURS-POMPIERS • VLCG':'SAPEURS-POMPIERS'):'CIS CENTRE',ambulance?1.15:car?2.1:compact?2.4:2.9,car?.13:compact?.2:.27,side*(w+.06),car?1.005:compact?1.57:ambulance?1.45:1.85,ambulance?.48:car?-.05:-.7,red,'#fff3d3');sig.rotation.y=side*Math.PI/2;if(ambulance)sig.visible=false;}}
frontBumper(g,width,car?.66:smallNose?.70:.88,car||smallNose?.29:.43,front,car?red:civilian?rubber:fluoro);if(!ambulance)profile(g,[[front-.43,hood-.02],[front,hood-.15],[front,hood-.03],[front-.43,hood+.1]],width-.03,red);box(g,width*.64,car?.24:smallNose?.28:.47,.045,rubber,0,car?.84:smallNose?.96:1.15,front+.02);for(let i=0;i<3;i++)box(g,width*.57,.033,.055,silver,0,(car?.76:smallNose?.87:1)+i*(car||smallNose?.07:.12),front+.045);for(const side of[-1,1]){if(smallNose)box(g,.43,.19,.045,rubber,side*(w-.24),1.025,front+.028);const lamp=box(g,car?.42:smallNose?.35:.39,car?.13:smallNose?.125:.21,.065,new T.MeshStandardMaterial({color:'#eeeccd',emissive:'#fff1b3',emissiveIntensity:0}),side*(w-.24),car?1:smallNose?1.025:1.28,front+(smallNose?.055:.025));headlights.push(lamp);lamp.rotation.z=side*.1;if(kind!=='VTU')box(g,car?.28:.12,car?.12:.2,.065,'#de4a32',side*(w-.18),car?.91:1.42,back-.06);box(g,.16,.11,.06,'#dddac7',side*(w-.22),car?.59:.7,front+.16);}
box(g,.6,.13,.035,'#e4e8de',0,car?.6:smallNose?.64:.72,front+.16);if(!civilian&&!car&&!ambulance){
 const parts=chevronPanel(g,w-.08,front-.42,front-.02,0,fluoro);
 for(const mesh of parts){const a=mesh.geometry.attributes.position;for(let i=0;i<a.count;i++){const z=a.getY(i);a.setXYZ(i,a.getX(i),hood+.106-(z-(front-.43))*.13/.43,z);}mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();}
 if(kind!=='VTU')chevronPanel(g,w-.12,.91,1.65,back-.066,fluoro);
}
for(const side of[-1,1])for(const zz of[axleFront,axleBack]){const arch=new T.Mesh(new T.TorusGeometry(wheelR+.055,.08,5,18,Math.PI),mat(rubber));arch.position.set(side*(w+.035),wheelR+.12,zz);arch.rotation.y=Math.PI/2;g.add(arch);const wheel=cylinder(g,wheelR,wheelR,.22,rubber,side*(w+.035),wheelR+.13,zz,20);wheel.rotation.z=Math.PI/2;wheels.push(wheel);const hub=cylinder(g,wheelR*.62,wheelR*.62,.24,silver,side*(w+.045),wheelR+.13,zz,16);hub.rotation.z=Math.PI/2;for(let j=0;j<6;j++){const a=j*Math.PI/3;const hole=cylinder(g,.033,.033,.253,rubber,side*(w+.05),wheelR+.13+Math.sin(a)*wheelR*.42,zz+Math.cos(a)*wheelR*.42,6);hole.rotation.z=Math.PI/2;}}
const blueStart=g.children.length,beacons=[],commandAmber=[];
if(car){
 // A single magnetic beacon rests on the driver's side of the plain roof.
 const x=-.62,z=.2; cylinder(g,.23,.23,.06,rubber,x,top+.085,z,16);
 beacons.push(cylinder(g,.19,.21,.22,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15,roughness:.22}),x,top+.225,z,16));
 }else if((kind==='VLCG'||kind==='VLI')&&!civilian){const z=.25,y=2.175;for(const x of[-.52,.52])box(g,.12,.055,.32,rubber,x,2.0775,z);box(g,1.66,.04,.38,rubber,0,y-.085,z);box(g,1.66,.025,.38,'#b3c2c7',0,y+.075,z);for(let i=0;i<8;i++){const x=-.665+i*.19;beacons.push(box(g,.17,.12,.18,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:0,roughness:.2}),x,y,z+.10));commandAmber.push(box(g,.17,.12,.10,new T.MeshStandardMaterial({color:'#da901c',emissive:'#ff9d16',emissiveIntensity:.03,roughness:.25}),x,y,z-.155));}
 const trim=box(g,1.66,.025,.14,'#b3c2c7',0,y+.075,z-.155);trim.userData.amberPart=true;const rail=box(g,1.66,.04,.14,rubber,0,y-.085,z-.155);rail.userData.amberPart=true;
 }else if(!civilian&&!ambulance){for(const z of compact?[.2]:[.75,back+.4]){cylinder(g,.22,.24,.06,rubber,0,top+.12,z,10);beacons.push(cylinder(g,.2,.21,.22,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15}),0,top+.25,z,10));}}const blueParts=g.children.slice(blueStart).filter(p=>!commandAmber.includes(p)&&!p.userData.amberPart);const penetrationLights=[];
if(ambulance){
 // Rampe basse à optiques claires et pavillon fluorescent, d’après la référence fournie.
 for(const b of beacons)g.remove(b);beacons.length=0;
 box(g,2.09,.16,1.42,fluoro,0,2.76,1.09);
 for(const side of[-1,1])profile(g,[[.38,2.67],[1.75,2.67],[1.59,2.84],[.58,2.94]],.12,fluoro).position.x=side*1.01;
 const barWidth=options.signalStyle==='wide'?1.9:.975;
 if(options.signalStyle==='round'){for(const x of[-.7,.7]){cylinder(g,.23,.24,.055,rubber,x,2.91,1.12);beacons.push(cylinder(g,.2,.22,.23,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15}),x,3.05,1.12));}}
 else{box(g,barWidth,.055,.36,rubber,0,2.91,1.12);box(g,barWidth-.015,.035,.33,'#cbd6d6',0,3.06,1.12);}
 const led=(w,h,d,x,y,z)=>{const lamp=box(g,w,h,d,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15,roughness:.23,metalness:.15}),x,y,z);beacons.push(lamp);return lamp;};
 if(options.signalStyle!=='round')for(let i=0;i<8;i++)led(.1*barWidth/.975,.11,.32,(-.4025+i*.115)*barWidth/.975,2.99,1.12);
 for(const side of[-1,1]){
  box(g,.3,.14,.04,rubber,side*.55,1.17,front+.052);
  penetrationLights.push(led(.23,.09,.045,side*.55,1.17,front+.072));

 }
 // Symmetrical clipped chevrons follow both facets of the actual bonnet.
 const hoodY=z=>z<=front-.25?hood+.15-(z-windBase)*.15/(front-.25-windBase):hood-(z-(front-.25))*.15/.25;
 for(const side of[-1,1])for(const [z0,z1]of[[windBase+.035,front-.25],[front-.25,front-.025]]){
  const stripe=box(g,1,1,1,fluoro);stripe.name='Chevron réfléchissant capot';
  reflectiveBands(stripe,side<0?-w+.065:0,side<0?0:w-.065,z0,z1,side*.48,Array.from({length:10},(_,i)=>windBase-1+i*.29),.145,0);
  const a=stripe.geometry.attributes.position;for(let j=0;j<a.count;j++){const z=a.getY(j);a.setXYZ(j,a.getX(j),hoodY(z)+.006,z);}stripe.geometry.computeVertexNormals();stripe.geometry.computeBoundingSphere();
 }

}
if(kind==='VTU')utilityRear(g,back,red,fluoro);
if(kind==='VPL')for(const side of[-1,1]){const label=sign(g,'PLONGEURS',2.3,.35,side*1.09,1.85,-.6,'#bd292b','#ffffff');label.rotation.y=side*Math.PI/2;}
const light=new T.PointLight('#0754ff',0,15,2);light.visible=false;light.position.set(0,top+.5,1);g.add(light);const ring=new T.Mesh(new T.RingGeometry(length*.65,length*.65+.09,48),new T.MeshBasicMaterial({color:'#83d3e6',transparent:true,opacity:.65,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=false;g.add(ring);const rearAmber=car?[]:commandAmber.length?commandAmber:ambulance?vsavAmberBar(g,back):amberRear(g,top-.12,back-.1);const rearBlue=ambulance?(options.signalStyle==='round'?[-.7,.7].map(x=>cylinder(g,.2,.22,.23,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15}),x,3.02,back+.02)):vsavBlueBar(g,back,options.signalStyle==='short'?.5:1)):[];beacons.push(...rearBlue);g.userData={blueParts,kind,headlights,wheels,beacons,penetrationLights,light,ring,length,rearAmber,rearBlue,penetrationY:car?.72:undefined,penetrationOffset:car?.155:undefined,playerVehicle:kind==='VLCG'&&!civilian?(car?'car':'van'):undefined,bodyStyle:car?'service-car':compact?'compact-utility':ambulance?'master-ambulance':'master-panel-van'};return g;}

function ambulanceSides(g,w,back,red,yellow){
 const black='#24343a',metal='#b7c4c5';
 for(const side of[-1,1]){
  const face=side*(w+.078),out=side*(w+.105);
  for(const y of[.82,2.7])box(g,.032,.055,3.72,yellow,face,y,back+1.94);
  for(const z of[back+.10,.65])box(g,.032,1.88,.045,yellow,face,1.76,z);
  // The access door is ahead of the rear axle, with a narrow flush surround.
  const door=.03;
  box(g,.034,1.71,.96,black,out,1.68,door);
  box(g,.037,1.65,.90,red,out+side*.022,1.68,door);
  for(const z of[door-.47,door+.47])box(g,.046,1.7,.026,metal,out+side*.025,1.68,z);
  for(const y of[.83,2.53])box(g,.046,.026,.96,metal,out+side*.025,y,door);
  box(g,.05,.58,.62,black,out+side*.034,2.04,door);
  box(g,.055,.48,.52,'#344e55',out+side*.038,2.04,door);
  box(g,.07,.055,.19,black,out+side*.053,1.37,door-.27);
  box(g,.15,.08,1.05,'#9ca8a7',out+side*.055,.74,door);
  // Protective sill follows the rear wheel instead of crossing the tyre.
  for(const [center,length]of[[-2.85,.45],[-1.12,.40],[.11,1.06]])box(g,.07,.17,length,black,face,.72,center);
  for(const z of[-2.52,-1.38])box(g,.07,.24,.07,black,face,.91,z);
  box(g,.075,.07,1.15,black,face,1.065,-1.95);
  for(const z of[back+.055,.69])box(g,.065,1.98,.045,metal,face+side*.006,1.76,z);
  box(g,.045,.055,3.74,metal,face,2.78,back+1.93);
  box(g,.055,.69,1.53,black,out+side*.028,1.92,-1.77);box(g,.06,.57,1.39,'#344e55',out+side*.034,1.92,-1.77);
  // Markings sit above and below the flush side window.
  for(const [text,y,height]of[['SAPEURS-POMPIERS',2.43,.23],['SECOURS À PERSONNE',1.34,.17]]){
   const label=sign(g,text,2.02,height,out+side*.055,y,-1.77,null,'#fff2d4');label.rotation.y=side*Math.PI/2;
  }
 }
}

export function utilityRear(parent,back,red,yellow){
 const g=new T.Group();g.name='Portes arrière VTU';parent.add(g);const face=back-.055,black='#202b32',metal='#b8c3c4';
 box(g,1.88,1.83,.045,black,0,1.6,face);
 for(const side of[-1,1]){
  const x=side*.46;box(g,.9,1.76,.06,red,x,1.6,face-.035);
  const bands=box(g,1,1,1,yellow);bands.name='Chevrons VTU';reflectiveBands(bands,x-.435,x+.435,.735,2.465,-side,Array.from({length:13},(_,i)=>-2+i*.34),.17,face-.069);
  box(g,.64,.48,.025,black,x,2.08,face-.082);box(g,.55,.38,.02,'#314a53',x,2.09,face-.099);
  box(g,.07,.22,.045,black,side*.1,1.48,face-.105);
  for(const y of[1.04,2.24]){box(g,.12,.1,.09,metal,side*.89,y,face-.08);box(g,.035,.15,.1,metal,side*.935,y,face-.08);}
  box(g,.16,.77,.08,black,side*.99,1.17,face-.025);
  for(const [y,color]of[[1.43,'#d93b32'],[1.22,'#e89b36'],[1.02,'#ede9cf'],[.84,'#d93b32']])indicator(box(g,.115,.14,.035,color,side*.99,y,face-.08),color==='#e89b36');
 }
 box(g,2.05,.17,.27,black,0,.63,back-.15);box(g,1.64,.065,.34,metal,0,.73,back-.28);
 for(let i=-5;i<=5;i++)box(g,.018,.008,.28,'#667779',i*.14,.767,back-.28);
 const plate=sign(g,'VALMONT',.47,.13,0,.95,face-.095,'#ecedde','#24323b');plate.rotation.y=Math.PI;
 box(g,.44,.055,.03,'#d73830',0,2.46,face-.082);
}
function amberRear(g,y,z){return[-1,1].map(side=>{const m=box(g,.42,.12,.07,new T.MeshStandardMaterial({color:'#d78316',emissive:'#ff9d16',emissiveIntensity:.03}),side*.7,y,z);return m;});}
// Cellule sanitaire : 2,85 m utiles, comme un VSAV sur base fourgon 3,5 t.
const CELL=2.85;
function cellAmbulance(parent,options={}){
 const g=new T.Group();parent.add(g);
 const length=5.95,front=length/2,back=-length/2,w=1.07,smur=!!options.smur,red=smur?'#efee25':'#cf292d',yellow=smur?'#154c9e':'#e9ed35',black='#202b30',glass='#243b44',silver='#b8c2c0';
 const wheels=[],headlights=[],beacons=[];
 // Base basse et silhouette Renault : capot court, pare-brise incliné et raccord propre avec la cellule.
 box(g,1.48,.18,length-.2,black,0,.49,0);
 const cab=softenedProfile(g,s=>{s.moveTo(.43,.67);s.lineTo(1.43,.67);s.lineTo(1.43,.59);s.absarc(2,.59,.57,Math.PI,0,true);s.lineTo(2.57,.67);s.lineTo(front-.08,.67);s.quadraticCurveTo(front+.18,.77,front+.10,1.19);s.lineTo(front+.04,1.37);s.lineTo(front-.12,1.42);s.lineTo(2.36,1.54);s.lineTo(1.57,2.47);s.quadraticCurveTo(1.44,2.63,1.22,2.66);s.lineTo(.43,2.66);},2.02,red,.025);cab.name='Cabine Renault profilée';
 // Original cross-section: shoulders narrow gradually toward the roof.
 const cabVertices=cab.geometry.attributes.position;
 for(let i=0;i<cabVertices.count;i++){const y=cabVertices.getY(i),t=Math.max(0,Math.min(1,(y-1.5)/1.16));const nose=Math.max(0,Math.min(1,(cabVertices.getZ(i)-2.5)/.85));cabVertices.setX(i,cabVertices.getX(i)*(1-.1*t)*(1-.12*nose));if(y<1.6){const x=cabVertices.getX(i);cabVertices.setZ(i,cabVertices.getZ(i)-nose*(.16+.22*x*x));}}
 cab.geometry.computeVertexNormals();cab.geometry.computeBoundingSphere();
 softenedProfile(g,s=>{s.moveTo(back+.02,.7);s.lineTo(-2.59,.7);s.lineTo(-2.59,.59);s.absarc(-2.02,.59,.57,Math.PI,0,true);s.lineTo(-1.45,.7);s.lineTo(.66,.7);s.lineTo(.66,2.68);s.quadraticCurveTo(.56,2.82,.38,2.87);s.lineTo(back+.2,2.87);s.quadraticCurveTo(back+.03,2.82,back+.02,2.69);s.lineTo(back+.02,2.5);s.lineTo(back+CELL+.08,2.5);s.lineTo(back+CELL+.08,1.25);s.lineTo(back+.02,1.25);},2.13,red,.04).name='Cellule sanitaire monobloc';
 // Cellule ouverte à l'arrière : parois extérieures conservées, intérieur visible portes ouvertes.
 for(const side of[-1,1])box(g,.045,1.29,CELL+.08,red,side*1.0825,1.875,back+.02+(CELL+.08)/2).name='Paroi cellule';
 // L'intérieur passe en retrait de la coque arrondie : sinon ses arêtes rouges masquent les parois blanches.
 ambulanceInterior(g,{x0:-.97,x1:.97,y0:1.3,y1:2.44,back:back+.02,depth:CELL});
 box(g,2.02,.075,.57-back,red,0,2.91,(back+.6)/2);
 box(g,.9,.13,.72,'#ecece2',0,3.015,-.72).name='Aérateur cellule';
 box(g,.38,.1,.38,'#d8dddd',0,3.01,-1.52).name='Extracteur cellule';
 // Pavillon jaune et bandeau frontal prolongent réellement le galbe de la cabine.
 softenedProfile(g,s=>{s.moveTo(.48,2.58);s.lineTo(1.39,2.58);s.quadraticCurveTo(1.34,2.7,1.18,2.73);s.lineTo(.48,2.73);},2.03,yellow,.025).name='Pavillon fluorescent';
 // Pare-brise panoramique, joints et essuie-glaces.
 panel(g,[[-.92,1.57,2.405],[.92,1.57,2.405],[.88,2.48,1.625],[-.88,2.48,1.625]],glass).name='Pare-brise panoramique';
 // Essuie-glaces au repos : couchés dans le plan du pare-brise (pente 0,91 m pour 0,78 m de recul), au bas de la vitre.
 for(const side of[-1,1]){const rest=new T.Group();rest.name='Essuie-glace';rest.position.set(side*.43,1.674,2.342);rest.rotation.x=.862;g.add(rest);const blade=box(rest,.7,.022,.03,black,0,0,0);blade.rotation.y=side*.1;box(rest,.04,.03,.06,black,side*.37,0,.03).name='Pivot essuie-glace';}
 box(g,1.86,.055,.055,black,0,2.5,1.625);
 for(const side of[-1,1]){
  const x=side*1.042;
  panel(g,[[x,1.57,2.27],[side*.947,2.45,1.51],[side*.947,2.45,.81],[x,1.57,.81]],glass).name='Vitre cabine';
  box(g,.03,.94,.025,'#8b2429',x,1.31,.72);box(g,.055,.06,.27,black,x+side*.02,1.48,.73).name='Poignée cabine';
  vanMirror(g,side,1.045,1.64,2.02);
  // Encadrement de cellule continu et protections qui suivent la carrosserie.
  box(g,.03,.055,3.57,yellow,side*1.115,2.7,-1.18);
  for(const [z,span] of [[-2.88,.37],[-.44,2.02]])box(g,.03,.055,span,yellow,side*1.115,.9,z);
  box(g,.03,1.82,.055,yellow,side*1.075,1.8,.59);box(g,.03,1.82,.055,yellow,side*1.1,1.8,back+.15);
  for(const [z,span] of [[-2.9,.35],[-.43,2.02]])box(g,.04,.18,span,black,side*1.115,.76,z).name='Protection latérale';
  // Volet technique juste derrière la cabine, comme sur le véhicule de référence.
  box(g,.04,1.22,.42,yellow,side*1.1,1.75,.37).name='Volet technique';
  for(let i=0;i<9;i++)box(g,.045,.025,.36,'#b5b82f',side*1.106,1.23+i*.13,.37);
  if(side===1){
   const doorZ=-.43;box(g,.028,1.62,.028,'#8e2428',side*1.09,1.76,doorZ);
   for(const z of[doorZ-.45,doorZ+.45])box(g,.046,1.64,.025,silver,side*1.105,1.76,z);
   for(const y of[.94,2.57])box(g,.046,.025,.92,silver,side*1.105,y,doorZ);
   box(g,.045,.5,.68,glass,side*1.113,2.19,doorZ).name='Baie porte sanitaire';
   box(g,.065,.055,.2,black,side*1.125,1.54,doorZ-.26).name='Poignée porte sanitaire';
   box(g,.15,.075,.98,silver,side*1.13,.72,doorZ).name='Marchepied sanitaire';
  }else{
   for(const z of[-.45,-1.35]){box(g,.045,.24,.44,'#758486',side*1.105,2.16,z);for(let i=0;i<4;i++)box(g,.05,.018,.39,'#4e5d60',side*1.112,2.08+i*.055,z);}
  }
  const label=sign(g,smur?'SMUR 2':'CIS CENTRE',smur?1.78:1.4,smur?.43:.2,side*1.14,1.75,-2.08,null,smur?yellow:'#f1eddc');label.rotation.y=side*Math.PI/2;
  const upper=sign(g,smur?'SAMU 41':'SAPEURS-POMPIERS',2.2,smur?.35:.17,side*1.14,smur?2.48:2.78,-1.4,null,smur?yellow:'#f1d978');upper.rotation.y=side*Math.PI/2;
  if(smur){const door=sign(g,'SAMU 41',.91,.22,side*1.07,1.34,1.45,null,yellow);door.rotation.y=side*Math.PI/2;const cross=sign(g,'✚',.45,.45,side*1.14,1.66,-.9,null,yellow);cross.rotation.y=side*Math.PI/2;}
  for(const z of[2.0,-2.02]){const wheel=cylinder(g,.47,.47,.26,black,side*1.04,.58,z,20);wheel.rotation.z=Math.PI/2;wheels.push(wheel);const hub=cylinder(g,.28,.28,.28,silver,side*1.055,.58,z,16);hub.rotation.z=Math.PI/2;const cap=cylinder(g,.105,.105,.3,black,side*1.06,.58,z,12);cap.rotation.z=Math.PI/2;for(let i=0;i<6;i++){const a=i*Math.PI/3,bolt=cylinder(g,.032,.032,.3,black,side*1.06,.58+Math.cos(a)*.205,z+Math.sin(a)*.205,6);bolt.rotation.z=Math.PI/2;}const arch=new T.Mesh(new T.TorusGeometry(.53,.055,5,16,Math.PI),mat(black));arch.position.set(side*1.075,.58,z);arch.rotation.y=Math.PI/2;g.add(arch);}
 }
 // Sculpted bumper: rounded corners and a bowed face instead of a flat box.
 const faceZ=(x,y)=>front+.14-.20*Math.pow(Math.abs(x),2)+(y<1?.035:0);
 const rows=[[.65,.87],[.78,1.00],[1.08,1.025],[1.36,.99]],cols=[-1,-.88,-.64,0,.64,.88,1];
 for(let row=0;row<rows.length-1;row++)for(let col=0;col<cols.length-1;col++){
  const point=(r,k)=>{const [y,width]=rows[r],x=cols[k]*width;return[x,y,faceZ(x,y)];};
  panel(g,[point(row,col),point(row,col+1),point(row+1,col+1),point(row+1,col)],yellow).name='Bouclier galbé';
 }
 for(const side of[-1,1])panel(g,[[side*.87,.65,faceZ(.87,.65)],[side*1.025,1.08,faceZ(1.025,1.08)],[side*.99,1.36,faceZ(.99,1.36)],[side*1.04,1.23,2.72],[side*1.04,.74,2.74]],yellow);
 const onFace=(x,y,offset=.015)=>[x,y,faceZ(x,y)+offset];
 const facePanel=(points,color)=>{
  const vertices=[],n=6;
  for(let k=1;k<points.length-1;k++){
   const a=points[0],b=points[k],c=points[k+1];
   const p=(i,j)=>{const u=i/n,v=j/n,x=a[0]*(1-u-v)+b[0]*u+c[0]*v,y=a[1]*(1-u-v)+b[1]*u+c[1]*v,offset=(a[2]-faceZ(a[0],a[1]))*(1-u-v)+(b[2]-faceZ(b[0],b[1]))*u+(c[2]-faceZ(c[0],c[1]))*v;return[x,y,faceZ(x,y)+offset];};
   for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){vertices.push(...p(i,j),...p(i+1,j),...p(i,j+1));if(i+j<n-1)vertices.push(...p(i+1,j),...p(i+1,j+1),...p(i,j+1));}
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.35}));g.add(mesh);return mesh;
 };

 facePanel([onFace(-.63,.72),onFace(.63,.72),onFace(.7,.86),onFace(-.7,.86)],black).name='Prise d’air basse';
 const plate=sign(g,smur?'SMUR 2':'CIS CENTRE',.54,.115,0,.93,faceZ(0,.93)+.035,'#edeedf',black);plate.name='Plaque de flotte';
 facePanel([onFace(-.5,1.015),onFace(.5,1.015),onFace(.69,1.45),onFace(-.69,1.45)],black).name='Calandre Renault';
 for(const [y,half]of[[1.09,.5],[1.23,.56],[1.405,.65]])for(const side of[-1,1])facePanel([onFace(0,y,.03),onFace(side*half,y,.03),onFace(side*half,y+.022,.03),onFace(0,y+.022,.03)],silver);
 const badge=facePanel([onFace(0,1.22,.045),onFace(.085,1.32,.045),onFace(0,1.42,.045),onFace(-.085,1.32,.045)],silver);badge.name='Losange calandre';
 facePanel([onFace(0,1.25,.047),onFace(.04,1.32,.047),onFace(0,1.39,.047),onFace(-.04,1.32,.047)],black);
 for(const side of[-1,1]){
  const shape=[[side*.56,1.32],[side*.97,1.27],[side*.985,1.46],[side*.7,1.49]];
  facePanel(shape.map(([x,y])=>onFace(x,y,.027)),black).name='Encadrement optique';
  const lamp=facePanel([[side*.61,1.345],[side*.93,1.305],[side*.946,1.435],[side*.72,1.465]].map(([x,y])=>onFace(x,y,.033)),'#e7e9dd');lamp.material=new T.MeshStandardMaterial({color:'#e7e9dd',emissive:'#fff1b3',emissiveIntensity:0,roughness:.2,side:T.DoubleSide});headlights.push(lamp);
  facePanel([[side*.65,1.35],[side*.93,1.315],[side*.92,1.335],[side*.65,1.37]].map(([x,y])=>onFace(x,y,.04)),silver);
  const fog=facePanel([[side*.73,.78],[side*.93,.8],[side*.93,.97],[side*.79,.96]].map(([x,y])=>onFace(x,y,.025)),black);fog.name='Logement antibrouillard';
  const lens=cylinder(g,.055,.055,.025,'#eef1df',side*.85,.875,faceZ(.85,.875)+.045,12);lens.rotation.x=Math.PI/2;
 }
 // Crown the hood in both directions; its markings share exactly that surface.
 const hood=(u,t)=>{const x=u*(1-.055*t),z=2.36+(front+.11-.18*u*u-2.36)*t;return[x,1.62-.13*t-.035*u*u,z];};
 for(let j=0;j<4;j++)for(let i=0;i<8;i++)panel(g,[hood(-1+i/4,j/4),hood(-1+(i+1)/4,j/4),hood(-1+(i+1)/4,(j+1)/4),hood(-1+i/4,(j+1)/4)],red).name='Capot galbé';
 for(const side of[-1,1])for(let band=0;band<3;band++)for(let i=0;i<6;i++){
  const u0=side*i/6,u1=side*(i+1)/6,t0=.12+band*.27+i*.035,t1=t0+.12;
  const lift=(u,t)=>{const p=hood(u,t);p[1]+=.008;return p;};
  if(t1<1)panel(g,[lift(u0,t0),lift(u1,t0+.035),lift(u1,t1+.035),lift(u0,t1)],yellow).name='Chevrons réfléchissants capot';
 }
 const ambulance=sign(g,smur?'SAMU 41':'AMBULANCE',1.42,smur?.29:.19,0,2.54,1.48,yellow,red);ambulance.rotation.x=-.73;
 if(smur){const roof=sign(g,'SMUR 2',1.65,.62,0,3.1,-1.8,red,yellow);roof.rotation.x=-Math.PI/2;roof.name='SMUR 2 · identification aérienne';}
 // Rampes compactes avant/arrière et bande orange arrière. Aucun flash latéral.
 box(g,2.02,.12,.4,'#eef0ea',0,2.93,back+.14).name='Bandeau de signalisation arrière';
 const blueStart=g.children.length;let frontBlue,rearBlue;
 const lowBeacon=(x,z,y)=>{cylinder(g,.15,.16,.04,'#263439',x,y,z,16);return cylinder(g,.12,.14,.15,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15}),x,y+.095,z,18);};
 // Arrière : un gyrophare rond bas à chaque angle du bandeau, la rangée orange entre les deux.
 rearBlue=[-.88,.88].map(x=>lowBeacon(x,back+.14,3.01));
 if(options.signalStyle==='round')frontBlue=[-.63,.63].map(x=>lowBeacon(x,.96,2.93));
 else frontBlue=vsavBlueBar(g,.95,options.signalStyle==='short'?.5:.78);
 beacons.push(...frontBlue,...rearBlue);const blueParts=g.children.slice(blueStart);
 const rearAmber=vsavAmberBar(g,back),light=new T.PointLight('#0754ff',0,15,2),ring=new T.Mesh(new T.RingGeometry(4,4.08,32),new T.MeshBasicMaterial({color:'#83d3e6',transparent:true,opacity:.65}));
 light.position.set(0,3.25,.8);ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=light.visible=false;g.add(light,ring);
 g.userData={blueParts,kind:smur?'SAMU':'VSAV',...(smur?{medicalAmbulance:true}:{}),modelOrigin:'original-procedural',headlights,wheels,beacons,penetrationLights:[],light,ring,length,rearAmber,rearBlue,frontBlue,bodyStyle:'renault-cell-ambulance',ambulanceModel:'cell'};
 return g;
}
function fptsrSignals(g,front,back,round=false){
 const blueStart=g.children.length;
 const blue=()=>new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15,roughness:.22});
 const frontBlue=[],rearBlue=[];
 if(round){for(const [z,list]of [[front-.48,frontBlue],[back+.36,rearBlue]]){cylinder(g,.25,.25,.07,'#263439',0,3.29,z,16);list.push(cylinder(g,.22,.23,.25,blue(),0,3.45,z,20));}}
 else{
  for(const side of[-1,1])box(g,.2,.07,.32,'#303b3e',side*.68,3.27,front-.48);
  box(g,2.16,.07,.43,'#263439',0,3.33,front-.48);
  for(let i=0;i<8;i++)frontBlue.push(box(g,.245,.16,.4,blue(),-.91+i*.26,3.44,front-.48));
  box(g,2.16,.035,.43,'#becacb',0,3.535,front-.48);
  box(g,1.18,.07,.34,'#263439',0,3.27,back+.36);
  for(let i=0;i<4;i++)rearBlue.push(box(g,.25,.16,.31,blue(),-.42+i*.28,3.39,back+.36));
  box(g,1.18,.035,.34,'#becacb',0,3.485,back+.36);
 }
 const blueParts=g.children.slice(blueStart);
 const amberStart=g.children.length;
 box(g,2.14,.25,.15,'#263439',0,2.83,back-.15);
 box(g,2.16,.035,.17,'#b6c4c4',0,2.975,back-.15);
 const rearAmber=Array.from({length:8},(_,i)=>box(g,.215,.15,.05,new T.MeshStandardMaterial({color:'#ce8b20',emissive:'#ff9b12',emissiveIntensity:.03,roughness:.22}),-.91+i*.26,2.83,back-.25));
 for(const part of g.children.slice(amberStart))part.userData.amberPart=true;
 return{frontBlue,rearBlue,rearAmber,blueParts};
}
// Rétroviseur de fourgon (Renault Master) : pied fixé à la portière, coque haute aux angles arrondis,
// clignotant sur la tranche, grande glace et miroir grand angle tournés vers l'arrière.
export function vanMirror(g,side,x,y,z){
 const rig=new T.Group();rig.name='Rétroviseur fourgon';rig.position.set(side*x,y,z);g.add(rig);
 box(rig,.05,.15,.22,'#14181b',side*.015,0,0).name='Embase de rétroviseur';
 const arm=box(rig,.22,.075,.11,'#1a1f22',side*.1,.045,-.01);arm.rotation.z=side*.32;
 const head=new T.Group();head.position.set(side*.25,.25,-.03);head.rotation.y=side*.14;rig.add(head);
 const w=.085,h=.17,r=.06,shape=new T.Shape();
 shape.moveTo(-w+r,-h);shape.lineTo(w-r,-h);shape.quadraticCurveTo(w,-h,w,-h+r);shape.lineTo(w,h-r);shape.quadraticCurveTo(w,h,w-r,h);shape.lineTo(-w+r,h);shape.quadraticCurveTo(-w,h,-w,h-r);shape.lineTo(-w,-h+r);shape.quadraticCurveTo(-w,-h,-w+r,-h);
 const geometry=new T.ExtrudeGeometry(shape,{depth:.05,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:.035,bevelThickness:.05,curveSegments:5});geometry.translate(0,0,-.025);
 const housing=new T.Mesh(geometry,mat('#1d2326',.45,.15));housing.castShadow=true;housing.name='Coque rétroviseur';head.add(housing);
 box(head,.018,.13,.05,mat('#e08a1e',.3,.1),side*.116,.03,.01).name='Répétiteur de clignotant';
 box(head,.175,.215,.012,mat('#b1c4c9',.12,.85),0,.055,-.078).name='Glace orientée vers l’arrière';
 box(head,.175,.1,.012,mat('#9aafb5',.18,.75),0,-.12,-.078).name='Miroir grand angle';
}
function truckMirror(g,side,front,raise){
 const rig=new T.Group();rig.name='Rétroviseur poids lourd';rig.position.set(side*1.4,2.61+raise,front-.22);g.add(rig);
 // Two cab anchor points and a rigid outward bracket; glass faces the driver/rear.
 for(const y of[-.27,.29]){box(g,.055,.12,.13,'#273137',side*1.28,2.61+raise+y,front-.34);box(g,.16,.045,.05,'#273137',side*1.34,2.61+raise+y,front-.29);}
 box(rig,.04,.6,.05,'#303b40',0,.01,-.06);
 const housing=box(rig,.27,.61,.13,'#202b30',0,0,0);housing.name='Coque rétroviseur';
 const glass=box(rig,.215,.405,.015,mat('#b1c4c9',.12,.85),0,.065,-.073);glass.name='Glace orientée vers l’arrière';
 box(rig,.215,.13,.015,mat('#9aafb5',.18,.75),0,-.224,-.073).name='Miroir grand angle';
 rig.rotation.y=side*.16;
}
function truckModel(parent,kind,color,options={}){if(kind==='CCF')options={...options,signalStyle:'round'};const g=new T.Group();parent.add(g);const tanker=kind==='CCGC',ccf=kind==='CCF',epa=kind==='EPA',rescue=kind==='VSR',firstAid=kind==='PS',length=firstAid?7.12:options.lightPump?6.6:rescue?7.4:tanker?10.4:ccf?(options.lightForest?6.2:options.longChassis?9.05:7.65):epa?9.6:kind==='FPT'?7.1:8.4,width=2.5,front=length/2,back=-length/2,cabBack=firstAid?.5:tanker?3:ccf?(options.longChassis?1.45:.75):epa?front-2.2:rescue?front-1.9:firstAid||options.lightPump||kind!=='FPT'?.5:front-2.65,raise=ccf?.38:epa?-.3:0,tyre=ccf?.78:.69,rubber='#222b2d',yellow='#dfea35',silver=mat('#b9c1bc',.3,.7),glass='#2b434c',white='#e5e9df';const wheels=[],headlights=[];
box(g,2.05,.4,length-.3,rubber,0,.78+raise,0);
profile(g,[[cabBack,1.12+raise],[front,1.12+raise],[front,2.57+raise],[front-.26,3.05+raise],[cabBack,3.13+raise]],width,color);
box(g,2.58,.15,front-cabBack+.08,ccf?white:color,0,3.16+raise,(front+cabBack)/2);
panel(g,[[-1.08,2.02+raise,front+.012],[1.08,2.02+raise,front+.012],[1.06,2.89+raise,front+.03],[-1.06,2.89+raise,front+.03]],glass);
for(const side of[-1,1]){const x=side*1.27,windowBack=rescue?cabBack+.25:front-1.28,doorBack=rescue?cabBack+.08:front-1.43,stepZ=rescue?cabBack-.3:cabBack+.5;
panel(g,[[x,2.04+raise,front-.16],[x,2.92+raise,front-.33],[x,2.92+raise,windowBack],[x,2.04+raise,windowBack]],glass);
if(!epa&&!tanker&&!rescue)panel(g,[[x,2.02+raise,front-1.55],[x,2.94+raise,front-1.55],[x,2.94+raise,cabBack+.2],[x,2.02+raise,cabBack+.2]],glass);
box(g,.045,.09,front-cabBack+.03,yellow,x,1.94+raise,(front+cabBack)/2);box(g,.055,1.42,.025,'#8e2824',x,1.94+raise,doorBack);
for(const z of(rescue?[cabBack+.25]:[front-1.14,cabBack+.48]))box(g,.07,.06,.2,rubber,x+side*.02,1.82+raise,z);
// Marchepied : il s'arrête avant le garde-boue de la roue avant, quitte à être plus court ou reculé.
const archEdge=front-1.24-((ccf?.88:tyre)+(epa?.12:.23))-.04,stepFront=Math.min(stepZ+.34,archEdge),stepBack=Math.min(stepZ-.34,stepFront-.42),stepLength=stepFront-stepBack,stepMid=(stepFront+stepBack)/2;
truckMirror(g,side,front,raise);box(g,.35,.08,stepLength,silver,side*1.3,.89+raise,stepMid).name='Marchepied de cabine';box(g,.31,.08,stepLength-.07,silver,side*1.3,1.09+raise,stepMid);}
box(g,1.35,.45,.05,rubber,0,1.58+raise,front+.055);for(let i=0;i<3;i++)box(g,1.24,.025,.06,silver,0,1.42+raise+i*.12,front+.085);frontBumper(g,2.48,.99+raise,.36,front+.1,ccf?rubber:'#d4dad7');for(const side of[-1,1]){headlights.push(box(g,.43,.25,.06,new T.MeshStandardMaterial({color:'#ecebdd',emissive:'#fff1b3',emissiveIntensity:0}),side*.91,1.1+raise,front+.32));indicator(box(g,.15,.13,.07,'#c3913c',side*1.13,1.1+raise,front+.32),true);}chevronPanel(g,1.15,1.82+raise,2.0+raise,front+.035,yellow);
const bodyFront=cabBack-.18,bodyLength=bodyFront-back,bodyZ=(bodyFront+back)/2;
if(tanker){const tank=cylinder(g,1.16,1.16,bodyLength-.35,color,0,2.28,bodyZ,12);tank.rotation.x=Math.PI/2;for(const z of[bodyZ-1.8,bodyZ+1.8]){const strap=cylinder(g,1.18,1.18,.14,silver,0,2.28,z,12);strap.rotation.x=Math.PI/2;}cylinder(g,.4,.4,.15,silver,0,3.5,bodyZ,12);for(const side of[-1,1]){const label=sign(g,'CCGC • 12 000 L',4,.4,side*1.19,2.35,bodyZ,color,'#fff3d3');label.rotation.y=side*Math.PI/2;box(g,.05,.15,bodyLength-.2,yellow,side*1.2,1.65,bodyZ);}}else{(firstAid?premierSecoursShell(g,back,bodyLength,bodyZ,color):box(g,2.4,ccf?1.65:epa?.85:2.0,bodyLength,color,0,(ccf?1.95:epa?1.48:2.04)+raise,bodyZ));box(g,2.55,.14,bodyLength+.1,firstAid?white:silver,0,(ccf?2.85:epa?1.98:3.12)+raise,bodyZ);
for(const side of[-1,1]){const x=side*1.225;if(ccf){box(g,.12,.48,bodyLength-.35,yellow,x,1.5+raise,bodyZ);box(g,.08,1.1,bodyLength*.45,color,x,2.08+raise,bodyZ-.43);const plaque=sign(g,options.longChassis?'CCFS • SAPEURS-POMPIERS':'SAPEURS-POMPIERS',bodyLength-.2,.25,x+side*.04,2.65+raise,bodyZ,color,'#f5f2dc');plaque.rotation.y=side*Math.PI/2;box(g,.07,.09,bodyLength,yellow,x,1.15+raise,bodyZ);box(g,.07,.09,bodyLength,yellow,x,2.68+raise,bodyZ);equipmentLocker(g,{side,z:bodyFront-.46,width:.72,height:1.14,y:1.9+raise,color:silver,frame:color});}else if(!firstAid){const lockers=epa?[{z:back+3.85,width:1.15},{z:back+2.7,width:.95},{z:back+.3,width:.45}]:Array.from({length:3},(_,i)=>({z:back+(i+.5)*bodyLength/3,width:bodyLength/3-.12}));for(const locker of lockers)equipmentLocker(g,{side,z:locker.z,width:locker.width,height:epa?.62:1.57,y:epa?1.51:2.1,color:rescue||epa?yellow:silver,frame:color});if(epa){for(const [z,span]of[[-.95,2.95],[-3.91,.42]])box(g,.07,.06,span,yellow,x+side*.02,1.17,z);}else box(g,.07,.06,bodyLength,yellow,x+side*.02,1.17,bodyZ);box(g,.07,.06,bodyLength,yellow,x+side*.02,epa?1.86:3.02,bodyZ);if(rescue){const plaque=sign(g,'SECOURS ROUTIER',bodyLength-.3,.24,x+side*.12,2.83,bodyZ,color,'#f5edb7');plaque.rotation.y=side*Math.PI/2;}}}
}
if(ccf){const rail=(a,b,r=.055)=>{const av=new T.Vector3(...a),bv=new T.Vector3(...b),dir=bv.clone().sub(av),m=new T.Mesh(new T.CylinderGeometry(r,r,dir.length(),8),mat(yellow));m.position.copy(av).add(bv).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());m.castShadow=true;g.add(m);};for(const side of[-1,1]){const x=side*1.36;rail([x,1.2+raise,front+.58],[x,3.43+raise,front+.13],.068);rail([x,3.43+raise,front+.13],[x,3.43+raise,cabBack-.1],.068);rail([side*1.13,3.21+raise,back+.1],[side*1.13,3.21+raise,bodyFront-.1]);}rail([-1.36,3.43+raise,front+.13],[1.36,3.43+raise,front+.13]);for(const y of[.9,1.32,1.75])rail([-1.38,y+raise,front+.58],[1.38,y+raise,front+.58],.075);cylinder(g,.25,.25,.7,rubber,0,1.0+raise,front+.64,12).rotation.z=Math.PI/2;box(g,1.3,.28,1.2,color,0,3.03+raise,bodyZ);for(const side of[-1,1]){const reel=cylinder(g,.3,.3,.42,yellow,side*.72,1.65+raise,back-.24,10);reel.name='Dévidoir arrière CCF';reel.rotation.z=Math.PI/2;const hub=cylinder(g,.12,.12,.46,rubber,side*.72,1.65+raise,back-.24,10);hub.name='Axe dévidoir arrière CCF';hub.rotation.z=Math.PI/2;}}
else if(epa){
 // Cabine courte, coffre haut derrière la cabine et plateforme arrière basse.
 box(g,2.4,1.9,1.05,color,0,2.02,cabBack-.78);
 for(const side of[-1,1]){box(g,.06,1.64,.84,yellow,side*1.23,2.04,cabBack-.78);for(let j=0;j<10;j++)box(g,.075,.018,.82,'#aab624',side*1.24,1.3+j*.16,cabBack-.78);box(g,.07,.07,1.02,yellow,side*1.24,2.93,cabBack-.78);}
 aerialRear(g,back,bodyFront,color,yellow,silver);
 const cradle=box(g,1.5,.18,.5,rubber,0,2.9,cabBack-1.04);cradle.name='Berceau avant échelle EPA';const turret=new T.Group();turret.position.set(0,3.0,back+1.45);g.add(turret);g.userData.aerialOrigin=turret.position.toArray();
 aerialTurntable(turret,color,yellow,silver);const pivot=new T.Group();turret.add(pivot);const sections=[];
 const beam=(parent,a,b)=>{const av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);const m=box(parent,.065,.065,d.length(),silver);m.position.copy(av).add(bv).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d.normalize());};
 for(let level=0;level<5;level++){const half=.63-level*.09,y=level*.045,len=7.05-level*.06,section=new T.Group();pivot.add(section);sections.push(section);
 for(const side of[-1,1]){for(const yy of[y,y+.34])box(section,.075,.075,len,silver,side*half,yy,len/2-.1);for(let i=0;i<9;i++){const z=-.1+i*len/9;beam(section,[side*half,y,z],[side*half,y+.34,z+len/18]);beam(section,[side*half,y+.34,z+len/18],[side*half,y,z+len/9]);}}
 for(let i=0;i<23;i++)box(section,half*2,.055,.065,silver,0,y,-.1+i*(len-.1)/22);
 // Each section still slides independently; its fixed rails share one draw.
 batchStatic(section,[],{freezeRoot:false});}
 const basket=new T.Group();basket.position.set(0,-.15,6.85);pivot.add(basket);
 box(basket,1.55,.12,1.03,silver,0,0,0);box(basket,1.55,.6,.07,white,0,.33,.5);
 for(const side of[-1,1]){box(basket,.07,.6,1,white,side*.74,.33,0);box(basket,.08,.08,1.03,silver,side*.74,.66,0);}
 box(basket,1.55,.08,.07,silver,0,.66,.5);
 chevronPanel(basket,.72,.06,.62,.544,yellow);
 const stabilizers=[];for(const side of[-1,1])for(const z of[back+.34,cabBack-1.7]){const leg=new T.Group();g.add(leg);leg.position.set(side*.6,0,z);box(leg,1.3,.23,.32,silver,0,.85,0);box(leg,.2,.72,.2,silver,side*.42,.53,0);box(leg,.5,.1,.6,'#333d3e',side*.42,.12,0);stabilizers.push({leg,side});}
 g.userData.ladder=pivot;g.userData.aerialRig={turret,pivot,sections,basket,stabilizers};
 }else if(!tanker&&!rescue&&!firstAid){for(const x of[-.49,.49])box(g,.055,.06,bodyLength-.3,silver,x,3.35,bodyZ);for(let j=0;j<15;j++)box(g,1.08,.06,.055,silver,0,3.35,back+.2+j*(bodyLength-.4)/15);box(g,.53,.15,bodyLength-.4,'#d1b471',.82,3.3,bodyZ);}
if(firstAid)premierSecoursBody(g,front,back,bodyFront,color);
for(const side of[-1,1])for(const z of(tanker?[front-1.24,back+1.25,back+2.85]:[front-1.24,back+1.34])){const y=tyre+.14;const wheel=cylinder(g,tyre,tyre,.37,rubber,side*1.27,y,z,20);wheel.rotation.z=Math.PI/2;wheels.push(wheel);const hub=cylinder(g,tyre*.52,tyre*.52,.395,silver,side*1.28,y,z,16);hub.rotation.z=Math.PI/2;if(ccf){for(let j=0;j<16;j++){const a=j*Math.PI/8;const tread=box(g,.41,.13,.18,'#293134',side*1.27,y+Math.sin(a)*tyre,z+Math.cos(a)*tyre);tread.rotation.x=a;}}const arch=new T.Mesh(new T.TorusGeometry((ccf?.88:tyre)+(epa?.045:.09),epa?.075:.14,6,18,Math.PI),mat(epa?color:'#384244'));arch.name=epa?'Aile peinte EPA':'Passage de roue';arch.position.set(side*1.27,ccf?1.02:y+(epa?.02:0),z);arch.rotation.y=Math.PI/2;g.add(arch);}
if(kind==='FPT')pumpRear(g,back,color,options.lightPump);else if(rescue)vsrRear(g,back,color,yellow);
box(g,2.45,epa?.16:.28,.18,epa?yellow:white,0,(epa?.98:.95)+raise,back-.11);if(kind!=='FPT'&&!rescue&&!epa)chevronPanel(g,1.13,1.09+raise,1.56+raise,back-.065,yellow);
const blueStart=g.children.length;const signals=['PS','FPT','VSR'].includes(kind)?fptsrSignals(g,front,back,options.signalStyle==='round'||(kind==='FPT'&&options.signalStyle!=='wide'&&!!options.lightPump)):null;const beacons=signals?[...signals.frontBlue,...signals.rearBlue]:[];if(!signals)for(const side of[-1,1]){const material=new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15});cylinder(g,.22,.23,.055,rubber,side*.74,3.25+raise,front-.48,16);beacons.push(cylinder(g,.2,.22,.24,material,side*.74,3.4+raise,front-.48,20));}if(ccf){const blue=new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15});cylinder(g,.16,.17,.045,rubber,0,3.02+raise,back+.3,16);beacons.push(cylinder(g,.145,.16,.19,blue,0,3.135+raise,back+.3,20));}if(kind==='FPT'&&signals){for(const lamp of signals.rearBlue){g.remove(lamp);const i=beacons.indexOf(lamp);if(i>=0)beacons.splice(i,1);}for(const part of signals.blueParts)if(part.position.z<0)g.remove(part);signals.blueParts=signals.blueParts.filter(part=>part.position.z>=0);const base=cylinder(g,.22,.23,.06,rubber,-.99,3.22,back+.1,16),lamp=cylinder(g,.19,.21,.23,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15}),-.99,3.365,back+.1,18);signals.rearBlue=[lamp];signals.blueParts.push(base,lamp);beacons.push(lamp);}
if(epa)for(const side of[-1,1]){cylinder(g,.22,.23,.06,rubber,side*.99,2.12,back+.1,16);const lamp=cylinder(g,.19,.21,.23,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15}),side*.99,2.265,back+.1,18);lamp.name='Gyrophare arrière EPA';beacons.push(lamp);}const blueParts=signals?.blueParts||g.children.slice(blueStart);const light=new T.PointLight('#0754ff',0,15,2);light.visible=false;light.position.set(0,3.7+raise,front-.5);g.add(light);const ring=new T.Mesh(new T.RingGeometry(length*.65,length*.65+.09,48),new T.MeshBasicMaterial({color:'#83d3e6',transparent:true,opacity:.65,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=false;g.add(ring);const rearAmber=signals?.rearAmber||amberRear(g,(ccf?2.6:epa?1.78:2.9)+raise,back-.1);g.userData={...g.userData,blueParts,kind:firstAid?'VSAV':kind,headlights,wheels,beacons,light,ring,length,rearAmber,frontBlue:signals?.frontBlue,rearBlue:signals?.rearBlue||(epa?beacons.filter(l=>l.position.z<0):undefined),firstAid,bodyStyle:firstAid?'premier-secours':rescue?'road-rescue':options.lightPump?'light-pumper':tanker?'single-cab-tanker':ccf?'off-road-cage':epa?'single-cab-aerial':'double-cab-pumper'};return g;}


// Original PS6G-inspired model: double cab, sanitary cell on the right,
// shuttered equipment on the left and exposed rear pump/reel. No imported mesh.
function premierSecoursBody(g,front,back,bodyFront,color){
 const yellow='#dfea35',white='#e5e9df',metal=mat('#b9c1bc',.3,.7),black='#263238',glass='#294754',length=bodyFront-back,z=(bodyFront+back)/2;
 g.name='Premier secours évacuation';
 for(const side of[-1,1]){
  box(g,.09,.24,length,white,side*1.21,3.07,z).name='Couronnement blanc de la cellule PS';
  box(g,.07,.055,length,yellow,side*1.235,2.88,z);box(g,.07,.055,length,yellow,side*1.235,1.2,z);
  box(g,.12,.45,length-.2,'#4b565b',side*1.2,1.02,z);
  const label=sign(g,'SECOURS D’URGENCE',length-.25,.2,side*1.27,2.73,z,null,'#eddb43');label.rotation.y=side*Math.PI/2;
 }
 equipmentLocker(g,{side:-1,z,width:length-.3,height:1.36,y:2.0,color:yellow});
 const cell=new T.Group();cell.name='Cellule sanitaire du PS';g.add(cell);
 for(const dz of[-.7,.7]){
  const zz=z+dz;box(cell,.045,1.43,1.26,color,1.228,1.98,zz).name='Porte latérale sanitaire PS';
  box(cell,.07,.025,1.3,metal,1.24,2.7,zz);box(cell,.07,.025,1.3,metal,1.24,1.26,zz);
  box(cell,.075,.025,1.0,black,1.255,2.03,zz);box(cell,.075,.55,.62,black,1.255,2.35,zz);box(cell,.08,.46,.53,glass,1.26,2.35,zz);
  box(cell,.075,.075,.2,black,1.27,1.75,zz-.34);
 }
 const pump=box(g,1.95,.7,.07,black,0,1.34,back-.065);pump.name='Pompe arrière PS';
 for(const x of[-.55,0,.55]){const outlet=cylinder(g,.11,.11,.17,metal,x,1.29,back-.15,12);outlet.rotation.x=Math.PI/2;box(g,.18,.05,.045,'#bc302d',x,1.46,back-.16);}
 for(const x of[-.2,.2]){const dial=cylinder(g,.08,.08,.025,white,x,1.61,back-.115,16);dial.rotation.x=Math.PI/2;}
 const reel=cylinder(g,.42,.42,.48,'#bb3031',-.89,2.25,back-.16,20);reel.rotation.z=Math.PI/2;reel.name='Dévidoir diphasique PS';
 for(const x of[-1.145,-.635]){const rim=cylinder(g,.45,.45,.03,metal,x,2.25,back-.16,18);rim.rotation.z=Math.PI/2;}
 for(const y of[1.82,2.68])box(g,.07,.08,.65,metal,-.91,y,back+.03);
 // Chevrons limités au côté dévidoir : les portes sanitaires couvrent l'ouverture de la cellule.
 const chevrons=box(g,1,1,1,yellow);chevrons.name='Chevrons réfléchissants ajustés';reflectiveBands(chevrons,-1.17,-.44,1.78,3.0,-.65,Array.from({length:30},(_,i)=>1.78-1.17-1+i*.38),.19,back-.07);
 // Roof ladder stays against the equipment flank, clear of rear signalling.
 for(const x of[-1.02,-.56])box(g,.06,.06,length-.42,metal,x,3.28,z+.16);
 for(let i=0;i<11;i++)box(g,.46,.055,.055,metal,-.79,3.28,back+.48+i*(length-.48)/11);
 for(const side of[-1,1]){box(g,.22,.46,.075,black,side*1.13,1.74,back-.14);box(g,.16,.21,.08,'#bd3931',side*1.13,1.86,back-.15);box(g,.16,.12,.08,'#e5e7d9',side*1.13,1.65,back-.15);}
 chevronPanel(g,1.15,1.28,2.0,front+.04,yellow);
 frontBumper(g,2.48,.99,.36,front+.12,yellow);
 g.userData.rearSurfaceZ=back-.04;g.userData.penetrationY=1.84;g.userData.penetrationOffset=.055;
}
// Intérieur de cellule sanitaire, vu par les portes arrière ouvertes (caisse creusée).
export function ambulanceInterior(g,{x0,x1,y0,y1,back,depth}){
 const group=new T.Group();group.name='Intérieur cellule sanitaire';g.add(group);
 const w=x1-x0,h=y1-y0,cx=(x0+x1)/2,cy=(y0+y1)/2,zb=back+depth,zc=back+depth/2,wall='#ffffff',metal='#b9c1bc';
 box(group,w,.035,depth,'#59666a',cx,y0+.018,zc).name='Plancher antidérapant';
 box(group,w,.03,depth,wall,cx,y1-.015,zc);box(group,w,h,.03,wall,cx,cy,zb-.015).name='Cloison cabine';
 for(const x of[x0+.0125,x1-.0125])box(group,.025,h,depth,wall,x,cy,zc);
 box(group,w*.45,.02,depth*.45,new T.MeshStandardMaterial({color:'#fffbe6',emissive:'#fff4cc',emissiveIntensity:.6}),cx,y1-.04,zc).name='Plafonnier';
 // Brancard côté gauche, tête vers la cabine.
 const sw=Math.min(.58,w*.38),sx=x0+.08+sw/2,sl=Math.min(depth-.14,2),sy=y0+.48,seatZ=depth>2?zb-.6:zc+.12;
 box(group,sw,.05,sl,metal,sx,sy,zc);box(group,sw-.06,.1,sl-.06,'#e0782c',sx,sy+.075,zc).name='Brancard';box(group,sw-.12,.07,.24,'#f2f2ec',sx,sy+.16,zb-.2);
 for(const z of[zc-sl/2+.1,zc+sl/2-.1])for(const dx of[-1,1])box(group,.04,.45,.04,metal,sx+dx*(sw/2-.05),y0+.24,z);
 // Placards, siège et matériel côté droit.
 const px=x1-.17;box(group,.3,h*.42,depth-.08,'#d5dcd8',px,y1-h*.24,zc).name='Placards';box(group,.31,.012,depth-.1,'#9aa6a3',px,y1-h*.24,zc);
 box(group,.36,.07,.38,'#2e4a6b',px-.03,y0+.42,seatZ).name='Siège accompagnant';box(group,.36,.36,.06,'#2e4a6b',px-.03,y0+.6,seatZ+.2);
 box(group,.32,.22,.04,'#1f2629',cx+.18,cy+.22,zb-.05).name='Moniteur';box(group,.25,.15,.01,new T.MeshStandardMaterial({color:'#2f8f64',emissive:'#3fd08a',emissiveIntensity:.5}),cx+.18,cy+.22,zb-.075);
 const bottle=cylinder(group,.07,.07,.5,'#f1f3ef',x1-.12,y0+.27,back+.18,10);bottle.name='Bouteille oxygène';cylinder(group,.072,.072,.08,'#2f9a52',x1-.12,y0+.55,back+.18,10);
 box(group,.32,.2,.22,'#d43b33',x1-.3,y0+.12,back+.42).name='Sac de secours';
 return group;
}
// Caisse PS creusée derrière les portes sanitaires (x -0,42 → 1,15 ; y 1,79 → 2,93).
function premierSecoursShell(g,back,bodyLength,bodyZ,color){
 const depth=.9,zr=back+depth/2,x0=-.42,x1=1.15,y0=1.79,y1=2.93;
 const body=box(g,2.4,2.0,bodyLength-depth,color,0,2.04,bodyZ+depth/2);
 box(g,x0+1.2,2.0,depth,color,(x0-1.2)/2,2.04,zr);box(g,1.2-x1,2.0,depth,color,(x1+1.2)/2,2.04,zr);
 box(g,x1-x0,y0-1.04,depth,color,(x0+x1)/2,(y0+1.04)/2,zr);box(g,x1-x0,3.04-y1,depth,color,(x0+x1)/2,(y1+3.04)/2,zr);
 ambulanceInterior(g,{x0,x1,y0,y1,back,depth});
 return body;
}
function premierSecoursDoors(g){
 const back=-g.userData.length/2,metal=mat('#b9c1bc',.3,.7),yellow='#dfea35';
 g.userData.rearDoors=[-1,1].map(side=>{
  const pivot=new T.Group();pivot.name='Porte sanitaire arrière PS';pivot.position.set(.38+side*.8,2.36,back-.11);g.add(pivot);
  const x=-side*.4;box(pivot,.8,1.15,.065,'#bd292b',x,0,0);
  const strips=chevronPanel(pivot,.39,-.54,.54,-.04,yellow);for(const mesh of strips)mesh.position.x=x;
  box(pivot,.54,.44,.045,'#263238',x,.19,-.07);box(pivot,.45,.35,.05,'#45616b',x,.19,-.085);
  box(pivot,.07,.17,.035,'#263238',x-side*.24,-.29,-.08);for(const y of[-.38,.38])box(pivot,.07,.12,.07,metal,0,y,-.045);
  installVehicleLivery(pivot,g.userData.livery);return {pivot,side};
 });
}

export function hoseReel(parent){
 const g=new T.Group();parent.add(g);const black='#253033',red='#c63830',yellow='#e5dd53';
 for(const x of[-.5,.5]){box(g,.065,.68,1.14,red,x,.54,0);box(g,.065,.07,1.35,red,x,.86,.36);const wheel=cylinder(g,.36,.36,.1,black,x,.36,0,16);wheel.rotation.z=Math.PI/2;const hub=cylinder(g,.07,.07,.12,yellow,x,.36,0,10);hub.rotation.z=Math.PI/2;for(let i=0;i<3;i++){const spoke=box(g,.12,.045,.52,yellow,x,.36,0);spoke.rotation.x=i*Math.PI/3;}}
 box(g,1.08,.07,.07,red,0,.88,1.0);const drum=new T.Group();g.add(drum);drum.position.y=.76;const coil=cylinder(drum,.43,.43,.8,'#c7b680',0,0,0,16);coil.rotation.z=Math.PI/2;
 for(const x of[-.44,.44]){const rim=cylinder(drum,.48,.48,.035,red,x,0,0,16);rim.rotation.z=Math.PI/2;}
 return {g,drum,coil};
}

function vsrRear(g,back,color,yellow){
 const face=back-.055,black='#253137',metal='#b8c3c4';box(g,2.34,2.03,.045,color,0,2.02,face);
 for(const side of[-1,1]){const stripe=box(g,1,1,1,yellow);reflectiveBands(stripe,side<0?-1.15:0,side<0?0:1.15,.98,3.03,-side,Array.from({length:14},(_,i)=>-1.7+i*.34),.17,face-.035);for(const [y,c]of[[2.62,'#d83129'],[2.43,'#e0a336'],[2.24,'#e4eadc']])indicator(box(g,.16,.14,.04,c,side*1.02,y,face-.08),y===2.43);}
 box(g,1.25,.76,.035,yellow,0,1.72,face-.07);for(let i=0;i<6;i++)box(g,1.18,.012,.02,'#b5ad28',0,1.44+i*.11,face-.1);box(g,.11,.32,.055,black,0,1.7,face-.13);box(g,2.42,.11,.45,metal,0,.91,back-.22);g.userData.rearOverhang=.55;
}
// Échelle : face arrière en trois blocs, plateau en tôle larmée, échelles d'accès et vérins (d'après photos).
function aerialRear(g,back,bodyFront,color,yellow,silver){
 const red='#c32a27',black='#263033',face=back-.03,rear=new T.Group();rear.name='Arrière EPA';g.add(rear);
 for(const side of[-1,1]){
  box(rear,.64,.84,.04,silver,side*.88,1.19,face);
  box(rear,.36,.4,.03,black,side*.83,1.37,face-.025);box(rear,.22,.28,.05,'#e5e9df',side*.83,1.35,face-.045);box(rear,.12,.035,.03,black,side*.83,1.45,face-.075);
  for(const y of[.86,1.06])box(rear,.4,.045,.17,'#7b8587',side*.83,y,face-.1);
  box(rear,.13,.84,.02,yellow,side*1.135,1.19,face-.03);
  const edge=box(rear,1,1,1,red);edge.name='Chevrons réfléchissants ajustés';reflectiveBands(edge,side<0?-1.2:1.07,side<0?-1.07:1.2,.77,1.61,-side,Array.from({length:18},(_,i)=>i*.24-1.2),.12,face-.045);
  for(const [y,c]of[[1.32,'#d83129'],[.88,'#ff9d16']]){const lamp=cylinder(rear,.055,.055,.03,c,side*.46,y,face-.05,14);lamp.rotation.x=Math.PI/2;indicator(lamp,y===.88);}
  // Accès au plateau et vérins de calage repliés dans les bas de caisse.
  box(rear,.05,.86,.46,black,side*1.205,1.2,back+5.08);for(const dz of[-.2,.2])box(rear,.05,.92,.045,silver,side*1.265,1.2,back+5.08+dz);for(let i=0;i<4;i++)box(rear,.07,.035,.4,silver,side*1.275,.86+i*.23,back+5.08);
  for(const z of[back+.34,bodyFront-1.52]){box(rear,.05,.24,.42,black,side*1.205,.86,z);box(rear,.05,.16,.3,silver,side*1.235,.86,z);box(rear,.06,.05,.36,yellow,side*1.245,.75,z);}
  box(rear,.09,.12,bodyFront-back,color,side*1.215,1.8,(bodyFront+back)/2);
  box(rear,.05,.62,.6,yellow,side*1.215,1.4,back+5.68);for(let i=0;i<5;i++)box(rear,.06,.018,.58,'#aab624',side*1.22,1.16+i*.12,back+5.68);
  cylinder(rear,.045,.06,.37,black,side*.99,1.92,back+.1,8);
 }
 box(rear,1.1,.8,.04,yellow,0,1.2,face);for(const part of chevronPanel(rear,.55,.8,1.6,face-.03,red))part.userData.liveryDecal=true;
 for(const side of[-1,1])box(rear,.03,.84,.05,black,side*.555,1.19,face-.01);
 // Tôle larmée : petits losanges en relief, un seul dessin pour tout le plateau.
 const rows=Math.floor((bodyFront-back-1.35)/.22),marks=new T.InstancedMesh(new T.BoxGeometry(.1,.014,.03),mat('#d9dfda',.4,.5),rows*10),o=new T.Object3D();marks.name='Tôle larmée';
 for(let i=0;i<rows*10;i++){const row=Math.floor(i/10),col=i%10;o.position.set(-1.035+col*.23,1.757,back+.14+row*.22);o.rotation.y=(row+col)%2?.8:-.8;o.updateMatrix();marks.setMatrixAt(i,o.matrix);}
 marks.receiveShadow=true;marks.computeBoundingSphere();rear.add(marks);
 for(const [x,z]of[[.62,.3],[.36,.36]]){const y=1.755;box(rear,.25,.03,.25,black,x,y+.01,back+z);cylinder(rear,.035,.1,.4,'#f0722d',x,y+.22,back+z,12);cylinder(rear,.064,.082,.1,'#f4f4ee',x,y+.21,back+z,12);}
 cylinder(rear,1.0,1.04,.12,black,0,1.8,back+1.45,28);
}
// Tourelle : tout ce qui pivote avec l'échelle, y compris le contrepoids et le poste de commande.
function aerialTurntable(turret,color,yellow,silver){
 const base=new T.Group(),red='#c32a27',grey='#4a5558',black='#263033';base.name='Tourelle EPA';turret.add(base);
 cylinder(base,.93,.93,.12,color,0,-1.08,0,28);
 for(const side of[-1,1]){const cheek=profile(base,[[-.62,-1.03],[.68,-1.03],[.3,.16],[-.34,.16]],.12,color);cheek.position.x=side*.76;const axle=cylinder(base,.13,.13,.16,silver,side*.77,.02,0,14);axle.rotation.z=Math.PI/2;box(base,.1,.2,.5,grey,side*.76,-.02,-.5);}
 box(base,1.4,.34,.62,black,0,-.85,.05);const jack=cylinder(base,.09,.09,.95,silver,0,-.5,.42,12);jack.rotation.x=.55;
 box(base,1.66,.66,.42,grey,0,-.04,-.86);box(base,1.56,.08,.36,'#59656a',0,.33,-.86);box(base,1.67,.2,.03,yellow,0,-.24,-1.075);
 const stripes=box(base,1,1,1,red);stripes.name='Chevrons réfléchissants ajustés';reflectiveBands(stripes,-.835,.835,-.34,-.14,1,Array.from({length:14},(_,i)=>i*.27-1.9),.13,-1.095);
 // Poste de commande sur sa console, avec siège.
 box(base,.52,.06,.8,silver,-1.02,-1.02,.1);box(base,.09,.62,.09,'#59656a',-1.05,-.72,.36);const desk=box(base,.4,.3,.14,black,-1.05,-.36,.36);desk.rotation.x=-.35;const screen=box(base,.3,.17,.02,'#5ab0d8',-1.05,-.33,.283);screen.rotation.x=-.35;
 for(const x of[-1.15,-.95])cylinder(base,.018,.018,.13,'#e5e9df',x,-.24,.27,6);box(base,.36,.09,.34,black,-1.05,-.72,-.16);box(base,.36,.4,.08,black,-1.05,-.5,-.34);box(base,.08,.26,.08,'#59656a',-1.05,-.88,-.16);
 batchStatic(base,[],{freezeRoot:false});
}
function pumpRear(g,back,color,lightPump){
 const group=new T.Group();group.name='Pompe et dévidoirs arrière';g.add(group);const face=back-.045,yellow='#e5ed38',metal='#b7c0c0',black='#253137';
 box(group,2.32,2.0,.035,color,0,2.02,face);
 for(const side of[-1,1]){const stripe=box(group,1,1,1,yellow);reflectiveBands(stripe,side<0?-1.15:.84,side<0?-.84:1.15,1.05,3.0,-side,Array.from({length:15},(_,i)=>i*.32-1.8),.16,face-.023);box(group,.27,.43,.065,black,side*1.02,2.52,face-.045);for(const [y,c]of[[2.63,'#d83129'],[2.51,'#e0a336'],[2.39,'#e4eadc']])indicator(box(group,.22,.095,.035,c,side*1.02,y,face-.09),y===2.51);}
 // Coffre arrière identique aux coffres latéraux : rideau à lames, étagères et tuyaux visibles à l'ouverture.
 equipmentLocker(g,{rear:back-.03,y:2.36,width:1.6,height:1.12,color:metal,frame:color});
 box(group,1.65,.64,.06,black,0,1.44,face-.047);
 for(const x of[-.5,0,.5]){const outlet=cylinder(group,x===0?.14:.1,x===0?.14:.1,.16,metal,x,1.43,face-.15,12);outlet.rotation.x=Math.PI/2;const cap=cylinder(group,.075,.075,.035,black,x,1.43,face-.25,12);cap.rotation.x=Math.PI/2;box(group,.2,.035,.05,'#c83930',x,1.66,face-.17);}
 box(group,2.38,.09,.48,metal,0,.98,back-.22);const reels=[];
 for(const x of(lightPump?[0]:[-.62,.62])){box(group,.13,.45,.57,'#798b8c',x,.82,back-.25);const r=hoseReel(group);r.g.position.set(x,.65,back-.38);r.g.scale.setScalar(.66);reels.push(r.g);}
 g.userData.carriedHoseReels=reels;g.userData.rearOverhang=.8;
}

function vsavAmberBar(g,back){for(const x of[-.74,.74])box(g,.11,.06,.04,new T.MeshStandardMaterial({color:'#d8322a',emissive:'#ff2a1c',emissiveIntensity:.25}),x,2.93,back-.07).name='Feu rouge du bandeau arrière';const start=g.children.length;box(g,1.3,.085,.03,'#273034',0,2.93,back-.065);const lamps=Array.from({length:8},(_,i)=>box(g,.135,.055,.04,new T.MeshStandardMaterial({color:'#dc971f',emissive:'#ffa415',emissiveIntensity:.03,roughness:.23}),-.54+i*.154,2.93,back-.085));for(const part of g.children.slice(start))part.userData.amberPart=true;return lamps;}
function vsavBlueBar(g,back,factor=1){box(g,1.98*factor,.035,.24,'#273034',0,2.93,back+.02);box(g,1.96*factor,.02,.22,'#d0d9d4',0,3.03,back+.02);return Array.from({length:8},(_,i)=>box(g,.205*factor,.07,.2,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15,roughness:.23}),(-.805+i*.23)*factor,2.985,back+.02));}

export function dressMedicalResponder(g,enabled=true){
 let kit=g.userData.medicalUniform;
 if(!kit){
  kit={original:g.children.slice(0,5).map(m=>m.material),parts:[],stationParts:[]};g.userData.medicalUniform=kit;
  const add=(parent,w,h,d,color,x,y,z)=>{const part=box(parent,w,h,d,color,x,y,z);kit.parts.push(part);return part;},station=(parent,w,h,d,color,x,y,z)=>{const part=box(parent,w,h,d,color,x,y,z);kit.stationParts.push(part);return part;};
  add(g.children[0],.535,.085,.32,'#bd4e45',0,.18,0);
  add(g.children[0],.535,.05,.325,'#c5d0cd',0,-.2,0);
  add(g.children[0],.14,.09,.018,'#d9e4df',-.15,.02,.162);
  for(const i of[1,2]){add(g.children[i],.215,.065,.245,'#bac9c7',0,-.14,0);add(g.children[i],.22,.15,.33,'#1c282f',0,-.28,.035);}
  for(const i of[3,4]){add(g.children[i],.155,.05,.195,'#b7cacb',0,-.14,0);add(g.children[i],.15,.15,.19,'#8bc9de',0,-.32,0);}
  // Tenue légère du CIS : tee-shirt bleu nuit à liseré rouge et bandes claires au bas du pantalon.
  station(g.children[0],.535,.035,.325,'#c84a43',0,.2,0);
  // Shield sewn onto the outside of the upper sleeve, separate from the rank patch.
  const badge=new T.Group();badge.name='Écusson de manche';badge.position.set(-.075,.18,0);badge.rotation.y=-Math.PI/2;g.children[3].add(badge);
  panel(badge,[[-.065,.075,0],[.065,.075,0],[.06,-.035,0],[0,-.085,0],[-.06,-.035,0]],'#dfbf65');
  panel(badge,[[-.052,.063,.002],[.052,.063,.002],[.046,-.03,.002],[0,-.067,.002],[-.046,-.03,.002]],'#254252');
  panel(badge,[[0,.046,.004],[.028,-.022,.004],[0,-.048,.004],[-.028,-.022,.004]],'#d75140');
  kit.stationParts.push(badge);
  for(const i of[1,2])for(const y of[-.08,-.18])station(g.children[i],.215,.045,.245,'#d7dfdc',0,y,0);
 }
 for(const part of kit.parts)part.visible=enabled;
 for(const part of kit.stationParts)part.visible=!enabled;
 g.children.slice(0,5).forEach((m,i)=>m.material=enabled?mat(i===1||i===2?'#203349':'#29455e'):mat(i===1||i===2?'#1d2b36':'#263b4e'));
 g.userData.uniform=enabled?'ssuap':'station';
}
export function dressDepartureResponder(g,e,enabled=true){
 const medical=!e?.firstAid&&['VSAV','VLI','VTU','PC','VPCE','VPL'].includes(e?.kind);
 dressMedicalResponder(g,!!enabled&&medical);
 let kit=g.userData.departureUniform;
 if(!kit&&enabled&&!medical){kit=new T.Group();kit.name='Tenue de départ incendie';g.add(kit);g.userData.departureUniform=kit;
  box(kit,.55,.07,.33,'#e0df8a',0,.98,0);for(const side of[-1,1]){box(kit,.22,.08,.25,'#e0df8a',side*.15,.43,0);box(kit,.16,.06,.2,'#e0df8a',side*.36,1.03,0);}
 }
 if(kit)kit.visible=!!enabled&&!medical;
 if(enabled&&!medical){for(const i of[0,3,4])g.children[i].material=mat(e?.kind==='CCF'?'#c97932':'#323b39');g.userData.uniform=e?.kind==='CCF'?'forest':'fire';}
 let dive=g.userData.departureDiveKit;
 if(enabled&&e?.kind==='VPL'&&!dive){dive=new T.Group();g.add(dive);g.userData.departureDiveKit=dive;box(dive,.57,.45,.37,'#e78d35',0,1.14,0);cylinder(dive,.125,.125,.65,'#bdcccd',0,1.1,-.33,10);box(dive,.34,.16,.055,'#24343b',0,1.69,.22);}
 if(dive)dive.visible=!!enabled&&e?.kind==='VPL';
 if(enabled&&e?.kind==='VPL'){for(const p of g.userData.medicalUniform?.parts||[])p.visible=false;for(const i of[0,3,4])g.children[i].material=mat('#202d35');g.userData.uniform='diver';}
 setInterventionHelmet(g,!!enabled&&!medical);
}
export function setInterventionHelmet(g,enabled){
 if(!g.userData.interventionHelmet&&enabled)g.userData.interventionHelmet=helmetF1(g,'#e9e8dc');
 if(g.userData.interventionHelmet)g.userData.interventionHelmet.visible=!!enabled;
}
export function medicalResponder(parent,x=0,z=0){const g=person(parent,x,z,'#29455e');g.name='Sapeur-pompier · secours à personne';dressMedicalResponder(g);return g;}
export function smurResponder(parent,x=0,z=0){const g=person(parent,x,z,'#f1f1ea');g.name='Personnel SMUR · tenue blanche';g.userData.uniform='smur-white';for(const i of[0,1,2,3,4])g.children[i].material=mat(i===1||i===2?'#e7e9e5':'#f5f5ee');box(g,.54,.055,.325,'#2785bc',0,.93,.01);box(g,.18,.08,.025,'#2785bc',0,1.3,.165);return g;}
export function captain(parent,x=0,z=0,profile=DEFAULT_PROFILE){const g=person(parent,x,z,'#25364f');g.userData.role='captain';dressCaptain(g,profile);return g;}
export function dressCaptain(g,profile=DEFAULT_PROFILE){
 const key=profile.outfit+':'+profile.grade;g.userData.playerName=profile.name;
 if(g.userData.uniformKey===key)return;
 disposeObject(g.userData.uniform);const uniform=new T.Group();g.add(uniform);g.userData.uniform=uniform;g.userData.uniformKey=key;g.userData.outfit=profile.outfit;g.userData.grade=profile.grade;
 const fire=profile.outfit==='fire',station=profile.outfit==='station';
 for(const i of[0,3,4])g.children[i].material=mat(fire?'#3e4645':'#25364f');
 if(!station){box(uniform,.56,.58,.34,fire?'#3e4645':'#f0f1e9',0,1.12,0);box(uniform,.58,.07,.36,fire?'#dde581':'#e9eeee',0,1,0);helmetF1(uniform,'#e9e8dc');if(fire){for(const side of[-1,1])box(uniform,.21,.09,.25,'#dde581',side*.15,.42,0);box(uniform,.46,.07,.02,'#dde581',0,1.3,.185);box(uniform,.47,.11,.035,'#60717a',0,1.69,.245);}}
 else {box(uniform,.53,.05,.015,'#c95143',0,1.2,.16);}
 applyPersonInsignia(g,{id:1,role:'captain'},profile);
}

export function addPenetrationLights(model){if(model.userData.playerVehicle==='car'||model.userData.noPenetrationLights||model.userData.penetrationLights?.length)return;const truck=model.userData.firstAid||['FPT','VSR','CCF','EPA','CCGC','PC','VPCE'].includes(model.userData.kind),front=model.userData.length/2,y=model.userData.penetrationY??(truck?(model.userData.kind==='CCF'?2.06:1.68):1.17),base=model.userData.penetrationOffset??(truck?.12:.052);const px=model.userData.penetrationX??.55;model.userData.penetrationLights=[-1,1].map(side=>{box(model,.28,.14,.04,'#20282b',side*px,y,front+base);return box(model,.21,.09,.035,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.03,roughness:.23}),side*px,y,front+base+.02);});}

export function addAmbulanceDoors(model){if(model.userData.kind!=='VSAV'&&!model.userData.medicalAmbulance||model.userData.model3d)return;if(model.userData.firstAid){premierSecoursDoors(model);return;}const smur=model.userData.medicalAmbulance,back=-model.userData.length/2;box(model,2.05,.42,.025,'#14222a',0,1.04,back-.11);box(model,1.95,.08,.35,'#aeb9ba',0,.8,back-.22);model.userData.rearDoors=[-1,1].map(side=>{const pivot=new T.Group();pivot.position.set(side*1.04,1.7,back-.16);model.add(pivot);const x=-side*.515;box(pivot,1.02,1.78,.075,smur?'#efee25':'#d32628',x,0,0);box(pivot,.96,1.70,.025,'#edf0eb',x,0,.052).name='Garniture intérieure blanche';box(pivot,.16,.055,.04,'#72817d',x,-.18,.075);box(pivot,.78,.52,.035,'#263e48',x,.48,-.055);box(pivot,.92,.05,.025,smur?'#154c9e':'#eaf21d',x,.86,-.05);for(let i=0;i<3;i++){const stripe=box(pivot,.15,.68,.03,smur?'#154c9e':'#eaf21d',x-.29+i*.29,-.36,-.06);reflectiveBands(stripe,x-.495,x+.495,-.87,.87,-side,Array.from({length:9},(_,n)=>n-4).filter(n=>(n+4)%3===i).map(n=>n*.43-1.04),.215,-.041);stripe.name='Chevron réfléchissant porte';}box(pivot,.07,.22,.045,'#20282b',-side*.91,-.08,-.08);for(const y of[-.55,.55])box(pivot,.1,.2,.12,'#b7c0c0',0,y,-.02);if(smur){const mark=sign(pivot,side===-1?'SAMU 41':'SMUR 2',.88,.21,x,.12,-.075,null,'#154c9e');mark.rotation.y=Math.PI;}else{pivot.userData.kind='VSAV';installVehicleLivery(pivot,model.userData.livery);}return{pivot,side};});}

function supportTruck(parent,kind,color){
 const g=new T.Group();parent.add(g);g.name=kind==='PC'?'Poste de commandement':'Porteur avec berce alimentation';
 const black='#243037',yellow='#e7df42',metal='#b4bdbd',glass='#294754',length=8.6,front=4.3,back=-4.3;
 box(g,2.1,.35,8.1,black,0,.77,0);
 profile(g,[[2,1],[front,1],[front,2.5],[4,3.05],[2,3.05]],2.5,color);
 box(g,2.1,.78,.045,glass,0,2.43,front+.015);
 const axles=kind==='PC'?[3,-3]:[3,-2.35,-3.65];
 const headlights=[],wheels=[];for(const side of[-1,1]){
 box(g,.045,.79,1.46,glass,side*1.27,2.43,3.1);box(g,.13,.42,.28,black,side*1.43,2.45,3.9);
 box(g,.045,.09,2.15,yellow,side*1.28,1.86,3.13);box(g,.045,.06,.3,metal,side*1.29,1.75,2.36);
 headlights.push(box(g,.44,.24,.08,new T.MeshStandardMaterial({color:'#eeeaca',emissive:'#fff1b3',emissiveIntensity:0}),side*.88,1.22,front+.08));
 for(const z of axles){const wheel=cylinder(g,.65,.65,.35,black,side*1.16,.66,z,16);wheel.rotation.z=Math.PI/2;wheels.push(wheel);const hub=cylinder(g,.34,.34,.37,metal,side*1.18,.66,z,12);hub.rotation.z=Math.PI/2;}
 }
 frontBumper(g,2.5,.92,.3,front+.1,metal);box(g,1.25,.43,.05,black,0,1.51,front+.03);for(let i=0;i<3;i++)box(g,1.17,.025,.06,metal,0,1.37+i*.12,front+.07);chevronPanel(g,1.14,1.77,2.01,front+.035,yellow);
 for(const side of[-1,1]){box(g,.07,.18,6,black,side*1.25,1,-1.2);for(const z of axles)for(let i=0;i<6;i++)box(g,.012,.065,.065,black,side*1.37,.66+Math.sin(i*Math.PI/3)*.25,z+Math.cos(i*Math.PI/3)*.25);}
 if(kind==='PC'){
 box(g,2.45,2.25,6,color,0,2.13,-1.15);box(g,2.53,.13,6.08,'#e6e8df',0,3.31,-1.15);
 for(const side of[-1,1]){for(const z of[-2.6,-.2]){box(g,.06,.83,1.38,metal,side*1.25,2.43,z);box(g,.065,.7,1.25,glass,side*1.26,2.43,z);}box(g,.07,.09,5.75,yellow,side*1.25,1.35,-1.15);const label=sign(g,'POSTE DE COMMANDEMENT',4.9,.24,side*1.28,3,-1.1,null,'#fff1cb');label.rotation.y=side*Math.PI/2;}
 box(g,.07,1.65,.72,metal,1.25,1.88,1.19);box(g,.36,.12,.9,black,1.42,1,1.19);
 for(const z of[-2.9,.7])cylinder(g,.026,.026,1.6,black,.8,4.08,z,6);
 const dish=new T.Mesh(new T.SphereGeometry(.46,12,6,0,Math.PI*2,0,Math.PI/2),mat('#dddeda'));dish.rotation.x=.6;dish.position.set(-.55,3.43,-1.5);g.add(dish);
 }else{
 const container=new T.Group();container.name='Berce mobile';g.add(container);g.userData.container=container;
 const alim=new T.Group();alim.name='Chargement · tuyaux';container.add(alim);const emul=new T.Group();emul.name='Chargement · émulseur';emul.visible=false;container.add(emul);g.userData.berceCargo={alim,emul};
 box(container,2.4,.18,5.75,metal,0,1.19,-1.32);for(const side of[-1,1]){box(container,.1,1.58,5.75,color,side*1.19,2.01,-1.32);box(container,.13,.1,5.8,yellow,side*1.19,2.72,-1.32);for(const z of[-3.9,-2.45,-1,.65])box(container,.15,1.65,.1,metal,side*1.2,2,z);const label=sign(alim,'BERCE ALIMENTATION',4.8,.24,side*1.28,2.36,-1.4,null,'#fff1cb');label.rotation.y=side*Math.PI/2;const foamLabel=sign(emul,'BERCE ÉMULSEUR',4.8,.24,side*1.28,2.36,-1.4,null,'#fff1cb');foamLabel.rotation.y=side*Math.PI/2;}
 for(let i=0;i<12;i++)box(alim,2.06,.14,.37,i%2?'#c5b89c':'#e4d7ba',0,2.42+(i%3)*.07,-3.77+i*.43);
 {const tank=cylinder(emul,.78,.78,5.1,'#e08a2c',0,2.05,-1.32,16);tank.rotation.x=Math.PI/2;for(const z of[-3.9,1.25])cylinder(emul,.8,.8,.08,'#9b5a17',0,2.05,z,16).rotation.x=Math.PI/2;box(emul,.5,.18,.5,metal,0,2.88,-1.32);}
 for(const x of[-.75,.75])box(g,.13,.16,5.8,black,x,1.06,-1.32);
 const arm=new T.Group();g.add(arm);g.userData.containerArm=arm;const hook=box(arm,.18,1.78,.19,black,0,1.93,1.43);hook.rotation.x=-.18;box(arm,.2,.16,.55,black,0,2.82,1.38);
 for(const side of[-1,1]){const roller=cylinder(container,.2,.2,.26,black,side*.85,1.15,back,12);roller.rotation.z=Math.PI/2;}
 }
 const beacons=[],blueParts=[];for(const z of[3.45,-3.9])for(const side of[-1,1]){const y=z>0?3.13:kind==='PC'?3.4:2.82;blueParts.push(cylinder(g,.16,.17,.045,black,side*.83,y,z,12));const lamp=cylinder(g,.15,.17,.19,new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:.15}),side*.83,y+.12,z,16);beacons.push(lamp);blueParts.push(lamp);}
 const light=new T.PointLight('#0754ff',0,15,2);light.visible=false;g.add(light);const ring=new T.Mesh(new T.RingGeometry(5.5,5.6,40),new T.MeshBasicMaterial({color:'#83d3e6',side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=false;g.add(ring);
 g.userData={...g.userData,kind,length,headlights,wheels,beacons,blueParts,light,ring,rearSurfaceZ:kind==='PC'?-4.15:back,rearAmber:amberRear(g,1.4,(kind==='PC'?-4.15:back)-.035),frontBlue:beacons.slice(0,2),rearBlue:beacons.slice(2),bodyStyle:kind==='PC'?'command-truck':'hose-container'};return g;
}

export function configureAmber(g,kind,technology){
 if(g.userData.medicalAmbulance)kind='VSAV';else if(g.userData.firstAid)kind='PS';else if(g.userData.bodyStyle==='hilux-pickup')kind='VLCG';
 const old=g.userData.rearAmber||[],startParts=new Set(g.children),y=g.userData.bodyStyle==='renault-scenic'?.92:g.userData.bodyStyle==='dacia-duster'?1.22:kind==='VLI'?1.8:g.userData.playerVehicle==='car'||kind==='POLICE'?.92:kind==='VLCG'?1.95:kind==='EPA'?1.78:(g.userData.amberMountY??=(old.length?Math.max(...old.map(l=>l.position.y)):2.6)),z=g.userData.rearSurfaceZ!=null?g.userData.rearSurfaceZ-.055:-g.userData.length/2-.12;
 for(const part of [...g.children])if(part.userData.amberPart||part.userData.configuredAmber||old.includes(part))g.remove(part);
 const lamps=[];g.userData.rearAmber=lamps;g.userData.signalAmber=technology;
 if(technology==='none')return;
 const material=()=>new T.MeshStandardMaterial({color:'#da901c',emissive:'#ff9d16',emissiveIntensity:.03,roughness:.25});
 if(technology==='integrated'){
  // Rear-facing amber row built into the blue LED roof bar, one module behind each blue one.
  const bar=(g.userData.frontBlue||[]).filter(l=>l.geometry?.type==='BoxGeometry').sort((a,b)=>a.position.x-b.position.x);
  if(bar.length>=8){
   const left=bar[0],right=bar[bar.length-1],{height,depth}=left.geometry.parameters,{y,z:front}=left.position,rear=front-depth/2-.05;
   box(g,right.position.x-left.position.x+right.geometry.parameters.width+.03,.045,.12,'#273238',(left.position.x+right.position.x)/2,y-height/2-.02,rear);
   for(const lamp of bar)lamps.push(box(g,lamp.geometry.parameters.width,height*.9,.09,material(),lamp.position.x,y,rear));
   for(const p of g.children)if(!startParts.has(p))p.userData.configuredAmber=true;
   return;
  }
  technology='wide';
 }
 if(technology.startsWith('round')){
  const top=g.userData.amberTop??(g.userData.bodyStyle==='renault-scenic'?1.7:g.userData.bodyStyle==='dacia-duster'?1.78:g.userData.playerVehicle==='car'||kind==='POLICE'?1.57:['VLI','SAMU'].includes(kind)?2.085:kind==='VLCG'?2.10:kind==='EPA'?2.12:kind==='CCF'?3.4:['PS','PC','VPCE','FPT','VSR'].includes(kind)?kind==='VPCE'?2.84:3.35:kind==='VSAV'?3.08:2.82);
  for(const x of technology==='round-single'?[0]:[-.85,.85]){cylinder(g,.17,.18,.045,'#273238',x,top,g.userData.playerVehicle==='car'||kind==='POLICE'?-.7:z+.48,14);lamps.push(cylinder(g,.145,.16,.19,material(),x,top+.12,g.userData.playerVehicle==='car'||kind==='POLICE'?-.7:z+.48,16));}
 }else if(kind==='VSAV'){const width=technology==='short'?.8:1.3;box(g,width,.085,.03,'#273238',0,y,z+.055);for(let i=0;i<8;i++)lamps.push(box(g,width/8-.027,.055,.04,material(),-width/2+width*(i+.5)/8,y,z+.035));}
 else{const width=technology==='short'?1.05:2.05;box(g,width,.21,.13,'#273238',0,y,z);for(let i=0;i<8;i++)lamps.push(box(g,width/8-.027,.12,.05,material(),-width/2+width*(i+.5)/8,y,z-.08));}
 for(const p of g.children)if(!startParts.has(p))p.userData.configuredAmber=true;
}

let registrationSerial=0;
function installRegistration(g,kind,options){
 if(g.userData.medicalAmbulance)kind='VSAV';else if(g.userData.firstAid)kind='PS';
 const identity=options.id||kind+':'+(options.home?.join(':')||registrationSerial++),alphabet='ABCDEFGHJKLMNPQRSTVWXYZ';let hash=2166136261;
 for(const ch of identity)hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0;
 const plate=alphabet[hash%alphabet.length]+alphabet[Math.floor(hash/alphabet.length)%alphabet.length]+'-'+String(100+hash%900)+'-'+alphabet[Math.floor(hash/997)%alphabet.length]+alphabet[Math.floor(hash/7919)%alphabet.length];
 g.userData.registration=plate;g.userData.registrationPlates=[];
 const front=g.userData.length/2,heavy=['PS','FPT','CCF','EPA','VSR','PC','VPCE','CCGC'].includes(kind);
 const existing=g.children.find(o=>o.name==='Plaque de flotte');if(existing){g.remove(existing);existing.geometry.dispose();existing.material.map?.dispose();existing.material.dispose();}
 for(const rear of[false,true]){const holder=new T.Group();holder.name='Plaque immatriculation '+(rear?'arrière':'avant');holder.position.set(0,kind==='CCF'?1.15:kind==='VSAV'?.83:heavy?.84:.69,rear?(g.userData.rearSurfaceZ??-front)-.22:front+(heavy?.32:.18));holder.rotation.y=rear?Math.PI:0;g.add(holder);
 box(holder,.58,.145,.035,'#202a30',0,0,0);
 sign(holder,plate,.52,.113,0,0,.02,'#ecefe9','#20282d');
 box(holder,.045,.113,.008,'#2454ad',-.237,0,.025);box(holder,.045,.113,.008,'#2454ad',.237,0,.025);
 sign(holder,'F',.031,.065,-.237,-.01,.031,null,'#ffffff');sign(holder,'41',.035,.06,.237,-.014,.031,null,'#ffffff');g.userData.registrationPlates.push(holder);
 }
}
