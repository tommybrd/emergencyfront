// Prototype : vue conducteur. La caméra se place au poste de conduite de l'engin du joueur
// (à gauche, à hauteur des yeux) et regarde la route ; un tableau de bord simple s'affiche.
// La conduite reste automatique : le joueur vit le trajet depuis la cabine.
import * as T from 'three';
const TRUCKS=['FPT','CCF','EPA','VSR','PS','VPCE','PC','CCGC','VTU'];
export function seatOf(e){
 const L=e.model.userData.length||5,kind=e.firstAid?'PS':e.kind;
 const eye=TRUCKS.includes(kind)?2.45:kind==='VSAV'?2.05:1.6,inset=TRUCKS.includes(kind)?1.05:kind==='VSAV'?1.35:1.75;
 return {seat:new T.Vector3(.45,eye,L/2-inset),ahead:new T.Vector3(.45,eye-.35,L/2+25)};
}
export function createDriverView(){
 let engine=null,saved=null,lastPos=null,speed=0;
 const panel=document.createElement?.('div');
 if(panel){panel.id='driverView';panel.hidden=true;panel.innerHTML=`<div class="driverWindshield" aria-hidden="true"></div><div class="driverDash"><svg class="driverWheel" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="#4a5358" stroke-width="12"/><circle cx="60" cy="60" r="14" fill="#4a5358"/><path d="M60 46V12M48 66 18 84M72 66l30 18" stroke="#4a5358" stroke-width="10" stroke-linecap="round"/></svg><div class="driverInfo"><b data-driver-unit></b><span data-driver-status></span><span class="driverSpeed"><b data-driver-speed>0</b> km/h</span></div><button type="button" data-driver-exit>Quitter la vue conducteur (V)</button></div>`;document.body?.append(panel);}
 const set=(sel,text)=>{const el=panel?.querySelector(sel);if(el&&el.textContent!==text)el.textContent=text;};
 return {
  get active(){return !!engine;},
  get engine(){return engine;},
  enter(e,camera,controls){if(!e?.model)return false;engine=e;saved={pos:camera.position.clone(),target:controls.target.clone()};controls.enabled=false;lastPos=null;speed=0;if(panel)panel.hidden=false;document.body?.classList?.add('driverMode');return true;},
  exit(camera,controls){if(!engine)return;engine=null;if(saved){camera.position.copy(saved.pos);controls.target.copy(saved.target);}controls.enabled=true;controls.update();if(panel)panel.hidden=true;document.body?.classList?.remove('driverMode');},
  // Appelée juste avant le rendu : la caméra suit le siège conducteur, même dans les virages.
  apply(camera,dt,status=''){
   if(!engine)return;const m=engine.model;m.updateMatrixWorld();const {seat,ahead}=seatOf(engine);
   camera.position.copy(m.localToWorld(seat.clone()));camera.lookAt(m.localToWorld(ahead.clone()));
   const p=m.position;if(lastPos&&dt>0){const v=Math.hypot(p.x-lastPos.x,p.z-lastPos.z)/dt*3.6;speed+=(v-speed)*Math.min(1,dt*3);}lastPos=p.clone();
   set('[data-driver-unit]',engine.id);set('[data-driver-status]',status);set('[data-driver-speed]',String(Math.round(Math.min(130,speed))));
  },
  panel
 };
}
