// Tenues du personnage joueur : une silhouette commune, des pièces posées sur le buste, les bras et les jambes
// (elles suivent donc la marche). Couleurs et ordre identiques à l'onglet Tenue.
import * as T from 'three';
import {box,cylinder,mat,person,captain,medicalResponder,smurResponder,dressMedicalResponder,forestResponder,breathingApparatus} from './models.js';
const SKIN='#c99775',BAND='#dad474',BLACK='#1f2528',NAVY='#26364d';
const paint=(g,ids,color)=>{for(const i of ids)g.children[i].material=mat(color);};
const TORSO=[0,3,4],LEGS=[1,2],ARMS=[3,4];
const gloves=(g,color)=>{for(const i of ARMS)box(g.children[i],.155,.14,.195,color,0,-.28,0);};
const boots=(g,color)=>{for(const i of LEGS)box(g.children[i],.22,.15,.33,color,0,-.28,.035);};
const bareArms=g=>{for(const i of ARMS)box(g.children[i],.142,.36,.182,SKIN,0,-.145,0);};
const bands=g=>{box(g.children[0],.535,.07,.315,BAND,0,-.1,0);for(const i of ARMS)box(g.children[i],.15,.055,.19,BAND,0,.02,0);for(const i of LEGS)box(g.children[i],.21,.08,.24,BAND,0,-.02,0);};
// Casque léger F2 : calotte, visière courte, lunettes relevées, bavolet et jugulaire.
function lightHelmet(g,color,goggles=true){
 const h=new T.Group();h.name='Casque F2';g.add(h);g.userData.interventionHelmet=h;
 const shell=new T.Mesh(new T.SphereGeometry(.265,12,8,0,Math.PI*2,0,Math.PI*.57),mat(color));shell.position.y=1.76;shell.castShadow=true;h.add(shell);
 box(h,.51,.045,.35,color,0,1.76,.1);for(const side of[-1,1])box(h,.028,.2,.025,'#3b4245',side*.18,1.6,.12);
 if(goggles){box(h,.4,.12,.035,'#293d44',0,1.85,.21);box(h,.32,.07,.045,'#93b0b1',0,1.85,.23);}
 return h;
}
const base=(parent,name,top,pants)=>{const g=person(parent,0,0,top);g.name='Sapeur-pompier · '+name;paint(g,LEGS,pants);return g;};
// Gilet, ceinturon, bande POLICE et casquette.
function policeKit(g,cap,band){boots(g,BLACK);box(g.children[0],.55,.42,.33,'#1a2026',0,.03,0);box(g.children[0],.3,.08,.02,band,0,.1,.17);box(g.children[0],.3,.08,.02,band,0,.1,-.17);box(g,.54,.07,.325,BLACK,0,.84,.01);const hat=new T.Group();hat.name='Casquette';g.add(hat);cylinder(hat,.235,.245,.13,cap,0,1.85,0,14);box(hat,.3,.025,.17,cap,0,1.8,.27);}
const BUILD={
 smur(p){return smurResponder(p,0,0);},
 police(p){const g=base(p,'police nationale','#263d54','#1c2a3a');g.name='Police nationale · patrouille';policeKit(g,'#263d54','#f2f4f6');return g;},
 gendarme(p){const g=base(p,'gendarmerie','#5b86b5','#22304a');g.name='Gendarmerie · patrouille';policeKit(g,'#22304a','#f2f4f6');return g;},
 bac(p){const g=base(p,'BAC','#33383c','#3a4a63');g.name='BAC · tenue civile';boots(g,BLACK);box(g.children[3],.155,.12,.195,'#e8742c',0,.06,0);box(g.children[0],.55,.4,.33,'#1f2528',0,.02,0);return g;},
 ward(p){const g=base(p,'hôpital','#3f8f8a','#3f8f8a');g.name='Personnel hospitalier · tenue de bloc';bareArms(g);boots(g,'#f0f1e9');return g;},
 station(p){const g=medicalResponder(p,0,0);dressMedicalResponder(g,false);bareArms(g);return g;},
 sport(p){const g=base(p,'sport','#c32a27',NAVY);bareArms(g);
  for(const i of LEGS){box(g.children[i],.205,.36,.235,SKIN,0,-.07,0);box(g.children[i],.22,.12,.31,'#f0f1e9',0,-.265,.035);box(g.children[i],.21,.05,.24,'#e5e9df',0,-.18,0);}
  box(g.children[0],.535,.03,.31,'#f0f1e9',0,.02,0);return g;},
 ceremony(p){const g=base(p,'cérémonie','#1d2636','#1d2636');gloves(g,'#f0f1e9');boots(g,'#101416');
  box(g.children[0],.55,.08,.32,'#101416',0,-.13,0);box(g.children[0],.09,.075,.33,'#e0c13b',0,-.13,0);
  for(const x of[-.075,.075])for(const y of[.2,.09,-.02])box(g.children[0],.035,.035,.02,'#e0c13b',x,y,.155);
  box(g.children[0],.16,.045,.02,'#c32a27',.155,.17,.155);box(g.children[0],.05,.06,.02,'#e0c13b',.155,.115,.155);
  for(const i of ARMS){box(g.children[i],.16,.035,.2,'#e0c13b',0,.31,0);box(g.children[i],.15,.03,.19,'#e0c13b',0,-.17,0);}
  const cap=new T.Group();cap.name='Képi';g.add(cap);cylinder(cap,.225,.245,.16,'#1d2636',0,1.88,0,16);cylinder(cap,.25,.25,.035,'#c32a27',0,1.81,0,16);cylinder(cap,.235,.24,.025,'#e0c13b',0,1.86,0,16);box(cap,.3,.025,.14,'#101416',0,1.79,.26);return g;},
 sap(p){return medicalResponder(p,0,0);},
 road(p){const g=base(p,'secours routier','#323b39','#323b39');bands(g);gloves(g,'#e0c13b');boots(g,BLACK);lightHelmet(g,'#d8322a');return g;},
 fire(p,profile){return captain(p,0,0,{...profile,outfit:'fire'});},
 fireAri(p,profile){const g=captain(p,0,0,{...profile,outfit:'fire'});g.name='Sapeur-pompier · feu sous ARI';const ari=breathingApparatus(g);
  // Masque porté sur le visage, et non plus pendu sur la poitrine.
  for(const part of ari.children.slice(-2))part.position.set(0,part.position.y+.42,part.position.z);
  const hose=box(ari,.045,.36,.045,BLACK,.14,1.4,.27);hose.rotation.z=.25;return g;},
 forest(p){return forestResponder(p,0,0);},
 water(p){const g=base(p,'sauvetage aquatique','#1b2a30','#1b2a30');gloves(g,'#101a1e');boots(g,'#e0c13b');
  const jacket=new T.Group();jacket.name='Gilet de sauvetage';g.add(jacket);box(jacket,.58,.46,.4,'#e23b32',0,1.17,0);box(jacket,.59,.06,.41,'#dbe83d',0,1.13,0);box(jacket,.05,.47,.41,BLACK,0,1.17,.005);for(const x of[-.17,.17])box(jacket,.12,.05,.42,'#e23b32',x,1.42,0);
  lightHelmet(g,'#e0c13b',false);return g;},
 ropes(p){const g=base(p,'secours en hauteur','#c32a27','#26292c');gloves(g,'#8a6a42');boots(g,BLACK);
  const harness=new T.Group();harness.name='Baudrier';g.add(harness);box(harness,.56,.075,.34,'#e0c13b',0,.77,0);for(const x of[-.14,.14]){box(harness,.055,.6,.33,'#e0c13b',x,1.1,0);}box(harness,.1,.1,.05,'#c8ced0',0,1.0,.18);
  for(const i of LEGS)box(g.children[i],.215,.06,.245,'#e0c13b',0,.16,0);
  for(const [r,x]of[[.17,.47],[.15,.52]]){const coil=new T.Mesh(new T.TorusGeometry(r,.035,8,18),mat('#3d8fc4'));coil.rotation.y=Math.PI/2;coil.position.set(x,.7,-.08);coil.scale.y=1.35;harness.add(coil);}
  lightHelmet(g,'#f0f1e9');return g;},
 chemical(p){const g=base(p,'risque chimique','#dbe83d','#dbe83d');gloves(g,'#2f7a4a');boots(g,'#2f7a4a');
  const suit=new T.Group();suit.name='Scaphandre';g.add(suit);box(suit,.56,.76,.36,'#dbe83d',0,1.06,0);box(suit,.44,.62,.22,'#d2de38',0,1.12,-.26);
  const hood=new T.Mesh(new T.SphereGeometry(.33,14,10),mat('#dbe83d'));hood.position.y=1.68;hood.scale.set(1,1.1,1);hood.castShadow=true;suit.add(hood);
  const visor=new T.Mesh(new T.SphereGeometry(.315,14,8,Math.PI/2-.75,1.5,.95,.8),mat('#2b434c',.22,.5));visor.position.set(0,1.69,.03);visor.scale.set(1.02,1.1,1.05);suit.add(visor);
  box(suit,.035,.72,.02,'#8f9b22',0,1.05,.185);return g;},
 wasps(p){const g=base(p,'destruction de nid','#f0f1e9','#f0f1e9');gloves(g,'#e0c13b');boots(g,'#dfe3da');
  const suit=new T.Group();suit.name='Tenue apicole';g.add(suit);box(suit,.55,.74,.33,'#f0f1e9',0,1.06,0);box(suit,.025,.7,.02,'#b9beb6',0,1.06,.17);
  const veil=new T.Mesh(new T.CylinderGeometry(.29,.31,.44,16,1,true),new T.MeshStandardMaterial({color:'#2b3134',transparent:true,opacity:.5,side:T.DoubleSide,roughness:.9}));veil.position.y=1.64;suit.add(veil);
  cylinder(suit,.45,.45,.025,'#f0f1e9',0,1.86,0,20);cylinder(suit,.2,.23,.14,'#f0f1e9',0,1.94,0,16);cylinder(suit,.32,.32,.05,'#e5e9df',0,1.43,0,16);return g;}
};
export function dressedResponder(parent,look,profile){const g=(BUILD[look]||BUILD.station)(parent,profile);g.userData.kitOutfit=look;return g;}
export const OUTFIT_KEYS=Object.freeze(Object.keys(BUILD));
