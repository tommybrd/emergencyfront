import * as T from 'three';
import {box,cylinder} from './models.js';
import {installRotaryBeacons,updateRotaryBeacons} from './rotary-beacons.js';
export function installSceneLighting(world,e){if(e.lightingEnabled===false||(!(e.kind==='FPT'&&!e.lightPump)&&!['EPA','VSR'].includes(e.kind)))return;const aerial=e.kind==='EPA',mount=new T.Group(),rigged=aerial&&!!e.model.userData.aerialRig?.rest,parent=rigged?e.model.userData.aerialRig.basket:aerial?e.model.userData.ladder:e.model;parent.add(mount);const stowed=!aerial&&e.model.userData.mastMount;if(stowed)mount.position.set(...stowed);else mount.position.set(0,rigged?1.05:aerial?.75:3.25,rigged?.5:aerial?6.2:e.kind==='VSR'?-1:.75-(Number(e.model.userData.length)||7.1)/2);const pole=aerial?null:cylinder(mount,.085,.1,1,'#15191b',0,.5,0,10),head=new T.Group();mount.add(head);const lights=[];for(const [x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const lamp=box(head,.35,.22,.18,new T.MeshStandardMaterial({color:'#dddccf',emissive:'#fff2cb',emissiveIntensity:0}),x*.32,0,z*.2);const light=new T.SpotLight('#fff0cf',0,55,.82,.6,1.4);light.position.set(x*.32,0,z*.2);head.add(light);const target=new T.Object3D();world.add(target);light.target=target;light.castShadow=false;light.visible=false;lights.push({lamp,light,target,x,z});}e.zoneLightRig={pole,head,lights,aerial,extension:0,mount:rigged||stowed?mount:null};if(rigged||stowed)mount.visible=false;if(!aerial)mastBeacon(head);}
// Mât du FPT et du VSR, rentré dans la caisse et invisible au repos sur le modèle importé : traverse noire qui porte les projecteurs, gyrophare bleu au sommet, allumé avec les bleus de l'engin.
function mastBeacon(head){
 box(head,.98,.09,.5,'#15191b',0,.14,0);cylinder(head,.07,.09,.16,'#15191b',0,.26,0,10);
 const lens=cylinder(head,.2,.2,.24,new T.MeshStandardMaterial({color:'#1258ff',emissive:'#0754ff',emissiveIntensity:0}),0,.5,0,16);
 head.userData.beacons=[lens];installRotaryBeacons(head);
 // Pas de faisceau projeté : les gyrophares du toit éclairent déjà les abords.
 for(const b of head.userData.rotaryBeacons)b.beam.removeFromParent();
}
const beaconView=new T.Vector3();
export function updateMastBeacon(e,enabled,seconds,camera){const head=e.zoneLightRig?.head;if(!head?.userData.rotaryBeacons)return;head.parent.worldToLocal(beaconView.copy(camera));updateRotaryBeacons(head,enabled,seconds,beaconView);}
export function updateSceneLighting(e,dt){const rig=e.zoneLightRig;if(!rig)return;const active=!!e.zoneLighting&&['scene','reconditioning'].includes(e.status);if(!active)e.zoneLighting=false;rig.extension=Math.max(0,Math.min(1,rig.extension+(active?1:-1)*dt/2));if(rig.mount)rig.mount.visible=active||!rig.aerial&&rig.extension>0;if(rig.pole){rig.pole.scale.y=Math.max(.08,rig.extension*2.8);rig.pole.position.y=rig.extension*1.4;rig.head.position.y=rig.extension*2.8;}for(const {lamp,light,target,x,z}of rig.lights){target.position.set(e.model.position.x+x*10,.1,e.model.position.z+z*10);const on=active&&(rig.aerial||rig.extension>=.98);lamp.material.emissiveIntensity=on?4:0;light.intensity=on?450:0;light.visible=on;}}

// Phares : automatiques, sauf si le conducteur les a allumés ou éteints lui-même (jusqu'au prochain départ).
export function responseHeadlights(e,night=false){return e.headlightsOn!=null?!!e.headlightsOn:!e.atResidence&&(!!night||!!e.model?.userData.routineHeadlights||e.call!=null||!!e.beacons||['departing','enroute','positioning','scene','transport','hospital','reconditioning','returning','moving','noria'].includes(e.status));}
