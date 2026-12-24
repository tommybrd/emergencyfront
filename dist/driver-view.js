// Vues cabine (prototype). La caméra se place dans la cabine de l'engin du joueur et regarde la route.
// - « chef » : siège passager du chef d'agrès, avec écran de mission, GPS et commandes de signalisation ;
// - « driver » : siège conducteur, avec volant et vitesse.
// La conduite reste automatique : le joueur vit le trajet depuis la cabine.
import * as T from 'three';
import {roads} from './roads.js';
const TRUCKS=['FPT','CCF','EPA','VSR','PS','VPCE','PC','CCGC','VTU'];
// Le conducteur est à gauche (+x vu de l'engin), le chef d'agrès à droite (-x).
export function seatOf(e,mode='driver'){
 const L=e.model.userData.length||5,kind=e.firstAid?'PS':e.kind,x=mode==='chef'?-.45:.45;
 const eye=TRUCKS.includes(kind)?2.45:kind==='VSAV'?2.05:1.6,inset=TRUCKS.includes(kind)?1.05:kind==='VSAV'?1.35:1.75;
 return {seat:new T.Vector3(x,eye,L/2-inset),ahead:new T.Vector3(x*.4,eye-.35,L/2+25)};
}
const WHEEL='<svg class="driverWheel" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" fill="none" stroke="#4a5358" stroke-width="12"/><circle cx="60" cy="60" r="14" fill="#4a5358"/><path d="M60 46V12M48 66 18 84M72 66l30 18" stroke="#4a5358" stroke-width="10" stroke-linecap="round"/></svg>';
const CHEF=`<div class="cabScreen"><span class="cabEyebrow">Écran de mission</span><b data-cab-unit></b><span data-cab-status></span><span data-cab-destination></span><span class="cabSpeed"><b data-cab-speed>0</b> km/h · <b data-cab-distance>—</b></span></div>
<div class="cabGps"><span class="cabEyebrow">GPS</span><canvas width="300" height="190" data-cab-gps aria-label="GPS : itinéraire vers l'intervention"></canvas></div>
<div class="cabCommands" role="group" aria-label="Commandes de signalisation"><span class="cabEyebrow">Commandes</span><button type="button" data-cab-blue>Gyrophares</button><button type="button" data-cab-siren>Deux-tons</button><button type="button" data-cab-horn>Coup bref (maintenir)</button></div>`;
// Les vitres des modèles sont opaques et l'équipage est assis devant la caméra : on les masque le temps de la vue cabine.
const GLASS=new Set(['263e48','243b44','28414b','294754','2b434c','263f49']);
function glassOf(model){const parts=[];model.traverse(o=>{if(o.visible&&(o.userData?.person||o.isMesh&&!Array.isArray(o.material)&&GLASS.has(o.material?.color?.getHexString?.())))parts.push(o);});return parts;}
export function createDriverView(){
 let engine=null,mode='driver',saved=null,lastPos=null,speed=0,hidden=[];
 const panel=document.createElement?.('div');
 if(panel){panel.id='driverView';panel.hidden=true;panel.innerHTML=`<div class="driverWindshield" aria-hidden="true"></div><div class="driverDash"><div class="cabBody"></div><div class="cabActions"><button type="button" data-cab-switch></button><button type="button" data-driver-exit>Quitter la vue cabine (V)</button></div></div>`;document.body?.append(panel);}
 const q=sel=>panel?.querySelector?.(sel);
 const set=(sel,text)=>{const el=q(sel);if(el&&el.textContent!==text)el.textContent=text;};
 function layout(){
  if(!panel)return;panel.dataset.mode=mode;
  const body=q('.cabBody');if(body)body.innerHTML=mode==='chef'?CHEF:`${WHEEL}<div class="driverInfo"><b data-cab-unit></b><span data-cab-status></span><span class="driverSpeed"><b data-cab-speed>0</b> km/h</span></div>`;
  set('[data-cab-switch]',mode==='chef'?'Passer au volant':'Siège du chef d’agrès');
 }
 // GPS « cap en haut » : rues proches, itinéraire restant et destination autour de l'engin.
 function drawGps(e,target){
  const canvas=q('[data-cab-gps]'),ctx=canvas?.getContext?.('2d');if(!ctx)return;
  const w=canvas.width,h=canvas.height,cx=w/2,cy=h*.68,scale=.9,yaw=e.model.rotation.y,f=[Math.sin(yaw),Math.cos(yaw)],r=[-Math.cos(yaw),Math.sin(yaw)],o=e.model.position;
  const at=(x,z)=>{const dx=x-o.x,dz=z-o.z;return [cx+(dx*r[0]+dz*r[1])*scale,cy-(dx*f[0]+dz*f[1])*scale];};
  ctx.fillStyle='#0e1a1f';ctx.fillRect(0,0,w,h);ctx.lineCap='round';
  ctx.strokeStyle='#3b4c53';ctx.lineWidth=7;
  for(const road of roads){if(road.name?.includes('(simulation)'))continue;const a=at(...road.a),b=at(...road.b);if(Math.max(a[0],b[0])<-20||Math.min(a[0],b[0])>w+20||Math.max(a[1],b[1])<-20||Math.min(a[1],b[1])>h+20)continue;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();}
  if(e.path?.length){ctx.strokeStyle='#4fa3e0';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(cx,cy);for(let i=e.segment||1;i<e.path.length;i++)ctx.lineTo(...at(e.path[i][0],e.path[i][1]));ctx.stroke();}
  if(target){const [x,y]=at(...target),px=Math.max(10,Math.min(w-10,x)),py=Math.max(10,Math.min(h-10,y));ctx.fillStyle='#e8543a';ctx.beginPath();ctx.arc(px,py,6,0,Math.PI*2);ctx.fill();}
  ctx.fillStyle='#ffd77a';ctx.beginPath();ctx.moveTo(cx,cy-10);ctx.lineTo(cx+7,cy+7);ctx.lineTo(cx,cy+3);ctx.lineTo(cx-7,cy+7);ctx.closePath();ctx.fill();
 }
 return {
  get active(){return !!engine;},
  get engine(){return engine;},
  get mode(){return mode;},
  enter(e,camera,controls,wanted='chef'){if(!e?.model)return false;if(!engine)saved={pos:camera.position.clone(),target:controls.target.clone()};if(engine!==e){hidden.forEach(o=>o.visible=true);hidden=glassOf(e.model);hidden.forEach(o=>o.visible=false);}engine=e;mode=wanted;controls.enabled=false;lastPos=null;speed=0;layout();if(panel)panel.hidden=false;document.body?.classList?.add('driverMode');return true;},
  switchSeat(){if(!engine)return;mode=mode==='chef'?'driver':'chef';layout();},
  exit(camera,controls){if(!engine)return;engine=null;hidden.forEach(o=>o.visible=true);hidden=[];if(saved){camera.position.copy(saved.pos);controls.target.copy(saved.target);}controls.enabled=true;controls.update();if(panel)panel.hidden=true;document.body?.classList?.remove('driverMode');},
  // Appelée juste avant le rendu : la caméra suit le siège, même dans les virages.
  apply(camera,dt,info={}){
   if(!engine)return;const m=engine.model;m.updateMatrixWorld();const {seat,ahead}=seatOf(engine,mode);
   camera.position.copy(m.localToWorld(seat.clone()));camera.lookAt(m.localToWorld(ahead.clone()));
   const p=m.position;if(lastPos&&dt>0){const v=Math.hypot(p.x-lastPos.x,p.z-lastPos.z)/dt*3.6;speed+=(v-speed)*Math.min(1,dt*3);}lastPos=p.clone();
   set('[data-cab-unit]',engine.id);set('[data-cab-status]',info.status||'');set('[data-cab-speed]',String(Math.round(Math.min(130,speed))));
   if(mode==='chef'){
    let left=0;if(engine.path?.length){let prev=[p.x,p.z];for(let i=engine.segment||1;i<engine.path.length;i++){const n=engine.path[i];left+=Math.hypot(n[0]-prev[0],n[1]-prev[1]);prev=n;}}
    set('[data-cab-destination]',info.destination||'');set('[data-cab-distance]',left?(left>=1000?(left/1000).toFixed(1)+' km':Math.round(left/10)*10+' m'):'arrivée');drawGps(engine,info.target);
    for(const [sel,on] of [['[data-cab-blue]',!!engine.beacons],['[data-cab-siren]',!!engine.siren||!!info.autoSiren],['[data-cab-horn]',!!engine.sirenHeld]]){const b=q(sel);if(b&&b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',String(on));}
   }
  },
  panel
 };
}
