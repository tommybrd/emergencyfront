// L'IA tient les postes que le joueur n'a pas choisis : le CODIS (salle) déclenche tous les centres, les chefs d'agrès mènent les scènes.
import {roundFree} from './hydrant-care.js';
import {handles,hasRole,playerRuns,playerAtCall,playerLeads,ANY_ENGINE,agresChoices,manyPosts} from './player-role.js';
import {serviceOfId} from './services.js';
import {assessMeans} from './means-assessment.js';
import {missingKinds} from './departure-types.js';
import {planDeparture,earlierUnits} from './guard-campaign.js';
import {fireCapable,firstAidFire,engagementError} from './operations.js';
import {nozzleLimit,nozzleCount,setNozzle,equipmentBusy} from './hydraulics.js';
import {rescueOptions} from './incident-events.js';
import {foamError,toggleFoam} from './foam.js';
import {onSite} from './surveillance.js';
import {smurNeeded} from './smur-regulation.js';
import {findHydrantSupply} from './water-supply.js';
import {recallCapacity,requestVolunteers} from './reinforcements.js';

// Secondes réelles : à vitesse élevée, une attente en minutes de garde ne laisserait pas le temps de cliquer.
export const AI_DISPATCH_SECONDS=4,PLAYER_SCENE_SECONDS=30;
const REQUIREMENT_KINDS=[[/VSAV/,'VSAV'],[/VSR/,'VSR'],[/EPA/,'EPA'],[/VPL/,'VPL'],[/CCF/,'CCF'],[/incendie/,'FPT'],[/VTU/,'VTU'],[/adapté/,'VTU']];
export function reinforcementKinds(c,engines){
 const kinds=[];for(const r of assessMeans(c,engines).requirements||[]){if(!r.missing)continue;const kind=REQUIREMENT_KINDS.find(([pattern])=>pattern.test(r.label))?.[1];if(kind)for(let i=0;i<r.missing;i++)kinds.push(kind);}
 return kinds;
}
export const needsDispatch=c=>c.status!=='closed'&&!c.policeOnly&&c.siteCompletedAt==null&&!c.noDispatch;
export function createRoleAI({state,engines,dispatch,hydrants,toggleHydrant,toggleNoria,requestAerial,chooseRescue,notifySmur,police,specialists,announce}){
 const unitsAt=c=>engines.filter(e=>e.call===c.id);
 function waited(c,dt){c.roleWait=(c.roleWait||0)+dt;return c.roleWait;}
 function salle(c,dt){
  if(c.specialty&&!handles(state,'police')&&!specialists.units.some(v=>!v.retired&&v.call===c.id))specialists.request(state,c);
  if(c.policeOnly){if(!handles(state,'police')&&!police.units.some(v=>v.call===c.id&&!v.retired)&&c.security?.force&&!c.roleForce){c.roleForce=true;police.request(state,c,c.security.force);}return;}
  if(!needsDispatch(c))return;
  // Renforts demandés par le chef d'agrès : le CODIS les garde en attente, rappelle des personnels
  // et envoie chaque engin dès qu'il est armé.
  if(c.playerRequests?.length&&!handles(state,'dispatch')){
   c.requestWait=(c.requestWait||0)+dt;
   if(c.requestWait>=AI_DISPATCH_SECONDS){
    c.requestWait=0;const plan=planDeparture(c,engines,state,c.playerRequests);
    if(plan.unavailable.length&&recallCapacity(state)&&!c.requestRecalled){c.requestRecalled=true;if(requestVolunteers(state,1))announce(c,'CODIS','Renfort demandé : rappel des personnels pour armer l’engin.');}
    if(plan.ids.length&&!dispatch(plan.ids,c)){for(const a of plan.assignments)if(a.id){const i=c.playerRequests.indexOf(a.kind);if(i>=0)c.playerRequests.splice(i,1);}announce(c,'CODIS',`Renfort ${plan.ids.join(', ')} engagé.`);if(!c.playerRequests.length)c.requestRecalled=false;}
   }
  }
  if(!handles(state,'smur')&&smurNeeded(c)&&!c.smurRequest)notifySmur(c);
  const held=playerLeads(state,c,engines)&&!c.bilanSent&&(c.playerWait||0)<PLAYER_SCENE_SECONDS,kinds=c.reconComplete&&!held?reinforcementKinds(c,engines):missingKinds(c,engines),wait=waited(c,dt);
  if(!kinds.length){c.roleWait=0;return;}
  if(wait<AI_DISPATCH_SECONDS)return;
  const plan=planDeparture(c,engines,state,kinds);
  if(plan.unavailable.length&&!handles(state,'recall')&&recallCapacity(state)&&!c.roleRecalled){c.roleRecalled=true;if(requestVolunteers(state,1))announce(c,'Caserne','Rappel des personnels demandé pour compléter le départ.');}
  if(handles(state,'dispatch'))return;
  // Malaise sur un dispositif : le VSAV déjà sur place le prend, plutôt qu'un autre venu de la caserne.
  const near=onSite(c,engines).find(e=>e.kind==='VSAV'),taken=near?plan.ids.findIndex(id=>engines.find(e=>e.id===id)?.kind==='VSAV'):-1;
  const ids=taken<0?preferPlayerEngine(c,plan.ids):plan.ids.map((id,i)=>i===taken?near.id:id);
  if(!ids.length)return;
  c.forAgres=null;c.forUnit=null;
  if(state.role==='caserne')announce(c,'CODIS',`Départ ordonné : ${ids.join(', ')}.`);
  if(!dispatch(ids,c))c.roleWait=0;
 }
 // Chef d'agrès sur un engin précis : le CODIS l'envoie de préférence à un engin équivalent du même centre.
 function preferPlayerEngine(c,ids){
  // forAgres : appel avancé pour cet engin par « Prochain départ », il en fait toujours partie.
  // Plusieurs piquets : le premier qui peut remplacer un engin prévu, si le joueur est libre.
  const posts=!c.forAgres&&!c.forUnit&&(!state.playerEngine||serviceOfId(state.playerEngine)!=='pompiers')&&manyPosts(state);
  if(posts){if(ids.some(id=>posts.includes(id)))return ids;for(const id of posts){const swapped=preferEngine(c,ids,id);if(swapped!==ids)return swapped;}return ids;}
  return preferEngine(c,ids,c.forAgres||c.forUnit||state.playerEngine);
 }
 function preferEngine(c,ids,wanted){
  if(state.role!=='agres'||!wanted||ids.includes(wanted))return ids;
  const mine=engines.find(e=>e.id===wanted);
  if(!mine||mine.kind==='SAMU'||!roundFree(mine)&&(mine.call!=null||mine.status!=='ready'&&!mine.outing)||engagementError([mine],c,state.freeStaff,state.roster))return ids;
  const index=ids.findIndex(id=>{const other=engines.find(e=>e.id===id);return other&&other.kind===mine.kind&&!!other.firstAid===!!mine.firstAid&&(!!c.forAgres||!!c.forUnit||!other.external&&!other.mutualAid&&!other.localVolunteer);});
  if(index<0)return c.forAgres?[...ids,mine.id]:ids;
  // Ordre des numéros : un VSAV 3 ne prend pas la place d'un VSAV 1 encore à sa remise. Pour l'appel avancé par « Prochain départ »,
  // un engin d'incendie part en plus du premier ; un VSAV ne le remplace que si l'effectif ne permet pas d'armer les deux.
  if(earlierUnits(mine,engines).some(o=>o.id===ids[index])){
   if(!c.forAgres&&c.forUnit!==mine.id)return ids;
   const both=[...ids,mine.id];if(c.forAgres&&mine.kind!=='VSAV'&&!engagementError(both.map(id=>engines.find(e=>e.id===id)),c,state.freeStaff,state.roster))return both;
  }
  const swapped=[...ids];swapped[index]=mine.id;return swapped;
 }
 function work(e,c){
  if(c.complication&&c.complication.status!=='resolved'&&!c.complication.choice){const option=rescueOptions(c,engines).find(o=>o.unit);if(option)chooseRescue(c,option.id);}
  if(e.kind==='EPA'&&c.elevatedRescue&&!c.elevatedRescue.done&&!e.aerial?.mode)requestAerial(e,c,'rescue');
  if(c.type!=='INC'&&c.scene!=='fuel')return;
  if(!e.capacity||!fireCapable(e,c)||c.fireContained||c.inspection&&c.fireConfirmed!==true||e.noria)return;
  if(c.scene==='fuel'&&!e.foamOn&&!foamError(e,c))toggleFoam(e,c);
  if(e.firstAid&&!firstAidFire(c))return;
  // Les CCF travaillent sur l'autonomie de leur citerne : pas d'alimentation d'office au poteau.
  if(e.kind!=='CCF'&&!e.hydrant&&!(e.supplyProgress>0)&&findHydrantSupply(e,hydrants,engines))toggleHydrant(e);
  const lances=Math.min(2,nozzleLimit(e));if(nozzleCount(e)<lances)setNozzle(e,'lance',lances);
  if(!e.hydrant&&e.water<e.capacity*.2&&!equipmentBusy(e)&&!e.noria)toggleNoria(e,c);
 }
 function scene(c){
  if(!c.reconComplete)return;
  for(const e of unitsAt(c))if(e.status==='scene'&&!playerRuns(state,e))work(e,c);
 }
 // « Tous » : le chef d'agrès monte dans le prochain engin déclenché, et redevient libre quand il rentre.
 function agresDeparture(){
  if(state.role!=='agres')return;
  const mine=engines.find(e=>e.id===state.playerEngine);
  // Le chef d'agrès rentre avec son engin : il n'est libéré qu'une fois l'engin de retour en remise.
  if((state.agresChoice===ANY_ENGINE||manyPosts(state)&&mine?.kind!=='SAMU')&&mine&&mine.call==null&&mine.status==='ready')state.playerEngine=null;
  if(state.agresChoice!==ANY_ENGINE||state.playerEngine)return;
  const next=agresChoices(engines).find(e=>e.call!=null&&e.status==='departing'&&!e.onRound);
  if(next)state.playerEngine=next.id;
 }
 function tick(dt){
  if(!hasRole(state))return;
  agresDeparture();
  for(const c of [...state.calls]){
   if(c.status==='closed')continue;
   // La reconnaissance attend le chef d'agrès ; passé le délai, l'équipage la lance sans lui.
   const mine=playerAtCall(state,c,engines)&&engines.some(e=>e.id===state.playerEngine&&e.status==='scene');if(mine)c.playerWait=(c.playerWait||0)+dt;
   c.reconHeld=playerLeads(state,c,engines)&&!c.reconLaunched&&(c.playerWait||0)<PLAYER_SCENE_SECONDS;
   salle(c,dt);scene(c);
  }
 }
 return {tick};
}
