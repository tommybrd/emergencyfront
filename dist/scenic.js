import * as T from 'three';
import {box,cylinder,sign,mat} from './models.js';
// Monospace compact Renault Scénic IV des patrouilles, d'après les photos fournies par le joueur.
// Repère du véhicule : avant vers +z, sol à y=0, flanc gauche en x>0.
const L=4.44,front=L/2,back=-L/2,axleY=.36,tyreR=.36,opening=.45,sill=.34,axles=[1.3,-1.43];
const glass='#22323a',black='#15191c',trim='#262c30',chrome='#c9ced2';
function profile(g,points,width,color,bevel=true){const s=new T.Shape();points.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));s.closePath();const geo=new T.ExtrudeGeometry(s,bevel?{depth:width,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.03,bevelThickness:.025}:{depth:width,bevelEnabled:false});geo.rotateY(-Math.PI/2);geo.translate(width/2,0,0);const m=new T.Mesh(geo,typeof color==='object'?color:mat(color,.38,.35));m.castShadow=m.receiveShadow=true;g.add(m);return m;}
const arc=(cz,r,a0,a1,steps=14)=>Array.from({length:steps+1},(_,i)=>{const a=a0+(a1-a0)*i/steps;return[cz+Math.cos(a)*r,axleY+Math.sin(a)*r];});
// Bande plane posée sur un flanc : paires (z,y) bord intérieur / bord extérieur.
function strip(g,x,pairs,color,name){const v=[];for(let i=0;i<pairs.length-1;i++){const [a,b]=pairs[i],[c,d]=pairs[i+1];for(const p of[a,b,c,b,d,c])v.push(x,p[1],p[0]);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.4,metalness:.1,polygonOffset:true,polygonOffsetFactor:-2}));m.name=name;g.add(m);return m;}
function plate(g,x,points,color,name){const pairs=[],n=points.length;for(let i=0;i<Math.floor(n/2);i++)pairs.push([points[i],points[n-1-i]]);if(n%2)pairs.push([points[(n-1)/2],points[(n-1)/2]]);return strip(g,x,pairs,color,name);}
function wheel(g,side,z){
 const rig=new T.Group();rig.name='Roue complète · pneu et jante';rig.position.set(side*.80,axleY,z);rig.userData.wheelRadius=tyreR;g.add(rig);
 const tyre=cylinder(rig,tyreR,tyreR,.235,'#1b1f22',0,0,0,22);tyre.rotation.z=Math.PI/2;
 const rim=cylinder(rig,.275,.275,.24,'#30363b',0,0,0,20);rim.rotation.z=Math.PI/2;
 // Jante bi-ton de 20 pouces : cinq doubles branches usinées sur fond noir.
 for(let i=0;i<5;i++){const arm=new T.Group();arm.position.x=side*.122;arm.rotation.x=i*Math.PI*2/5;rig.add(arm);for(const t of[-.11,.11]){const spoke=box(arm,.02,.2,.045,chrome,0,.15,0);spoke.rotation.x=t;}}
 cylinder(rig,.07,.07,.03,chrome,side*.125,0,0,12).rotation.z=Math.PI/2;
 return rig;
}
export function scenicModel(parent,color,{unmarked=false}={}){
 const g=new T.Group();parent.add(g);g.name='Renault Scénic · police';
 const body=mat(color,.32,.45),wheels=[],headlights=[],beacons=[];
 box(g,1.62,.16,4.0,black,0,.4,0);
 // Caisse basse découpée aux passages de roue, capot court et ceinture de caisse qui remonte vers l'arrière.
 const reach=Math.sqrt(opening**2-(sill-axleY)**2),start=Math.atan2(sill-axleY,reach);
 profile(g,[[back+.03,sill],[back-.01,.56],[back,1.0],[back+.05,1.115],[-1.2,1.1],[0,1.06],[1.25,1.01],[1.75,.95],[2.08,.9],[front-.01,.84],[front+.01,.6],[front-.05,sill],...arc(axles[0],opening,start,Math.PI-start),...arc(axles[1],opening,start,Math.PI-start)],1.8,body);
 for(const z of axles)profile(g,arc(z,opening-.02,0,Math.PI),1.56,'#101416',false);
 // Pavillon vitré très incliné vers l'avant, hayon presque vertical.
 profile(g,[[1.28,1.0],[.3,1.645],[0,1.67],[-1.7,1.635],[back+.32,1.585],[back+.19,1.5],[back+.06,1.1]],1.66,mat(glass,.18,.5),false);
 box(g,1.58,.05,2.02,body,0,1.66,-.73);
 const spoiler=box(g,1.5,.045,.24,body,0,1.6,back+.3);spoiler.rotation.x=-.12;
 for(const side of[-1,1]){
  const x=side*.835,flank=side*.927;
  // Montants : A et B noirs laqués, custode arrière couleur caisse.
  const a=box(g,.035,.065,1.16,black,x,1.33,.79);a.rotation.x=.576;
  box(g,.035,.56,.085,black,x,1.34,-.02);box(g,.035,.52,.07,black,x,1.33,-1.3);
  plate(g,side*.838,[[-1.8,1.1],[back+.06,1.105],[back+.19,1.5],[back+.32,1.585],[-1.9,1.61]],color,'Custode');
  const sill=box(g,.03,.03,2.95,chrome,x+side*.005,1.03,-.27);sill.rotation.x=.031;
  box(g,.03,.03,2.0,chrome,x+side*.002,1.625,-.75);
  // Rétroviseur, poignées, joints de portes, bas de caisse noir avec baguette chromée.
  box(g,.2,.13,.24,black,side*1.0,1.12,1.02);box(g,.14,.05,.12,black,side*.9,1.06,1.06);
  for(const z of[.42,-.9])box(g,.03,.035,.17,chrome,flank+side*.01,.98,z);
  for(const z of[1.2,.0,-1.27])box(g,.012,.64,.012,'#3a4146',flank+side*.004,.72,z);
  box(g,.05,.14,1.85,black,flank,.42,-.07);box(g,.03,.03,1.6,chrome,flank+side*.02,.5,-.07);
  for(const z of axles){
   const s=new T.Shape();s.absarc(0,0,opening+.045,-.08,Math.PI+.08,false);s.absarc(0,0,opening-.01,Math.PI+.08,-.08,true);
   const geo=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false,curveSegments:18});geo.rotateY(Math.PI/2);
   const flare=new T.Mesh(geo,mat(black));flare.position.set(side>0?flank-.025:flank-.025,axleY,z);flare.castShadow=true;g.add(flare);
   wheels.push(wheel(g,side,z));
  }
  // Barres de toit et antenne.
  box(g,.05,.035,1.9,black,side*.68,1.72,-.72);for(const z of[.15,-1.6])box(g,.06,.05,.12,black,side*.68,1.695,z);
  // Optiques avant effilées avec signature lumineuse en C, feux arrière horizontaux qui débordent sur l'aile.
  const lamp=box(g,.44,.1,.06,new T.MeshStandardMaterial({color:'#e6ebe4',emissive:'#fff1c8',emissiveIntensity:0,roughness:.15}),side*.6,.8,front-.01);lamp.rotation.y=side*.22;headlights.push(lamp);
  const drl=new T.MeshStandardMaterial({color:'#f4f7ff',emissive:'#eef4ff',emissiveIntensity:.8});
  box(g,.03,.2,.03,drl,side*.8,.65,front+.01);box(g,.12,.03,.03,drl,side*.75,.55,front+.015);box(g,.08,.03,.03,drl,side*.77,.75,front+.005);
  box(g,.18,.08,.04,'#30363b',side*.62,.42,front+.01);box(g,.2,.012,.03,chrome,side*.62,.47,front+.02);
  const tail=new T.MeshStandardMaterial({color:'#c4161e',emissive:'#a3080d',emissiveIntensity:.6,roughness:.2});
  const t=box(g,.46,.11,.05,tail,side*.6,1.07,back-.02);t.rotation.y=-side*.18;box(g,.05,.11,.28,tail,side*.93,1.07,back+.14);
  box(g,.12,.035,.02,'#9b1d1d',side*.78,.44,back-.06);
 }
 // Face avant Renault : calandre noire, bandeau chromé, losange, grille basse.
 box(g,.78,.1,.04,'#1d2226',0,.79,front+.01);box(g,.76,.018,.02,chrome,0,.845,front+.025);
 const logo=box(g,.13,.13,.025,chrome,0,.79,front+.03);logo.rotation.z=Math.PI/4;
 box(g,1.15,.2,.05,'#1a1e21',0,.5,front+.005);box(g,1.6,.06,.08,'#22282c',0,.33,front-.06);
 // Hayon : vitre, essuie-glace, losange, bouclier bicolore.
 box(g,.4,.02,.03,black,.08,1.2,back+.11).rotation.z=.25;
 const rlogo=box(g,.1,.1,.02,chrome,0,1.04,back-.03);rlogo.rotation.z=Math.PI/4;
 box(g,1.72,.17,.12,black,0,.4,back+.04);box(g,1.25,.03,.02,'#e2e5e7',0,.49,back-.025);
 cylinder(g,.012,.004,.38,black,-.25,1.86,-1.55,6).rotation.x=-.25;box(g,.08,.06,.18,black,0,1.71,-1.62);
 const blueParts=[];
 const led=(x,y,z,w=.14,h=.065,d=.22)=>{const l=box(g,w,h,d,new T.MeshStandardMaterial({color:'#2f55d4',emissive:'#168aff',emissiveIntensity:0,roughness:.2}),x,y,z);beacons.push(l);blueParts.push(l);return l;};
 if(unmarked){
  // BAC : gyrophare magnétique côté conducteur uniquement.
  blueParts.push(box(g,.22,.03,.22,'#14181b',.36,1.705,.1));led(.36,1.78,.1,.2,.15,.2);
 }else{
  // Rampe extra-plate sur presque toute la largeur du pavillon, avec module central argenté.
  for(const x of[-.5,.5])blueParts.push(box(g,.1,.04,.2,black,x,1.705,.05));
  blueParts.push(box(g,1.38,.035,.25,'#1d2830',0,1.735,.05));
  for(const x of[-.6,-.45,-.3,-.15,.15,.3,.45,.6])led(x,1.787,.05);
  const unit=box(g,.16,.08,.23,'#b9c0c5',0,1.792,.05);unit.name='Module central de rampe';blueParts.push(unit);
  blueParts.push(box(g,1.36,.012,.22,new T.MeshStandardMaterial({color:'#5c7ff0',transparent:true,opacity:.35,depthWrite:false}),0,1.826,.05));
  // Feux bleus de calandre.
  for(const side of[-1,1])led(side*.3,.5,front+.035,.16,.05,.02);
 }
 const light=new T.PointLight('#0754ff',0,15,2),ring=new T.Mesh(new T.RingGeometry(3,3.06,32),mat('#83d3e6'));ring.rotation.x=-Math.PI/2;ring.position.y=.07;light.visible=ring.visible=false;light.position.set(0,2.6,-.9);g.add(light,ring);
 g.userData={kind:'VLCG',bodyStyle:'renault-scenic',length:L,wheels,rollingWheels:true,headlights,beacons,blueParts,frontBlue:[...beacons],rearBlue:[],rearAmber:[],penetrationLights:[],light,ring,rearSurfaceZ:back+.2,platePositions:[[0,.6,front+.03],[0,.64,back-.05]]};
 return g;
}
// Livrée Police nationale : drapeau lu de gauche à droite sur chaque flanc (bleu côté gauche de l'observateur).
export function scenicLivery(g,info){
 const blue='#2340b5',red='#d22630',white='#f3f4f5',ink='#2a3038';
 if(!info.swoosh)return bandLivery(g,info);
 for(const side of[-1,1]){
  const x=side*.931,blueEnd=side>0?0:1,redEnd=1-blueEnd;
  // Flamme rouge : naît fine sur la porte, passe au-dessus du passage de roue, s'élargit en descendant vers le bouclier.
  {const cz=axles[redEnd],d=redEnd===0?1:-1,pairs=[];for(let i=0;i<=18;i++){const f=i/18,phi=.95+f*2.1,ri=.71-.2*f,ro=.75-.06*f;pairs.push([[cz-d*ri*Math.cos(phi),axleY+ri*Math.sin(phi)],[cz-d*ro*Math.cos(phi),axleY+ro*Math.sin(phi)]]);}strip(g,x,pairs,red,'Flamme rouge');}
  // Pointe bleue : couvre le haut du passage de roue depuis l'extrémité du véhicule.
  {const cz=axles[blueEnd],d=blueEnd===0?1:-1,endZ=d>0?front-.08:back+.06,tip=cz-d*.35,pairs=[];for(let i=0;i<=8;i++){const f=i/8,z=endZ+(tip-endZ)*f,top=d>0?.93+.04*f:1.0-.02*f;pairs.push([[z,top-(1-f)**1.4*.2],[z,top]]);}strip(g,x,pairs,blue,'Flamme bleue');}
  // Damier de ceinture de caisse.
  for(let i=0;i<16;i++){const z=1.12-i*.18;box(g,.01,.035,.085,i%2?white:'#3b57c7',side*.932,1.035+(1.12-z)*.017,z);}
  // POLICE NATIONALE et drapeau sur la porte voisine de la pointe bleue.
  const doorZ=blueEnd===0?.5:-.62,read=-side;
  const word=sign(g,'POLICE',.78,.2,x+side*.003,.83,doorZ,null,ink);word.rotation.y=side*Math.PI/2;word.name='Marquage POLICE';
  const nat=sign(g,'N A T I O N A L E',.7,.075,x+side*.003,.69,doorZ,null,ink);nat.rotation.y=side*Math.PI/2;
  for(const [i,c]of[blue,white,red].entries()){const z=doorZ+read*(.47+i*.07);plate(g,x+side*.002,[[z-read*.0,.66],[z+read*.05,.66],[z+read*.09,.95],[z+read*.04,.95]],c,'Drapeau');}
 }
 const hood=sign(g,'POLICE NATIONALE',.95,.12,-.12,.99,1.72,null,ink);hood.rotation.x=-Math.PI/2+.145;
 for(const [i,c]of[blue,white,red].entries()){const s=box(g,.05,.012,.16,c,.43+i*.055,.992,1.72);s.rotation.x=.145;}
 const hb=box(g,.5,.012,.07,blue,-.55,1.04,1.38);hb.rotation.set(.145,.5,0);
 // Hayon : chevrons bleu et rouge, marquage central, ligne de carrés bleus sur le bouclier.
 const r=back-.035,rear=(text,w,h,y,c=ink)=>{const s=sign(g,text,w,h,0,y,r-.002,null,c);s.rotation.y=Math.PI;return s;};
 rear('POLICE',.52,.13,.88);rear('N A T I O N A L E',.5,.05,.79);
 for(const [i,c]of[blue,white,red].entries())box(g,.035,.1,.01,c,-.33-i*.04,.86,r);
 box(g,.24,.07,.01,blue,.6,.88,r).rotation.z=-.15;box(g,.24,.07,.01,red,-.6,.88,r).rotation.z=.15;
 for(let i=0;i<5;i++){box(g,.045,.045,.01,blue,.28+i*.07,.62,r);box(g,.045,.045,.01,i===4?white:blue,-.28-i*.07,.62,r);}
 const roof=sign(g,info.mark,1.2,.3,0,1.688,-.95,info.color,info.ink);roof.rotation.x=-Math.PI/2;
}
// Police municipale et gendarmerie : bandeau de portes, liseré et marquages capot, toit, hayon.
function bandLivery(g,info){
 for(const side of[-1,1]){
  const x=side*.931;
  box(g,.012,.26,1.78,info.band,x,.76,-.1);box(g,.013,.045,1.78,info.stripe,x+side*.001,.92,-.1);
  const label=sign(g,info.text,info.text.length>8?1.55:1.2,.2,x+side*.004,.76,-.1,info.band,info.bandInk);label.rotation.y=side*Math.PI/2;
 }
 const hood=sign(g,info.mark,1.0,.16,0,.99,1.72,info.band,info.bandInk);hood.rotation.x=-Math.PI/2+.145;
 const roof=sign(g,info.mark,1.2,.3,0,1.688,-.95,info.color,info.ink);roof.rotation.x=-Math.PI/2;
 const rear=sign(g,info.mark,.8,.14,0,.86,back-.04,info.band,info.bandInk);rear.rotation.y=Math.PI;
}
