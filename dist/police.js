import {patrolOfficer,FORCE_LOOK} from './outfits.js';
import {setHighVisibility} from './crew-insignia.js';
import {applyServiceSignals} from './service-signals.js';
import * as T from 'three';
import {FORCE_RANK} from './police-missions.js';
import {vehicle,person,box,sign} from './models.js';
import {scenicLivery,SCENIC_SKINS} from './scenic.js';
import {roads,streetRoute,block,nearestRoad} from './roads.js';
import {smoothRoute} from './route3d.js';
import {reserveParking} from './parking.js';
import {clearMove,clearPlacement} from './vehicle-spacing.js';
import {installBlueLedEffects,installAmberEffects,updateBlueLedEffects,updateRotaryBeacons,updateAmberEffects} from './rotary-beacons.js';
// Trois forces : rôles et délais de concours relèvent de l'équilibrage de jeu.
export const FORCES={
 PM:{label:'Police municipale',role:'Circulation, stationnement, périmètre simple',color:'#f1f3f4',ink:'#1f3f7a',text:'POLICE MUNICIPALE',mark:'POLICE',band:'#1f4f9c',bandInk:'#ffffff',stripe:'#e2c12d',uniform:'#1f3a66'},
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
// Commissariat : bâtiment existant du centre, façade sur l'avenue de la République.
export const STATION_TARGET=[118,-68];
export function policeStation(){
 const b=block.buildings.filter(b=>b.style==='town').sort((a,c)=>Math.hypot(a.x-STATION_TARGET[0],a.z-STATION_TARGET[1])-Math.hypot(c.x-STATION_TARGET[0],c.z-STATION_TARGET[1]))[0];
 return {building:b,front:b.x+b.w/2,spawn:[137.9,b.z],yaw:0};
}
function buildStation(world,station){
 const g=new T.Group();g.name='Commissariat · Hôtel de police';world.add(g);const b=station.building,x=station.front+.06,h=b.levels*3;
 const plaque=sign(g,'COMMISSARIAT · POLICE NATIONALE',b.d*.95,1.1,x,h-1,b.z,'#1f3f72','#f2f4f6');plaque.rotation.y=Math.PI/2;plaque.name='Enseigne du commissariat';
 // Marquage posé sur le versant est du toit, lisible depuis la vue aérienne comme les enseignes des CIS.
 const run=b.w/2+.4,rise=2.5+b.w*.035,slope=new T.Group();slope.position.set(b.x+run*.72,h+.05+rise*.28+.07,b.z);slope.rotation.z=-Math.atan2(rise,run);g.add(slope);
 // Entre la cheminée et l'égout du toit, lu dans le sens de la caméra de vue.
 const roofMark=sign(slope,'POLICE',b.d*.9,Math.hypot(run,rise)*.45,0,0,0,'#1f3f72','#f2f4f6');roofMark.rotation.set(-Math.PI/2,0,Math.PI/2);roofMark.name='Marquage de toit POLICE';
 box(g,.12,.5,b.d*.95,'#214879',x,1.6,b.z);box(g,.13,.1,b.d*.95,'#f2f4f6',x,1.9,b.z);
 const lantern=box(g,.4,.4,.4,new T.MeshStandardMaterial({color:'#3d6fb0',emissive:'#2a74d8',emissiveIntensity:.6}),x+.4,3,b.z-1.6);lantern.name='Lanterne POLICE';
 box(g,.08,6,.08,'#d8d8d2',x+1.2,3,b.z+2.4);for(const [i,c]of['#22408c','#f4f4ef','#c8283a'].entries())box(g,.04,.7,.4,c,x+1.24,5.4,b.z+2.6+i*.4);
 for(const dz of[-1.2,1.2])box(g,.06,2.3,1.1,'#2c3640',x+.02,1.15,b.z+dz*.55);
 return g;
}
// Gyrophares automatiques en mission, sauf réglage manuel depuis le pupitre.
export const policeBeacons=v=>v.beacons??!!v.call;
// Places de stationnement sur le parvis, face à l'avenue : deux véhicules côte à côte.
const parkingSlot=(station,i)=>[station.front+5,station.building.z-3.2+i*6.4,Math.PI/2];
export function createPolice(world,{advance,actors,release,player=()=>null,posts=()=>null,accepts=()=>true,onPlayerCall=()=>{},onPlayerScene=()=>{},onPlayerBlocks=()=>{},driving=()=>false}){
 const station=policeStation();buildStation(world,station);
 const patrolRoads=roads.filter(r=>!r.trail&&!r.name.includes('(simulation)')&&Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1])>50),units=[];
 // La gendarmerie du joueur tourne hors de la ville, sur la voie rapide.
 const expressRoads=patrolRoads.filter(r=>r.express),beat=v=>v.force==='GN'&&expressRoads.length?expressRoads:patrolRoads;
 function addPatrol(force='PN'){
  const i=units.length,info=FORCES[force];
  // Peugeot 5008 pour la Police nationale, Renault Scénic IV pour les autres forces : rampe et feux de calandre fournis par le modèle, gyrophare magnétique seul pour la BAC.
  const model=vehicle(world,'VLCG',SCENIC_SKINS[force]?.color||info.color,{policeCar:true,force,unmarked:!!info.unmarked,id:force+':'+i});model.userData.kind='POLICE';model.userData.force=force;model.name=info.label;
  applyServiceSignals(model,'police');installBlueLedEffects(model);installAmberEffects(model);
  if(!info.unmarked&&model.userData.bodyStyle==='renault-scenic')scenicLivery(model,force);
  const beatRoads=beat({force}),road=beatRoads[i*5%beatRoads.length],dx=road.b[0]-road.a[0],dz=road.b[1]-road.a[1],d=Math.hypot(dx,dz);model.position.set((road.a[0]+road.b[0])/2-dz/d*2.1,.2,(road.a[1]+road.b[1])/2+dx/d*2.1);model.rotation.y=Math.atan2(dx,dz);
  const officers=[patrolOfficer(world,FORCE_LOOK[force]),patrolOfficer(world,FORCE_LOOK[force])];officers.forEach(p=>p.visible=false);
  const n=units.filter(v=>v.force===force).length+1;
  units.push({id:force==='PN'?'Police '+n:force+' '+n,force,kind:'POLICE',size:2,model,officers,status:'patrol',service:true,segment:1,call:null,path:null,patrolIndex:i*5,stall:0});
 }
 for(let i=0;i<2;i++)addPatrol();
 function route(v,target,parking=null){const p=v.model.position;v.parking=parking;v.path=smoothRoute(parking?[...streetRoute([p.x,p.z],parking.entry,{startYaw:v.model.rotation.y,endYaw:parking.yaw}),parking.approach,parking.target]:streetRoute([p.x,p.z],target,{startYaw:v.model.rotation.y}));v.segment=1;}
 // Patrouille permanente d'une force, tenue par le joueur ; la BAC et la gendarmerie n'en ont pas d'office.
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
  const uncovered=manual?[]:s.calls.filter(c=>needsPolice(c)&&!rural(c)&&!units.some(v=>v.call===c.id));
  const available=units.filter(v=>v.force==='PN'&&!v.retired).filter(v=>!v.call||!s.calls.some(c=>c.id===v.call&&needsPolice(c))).length;
  for(let i=available;i<uncovered.length;i++){addPatrol();const v=units.at(-1);v.model.visible=false;v.respawnAt=s.minute;}

  for(const v of units){
   if(v.retired)continue;
   if(v.signalCall!==v.call){v.signalCall=v.call;v.beacons=undefined;v.siren=false;v.sirenCut=false;}
   const current=s.calls.find(c=>c.id===v.call);
   for(const p of v.officers)setHighVisibility(p,current?.type==='AVP'&&v.status==='scene');if(v.status==='scene'&&v.model.visible!==false){const blocked=actors().some(e=>e!==v&&e.path?.length&&e.model.position.distanceTo(v.model.position)<14&&!clearMove(e.model,e.path[Math.min(e.segment,e.path.length-1)][0],e.path[Math.min(e.segment,e.path.length-1)][1],e.model.rotation.y,[v.model]));v.blockingTime=blocked?(v.blockingTime||0)+dt:0;const chosen=v===own&&!!v.parking?.chosen;if(chosen&&v.blockingTime>3&&!v.blockingTold){v.blockingTold=true;onPlayerBlocks(v);}if(!blocked)v.blockingTold=false;if(v===own&&driving())v.blockingTime=0;if(v.blockingTime>(chosen?30:3)&&v===own){v.blockingTime=0;const parking=current&&reserveParking(v,current,actors());if(parking&&clearPlacement(v.model,parking.target[0],parking.target[1],parking.yaw,actors().filter(a=>a!==v).map(a=>a.model))){v.parking=parking;v.model.position.set(parking.target[0],.2,parking.target[1]);v.model.rotation.y=parking.yaw;}}else if(v.blockingTime>3&&v!==own){release(v);v.model.visible=false;v.officers.forEach(p=>p.visible=false);v.path=null;v.respawnAt=s.minute+10;v.blockingTime=0;if(current)current.policeStatus='Repositionnement';}}
   if(v.call&&(!current||current.status==='closed'||current.siteCompletedAt!=null)){release(v);if(v.requested){v.call=null;v.officers.forEach(p=>p.visible=false);if(v.model.visible===false){v.retired=true;v.path=null;continue;}v.status='returning';v.parking=null;route(v,station.spawn);continue;}v.call=null;v.parking=null;v.status='patrol';v.path=null;v.officers.forEach(p=>p.visible=false);}
   const c=!manual&&v!==own&&v.force==='PN'&&!v.requested&&!v.call&&s.calls.find(c=>needsPolice(c)&&!rural(c)&&!units.some(o=>o.call===c.id));
   if(c){v.call=c.id;v.status='enroute';v.stall=0;const parking=reserveParking(v,c,actors());route(v,parking.target,parking);c.policeStatus='En route';}
   // Chef de salle : rien ne part seul, les deux unités nationales restent garées sur le parvis du commissariat.
   if(manual&&v.force==='PN'&&!v.requested&&!v.call&&(v.status==='patrol'||v.parked)){
    if(v.away){if(!v.away.retired){v.model.visible=false;continue;}v.away=null;}
    if(!v.parked){const k=units.filter(o=>o.parked||o===v).indexOf(v),slot=parkingSlot(station,Math.max(0,k));v.parked=true;v.path=null;v.officers.forEach(p=>p.visible=false);v.model.position.set(slot[0],.2,slot[1]);v.model.rotation.y=slot[2];}
    v.model.visible=true;continue;
   }
   if(!manual&&v.parked){v.parked=false;v.path=null;}
   if(v.model.visible!==false&&!v.path&&v.status==='patrol'){const beatRoads=beat(v),r=beatRoads[(++v.patrolIndex)%beatRoads.length];route(v,r.b);}
   if(v.model.visible!==false&&v.path){const before=v.model.position.clone();if(advance(v,dt)||stopsShort(v,current)){release(v);v.path=null;if(v.status==='returning'){v.retired=true;v.model.visible=false;continue;}if(v.call){v.status='scene';v.model.rotation.y=v.parking.yaw;const c=s.calls.find(c=>c.id===v.call);if(c)setStatus(c,v,'Sur place');v.sceneSince=s.minute;if(v===own)onPlayerScene(v,c);v.officers.forEach((p,i)=>{p.visible=true;p.position.copy(v.model.position);p.position.x+=Math.cos(v.model.rotation.y)*(2+i);p.position.z-=Math.sin(v.model.rotation.y)*(2+i);p.rotation.y=v.model.rotation.y;});}}v.stall=before.distanceTo(v.model.position)<.01&&!v.controlWaiting?.includes('à bord')?v.stall+dt:0;
    // A stalled autonomous patrol clears the road and retries from a free patrol point.
    if(v.stall>(v===own?45:20)){release(v);v.model.visible=false;if(v.status==='returning'){v.retired=true;v.path=null;continue;}v.officers.forEach(p=>p.visible=false);v.path=null;v.respawnAt=s.minute+(v===own?0:5);v.stall=0;const c=s.calls.find(c=>c.id===v.call);if(c)c.policeStatus='Repositionnement';}
   }
   if(v.model.visible===false){if(s.minute<v.respawnAt)continue;const beatRoads=beat(v),r=beatRoads[(++v.patrolIndex)%beatRoads.length],dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],d=Math.hypot(dx,dz),fromStation=v.requested&&!FORCES[v.force].base&&clearPlacement(v.model,station.spawn[0],station.spawn[1],station.yaw,actors().map(a=>a.model)),x=fromStation?station.spawn[0]:(r.a[0]+r.b[0])/2-dz/d*2.1,z=fromStation?station.spawn[1]:(r.a[1]+r.b[1])/2+dx/d*2.1,yaw=fromStation?station.yaw:Math.atan2(dx,dz);v.fromStation=fromStation;if(clearPlacement(v.model,x,z,yaw,actors().map(a=>a.model))){v.model.position.set(x,.2,z);v.model.rotation.y=yaw;v.model.visible=true;const c=s.calls.find(c=>c.id===v.call);v.stall=0;if(c&&(needsPolice(c)||v.requested)){v.status='enroute';const parking=reserveParking(v,c,actors());route(v,parking.target,parking);setStatus(c,v,'En route');}else{v.call=null;v.status='patrol';v.path=null;}}}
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
  addPatrol(force);const v=units.at(-1);v.model.visible=false;v.respawnAt=s.minute+delay;v.call=c.id;v.requested=true;v.status='called';
  if(force==='PN'){const home=units.find(u=>u.parked&&!u.away&&!u.requested);if(home){home.away=v;home.model.visible=false;}}
  if(opj){v.opj=true;v.id='OPJ '+units.filter(u=>u.opj).length;}else setForceStatus(c,v,`Demandée · départ ~${delay} min`);
  return {message:`${opj?'OPJ':'Concours '+info.label} demandé pour l’intervention n°${c.id} · départ ${info.base||'du commissariat'} dans ${delay} min.`};
 }
 function lights(t,night){for(const v of units){v.model.userData.headlights.forEach(l=>l.material.emissiveIntensity=night||v.call!=null||v.status!=='ready'?3:0);const blue=policeBeacons(v);updateBlueLedEffects(v.model,blue,t*1000,night);updateRotaryBeacons(v.model,blue,t,v.model.position);updateAmberEffects(v.model,v.status==='scene','alternate',t*1000,night);v.model.userData.light.visible=blue&&v.model.userData.beacons.length>0;v.model.userData.light.intensity=blue?(night?3:1):0;}}
 // Le chef de bord quitte les lieux et reprend sa patrouille ; aucune autre unité n'est envoyée à sa place.
 function leave(v,c){c.policeReleased=true;release(v);v.call=null;v.parking=null;v.status='patrol';v.path=null;v.officers.forEach(p=>p.visible=false);}
 return {units,update,lights,request,standing,leave};
}
