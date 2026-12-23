import * as T from 'three';
import {box,cylinder,sign,mat,reflectiveBands,utilityRear} from './models.js';
// VTU sur Renault Master III restylé (L2H2), d'après la photo fournie par le joueur.
// Repère du véhicule : avant vers +z, sol à y=0, flanc gauche en x>0.
const L=5.55,front=L/2,back=-L/2,w=1.0,axleY=.36,tyreR=.36,opening=.47,sill=.45,axles=[1.83,-1.85];
const red='#c81f27',yellow='#e5eb2e',black='#1b2023',glass='#1f3039',grey='#2d3438',alu='#c6cdd0';
function profile(g,points,width,color,bevel=true){const s=new T.Shape();points.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));s.closePath();const geo=new T.ExtrudeGeometry(s,bevel?{depth:width,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.03,bevelThickness:.025}:{depth:width,bevelEnabled:false});geo.rotateY(-Math.PI/2);geo.translate(width/2,0,0);const m=new T.Mesh(geo,typeof color==='object'?color:mat(color,.38,.3));m.castShadow=m.receiveShadow=true;g.add(m);return m;}
const arc=(cz,r,a0,a1,steps=14)=>Array.from({length:steps+1},(_,i)=>{const a=a0+(a1-a0)*i/steps;return[cz+Math.cos(a)*r,axleY+Math.sin(a)*r];});
// Bande plane posée sur un flanc : paires (z,y) bord bas / bord haut.
function strip(g,x,pairs,color,name){const v=[];for(let i=0;i<pairs.length-1;i++){const [a,b]=pairs[i],[c,d]=pairs[i+1];for(const p of[a,b,c,b,d,c])v.push(x,p[1],p[0]);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.4}));m.name=name||'Bande';g.add(m);return m;}
// Polygone plan sur un flanc (points (z,y)).
function plate(g,x,points,color,name){const s=new T.Shape();points.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));s.closePath();const geo=new T.ShapeGeometry(s);geo.rotateY(-Math.PI/2);geo.translate(x,0,0);const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.25,metalness:.2}));m.name=name||'Panneau';g.add(m);return m;}
function quad(g,pts,color){const v=[];for(const i of[0,1,2,0,2,3])v.push(...pts[i]);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.15,metalness:.3}));g.add(m);return m;}
const blue=()=>new T.MeshStandardMaterial({color:'#1856bd',emissive:'#0754ff',emissiveIntensity:0,roughness:.2});
function wheel(g,side,z){
 const rig=new T.Group();rig.name='Roue complète · pneu et jante tôle';rig.position.set(side*.86,axleY,z);rig.userData.wheelRadius=tyreR;g.add(rig);
 cylinder(rig,tyreR,tyreR,.24,'#191d20',0,0,0,22).rotation.z=Math.PI/2;
 // Jante tôle peinte en blanc, comme sur la photo.
 cylinder(rig,.225,.225,.25,'#eef0ec',0,0,0,18).rotation.z=Math.PI/2;
 cylinder(rig,.09,.09,.26,'#b9bfc0',0,0,0,12).rotation.z=Math.PI/2;
 for(let i=0;i<6;i++){const a=i*Math.PI/3,hole=cylinder(rig,.028,.028,.27,'#a3abad',0,Math.sin(a)*.155,Math.cos(a)*.155,8);hole.rotation.z=Math.PI/2;}
 return rig;
}
// Bandes alternées jaune et rouge sur le capot : chevrons pointés vers le pare-brise.
function hoodChevrons(g,path){
 const seg=[];let total=0;for(let i=1;i<path.length;i++){const [z0,y0]=path[i-1],[z1,y1]=path[i],len=Math.hypot(z1-z0,y1-y0);seg.push({z0,y0,z1,y1,len,start:total});total+=len;}
 const at=v=>{const s=seg.find(s=>v<=s.start+s.len)||seg.at(-1),t=Math.max(0,Math.min(1,(v-s.start)/s.len)),nz=-(s.y1-s.y0)/s.len,ny=(s.z1-s.z0)/s.len;return[s.z0+(s.z1-s.z0)*t+nz*.05,s.y0+(s.y1-s.y0)*t+ny*.05];};
 for(const side of[-1,1]){
  const band=box(g,1,1,1,yellow);band.name='Chevrons capot';
  reflectiveBands(band,side<0?-w+.07:0,side<0?0:w-.07,0,total,side*.62,Array.from({length:12},(_,i)=>-1+i*.3),.15,0);
  const a=band.geometry.attributes.position;for(let j=0;j<a.count;j++){const [z,y]=at(a.getY(j));a.setXYZ(j,a.getX(j),y,z);}
  band.geometry.computeVertexNormals();band.geometry.computeBoundingSphere();
 }
}
export function masterModel(parent,color=red){
 const g=new T.Group();parent.add(g);g.name='Renault Master · VTU';
 const body=mat(color,.36,.32),wheels=[],headlights=[],beacons=[],penetrationLights=[];
 box(g,1.7,.2,L-.4,black,0,.5,0);
 // Caisse : grand volume utilitaire, pare-brise long et incliné, capot court plongeant vers la calandre.
 const reach=Math.sqrt(opening**2-(sill-axleY)**2),start=Math.atan2(sill-axleY,reach);
 const hood=[[1.95,1.47],[2.45,1.28],[2.66,1.17],[2.755,1.03]];
 profile(g,[[back+.02,sill],[back,.62],[back,2.36],[back+.07,2.46],[.95,2.47],[1.08,2.43],...hood,[front,.8],[front-.02,sill],...arc(axles[0],opening,start,Math.PI-start),...arc(axles[1],opening,start,Math.PI-start)],2*w,body);
 for(const z of axles)profile(g,arc(z,opening-.02,0,Math.PI),1.86,'#0f1315',false);
 // Pare-brise et vitres de cabine.
 quad(g,[[-.92,1.562,1.935],[.92,1.562,1.935],[.88,2.387,1.187],[-.88,2.387,1.187]],glass).name='Pare-brise';
 for(const side of[-1,1]){const x=side*(w+.03);
  plate(g,x,[[.98,1.56],[1.8,1.56],[1.14,2.28],[.98,2.28]],glass,'Vitre de portière');
  // Montant B, joints de portes et poignées.
  strip(g,x+side*.002,[[[.93,.55],[.93,2.42]],[[.96,.55],[.96,2.42]]],black,'Joint de portière');
  strip(g,x+side*.002,[[[1.98,.62],[1.98,1.45]],[[2.0,.62],[2.0,1.45]]],black,'Joint avant de portière');
  box(g,.04,.05,.2,black,side*(w+.04),1.42,1.0);
  if(side<0){strip(g,x+side*.002,[[[-.42,.6],[-.42,2.3]],[[-.39,.6],[-.39,2.3]]],black,'Porte latérale coulissante');box(g,.04,.05,.22,black,side*(w+.04),1.42,-.32);strip(g,x+side*.002,[[[-2.4,2.02],[-2.4,2.06]],[[-.42,2.02],[-.42,2.06]]],black,'Rail de porte coulissante');}
  // Bavette noire de protection basse et bas de caisse.
  strip(g,x+side*.003,[[[back+.05,.6],[back+.05,.76]],[[axles[1]-opening-.02,.6],[axles[1]-opening-.02,.76]]],black,'Baguette de protection');
  strip(g,x+side*.003,[[[axles[1]+opening+.02,.6],[axles[1]+opening+.02,.76]],[[axles[0]-opening-.02,.6],[axles[0]-opening-.02,.76]]],black,'Baguette de protection');
  // Livrée : bande jaune en ceinture qui suit l'arête du capot jusqu'aux optiques, liseré haut sur le caisson.
  strip(g,x+side*.004,[[[back+.04,1.4],[back+.04,1.51]],[[1.95,1.4],[1.95,1.51]],[[2.45,1.21],[2.45,1.32]],[[2.62,1.11],[2.62,1.2]]],yellow,'Bande jaune de ceinture');
  strip(g,x+side*.004,[[[back+.08,2.27],[back+.08,2.35]],[[.9,2.27],[.9,2.35]]],yellow,'Liseré jaune haut');
  strip(g,x+side*.004,[[[.9,2.27],[.9,2.35]],[[.94,2.27],[.94,2.35]]],yellow,'Liseré jaune haut');
  const title=sign(g,'SAPEURS-POMPIERS DE VALMONT',2.3,.2,x+side*.006,2.12,-.95,null,'#f2e63a');title.rotation.y=side*Math.PI/2;title.name='Inscription SAPEURS-POMPIERS';
  const num=sign(g,'18 · 112',.6,.15,x+side*.006,1.78,-2.25,null,'#f2e63a');num.rotation.y=side*Math.PI/2;
  // Rétroviseurs à bras, coques noires.
  box(g,.22,.05,.05,black,side*(w+.1),1.72,1.86);box(g,.09,.36,.2,black,side*(w+.23),1.72,1.84);box(g,.012,.3,.15,'#7d8c92',side*(w+.23),1.73,1.73);
 }
 hoodChevrons(g,hood);
 // Face avant : calandre noire, logo, optiques effilées à feux de jour en C, bouclier gris.
 box(g,1.1,.2,.05,black,0,.9,front+.02);
 for(let i=0;i<4;i++)box(g,1.04,.012,.055,'#3a4347',0,.83+i*.05,front+.03);
 const logo=box(g,.16,.16,.03,'#d6dcdd',0,.92,front+.06);logo.rotation.z=Math.PI/4;box(g,.09,.09,.035,black,0,.92,front+.065).rotation.z=Math.PI/4;
 for(const side of[-1,1]){
  const lens=box(g,.36,.13,.06,new T.MeshStandardMaterial({color:'#e9ecdf',emissive:'#fff4d6',emissiveIntensity:0,roughness:.15}),side*.68,1.0,front+.035);lens.rotation.z=side*-.12;headlights.push(lens);
  box(g,.4,.17,.04,'#151a1d',side*.68,1.0,front+.015).rotation.z=side*-.12;
  const drl=box(g,.05,.16,.03,'#f6f7ef',side*.88,.98,front+.06);drl.name='Feu de jour en C';box(g,.2,.03,.03,'#f6f7ef',side*.78,.905,front+.06);
  // Feux bleus de pénétration dans la calandre.
  const lamp=box(g,.12,.06,.03,blue(),side*.45,.86,front+.04);penetrationLights.push(lamp);beacons.push(lamp);
 }
 box(g,2.02,.32,.22,grey,0,.6,front-.02);box(g,1.1,.12,.04,black,0,.6,front+.1);
 for(const side of[-1,1])box(g,.16,.08,.04,'#e7e9e1',side*.72,.58,front+.1);
 // Galerie de toit et échelles en aluminium.
 const rack=new T.Group();rack.name='Galerie et échelles';g.add(rack);
 for(const side of[-1,1]){box(rack,.05,.05,3.5,alu,side*.8,2.66,-.95);for(const z of[-2.55,-1.75,-.95,-.15,.62])box(rack,.04,.18,.04,alu,side*.8,2.56,z);}
 for(const z of[-2.55,-1.75,-.95,-.15,.62])box(rack,1.64,.04,.05,alu,0,2.66,z);
 for(const x of[-.42,.42]){for(const dx of[-.19,.19])box(rack,.05,.06,3.3,'#d7dcdd',x+dx,2.72,-1.0);for(let i=0;i<11;i++)box(rack,.38,.03,.035,'#d7dcdd',x,2.72,-2.55+i*.31);}
 box(rack,1.5,.08,.1,black,0,2.68,-2.72);
 // Feux bleus aux coins du pavillon, à l'avant et à l'arrière.
 const frontBlue=[],rearBlue=[];
 for(const side of[-1,1]){
  box(g,.26,.06,.22,black,side*.72,2.51,.86);const f=box(g,.22,.12,.18,blue(),side*.72,2.6,.86);frontBlue.push(f);beacons.push(f);
  box(g,.22,.06,.2,black,side*.8,2.51,back+.16);const r=box(g,.18,.12,.16,blue(),side*.8,2.6,back+.16);rearBlue.push(r);beacons.push(r);
 }
 cylinder(g,.012,.012,.42,black,.3,2.68,1.0,6);
 utilityRear(g,back,color,yellow);
 const rearAmber=[-1,1].map(side=>box(g,.36,.1,.06,new T.MeshStandardMaterial({color:'#d78316',emissive:'#ff9d16',emissiveIntensity:.03}),side*.58,2.37,back-.07));
 for(const side of[-1,1])for(const z of axles)wheels.push(wheel(g,side,z));
 const light=new T.PointLight('#0754ff',0,15,2);light.visible=false;light.position.set(0,3,1);g.add(light);
 const ring=new T.Mesh(new T.RingGeometry(L*.65,L*.65+.09,48),new T.MeshBasicMaterial({color:'#83d3e6',transparent:true,opacity:.65,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.07;ring.visible=false;g.add(ring);
 const blueParts=[...beacons];
 g.userData={kind:'VTU',bodyStyle:'renault-master',length:L,wheels,rollingWheels:true,headlights,beacons,blueParts,frontBlue,rearBlue,rearAmber,penetrationLights,light,ring,platePositions:[[0,.6,front+.13],[0,.69,back-.22]]};
 return g;
}
