import * as T from 'three';
import {box,cylinder,sign,mat} from './models.js';
// Souche Renault Scénic IV, d'après les photos fournies par le joueur : une seule carrosserie,
// habillée ensuite par service (police, gendarmerie, CODIS, chef de groupe, SAMU).
// Repère du véhicule : avant vers +z, sol à y=0, flanc gauche en x>0.
const L=4.44,front=L/2,back=-L/2,W=.9,axleY=.36,tyreR=.37,opening=.45,sill=.32,axles=[1.33,-1.4];
const glass='#1b2830',black='#14181b',trim='#262c30',chrome='#cfd4d8';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
// Galbe : nez arrondi en plan, arrière légèrement cintré, épaules et pavillon rentrants, capot et toit bombés.
function warp(x,y,z){
 const k=Math.abs(x)/W,nose=clamp((z-1.8)/(front-1.8)),tail=clamp((-1.86-z)/(-1.86-back));
 z+=-.27*nose*k**2.6+.13*tail*k**3;
 const shoulder=clamp((y-.82)/.22),cabin=clamp((y-1.04)/.62);
 return[x*(1-.035*shoulder-.165*cabin**1.15),y-.05*k*k*clamp((y-.72)/.2),z];
}
function smooth(geo,limit=.62){
 const p=geo.attributes.position,n=p.count,faces=[],at=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),key=i=>`${Math.round(p.getX(i)*500)},${Math.round(p.getY(i)*500)},${Math.round(p.getZ(i)*500)}`;
 for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);const f=b.clone().cross(c);faces.push(f);for(let j=i;j<i+3;j++){const k=key(j);if(!at.has(k))at.set(k,[]);at.get(k).push(f);}}
 const out=new Float32Array(n*3),sum=new T.Vector3();
 for(let i=0;i<n;i++){const own=faces[Math.floor(i/3)];sum.set(0,0,0);for(const f of at.get(key(i)))if(own.lengthSq()<1e-14||f.angleTo(own)<limit)sum.add(f);sum.normalize();out.set([sum.x,sum.y,sum.z],i*3);}
 geo.setAttribute('normal',new T.BufferAttribute(out,3));return geo;
}
function warped(geo){const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...warp(p.getX(i),p.getY(i),p.getZ(i)));return smooth(geo);}
const shape=points=>{const s=new T.Shape();points.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));s.closePath();return s;};
function mesh(g,geo,color,name){const m=new T.Mesh(geo,typeof color==='object'?color:mat(color));m.castShadow=m.receiveShadow=true;if(name)m.name=name;g.add(m);return m;}
// Volume extrudé sur la largeur puis galbé.
function hull(g,outline,width,color,{hole=null,center=0,steps=10,bevel=.03}={}){
 const s=shape(outline);if(hole)s.holes.push(new T.Path(hole.map(p=>new T.Vector2(...p))));
 let geo=new T.ExtrudeGeometry(s,{depth:width,steps,bevelEnabled:bevel>0,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel});
 geo.rotateY(-Math.PI/2);geo.translate(center+width/2,0,0);if(geo.index)geo=geo.toNonIndexed();return mesh(g,warped(geo),color);
}
const arc=(cz,r,a0,a1,steps=16)=>Array.from({length:steps+1},(_,i)=>{const a=a0+(a1-a0)*i/steps;return[cz+Math.cos(a)*r,axleY+Math.sin(a)*r];});
// Lignes de carrosserie : capot court et plongeant, bouclier, ceinture qui monte vers l'arrière.
const hoodLine=[[1.3,1.03],[1.62,.985],[1.88,.92],[2.06,.845],[2.17,.76]],noseLine=[[2.215,.66],[2.225,.52],[2.19,.36]],tailLine=[[-2.2,.36],[-2.225,.52],[-2.2,.72],[-2.17,.98],[-2.12,1.09]];
const roofLine=[[1.34,1.02],[.95,1.27],[.42,1.565],[.16,1.64],[-.2,1.675],[-.8,1.685],[-1.4,1.665],[-1.85,1.615],[-2.0,1.58],[-2.1,1.36],[-2.15,1.08]];
const window_=[[1.02,1.085],[.72,1.28],[.3,1.5],[.05,1.565],[-.4,1.59],[-1.1,1.585],[-1.6,1.545],[-1.86,1.485],[-1.72,1.3],[-1.5,1.16],[-1.3,1.105],[-.4,1.09]];
const along=(line,v,axis=0)=>{for(let i=0;i<line.length-1;i++){const a=line[i],b=line[i+1],lo=Math.min(a[axis],b[axis]),hi=Math.max(a[axis],b[axis]);if(v>=lo&&v<=hi&&hi>lo){const f=(v-a[axis])/(b[axis]-a[axis]);return a[1-axis]+(b[1-axis]-a[1-axis])*f;}}const e=line.reduce((m,p)=>Math.abs(p[axis]-v)<Math.abs(m[axis]-v)?p:m);return e[1-axis];};
// Surfaces habillables : (u,v) lus comme l'observateur les voit, u vers sa droite, v vers le haut.
const face={
 left:(u,v)=>warp(W+.034,v,-u),right:(u,v)=>warp(-W-.034,v,u),
 fascia:(u,v)=>{const line=[[2.21,.62],[2.17,.76],[2.06,.845],[1.88,.92],[1.62,.985]];let d=v;for(let i=0;i<line.length-1;i++){const a=line[i],b=line[i+1],n=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=n||i===line.length-2){const f=d/n,nx=(b[1]-a[1])/n,nz=-(b[0]-a[0])/n;return warp(u,a[1]+(b[1]-a[1])*f+nz*.036,a[0]+(b[0]-a[0])*f+nx*.036);}d-=n;}},
 hood:(u,v)=>warp(u,along(hoodLine,-v)+.036,-v),
 nose:(u,v)=>warp(u,v,along([[2.17,.76],...noseLine],v,1)+.034),
 tail:(u,v)=>warp(-u,v,along([...tailLine],v,1)-.034),
 hatch:(u,v)=>{const p=warp(-u,v,along([[-2.15,1.08],[-2.1,1.36],[-2.0,1.58]],v,1)-.012);return p;},
 roof:(u,v)=>warp(u,along(roofLine.slice(3,9),-v)+.03,-v)
};
function drape(g,on,points,color,{name,lift=0,emissive=null}={}){
 const flat=new T.ShapeGeometry(shape(points)),p=flat.attributes.position,ix=flat.index.array,v=[];
 const cut=(a,b,c,n)=>{const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),m=Math.max(d(a,b),d(b,c),d(c,a));if(n&&m>.13){const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];if(m===d(a,b)){const e=mid(a,b);cut(a,e,c,n-1);cut(e,b,c,n-1);}else if(m===d(b,c)){const e=mid(b,c);cut(a,b,e,n-1);cut(a,e,c,n-1);}else{const e=mid(c,a);cut(a,b,e,n-1);cut(e,b,c,n-1);}}else for(const q of[a,b,c])v.push(...face[on](q[0],q[1]));};
 for(let i=0;i<ix.length;i+=3)cut(...[0,1,2].map(k=>[p.getX(ix[i+k]),p.getY(ix[i+k])]),8);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();flat.dispose();
 const material=typeof color==='object'?color:new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.4,metalness:.08,polygonOffset:true,polygonOffsetFactor:-2-lift,polygonOffsetUnits:-2-lift*2});
 const m=new T.Mesh(geo,material);m.name=name||'';m.renderOrder=lift;g.add(m);return m;
}
const quad=(u,v,w,h,lean=0)=>[[u-w/2-lean,v-h/2],[u+w/2-lean,v-h/2],[u+w/2+lean,v+h/2],[u-w/2+lean,v+h/2]];
// Texte posé sur la tôle : le plan du panneau est redessiné sur la surface.
function letter(g,on,text,w,h,u,v,ink,name){
 const m=sign(g,text,w,h,0,0,0,null,ink),geo=new T.PlaneGeometry(w,h,12,3),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const q=face[on](u+p.getX(i),v+p.getY(i));p.setXYZ(i,...q);}
 geo.computeVertexNormals();m.geometry.dispose();m.geometry=geo;m.material.polygonOffset=true;m.material.polygonOffsetFactor=-6;m.material.polygonOffsetUnits=-8;m.renderOrder=4;m.name=name||'Marquage '+text;return m;
}
function wheel(g,side,z){
 const rig=new T.Group();rig.name='Roue complète · pneu et jante';rig.position.set(side*.80,axleY,z);rig.userData.wheelRadius=tyreR;g.add(rig);
 const tyre=cylinder(rig,tyreR,tyreR,.235,'#1b1f22',0,0,0,28);tyre.rotation.z=Math.PI/2;
 const rim=cylinder(rig,.285,.285,.24,'#2b3035',0,0,0,24);rim.rotation.z=Math.PI/2;
 const lip=new T.Mesh(new T.TorusGeometry(.283,.012,6,28),mat(chrome,.3,.6));lip.rotation.y=Math.PI/2;lip.position.x=side*.12;rig.add(lip);
 // Jante bi-ton de 20 pouces : cinq doubles branches usinées sur fond noir.
 for(let i=0;i<5;i++){const arm=new T.Group();arm.position.x=side*.124;arm.rotation.x=i*Math.PI*2/5;rig.add(arm);for(const t of[-.2,.2]){const spoke=box(arm,.022,.21,.036,mat(chrome,.3,.6),0,.165,t*.16);spoke.rotation.x=t;}}
 cylinder(rig,.055,.055,.03,mat(chrome,.3,.6),side*.127,0,0,14).rotation.z=Math.PI/2;
 return rig;
}
// signal : 'ramp' (rampe extra-plate), 'magnet' (gyrophare aimanté), 'none'.
export function scenicModel(parent,color,{unmarked=false,signal=unmarked?'magnet':'ramp'}={}){
 const g=new T.Group();parent.add(g);g.name='Renault Scénic';
 const body=mat(color,.34,.28),wheels=[],headlights=[],beacons=[],lacquer=mat(black,.3,.2),bright=mat(chrome,.28,.6);
 box(g,1.5,.16,3.9,black,0,.38,0);
 const reach=Math.sqrt(opening**2-(sill-axleY)**2),start=Math.atan2(sill-axleY,reach);
 hull(g,[...tailLine.map(p=>p),[-1.3,1.085],[0,1.05],...hoodLine,...noseLine,[2.1,sill],...arc(axles[0],opening,start,Math.PI-start),...arc(axles[1],opening,start,Math.PI-start),[-2.1,sill]],1.8,body);
 for(const z of axles)mesh(g,(()=>{const s=shape(arc(z,opening-.01,0,Math.PI)),e=new T.ExtrudeGeometry(s,{depth:1.6,bevelEnabled:false});e.rotateY(-Math.PI/2);e.translate(.8,0,0);return e;})(),'#101416');
 // Habitacle vitré, puis flancs couleur caisse percés d'une vitre qui remonte en pointe vers l'arrière.
 hull(g,roofLine,1.68,mat(glass,.14,.45),{bevel:0});
 for(const side of[-1,1]){
  hull(g,roofLine.map(([z,y])=>[z,y+.012]),.05,body,{hole:window_,center:side*.875,steps:1,bevel:.012});
  // Joint noir du vitrage, montant central et montant arrière.
  hull(g,window_,.012,mat(glass,.14,.45),{center:side*.876,steps:1,bevel:0});
  hull(g,[[.5,1.09],[.56,1.09],[.5,1.4],[.44,1.43]],.02,lacquer,{center:side*.892,steps:1,bevel:0});
  hull(g,[[-.17,1.09],[-.03,1.09],[-.09,1.58],[-.2,1.585]],.02,lacquer,{center:side*.892,steps:1,bevel:0});
  hull(g,[[-1.24,1.1],[-1.12,1.095],[-1.16,1.585],[-1.25,1.58]],.02,lacquer,{center:side*.892,steps:1,bevel:0});
 }
 // Toit couleur caisse, becquet, base noire de pare-brise.
 hull(g,[[.2,1.6],[.16,1.645],[-.2,1.685],[-.8,1.697],[-1.4,1.677],[-1.85,1.628],[-2.02,1.585],[-1.98,1.55],[-1.4,1.6],[-.2,1.62]],1.72,body,{bevel:.012});
 hull(g,[[-1.95,1.575],[-1.95,1.61],[-2.17,1.565],[-2.17,1.545]],1.42,body,{bevel:.01});
 box(g,.34,.02,.02,'#a3171c',0,1.545,-2.165);
 hull(g,[[1.16,1.05],[1.2,1.11],[1.42,1.035],[1.36,.985]],1.62,lacquer,{bevel:.01});
 for(const side of[-1,1]){const w=box(g,.6,.014,.02,black,side*.34,1.125,1.21);w.rotation.set(0,side*.1,side*-.03);}
 for(const [on,side]of[['left',1],['right',-1]]){
  const u=z=>side>0?-z:z;
  // Rétroviseur coque noire avec clignotant.
  const mirror=box(g,.19,.125,.12,lacquer,side*1.02,1.14,.93);mirror.rotation.y=side*.18;box(g,.1,.04,.08,black,side*.92,1.1,.93);box(g,.17,.018,.02,'#d8661c',side*1.04,1.085,.995);
  // Poignées, joints de portes, bas de caisse noir à baguette chromée.
  for(const z of[.12,-.92])box(g,.03,.035,.17,bright,side*.93,.95,z);
  const seam=pts=>drape(g,on,pts.map(([z,y])=>[u(z),y]),'#262d32',{lift:1});
  for(const z of[1.0,-.04,-1.0])seam([[z,.46],[z+.012,.46],[z+.012,1.05],[z,1.05]]);
  seam([[1.0,.46],[1.0,.472],[-1.0,.472],[-1.0,.46]]);
  drape(g,on,[[u(.86),.34],[u(-.93),.34],[u(-.93),.43],[u(.86),.43]],black,{lift:1});
  drape(g,on,[[u(.82),.43],[u(-.88),.43],[u(-.9),.455],[u(.84),.455]],chrome,{lift:2});
  for(const z of axles){
   const s=new T.Shape();s.absarc(0,0,opening+.03,-.08,Math.PI+.08,false);s.absarc(0,0,opening-.015,Math.PI+.08,-.08,true);
   const geo=new T.ExtrudeGeometry(s,{depth:.04,bevelEnabled:false,curveSegments:20});geo.rotateY(Math.PI/2);
   const flare=new T.Mesh(geo,mat(black));flare.position.set(side*.918-.02,axleY,z);flare.castShadow=true;g.add(flare);
   wheels.push(wheel(g,side,z));
  }
  // Optiques effilées qui remontent sur l'aile, clignotant ambre dessous.
  const lens=new T.MeshStandardMaterial({color:'#eef3f6',emissive:'#fff1c8',emissiveIntensity:0,roughness:.12,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-8});
  const s=side;
  // Coordonnée v le long de la courbe nez → capot : une seule nappe, sans raccord.
  drape(g,'fascia',[[s*.4,.12],[s*.62,.08],[s*.9,.1],[s*.9,.46],[s*.8,.42],[s*.62,.25],[s*.4,.17]],'#101417',{lift:1,name:'Optique'});
  headlights.push(drape(g,'fascia',[[s*.5,.155],[s*.87,.17],[s*.87,.36],[s*.8,.34],[s*.64,.225],[s*.5,.18]],lens,{lift:3,name:'Phare'}));
  for(let i=0;i<3;i++)drape(g,'fascia',[[s*.8,.2+i*.05],[s*.87,.215+i*.05],[s*.87,.225+i*.05],[s*.8,.21+i*.05]],'#101417',{lift:5});
  drape(g,'fascia',[[s*.62,.1],[s*.87,.115],[s*.87,.145],[s*.62,.13]],'#e0701f',{lift:3}).userData.indicator=true;
  // Antibrouillards cernés de chrome.
  drape(g,'nose',[[s*.56,.44],[s*.86,.47],[s*.86,.57],[s*.62,.53]],black,{lift:1});
  drape(g,'nose',[[s*.54,.54],[s*.87,.585],[s*.87,.6],[s*.54,.56]],chrome,{lift:2});
  // Feux arrière : grande équerre rouge qui descend du montant et s'étire sur le hayon.
  const red=new T.MeshStandardMaterial({color:'#c2151d',emissive:'#a3080d',emissiveIntensity:.55,roughness:.2,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-6});
  drape(g,on,[[u(-1.86),.965],[u(-2.235),.93],[u(-2.235),1.07],[u(-2.03),1.07]],red,{lift:2,name:'Feu arrière'}).userData.indicator=true;
  drape(g,'tail',[[s*.42,.95],[s*.92,.92],[s*.92,1.09],[s*.55,1.06]],red,{lift:2,name:'Feu arrière'});
  hull(g,[[-2.0,1.05],[-2.19,1.04],[-2.16,1.2],[-2.09,1.42],[-2.06,1.42]],.09,red,{center:s*.875,steps:1,bevel:.006});
  drape(g,'tail',[[s*.5,.985],[s*.82,.97],[s*.82,1.0],[s*.54,1.01]],'#f1e4dc',{lift:4});
  drape(g,'tail',[[s*.55,.46],[s*.8,.48],[s*.8,.52],[s*.55,.5]],'#b3181d',{lift:4});
 }
 // Face avant : bandeau noir de calandre et filets chromés, losange, grille basse, bouclier.
 drape(g,'nose',[[-.44,.69],[.44,.69],[.44,.76],[-.44,.76]],'#15191c',{lift:1});drape(g,'hood',[[-.44,-2.18],[.44,-2.18],[.3,-2.13],[-.3,-2.13]],'#15191c',{lift:1});
 for(const y of[.7,.725,.75])for(const s of[-1,1])drape(g,'nose',[[s*.13,y-.005],[s*.43,y-.005],[s*.43,y+.006],[s*.13,y+.006]],chrome,{lift:3});
 const diamond=(on,v,h,lift=4)=>{drape(g,on,[[0,v-h],[h*.62,v],[0,v+h],[-h*.62,v]],chrome,{lift,name:'Losange'});drape(g,on,[[0,v-h*.52],[h*.3,v],[0,v+h*.52],[-h*.3,v]],'#3a4146',{lift:lift+1});};
 diamond('nose',.7,.095);
 drape(g,'nose',[[-.5,.43],[.5,.43],[.56,.55],[-.56,.55]],'#171b1e',{lift:1});drape(g,'nose',[[-.86,.36],[.86,.36],[.84,.42],[-.84,.42]],'#1b2023',{lift:1});
 // Hayon : essuie-glace, baguette chromée, bouclier noir souligné de chrome.
 drape(g,'tail',[[-.84,.36],[.84,.36],[.87,.54],[-.87,.54]],black,{lift:1});drape(g,'tail',[[-.7,.4],[.7,.4],[.76,.435],[-.76,.435]],chrome,{lift:3});drape(g,'tail',[[-.42,.82],[.42,.82],[.42,.845],[-.42,.845]],chrome,{lift:3});
 drape(g,'hatch',[[-.3,1.13],[.12,1.2],[.12,1.215],[-.3,1.15]],black,{lift:3});diamond('tail',1.035,.045);
 drape(g,'tail',[[-.42,.545],[-.42,1.08],[-.43,1.08],[-.43,.545]].map(([x,y])=>[x*1.9,y]),'#262d32',{lift:1});drape(g,'tail',[[.42,.545],[.42,1.08],[.43,1.08],[.43,.545]].map(([x,y])=>[x*1.9,y]),'#262d32',{lift:1});
 cylinder(g,.01,.004,.4,black,.18,1.9,-1.5,6).rotation.x=-.3;box(g,.05,.05,.16,black,0,1.7,-1.72);
 const blueParts=[];
 const led=(x,y,z,w=.14,h=.06,d=.2)=>{const l=box(g,w,h,d,new T.MeshStandardMaterial({color:'#2f55d4',emissive:'#168aff',emissiveIntensity:0,roughness:.2}),x,y,z);beacons.push(l);blueParts.push(l);return l;};
 if(signal==='magnet'){
  // Gyrophare aimanté côté conducteur uniquement.
  blueParts.push(box(g,.22,.03,.22,'#14181b',.36,1.7,-.1));led(.36,1.78,-.1,.2,.15,.2);
 }else if(signal==='ramp'||signal==='bar'){
  // Rampe extra-plate sur presque toute la largeur du pavillon, posée sur deux pieds, module argenté derrière.
  for(const x of[-.62,.62])blueParts.push(box(g,.07,.09,.2,black,x,1.7,-.02));
  blueParts.push(box(g,1.4,.03,.24,'#1d2830',0,1.755,-.02));
  for(const x of[-.61,-.455,-.3,-.15,.15,.3,.455,.61])led(x,1.8,-.02);
  const unit=cylinder(g,.075,.095,.13,'#c3c9cd',0,1.785,-.24,14);unit.name='Module central de rampe';blueParts.push(unit);
  blueParts.push(box(g,1.4,.012,.24,new T.MeshStandardMaterial({color:'#5c7ff0',transparent:true,opacity:.4,depthWrite:false}),0,1.838,-.02));
  // Feux bleus de calandre.
  // « bar » : ils sont posés avec les feux de pénétration communs aux engins de secours.
  if(signal==='ramp')for(const side of[-1,1])led(side*.3,.49,front+.035,.16,.045,.02);
 }
 const light=new T.PointLight('#0754ff',0,15,2),ring=new T.Mesh(new T.RingGeometry(3,3.06,32),mat('#83d3e6'));ring.rotation.x=-Math.PI/2;ring.position.y=.07;light.visible=ring.visible=false;light.position.set(0,2.6,-.9);g.add(light,ring);
 g.userData={kind:'VLCG',bodyStyle:'renault-scenic',length:L,wheels,rollingWheels:true,headlights,beacons,blueParts,frontBlue:[...beacons],rearBlue:[],rearAmber:[],penetrationLights:[],penetrationX:.3,penetrationY:.49,penetrationOffset:.02,light,ring,rearSurfaceZ:back+.2,platePositions:[[0,.6,front+.045],[0,.7,back-.02]]};
 return g;
}
const BLUE='#2447c4',RED='#e0332c',WHITE='#f5f6f7',INK='#22272e',YELLOW='#eaf21d',MAGENTA='#d6217a';
const flank=side=>side>0?'left':'right',flat=side=>z=>side>0?-z:z;
// Chevrons inclinés, taillés dans une bande horizontale de la surface.
function chevrons(g,on,u0,u1,v0,v1,colors,step=.16,center=0){
 const lean=(v1-v0)*.9;let i=0;
 for(let u=u0;u<u1-1e-6;u+=step,i++){const mid=u+step/2,s=mid<center?1:-1,a=clamp(u-s*lean/2,u0,u1),b=clamp(u+step-s*lean/2,u0,u1),c=clamp(u+step+s*lean/2,u0,u1),d=clamp(u+s*lean/2,u0,u1);drape(g,on,[[a,v0],[b,v0],[c,v1],[d,v1]],colors[i%colors.length],{lift:2,name:'Chevrons'});}
}
const roofMark=(g,text,color,ink)=>letter(g,'roof',text,1.2,.3,0,.95,ink);
function policeNationale(g){
 for(const side of[-1,1]){
  // Le drapeau se lit de gauche à droite sur chaque flanc : bleu à gauche de l'observateur, rouge à droite.
  const on=flank(side),at=flat(side),cz=[at(axles[0]),at(axles[1])].sort((a,b)=>a-b);
  // Flamme : pointe sur la porte, passe au-dessus du passage de roue et descend jusqu'au bouclier.
  const flame=(c,dir,color,name)=>{
   const outer=[],inner=[];for(let i=0;i<=18;i++){const a=.02+i/18*2.02,r=opening+.045;inner.push([c+dir*Math.cos(a)*r,axleY+Math.sin(a)*r]);}
   outer.push([c-dir*.74,.965]);for(let i=0;i<=10;i++){const f=i/10;outer.push([c-dir*(.5-.9*f),.94+.035*Math.sin(f*Math.PI)-.03*f]);}outer.push([c+dir*.56,.76],[c+dir*.62,.56],[c+dir*.6,axleY]);
   drape(g,on,[...outer,...inner],color,{lift:2,name});
  };
  flame(cz[1],1,RED,'Flamme rouge');flame(cz[0],-1,BLUE,'Flamme bleue');
  const mid=(cz[0]+cz[1])/2-.05;
  letter(g,on,'POLICE',1.24,.31,mid-.13,.8,INK,'Marquage POLICE');letter(g,on,'N A T I O N A L E',.92,.115,mid-.12,.62,INK);
  [BLUE,WHITE,RED].forEach((c,i)=>drape(g,on,[[mid+.38+i*.06,.63],[mid+.44+i*.06,.6],[mid+.48+i*.06,.88],[mid+.4+i*.06,.9]],c,{lift:3,name:'Drapeau'}));
  for(let i=0;i<13;i++)drape(g,on,quad(at(1.05-i*.18),1.03,.09,.032),i%2?'#d5dbe2':'#c3ccd8',{lift:2});
 }
 letter(g,'hood','POLICE',1.15,.28,-.03,-1.6,INK);letter(g,'hood','N A T I O N A L E',.82,.1,-.03,-1.77,INK);
 [BLUE,WHITE,RED].forEach((c,i)=>drape(g,'hood',[[.44+i*.06,-1.76],[.5+i*.06,-1.78],[.53+i*.06,-1.54],[.46+i*.06,-1.52]],c,{lift:3}));
 drape(g,'hood',[[-.78,-1.52],[-.5,-1.56],[-.68,-1.78]],BLUE,{lift:2});drape(g,'hood',[[.78,-1.46],[.68,-1.5],[.82,-1.62]],RED,{lift:2});
 letter(g,'tail','POLICE',.72,.17,0,.92,INK);letter(g,'tail','N A T I O N A L E',.5,.06,0,.79,INK);
 drape(g,'tail',[[-.78,.9],[-.4,.9],[-.72,.68]],BLUE,{lift:2});drape(g,'tail',[[.78,.9],[.4,.9],[.72,.68]],RED,{lift:2});
 for(let i=0;i<5;i++)for(const s of[-1,1])drape(g,'tail',quad(s*(.34+i*.085),.6,.05,.05),s>0&&i>2?RED:BLUE,{lift:3});
 roofMark(g,'POLICE',null,INK);
}
function gendarmerie(g){
 for(const side of[-1,1]){
  const on=flank(side),at=flat(side),rise=z=>.735+(1.1-z)*.055;
  const line=(z0,z1,low,h)=>drape(g,on,[[at(z0),rise(z0)+low],[at(z1),rise(z1)+low],[at(z1),rise(z1)+low+h],[at(z0),rise(z0)+low+h]],WHITE,{lift:2,name:'Bande'});
  for(const [z0,z1]of[[1.98,.96],[-.1,-1.84]]){line(z0,z1,.02,.075);line(z0,z1,.12,.022);line(z0,z1,-.03,.022);}
  letter(g,on,'GENDARMERIE',1.12,.19,at(.43),.85,WHITE);
  [BLUE,WHITE,RED].forEach((c,i)=>drape(g,on,quad(at(.8)*1+(i-1)*.05,.745,.05,.022),c,{lift:3}));
  letter(g,on,'NOTRE ENGAGEMENT, VOTRE SÉCURITÉ',.62,.035,at(.36),.745,WHITE);
 }
 chevrons(g,'hood',-.46,.46,-2.1,-1.92,[YELLOW,MAGENTA],.115);
 chevrons(g,'tail',-.78,.78,.56,.81,[YELLOW,RED],.13);chevrons(g,'tail',-.78,.78,.86,.93,[YELLOW,RED],.13);
 drape(g,'tail',quad(0,.885,.62,.11),'#2b5798',{lift:3});letter(g,'tail','GENDARMERIE',.56,.1,0,.885,WHITE);
 for(const s of[-1,1]){drape(g,'hatch',[[s*.62,1.1],[s*.76,1.1],[s*.8,1.25],[s*.7,1.25]],YELLOW,{lift:2});drape(g,'hatch',[[s*.7,1.25],[s*.8,1.25],[s*.82,1.4],[s*.75,1.4]],MAGENTA,{lift:2});}
 roofMark(g,'GENDARMERIE',null,WHITE);
}
// Bandeau de portes : police municipale, sapeurs-pompiers, SAMU.
function band(g,{band:color,bandInk,stripe,text,mark,ink,chevron}){
 for(const side of[-1,1]){
  const on=flank(side),at=flat(side);
  drape(g,on,[[at(.99),.62],[at(-1.01),.62],[at(-1.01),.86],[at(.99),.86]],color,{lift:2,name:'Bandeau'});
  drape(g,on,[[at(1.95),.875],[at(-2.08),.915],[at(-2.08),.955],[at(1.95),.915]],stripe,{lift:2,name:'Liseré'});
  letter(g,on,text,text.length>12?1.7:1.35,.18,at(0),.74,bandInk);
 }
 letter(g,'hood',mark,.95,.2,0,-1.66,ink);
 if(chevron){chevrons(g,'hood',-.46,.46,-2.1,-1.94,chevron,.115);chevrons(g,'tail',-.78,.78,.56,.81,chevron,.13);}
 drape(g,'tail',quad(0,.89,.74,.12),color,{lift:3});letter(g,'tail',mark,.68,.105,0,.89,bandInk);
 roofMark(g,mark,null,ink);
}
// Couleur de caisse et habillage de chaque service sur la même souche.
export const SCENIC_SKINS={
 PN:{color:'#e8ebee',dress:policeNationale},
 GN:{color:'#2b5798',dress:gendarmerie},
 PM:{color:'#f1f3f4',band:'#1f4f9c',bandInk:'#ffffff',stripe:'#e2c12d',text:'POLICE MUNICIPALE',mark:'POLICE',ink:'#1f3f7a'},
 CODIS:{color:'#b8242c',band:YELLOW,bandInk:'#a01c24',stripe:YELLOW,text:'CODIS 41',mark:'CODIS',ink:'#fff4c8',chevron:[YELLOW,RED]},
 VLCG:{color:'#b8242c',band:YELLOW,bandInk:'#a01c24',stripe:WHITE,text:'CHEF DE GROUPE',mark:'VLCG 41',ink:'#fff4c8',chevron:[YELLOW,RED]},
 SAMU:{color:'#f2f4f5',band:'#1d56b3',bandInk:'#ffffff',stripe:YELLOW,text:'SMUR · SAMU 41',mark:'SAMU',ink:'#1d56b3',chevron:[YELLOW,'#1d56b3']}
};
export function scenicLivery(g,key){const skin=SCENIC_SKINS[key];if(!skin)return g;if(g.userData.dress){g.userData.dress(key,skin);return g;}skin.dress?skin.dress(g):band(g,skin);return g;}
