import {reserveParking} from './parking.js';
import {assignCrew,releaseCrew,prepareCrew,boardLate,syncCrew} from './crew.js';
import {boardingAccess} from './station-access.js';
import {canEngage} from './operations.js';

// Sport du matin au stade municipal : les équipages s'y rendent avec leurs engins et restent engageables.
// Un départ part directement du stade ; si un engin resté en remise manque de bras, un équipage rentre et prend cet engin.
export const SPORT={start:600,lastStart:660,end:690,latest:870,play:30,gather:1.2};
const PITCH_SIDE=[291,96],MAX_ENGINES=3,RESERVE=3;
export function sportStatus(e){
 const phase=e.outing?.phase;if(!phase)return '';
 if(e.outing.short)return 'Ramène l’équipage';
 return {board:'Part au stade',outbound:'Vers le stade',play:'Au stade',gather:'Au stade',back:'Retour du sport'}[phase];
}
export function createSportOuting({state,engines,obstacles,travel,home,settle,emit,kept=()=>[]}){
 const team=e=>state.roster.filter(p=>p.engine===e.id),riders=e=>state.roster.filter(p=>p.ride===e.id);
 const atBase=()=>state.roster.filter(p=>p.present&&!p.engine&&!p.releaseOnReturn&&!['captain','nurse'].includes(p.role)).length;
 function park(e){try{return reserveParking(e,{type:'OD',kerbside:true,target:PITCH_SIDE,actionPoint:PITCH_SIDE,accessTarget:PITCH_SIDE},engines,obstacles());}catch{return null;}}
 function choose(){
  const own=kept(),reserve=Math.max(RESERVE,...own.map(e=>e.size||0)),chosen=[];let staff=atBase();
  const free=engines.filter(e=>e.status==='ready'&&!e.external&&!e.localVolunteer&&!e.mutualAid&&!e.dedicated&&!e.firstAid&&!e.crew&&e.call==null&&!e.path&&!own.includes(e)&&canEngage(e));
  for(const kind of ['FPT','VSAV','VSAV']){
   if(chosen.length>=MAX_ENGINES)break;
   const e=free.filter(e=>e.kind===kind&&!chosen.includes(e)&&staff-e.size>=reserve).sort((a,b)=>b.size-a.size||a.id.localeCompare(b.id,'fr',{numeric:true}))[0];
   if(e){chosen.push(e);staff-=e.size;}
  }
  return chosen;
 }
 function start(){
  const day=Math.floor(state.minute/1440),clock=state.minute%1440;
  if(state.ended||state.sportDay===day||clock<SPORT.start||clock>=SPORT.lastStart||state.incoming?.length||state.calls.some(c=>c.status==='waiting'&&!c.policeOnly&&!c.prevention&&!c.surveillance))return;
  state.sportDay=day;const gone=[];
  for(const e of choose()){
   const parking=park(e);if(!parking||!assignCrew(state,e,true))continue;
   for(const p of team(e))p.outing=true;
   e.parking=parking;e.outing={phase:'board'};e.wasAtStation=true;e.wasAtHome=false;e.commuteDestination=null;e.alertAt=state.minute;
   e.departAt=state.minute+prepareCrew(state,e,()=>.5,engines);e.status='departing';e.path=null;gone.push(e.id);
  }
  syncCrew(state);if(gone.length)emit(`Sport au stade municipal : ${gone.join(', ')} ${gone.length>1?'y vont avec leurs équipages et restent disponibles':'y va avec son équipage et reste disponible'}.`);
 }
 function depart(e){e.outing.phase='outbound';travel(e,e.parking);}
 function arrive(e){e.outing.phase='play';e.outing.at=state.minute;const from=[e.model.position.x,e.model.position.z];for(const p of team(e))p.stadium={from,at:state.minute};}
 function gather(e){e.outing.phase='gather';e.outing.goAt=state.minute+SPORT.gather;for(const p of team(e))if(p.stadium)p.stadium.leaveAt??=state.minute;}
 function goHome(e){e.outing.phase='back';for(const p of team(e))delete p.stadium;home(e);if(e.outing.short)e.beacons=true;}
 // Engagé pendant la séance : l'équipage garde son engin. Renvoie le temps de rejoindre le véhicule.
 function leave(e){
  const phase=e.outing.phase,onPitch=phase==='play'||phase==='gather';
  for(const p of team(e)){delete p.outing;if(p.stadium)p.stadium.leaveAt??=state.minute;}
  delete e.outing;if(e.status==='moving')e.status='returning';syncCrew(state);
  return {boarding:phase==='board',delay:onPitch?SPORT.gather:0};
 }
 function handOver(e,people){
  for(const target of new Set(people.map(p=>p.engine))){
   const x=engines.find(v=>v.id===target),group=people.filter(p=>p.engine===target);for(const p of group){delete p.ride;delete p.stadium;}
   if(x?.status==='departing')boardLate(state,x,group,boardingAccess(e));
  }
 }
 function finish(e){const late=riders(e);delete e.outing;if(team(e).some(p=>p.outing))releaseCrew(state,e);handOver(e,late);syncCrew(state);}
 function recall(e){
  const crew=team(e);e.outing.short=true;e.crewIds=crew.map(p=>p.id);e.crew=crew.length;
  const waiting=[...new Set(riders(e).map(p=>p.engine))].join(', ');
  if(e.outing.phase==='board'){e.status='ready';e.path=null;e.parking=null;finish(e);return;}
  emit(`${waiting} — équipage au stade : ${e.id} le ramène au CIS, départ dès son arrivée.`,true);
  if(e.outing.phase==='outbound')goHome(e);else if(e.outing.phase!=='back')gather(e);else e.beacons=true;
 }
 // On joue ensemble et on rentre ensemble : le match dure au moins une demi-heure après le dernier arrivé.
 function matchOver(){
  const clock=state.minute%1440,group=engines.filter(e=>e.outing&&!e.outing.short);if(clock>=SPORT.latest||clock<SPORT.start)return true;
  return clock>=SPORT.end&&!group.some(e=>['board','outbound'].includes(e.outing.phase)||e.outing.phase==='play'&&state.minute-e.outing.at<SPORT.play);
 }
 // Le joueur prend le poste d'un engin parti au stade : il le retrouve en remise, équipage compris.
 function keepHome(){for(const e of kept())if(e.outing){settle(e);finish(e);}}
 function update(){
  keepHome();start();
  for(const e of engines){
   if(!e.outing)continue;
   if(e.outing.phase!=='board'&&!['idle','moving','returning'].includes(e.status)){finish(e);continue;}
   if(riders(e).length&&!e.outing.short){recall(e);continue;}
   if(e.status==='returning'){if(e.outing.phase!=='back'){e.outing.phase='back';for(const p of team(e))delete p.stadium;}continue;}
   if(e.outing.phase==='outbound'&&state.minute%1440>=SPORT.latest){goHome(e);continue;}
   if(e.outing.phase==='play'&&matchOver())gather(e);
   if(e.outing.phase==='gather'&&state.minute>=e.outing.goAt)goHome(e);
  }
  for(const p of state.roster){
   if(p.stadium){const e=engines.find(e=>e.id===(p.ride||p.engine));if(!e||e.path||!['idle','departing'].includes(e.status))delete p.stadium;}
   if(!p.ride)continue;
   const from=engines.find(e=>e.id===p.ride),x=engines.find(e=>e.id===p.engine);
   if(!from?.outing){handOver(from||x,[p]);continue;}
   if(x?.status==='departing')x.departAt=Math.max(x.departAt,state.minute+1);
  }
 }
 return {update,depart,arrive,leave,keepHome};
}
export const waitsForStadium=(e,roster)=>e.status==='departing'&&roster.some(p=>p.engine===e.id&&p.ride);
