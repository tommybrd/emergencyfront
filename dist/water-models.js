import * as T from 'three';
import {waterHeight,createWake,updateWake} from './water-surface.js';
import {diverResponder} from './diver-model.js';
import {WATER_DOCK,WATER_VICTIM,WATER_HANDOVER} from './water-rescue.js';
// Binôme de plongeurs : à pied jusqu'à l'eau, à la nage vers la victime, retour en la remorquant.
export function divingTeam(parent){
 const g=new T.Group();g.name='Binôme de plongeurs';g.visible=false;parent.add(g);
 g.userData.divers=[-.75,.75].map((x,i)=>diverResponder(g,x,i?-.7:0));g.userData.wake=createWake(g);return g;
}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function updateDivingTeam(c,team,victim,seconds=0){
 const r=c.nautical,active=!!r.unitId&&!r.done,dock=r.dock||WATER_DOCK,target=r.victim||WATER_VICTIM,shore=r.handover||WATER_HANDOVER;
 const [from,to]=[[shore,dock],[dock,target],[dock,target],[target,dock],[dock,shore]][r.phase]||[dock,target],pos=mix(from,to,r.phase===2?1:r.progress);
 const swimming=r.phase===1||r.phase===3,afloat=swimming||r.phase===2,level=waterHeight(pos[0],pos[1],seconds);
 team.visible=active;team.position.set(pos[0],0,pos[1]);team.rotation.y=Math.atan2(to[0]-from[0],to[1]-from[1]);
 team.userData.divers.forEach((diver,i)=>{
  const beat=seconds*(swimming?5:afloat?2.4:6)+i*1.7,kick=Math.sin(beat)*(swimming?.3:afloat?.22:.4);
  // À la nage : à plat ventre, tête vers l'avant ; au contact : debout, les épaules hors de l'eau, de part et d'autre de la victime.
  diver.rotation.x=swimming?1.45:0;diver.rotation.y=r.phase===2?(i?-1:1)*Math.PI/2:0;
  diver.position.y=swimming?level-.12+Math.sin(seconds*1.7+i)*.03:afloat?level-1.2+Math.sin(seconds*1.5+i)*.04:0;
  diver.position.z=swimming?(i?-1.1:-.4):r.phase===2?0:i?-.7:0;
  diver.children[1].rotation.x=kick;diver.children[2].rotation.x=-kick;
  const towing=r.phase===3&&i===0,stroke=swimming?-2.6+Math.sin(beat*.5)*.5:afloat?-1.1:-kick*.8;
  diver.children[3].rotation.x=towing?.5:stroke;diver.children[4].rotation.x=swimming?-2.6-Math.sin(beat*.5)*.5:afloat?-1.1:kick*.8;
 });
 updateWake(team,active&&swimming,active&&afloat,seconds);
 if(victim){
  victim.visible=!c.patients[0].evacuated;
  const carried=r.phase>=3&&!r.done,yaw=team.rotation.y,p=r.done?shore:carried?[pos[0]-Math.sin(yaw)*1.7,pos[1]-Math.cos(yaw)*1.7]:target;
  victim.position.set(p[0],r.done?.6:carried&&r.phase===4?.55:.15,p[1]);
 }
}
