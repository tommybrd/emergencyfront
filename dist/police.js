import {disposeObject} from './dispose.js';
import {wrecksPending} from './road-clearance.js';
import {patrolOfficer,FORCE_LOOK} from './outfits.js';
import {setHighVisibility} from './crew-insignia.js';
import {applyServiceSignals} from './service-signals.js';
import * as T from 'three';
import {FORCE_RANK} from './police-missions.js';
import {vehicle} from './models.js';
import {updateTailLights} from './tail-lights.js';
import {scenicLivery,SCENIC_SKINS} from './scenic.js';
import {roads,streetRoute,nearestRoad} from './roads.js';
import {vehicleTimeScale} from './simulation-clock.js';
import {POLICE_BAYS,POLICE_POSTS,policeGate,policeYard,postOfForce} from './police-layout.js';
import {buildPolicePosts} from './police-posts.js';
import {smoothRoute} from './route3d.js';
import {reserveParking} from './parking.js';
import {clearMove,clearPlacement} from './vehicle-spacing.js';
import {installBlueLedEffects,installAmberEffects,updateBlueLedEffects,updateRotaryBeacons,updateAmberEffects} from './rotary-beacons.js';
// Trois forces : rôles et délais de concours relèvent de l'équilibrage de jeu.
export const FORCES={
 PM:{label:'Police municipale',role:'Circulation, stationnement, périmètre simple',color:'#f1f3f4',ink:'#1f3f7a',text:'POLICE MUNICIPALE',mark:'POLICE',band:'#1f4f9c',bandInk:'#ffffff',stripe:'#e2c12d',uniform:'#1f3a66',base:'du poste'},
 PN:{label:'Police nationale',role:'Sécurisation, réquisitions, constatations',color:'#aab1b8',ink:'#27313b',text:'POLICE',mark:'POLICE',band:'#1d3f8f',bandInk:'#ffffff',stripe:'#c8283a',swoosh:true,uniform:'#263d54'},
 BAC:{label:'Brigade anti-criminalité',role:'Violences urbaines, protection des secours',color:'#30353a',unmarked:true,uniform:'#2b2f33'},
 GN:{label:'Gendarmerie nationale',role:'Hors de la ville : forêt, lac et voie rapide',color:'#23407a',ink:'#f2f4f6',text:'GENDARMERIE',mark:'GENDARMERIE',band:'#f2f4f6',bandInk:'#23407a',stripe:'#c8283a',uniform:'#22304a',base:'de la brigade'}
};
// Police municipale en journée seulement ; la BAC tourne surtout la nuit ; chaque unité déjà engagée allonge le délai.
// Compétence territoriale : la police (PM, PN, BAC) en ville, la gendarmerie seule en forêt et sur la voie rapide.
export const CITY_FORCES=['PM','PN','BAC'],RURAL_FORCES=['GN'];
export function policeArea(c){
 if(!c)return 'city';
 if(c.forestFire||c.scene==='forest'||['forest','express'].includes(c.setting))return 'rural';
 // Bâtiments, plage, stade : toujours dans la ville. Sur la route, la voie rapide et les pistes sont hors ville.
 if(c.site&&c.site.kind!=='road'&&!c.waterRescue)return 'city';
 const t=c.target;if(!t)return 'city';
 const n=nearestRoad(t);return n&&(n.road.trail||n.road.express)?'rural':'city';
}
export const areaForces=c=>policeArea(c)==='rural'?RURAL_FORCES:CITY_FORCES;
export function concoursDelay(force,minute,busy=0){
 const h=((minute/60)%24+24)%24,night=h<7||h>=21;
 if(force==='PM'&&night)return null;
 return (force==='PM'?4:force==='BAC'?(night?5:9):force==='GN'?12:6)+busy*3;
}
const DETAIL_RANGE=70;
// Gyrophares automatiques en mission, sauf réglage manuel depuis le pupitre.
export const policeBeacons=v=>v.beacons??!!v.call;
export function createPolice(world,{advance,actors,release,player=()=>null,posts=()=>null,accepts=()=>true,onPlayerCall=()=>{},onPlayerScene=()=>{},onPlayerBlocks=()=>{},driving=()=>false,crewed=()=>false}){
 buildPolicePosts(world);
 const patrolRoads=roads.filter(r=>!r.trail&&!r.name.includes('(simulation)')&&Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1])>50),units=[];
 // La gendarmerie du joueur tourne hors de la ville, sur la voie rapide.
 const expressRoads=patrolRoads.filter(r=>r.express),beat=v=>v.force==='GN'&&expressRoads.length?expressRoads:patrolRoads;
 const made={};
 function addPatrol(force='PN',home=null){
  const i=units.length,info=FORCES[force];
  // Peugeot 5008 pour la Police nationale, Renault Scénic IV pour les autres forces : rampe et feux de calandre fournis par le modèle, gyrophare magnétique seul pour la BAC.
  const model=vehicle(world,'VLCG',SCENIC_SKINS[force]?.color||info.color,{policeCar:true,force,unmarked:!!info.unmarked,id:force+':'+i});model.userData.kind='POLICE';model.userData.force=force;model.name=info.label;
  applyServiceSignals(model,'police');installBlueLedEffects(model);installAmberEffects(model);
  if(!info.unmarked&&model.userData.bodyStyle==='renault-scenic')scenicLivery(model,force);
  const beatRoads=beat({force}),road=beatRoads[i*5%beatRoads.length],dx=road.b[0]-road.a[0],dz=road.b[1]-road.a[1],d=Math.hypot(dx,dz);model.position.set((road.a[0]+road.b[0])/2-dz/d*2.1,.2,(road.a[1]+road.b[1])/2+dx/d*2.1);model.rotation.y=Math.atan2(dx,dz);
  const officers=[patrolOfficer(world,FORCE_LOOK[force]),patrolOfficer(world,FORCE_LOOK[force])];officers.forEach(p=>p.visible=false);
  const n=made[force]=(made[force]||0)+1;
  units.push({id:force==='PN'?'Police '+n:force+' '+n,force,kind:'POLICE',size:2,model,officers,status:'patrol',service:true,segment:1,call:null,path:null,patrolIndex:i*5,stall:0,post:postOfForce(force),home});
  if(home)park(units.at(-1));
 }
 // Chaque voiture a sa place. La première patrouille de Police nationale tourne en ville, les autres attendent au parking de leur poste.
 for(const bay of POLICE_BAYS)addPatrol(bay.force,bay);
 const roams=(v,manual)=>crewed(v)||!manual&&v===units[0];
 function park(v){v.parked=true;v.docking=null;v.requested=false;v.fromStation=false;v.call=null;v.parking=null;v.path=null;v.stall=0;v.status='patrol';v.officers.forEach(p=>p.visible=false);v.model.visible=true;v.model.position.set(v.home.point[0],.2,v.home.point[1]);v.model.rotation.y=v.home.yaw;}
 // Du parking à la rue : dégager la place, passer le portail, puis rejoindre la chaussée.
 function departure(v){const p=v.model.position,yard=policeYard(p.x,p.z);if(!yard)return null;const bay=v.home?.post===yard?v.home:POLICE_BAYS.find(b=>b.post===yard),near=Math.hypot(p.x-bay.point[0],p.z-bay.point[1])<3;return {points:[[p.x,p.z],...(near?[bay.front]:[]),bay.gateIn],gate:bay.gate};}
 function homeward(v){v.parked=false;v.docking=null;v.parking=null;v.status='returning';v.officers.forEach(p=>p.visible=false);const p=v.model.position,gate=v.home?.gate||policeGate(v.post),out=departure(v);if(out&&v.home){park(v);return;}v.path=smoothRoute([...streetRoute([p.x,p.z],gate,{startYaw:v.model.rotation.y}),...(v.home?.back||[])]);v.segment=1;}
 // Marche arrière : la voiture pivote devant sa place puis recule droit, nez vers la sortie.
 function dock(v,dt){
  const d=v.docking,home=v.home;d.t=Math.min(1,d.t+dt/8);const t=d.t<1?d.t*d.t*(3-2*d.t):1,c=Math.min(1,t/.6),k=1-c,at=i=>k*k*d.from[i]+2*k*c*home.swing[i]+c*c*home.line[i],slope=i=>k*(home.swing[i]-d.from[i])+c*(home.line[i]-home.swing[i]),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),r=Math.max(0,(t-.6)/.4);
  const facing=Math.atan2(-slope(0),-slope(1));d.gap??=wrap(d.yaw-facing);v.model.rotation.y=facing+d.gap*k*k;
  v.model.position.x=r?home.line[0]+(home.point[0]-home.line[0])*r:at(0);v.model.position.z=r?home.line[1]+(home.point[1]-home.line[1])*r:at(1);if(d.t>=1)park(v);
 }
 function route(v,target,parking=null){const p=v.model.position,out=departure(v),from=out?out.gate:[p.x,p.z],yaw=out?{}:{startYaw:v.model.rotation.y};v.parking=parking;v.parked=false;v.docking=null;v.path=smoothRoute([...(out?.points||[]),...(parking?[...streetRoute(from,parking.entry,{...yaw,endYaw:parking.yaw}),parking.approach,parking.target]:streetRoute(from,target,yaw))]);v.segment=1;}
 // Serrée contre un camion en intervention, la voiture n'a plus la place de tourner : comme un vrai conducteur, elle recule
 // ou avance de quelques mètres, à condition que la suite du trajet soit alors dégagée.
 function makeRoom(v,current){
  const p=v.model.position,yaw=v.model.rotation.y,last=v.madeRoom;if(v.stall<3||v.parked||!v.path?.length||last&&Math.hypot(last[0]-p.x,last[1]-p.z)<12&&v.stall<15)return;
  if(v.status==='enroute'?!v.parking||Math.hypot(p.x-(current?.target?.[0]??p.x),p.z-(current?.target?.[1]??p.z))<25:!['patrol','returning'].includes(v.status))return;
  const next=v.path[v.segment]||v.path.at(-1),way=Math.hypot(next[0]-p.x,next[1]-p.z)>1?Math.atan2(next[0]-p.x,next[1]-p.z):yaw,turning=Math.cos(way-yaw)<.95||v.segment<6;
  // Attente normale à un carrefour : on ne manœuvre que près d'un véhicule arrêté pour de bon.
  if(!actors().some(o=>{const x=o.model.position.x-p.x,z=o.model.position.z-p.z,ahead=x*Math.sin(way)+z*Math.cos(way);return o!==v&&!o.path&&o.model.visible!==false&&(turning&&Math.hypot(x,z)<9||ahead>0&&ahead<11&&Math.abs(x*Math.cos(way)-z*Math.sin(way))<2.6);}))return;
  const others=actors().filter(a=>a!==v).map(a=>a.model),goal=v.path.at(-1);
  // Un camion à plus de 6 m droit devant n'est plus un blocage : la voiture sait le doubler (overtaking.js).
  for(const move of [-5,-7,-9,-3.5,8,12,16]){
   const target=[p.x+Math.sin(yaw)*move,p.z+Math.cos(yaw)*move];if(nearestRoad(target).distance>4.6||!clearMove(v.model,...target,yaw,others))continue;
   const on=v.status==='enroute'?[...streetRoute(target,v.parking.entry,{startYaw:yaw,endYaw:v.parking.yaw}),v.parking.approach,v.parking.target]:v.status==='returning'&&v.home?[...streetRoute(target,v.home.gate,{startYaw:yaw}),...v.home.back]:streetRoute(target,goal,{startYaw:yaw}),rest=smoothRoute(on).slice(1);
   const probe={position:{x:target[0],z:target[1]},rotation:{y:yaw},scale:v.model.scale,userData:v.model.userData};let run=0,clear=true;
   for(const q of rest){const dx=q[0]-probe.position.x,dz=q[1]-probe.position.z,d=Math.hypot(dx,dz);if(d<.07)continue;const k=Math.min(1,(16-run)/d),to=[probe.position.x+dx*k,probe.position.z+dz*k],turn=Math.atan2(dx,dz);if(!clearMove(probe,...to,turn,others)){clear=run>=6;break;}probe.position.x=to[0];probe.position.z=to[1];probe.rotation.y=turn;run+=d*k;if(run>=16)break;}
   if(!clear)continue;
   if(move<0)target.gear=-1;v.madeRoom=[p.x,p.z];v.makingRoom=true;release(v);v.path=[[p.x,p.z],target,...rest];v.segment=1;v.stall=0;return;
  }
 }
 // Patrouille permanente d'une force, tenue par le joueur.
 function standing(force){return units.find(v=>v.force===force&&!v.retired&&!v.requested&&!v.opj)||(addPatrol(force),units.at(-1));}
 const mine=()=>{const id=player();return id?units.find(v=>v.id===id&&!v.retired)||null:null;};
 const free=v=>v&&!v.call&&v.status==='patrol'&&v.model.visible!==false;
 const pending=c=>['AVP','INC'].includes(c.type)&&c.status!=='closed'&&c.siteCompletedAt==null&&c.scene!=='forest'&&!c.forestFire&&!c.policeReleased;
 // Appels confiés à la patrouille du joueur : ceux de sa zone et de sa force.
 const suits=(v,c)=>c.status!=='closed'&&c.siteCompletedAt==null&&!c.policeReleased&&areaForces(c).includes(v.force)&&(c.forAgres===v.id||c.forAgres==null&&(c.security?!c.security.secured&&FORCE_RANK[v.force]>=FORCE_RANK[c.security.force]:v.force!=='BAC'&&pending(c)));
 // Un engin garé barre les derniers mètres : la patrouille s'arrête là et finit à pied, sans repartir faire le tour de la ville.
 function stopsShort(v,c){
  const p=v.model.position;if(!c||v.status!=='enroute'||v.stall<6||Math.hypot(p.x-c.target[0],p.z-c.target[1])>22)return false;
  v.parking={...v.parking,target:[p.x,p.z],yaw:v.model.rotation.y};return true;
 }
 // Accident terminé : la patrouille reste auprès des épaves jusqu'au passage de la dépanneuse.
 const guards=(v,c,minute)=>v.status==='scene'&&v.model.visible!==false&&v.force!=='BAC'&&!v.opj&&!c?.policeReleased&&(c?.status==='closed'||c?.siteCompletedAt!=null)&&wrecksPending(c,minute);
 function engage(s,v,c){
  v.call=c.id;v.lastCall=c.id;v.status='enroute';v.stall=0;v.alertAt=s.minute;v.sceneSince=undefined;if(c.forAgres===v.id)c.forAgres=null;release(v);
  const parking=reserveParking(v,c,actors());route(v,parking.target,parking);setStatus(c,v,'En route');onPlayerCall(v,c);
 }
 const setStatus=(c,v,status)=>{if(v.requested||v.force!=='PN')setForceStatus(c,v,status);else c.policeStatus=status;};
 function update(s,dt){
  // Pas de patrouille sur les feux de forêt : la piste unique doit rester libre pour les CCF (noria, relève).
   const needsPolice=pending;
  // Une patrouille du joueur, ou l'un de ses piquets de police : la première engagée devient la sienne.
  for(const v of posts()||[mine()])if(free(v)){const c=s.calls.find(c=>suits(v,c)&&accepts(v,c)&&(c.forAgres===v.id||!units.some(o=>o.call===c.id&&!o.opj)));if(c){engage(s,v,c);break;}}
  const own=mine();
  // Hors de la ville, la patrouille PN ne sort pas : la brigade de gendarmerie est engagée à la place.
  const rural=c=>policeArea(c)==='rural';
  // Reinforcements cover simultaneous incidents; reuse the pool on later calls.
  // Chef de salle : aucune patrouille ne s'engage seule, le joueur demande chaque force depuis la fiche.
  const manual=s.role==='salle';
  if(!manual)for(const c of s.calls)if(needsPolice(c)&&rural(c)&&!units.some(v=>v.call===c.id))request(s,c,'GN');
  // Une patrouille partie pour de bon quitte aussi la mémoire.
  for(let i=units.length-1;i>=0;i--){const v=units[i];if(!v.retired||v===own)continue;release(v);disposeObject(v.model);v.officers.forEach(disposeObject);units.splice(i,1);}
  const uncovered=manual?[]:s.calls.filter(c=>needsPolice(c)&&!rural(c)&&!units.some(v=>v.call===c.id));
  const available=units.filter(v=>v.force==='PN'&&!v.retired&&!v.guarding).filter(v=>!v.call||!s.calls.some(c=>c.id===v.call&&needsPolice(c))).length;
  for(let i=available;i<uncovered.length;i++){addPatrol();const v=units.at(-1);v.model.visible=false;v.respawnAt=s.minute;}

  for(const v of units){
   if(v.retired)continue;
   if(v.signalCall!==v.call){v.signalCall=v.call;v.beacons=undefined;v.siren=false;v.sirenCut=false;}
   const current=s.calls.find(c=>c.id===v.call);
   for(const p of v.officers)setHighVisibility(p,current?.type==='AVP'&&v.status==='scene');if(v.status==='scene'&&v.model.visible!==false){const blocked=actors().some(e=>e!==v&&e.path?.length&&e.model.position.distanceTo(v.model.position)<14&&!clearMove(e.model,e.path[Math.min(e.segment,e.path.length-1)][0],e.path[Math.min(e.segment,e.path.length-1)][1],e.model.rotation.y,[v.model]));v.blockingTime=blocked?(v.blockingTime||0)+dt:0;const chosen=v===own&&!!v.parking?.chosen;if(chosen&&v.blockingTime>3&&!v.blockingTold){v.blockingTold=true;onPlayerBlocks(v);}if(!blocked)v.blockingTold=false;if(v===own&&driving())v.blockingTime=0;if(v.blockingTime>(chosen?30:3)&&v===own){v.blockingTime=0;const parking=current&&reserveParking(v,current,actors());if(parking&&clearPlacement(v.model,parking.target[0],parking.target[1],parking.yaw,actors().filter(a=>a!==v).map(a=>a.model))){v.parking=parking;v.model.position.set(parking.target[0],.2,parking.target[1]);v.model.rotation.y=parking.yaw;}}else if(v.blockingTime>3&&v!==own){release(v);v.model.visible=false;v.officers.forEach(p=>p.visible=false);v.path=null;v.respawnAt=s.minute+10;v.blockingTime=0;if(current)current.policeStatus='Repositionnement';}}
   v.guarding=guards(v,current,s.minute);
   if(v.call&&!v.guarding&&(!current||current.status==='closed'||current.siteCompletedAt!=null)){release(v);if(v.requested||v.home&&!roams(v,manual)){const waiting=v.status==='called';v.call=null;v.officers.forEach(p=>p.visible=false);if(v.home&&(waiting||v.model.visible===false)){park(v);continue;}if(v.model.visible===false){v.retired=true;v.path=null;continue;}v.requested=!v.home;homeward(v);continue;}v.call=null;v.parking=null;v.status='patrol';v.path=null;v.officers.forEach(p=>p.visible=false);}
   const c=!manual&&v!==own&&v.force==='PN'&&!v.requested&&!v.call&&s.calls.find(c=>needsPolice(c)&&!rural(c)&&!units.some(o=>o.call===c.id));
   if(c){v.call=c.id;v.status='enroute';v.stall=0;const parking=reserveParking(v,c,actors());route(v,parking.target,parking);c.policeStatus='En route';}
   // Départ demandé : la voiture quitte sa place à l'heure annoncée.
   if(v.status==='called'&&v.home){if(s.minute<v.respawnAt||!current)continue;v.status='enroute';v.stall=0;v.fromStation=true;const parking=reserveParking(v,current,actors());route(v,parking.target,parking);setStatus(current,v,'En route');}
   // Sans mission ni chef de bord, chaque voiture attend à sa place ; seule la première patrouille tourne, sauf si la salle décide de tout.
   if(v.home&&!v.call&&v.status==='patrol'){if(!roams(v,manual)){if(!v.parked)park(v);continue;}v.parked=false;}
   if(v.docking){dock(v,dt*vehicleTimeScale(s));continue;}
   if(v.model.visible!==false&&!v.path&&v.status==='patrol'){const beatRoads=beat(v),r=beatRoads[(++v.patrolIndex)%beatRoads.length];route(v,r.b);}
   if(v.model.visible!==false&&v.path){const before=v.model.position.clone();if(advance(v,dt)||stopsShort(v,current)){release(v);v.path=null;if(v.status==='returning'){if(v.home){v.docking={from:[v.model.position.x,v.model.position.z],yaw:v.model.rotation.y,t:0};continue;}v.retired=true;v.model.visible=false;continue;}if(v.call){v.status='scene';v.model.rotation.y=v.parking.yaw;const c=s.calls.find(c=>c.id===v.call);if(c)setStatus(c,v,'Sur place');v.sceneSince=s.minute;if(v===own)onPlayerScene(v,c);v.officers.forEach((p,i)=>{p.visible=true;p.position.copy(v.model.position);p.position.x+=Math.cos(v.model.rotation.y)*(2+i);p.position.z-=Math.sin(v.model.rotation.y)*(2+i);p.rotation.y=v.model.rotation.y;});}}v.stall=before.distanceTo(v.model.position)<.01&&!v.controlWaiting?.includes('à bord')?v.stall+dt:0;
    if(v.makingRoom&&v.segment!==1)v.makingRoom=false;if(v.stall>=3)makeRoom(v,current);
    // A stalled autonomous patrol clears the road and retries from a free patrol point.
    if(v.stall>(v===own?45:20)){release(v);v.model.visible=false;if(v.status==='returning'){if(v.home){park(v);continue;}v.retired=true;v.path=null;continue;}v.officers.forEach(p=>p.visible=false);v.path=null;v.respawnAt=s.minute+(v===own?0:5);v.stall=0;const c=s.calls.find(c=>c.id===v.call);if(c)c.policeStatus='Repositionnement';}
   }
   if(v.model.visible===false){if(s.minute<v.respawnAt)continue;const beatRoads=beat(v),r=beatRoads[(++v.patrolIndex)%beatRoads.length],dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],d=Math.hypot(dx,dz),gate=policeGate(v.post),out=POLICE_POSTS[v.post].yaw,fromStation=(v.requested||v.home&&!roams(v,manual))&&clearPlacement(v.model,gate[0],gate[1],out,actors().map(a=>a.model)),x=fromStation?gate[0]:(r.a[0]+r.b[0])/2-dz/d*2.1,z=fromStation?gate[1]:(r.a[1]+r.b[1])/2+dx/d*2.1,yaw=fromStation?out:Math.atan2(dx,dz);v.fromStation=fromStation;if(clearPlacement(v.model,x,z,yaw,actors().map(a=>a.model))){v.model.position.set(x,.2,z);v.model.rotation.y=yaw;v.model.visible=true;const c=s.calls.find(c=>c.id===v.call);v.stall=0;/* La patrouille du joueur garde sa mission après un blocage, rixe et tapage compris. */if(c&&(needsPolice(c)||v.requested||v===own&&c.siteCompletedAt==null&&!c.policeReleased)){v.status='enroute';const parking=reserveParking(v,c,actors());route(v,parking.target,parking);setStatus(c,v,'En route');}else{v.call=null;v.status='patrol';v.path=null;}}}
  }
 }
 function setForceStatus(c,v,status){c.policeForces={...(c.policeForces||{}),[v.force]:status};}
 // Demande de concours depuis la fiche : une unité dédiée part d'un point de patrouille après le délai annoncé.
 function request(s,c,force,{opj=false}={}){
  if(!FORCES[force]||!c||c.status==='closed'||c.siteCompletedAt!=null)return {error:'Intervention terminée.'};
  if(!areaForces(c).includes(force)){if(opj&&policeArea(c)==='rural')force='GN';else return {error:policeArea(c)==='rural'?'Hors de la ville : zone gendarmerie · demandez la GN.':'En ville : zone police · demandez PM, PN ou BAC.'};}
  const info=FORCES[force];
  if(!opj&&units.some(v=>!v.retired&&!v.opj&&v.call===c.id&&v.force===force))return {error:`${info.label} déjà engagée sur l’intervention n°${c.id}.`};
  const delay=concoursDelay(force,s.minute,units.filter(v=>!v.retired&&v.force===force&&v.call).length);
  if(delay==null)return {error:'Police municipale indisponible la nuit · demandez la Police nationale.'};
  const own=mine();if(!opj&&free(own)&&(own.force===force||c.security&&suits(own,c))){engage(s,own,c);return {message:`${own.id} engagée sur l’intervention n°${c.id}.`};}
  // La voiture garée part de sa place ; l'OPJ et les renforts au-delà de l'effectif sortent du poste.
  let v=opj?null:units.find(u=>u.home&&u.force===force&&u.parked&&!u.call&&!crewed(u));if(!v){addPatrol(force);v=units.at(-1);v.model.visible=false;}
  v.respawnAt=s.minute+delay;v.call=c.id;v.requested=true;v.status='called';
  if(opj){v.opj=true;v.id='OPJ '+units.filter(u=>u.opj).length;}else setForceStatus(c,v,`Demandée · départ ~${delay} min`);
  return {message:`${opj?'OPJ':'Concours '+info.label} demandé pour l’intervention n°${c.id} · départ ${info.base||'du commissariat'} dans ${delay} min.`};
 }
 function lights(t,night,eye){for(const v of units){if(v.retired)continue;if(v.parked&&!v.call&&!policeBeacons(v)){if(v.dark)continue;v.dark=true;v.model.userData.headlights.forEach(l=>l.material.emissiveIntensity=0);updateTailLights(v.model,false);updateBlueLedEffects(v.model,false,0,night);updateRotaryBeacons(v.model,false,0,eye);v.model.userData.light.visible=false;continue;}v.dark=false;const lamps=night||v.call!=null||v.status!=='ready';v.model.userData.headlights.forEach(l=>l.material.emissiveIntensity=lamps?3:0);updateTailLights(v.model,lamps,night);const blue=policeBeacons(v);updateBlueLedEffects(v.model,blue,t*1000,night);updateRotaryBeacons(v.model,blue,t,eye);updateAmberEffects(v.model,v.status==='scene','alternate',t*1000,night);v.model.userData.light.visible=blue&&v.model.userData.beacons.length>0;v.model.userData.light.intensity=blue?(night?3:1):0;}}
 // Les petites pièces d'une voiture ne sont dessinées que de près ; les calques n'affectent ni les feux ni leur état.
 function detail(eye){
  for(const v of units){
   if(v.retired||v.model.visible===false)continue;const far=v.model.position.distanceTo(eye)>DETAIL_RANGE;if(far===!!v.far)continue;v.far=far;
   if(!v.trim){v.trim=[];const size=new T.Vector3();v.model.traverse(o=>{if(!o.isMesh||!o.geometry?.attributes?.position)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();o.geometry.boundingBox.getSize(size).multiply(o.scale);if(Math.max(size.x,size.y,size.z)<.5&&!v.model.userData.beacons?.includes(o))v.trim.push(o);});}
   for(const o of v.trim)o.layers.mask=far?0:1;
  }
 }
 // Le chef de bord quitte les lieux et reprend sa patrouille ; aucune autre unité n'est envoyée à sa place.
 function leave(v,c){c.policeReleased=true;release(v);v.call=null;v.parking=null;v.status='patrol';v.path=null;v.officers.forEach(p=>p.visible=false);}
 return {units,update,lights,detail,request,standing,leave};
}
