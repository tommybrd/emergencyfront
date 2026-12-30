import * as T from 'three';
import {updateReception} from './hospital-reception.js';
import {showInterior} from './vehicle-models.js';
import {placeStretcherBearer,stretcherGrip,stretcherEnd,turnToward,stretcherApproach} from './stretcher-crew.js';
const clamp=x=>Math.max(0,Math.min(1,x)),up=new T.Vector3(0,1,0);
// Le brancard se prend d'abord au VSAV, vide : de FETCH_FROM à .5, deux équipiers vont le chercher puis reviennent vers la victime.
export const FETCH_FROM=.3;
const FETCH_OUT=.4;
export function updateLoading(e,stretcher,team,origin,minute=0){
 if(e.kind!=='VSAV'&&!e.medicalTransport)return;
 updateReception(e,stretcher,team,minute);if(e.status==='hospital')return;
 const loading=e.status==='scene'&&e.patientAssigned&&e.patientTransportRequired!==false;
 const p=e.patientProgress||0;
 const fetching=loading&&!e.patientWalking&&p>FETCH_FROM&&p<=.5,opening=fetching?Math.min(clamp((p-.36)/.03),clamp((.46-p)/.03)):loading?Math.min(clamp((p-.64)/.1),clamp((1-p)/.06)):0;
 e.model.userData.rearDoors?.forEach(({pivot,side})=>pivot.rotation.y=-side*1.75*opening);showInterior(e.model,opening,fetching?p>FETCH_OUT:p<.94);if(stretcher.userData.patient)stretcher.userData.patient.visible=!fetching;
 if(fetching){fetchStretcher(e,stretcher,team,origin,p,minute);return;}
 if(!loading||p<=.5){team.forEach(person=>stretcherGrip(person,false));return;}
 const back=-e.model.userData.length/2,point=z=>new T.Vector3(0,0,z).applyAxisAngle(up,e.model.rotation.y).add(e.model.position),rear=point(back-2),inside=point(back+1);
 const boarding=clamp((p-.82)/.12),walk=stretcherApproach(e.model,origin,clamp((p-.5)/.28));stretcher.position.copy(p<.82?walk.position:rear.clone().lerp(inside,boarding));stretcher.position.y=.1+boarding*.24;
 stretcher.rotation.y=turnToward(walk.yaw,e.model.rotation.y,clamp((p-.78)/.04));stretcher.visible=p<.94;
 team.forEach((person,i)=>{
  person.visible=stretcher.visible;if(!person.visible)return;
  if(i<2)placeStretcherBearer(person,stretcher,i,p<.78||p>.82,minute*6);
  else{person.position.copy(stretcher.position).add(new T.Vector3(.8,0,-2.8).applyAxisAngle(up,stretcher.rotation.y));person.position.y=0;person.rotation.set(0,stretcher.rotation.y,0);stretcherGrip(person,false);}
  // Le porteur de tête libère les rails avant l'entrée du brancard dans la cellule.
  if(i===0&&p>.78){const guide=new T.Vector3(1.65,0,back-1.5).applyAxisAngle(up,e.model.rotation.y).add(e.model.position);guide.y=0;person.position.copy(stretcherEnd(stretcher,0)).lerp(guide,clamp((p-.78)/.04));person.rotation.set(0,e.model.rotation.y-Math.PI/2,0);stretcherGrip(person,false);}
 });
 if(e.patientWalking)team.forEach(person=>stretcherGrip(person,false));
}

// Les deux porteurs rejoignent l'arrière du VSAV, sortent le brancard et l'apportent ; le troisième reste auprès de la victime.
function fetchStretcher(e,stretcher,team,origin,p,minute){
 const going=p<=FETCH_OUT,fraction=going?clamp((p-FETCH_FROM)/(FETCH_OUT-FETCH_FROM-.01)):1-clamp((p-FETCH_OUT)/(.5-FETCH_OUT-.005)),walk=stretcherApproach(e.model,origin,fraction);
 stretcher.visible=!going;stretcher.position.copy(walk.position);stretcher.position.y=.1;stretcher.rotation.y=walk.yaw+Math.PI;
 team.forEach((person,i)=>{
  if(i>1){stretcherGrip(person,false);return;}
  person.visible=true;const moving=fraction>0&&fraction<1;
  if(!going){placeStretcherBearer(person,stretcher,i,moving,minute*6);person.rotation.y=stretcher.rotation.y;return;}
  const side=new T.Vector3(i?.55:-.55,0,0).applyAxisAngle(up,walk.yaw),step=moving?Math.sin(minute*6+i*Math.PI)*.4:0;
  person.position.copy(walk.position).add(side).setY(0);person.rotation.set(0,walk.yaw,0);stretcherGrip(person,false);person.children[1].rotation.x=step;person.children[2].rotation.x=-step;
 });
}
