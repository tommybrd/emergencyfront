import {manyPosts} from './player-role.js';
// Règles de jeu : les équipes SMUR décident de leur engagement et conservent leur équipage CH.
// La notification du joueur ouvre une évaluation, jamais un départ forcé.
export const smurEligible=c=>c&&c.status!=='closed'&&c.siteCompletedAt==null&&(['SUAP','AVP'].includes(c.type)||c.victimsKnown&&c.victimCount>0);
// Départ réflexe seulement pour une noyade, un arrêt cardiaque ou une détresse vitale confirmée au décroché ;
// sinon le SMUR attend le premier bilan des sapeurs-pompiers.
export const reportedMedicalEmergency=c=>c.reportedMedicalEmergency??(!!c.vitalDistressConfirmed||/détresse vitale|arrêt cardio|arrêt cardiaque|noyade/i.test(c.name||''));
export function smurDemand(c){
 if(!smurEligible(c))return 0;
 if(!c.reconComplete)return reportedMedicalEmergency(c)?1:0;
 return c.patients?.filter(p=>!p.evacuated&&!p.deceased&&!p.medicalComplete&&p.severe).length||0;
}
export const smurNeeded=c=>smurDemand(c)>0;
const assessmentKey=c=>`${!!c.reconComplete}:${smurDemand(c)}`;
export function createSmurRegulation({state,engines,dispatch,release,emit}){
 const say=(c,message)=>emit(c,'Régulation SMUR',message),teams=()=>engines.filter(e=>e.kind==='SAMU');
 const assigned=c=>teams().filter(e=>e.call===c.id&&!['transport','hospital'].includes(e.status));
 function review(c,notified=false){
  const current=c.smurRequest,key=assessmentKey(c);
  if(current&&(['reviewing','waiting','engaged'].includes(current.phase)||current.key===key))return false;
  c.smurRequest={phase:'reviewing',at:state.minute,reviewAt:state.minute+1,key,notified};return true;
 }
 function notify(c){
  if(!smurEligible(c))return 'Notification SMUR indisponible pour cette intervention.';
  if(review(c,true))say(c,'Notification reçue, évaluation en cours.');return null;
 }
 // Chef de salle : il engage lui-même une équipe libre ; le bilan sur place peut ensuite l'annuler.
 function engage(c,unitId=null){
  // Le chef de salle peut engager le SAMU sur n'importe quelle intervention en cours, victimes connues ou non.
  if(!c||c.status==='closed'||c.siteCompletedAt!=null)return 'Intervention terminée.';
  const unit=teams().find(e=>(!unitId||e.id===unitId)&&e.status==='ready'&&!e.doctorAway&&e.call==null);
  if(!unit)return unitId?`${unitId} n’est pas disponible.`:'Aucune équipe SMUR disponible.';
  c.smurCalled=true;const error=dispatch(unit,c);if(error){c.smurCalled=false;return error;}
  c.smurRequest={phase:'engaged',at:state.minute,reviewAt:state.minute+1,key:assessmentKey(c),notified:true,unitIds:[unit.id],unitId:unit.id};
  say(c,`${unit.id} engagé par le CODIS.`);return null;
 }
 function tick(){
  if(!teams().length)return;
  for(const unit of teams()){
   // Une équipe qui transporte ou escorte un VSAV reste indisponible jusqu'à la remise au CH.
   if(unit.call==null||['transport','hospital','awaitingEscortDeparture'].includes(unit.status))continue;
   const c=state.calls.find(c=>c.id===unit.call);
   const loading=unit.medicalTransport&&c?.patients?.some(p=>p.assignedTo===unit.id&&!p.evacuated&&!p.deceased);
   // L'équipe arrivée sur place reste jusqu'à la fin de l'intervention ; seul le désengagement du joueur la libère avant. Un départ encore en route peut être annulé au bilan.
   if(!c||c.status==='closed'||c.siteCompletedAt!=null||c.reconComplete&&!smurNeeded(c)&&!loading&&unit.status!=='scene'&&!c.smurCalled){
    if(c){
     for(const p of c.patients||[])if(p.medicalUnit===unit.id&&!p.medicalComplete)p.medicalUnit=null;
     c.smurRequest={...c.smurRequest,phase:'finished',key:assessmentKey(c)};
     say(c,unit.status==='scene'?'Prise en charge médicale terminée, retour au CH.':'Engagement annulé après actualisation du bilan, retour au CH.');
    }
    release(unit);
   }
  }
  const requests=[];
  for(const c of state.calls){
   if(!smurEligible(c)){if(c.smurRequest&&['reviewing','waiting'].includes(c.smurRequest.phase))c.smurRequest.phase='finished';continue;}
   const active=assigned(c),needed=smurDemand(c);
   if(c.reconComplete&&!c.medicalReport){c.medicalReport=needed?'medical':'none';if(needed)say(c,`Premier bilan : ${needed} victime${needed>1?'s':''} en détresse vitale · ${active.length?'SMUR maintenu':'médicalisation demandée'}.`);}
   // Une ambulance occupée au chargement de sa victime ne compte pas pour un renfort.
   const caring=active.filter(e=>!e.medicalTransport||!c.patients?.some(p=>p.assignedTo===e.id&&p.medicalComplete&&!p.evacuated&&!p.deceased));
   if(needed>caring.length){
    if(active.length){c.smurRequest={...c.smurRequest,phase:'engaged',key:assessmentKey(c),at:c.smurRequest?.at??state.minute,reviewAt:c.smurRequest?.reviewAt??state.minute+1};}
    // Chef de salle : la régulation n'étudie le départ qu'après la notification du joueur.
    else if(state.role!=='salle')review(c);
   }
   const r=c.smurRequest;if(!r)continue;
   r.unitIds=teams().filter(e=>e.call===c.id).map(e=>e.id);r.unitId=r.unitIds[0]??r.unitId;
   if(active.length&&needed<=caring.length){r.phase='engaged';r.waitingReinforcement=false;continue;}
   if(!['reviewing','waiting','engaged'].includes(r.phase)||state.minute<r.reviewAt)continue;
   r.key=assessmentKey(c);
   if(!needed){if(!active.length){r.phase='declined';say(c,c.reconComplete?'Bilan reçu : pas de départ SMUR retenu.':'Pas de départ SMUR retenu à ce stade. Réévaluation au bilan sur place.');}continue;}
   if(needed>caring.length)requests.push({c,missing:needed-caring.length});
  }
  requests.sort((a,b)=>Number(reportedMedicalEmergency(b.c))-Number(reportedMedicalEmergency(a.c))||a.c.smurRequest.at-b.c.smurRequest.at||a.c.id-b.c.id);
  for(const {c,missing} of requests){
   const r=c.smurRequest;let remaining=missing;
   // Médecin SMUR joué : son équipe part de préférence.
   // S'il tient les deux véhicules, ils partent à tour de rôle.
   const posts=manyPosts(state)?.filter(id=>teams().some(e=>e.id===id)),other=state.role==='agres'&&(state.agresChoice==='SMUR'||posts?.length>1)?state.lastSmur:null;
   const mine=posts?.includes(c.forPost)?c.forPost:other?teams().find(e=>e.id!==other)?.id:posts?.length?posts[0]:state.role==='agres'?state.playerEngine:null;
   for(const unit of teams().filter(e=>e.status==='ready'&&!e.doctorAway&&e.call==null).sort((a,b)=>Number(b.id===mine)-Number(a.id===mine))){
    if(!remaining)break;
    if(!dispatch(unit,c)){remaining--;r.phase='engaged';r.unitIds=[...new Set([...(r.unitIds||[]),unit.id])];r.unitId=r.unitIds[0];say(c,`${unit.id} engagé sur décision médicale${r.unitIds.length>1?' · renfort médical':''}.`);}
   }
   if(remaining){
    if(!r.waitingReinforcement&&r.phase!=='waiting')say(c,r.unitIds?.length?'Renfort médical demandé, équipes SMUR déjà occupées.':'Indication médicale retenue, équipe SMUR déjà occupée.');
    r.waitingReinforcement=true;if(!r.unitIds?.length)r.phase='waiting';
   }else r.waitingReinforcement=false;
  }
 }
 // Le chef de salle retire lui-même une équipe : elle rentre au CH, sauf si elle transporte déjà une victime.
 function disengage(unit){
  if(!unit||unit.kind!=='SAMU'||unit.call==null)return 'Équipe SMUR non engagée.';
  if(['transport','hospital'].includes(unit.status))return `${unit.id} transporte une victime : elle rentre après la remise au CH.`;
  const c=state.calls.find(c=>c.id===unit.call);
  if(c){for(const p of c.patients||[])if(p.medicalUnit===unit.id&&!p.medicalComplete)p.medicalUnit=null;if(!assigned(c).filter(e=>e!==unit).length)c.smurRequest={...c.smurRequest,phase:'finished',key:assessmentKey(c)};say(c,`${unit.id} désengagé par le CODIS, retour au CH.`);}
  release(unit);return null;
 }
 // Le médecin joué quitte les lieux : la régulation clôt la demande si aucune autre équipe n'est engagée.
 function leave(unit){const c=state.calls.find(c=>c.id===unit.call);if(c&&!assigned(c).some(e=>e!==unit))c.smurRequest={...c.smurRequest,phase:'finished',key:assessmentKey(c)};release(unit);}
 return {notify,engage,disengage,leave,tick};
}
export function smurNotificationPanel(c,direct=false,freeTeams=null){
 if(!(direct?c&&c.status!=='closed'&&c.siteCompletedAt==null:smurEligible(c)))return '';
 const r=c.smurRequest;
 if(r?.phase==='engaged'||r?.phase==='finished')return '';
 const text={reviewing:'SMUR · évaluation en cours',waiting:'SMUR · équipes occupées',declined:'SMUR · pas de départ retenu'}[r?.phase];
 if(text&&!(direct&&r?.phase==='declined'))return `<p class="smurDecision" role="status">${text}</p>`;
 // Chef de salle : une touche par équipe libre pour choisir quel véhicule part.
 if(direct&&freeTeams?.length)return `<div class="smurChoice">${freeTeams.map(id=>`<button class="notifySmur" data-notify-smur data-smur-id="${id}" title="Engager ${id} sur cette intervention">Engager ${id}</button>`).join('')}</div>`;
 return direct?'<button class="notifySmur" data-notify-smur title="Engager une équipe SMUR libre sur cette intervention">Engager le SMUR</button>':'<button class="notifySmur" data-notify-smur title="Transmettre l’intervention à la régulation médicale">Notifier SMUR</button>';
}
