import {stow,equipmentBusy,waterMinutes} from './hydraulics.js';
import {findHydrantSupply,connectSupply,hydrantPresent,SUPPLY_REACH} from './water-supply.js';
import {reserveParking} from './parking.js';

// Plein de la citerne au poteau, sur le chemin du retour : l'engin reste engageable du début à la fin.
const tankLow=e=>e.capacity>0&&e.water<e.capacity*.98;
export const canRoadRefill=e=>!!e&&tankLow(e)&&!e.refillRun&&e.call==null&&!e.external&&!e.mutualAid&&['returning','idle'].includes(e.status);
export function roadRefillStatus(e){
 const r=e.refillRun;if(!r)return '';
 return {outbound:'Rejoint un poteau pour le plein',connect:'Raccordement au poteau',fill:`Plein au poteau · ${Math.floor(100*e.water/e.capacity)} %`,pack:'Rangement du tuyau'}[r.phase];
}
export function createRoadRefill({engines,hydrants,obstacles,travel,home,emit}){
 const distance=(e,h)=>Math.hypot(e.model.position.x-h.position.x,e.model.position.z-h.position.z);
 function go(e,skip=[]){
  const free=hydrants.filter(h=>hydrantPresent(h,hydrants)&&!skip.includes(h)&&!engines.some(v=>v!==e&&(v.hydrant===h||v.noria?.hydrant===h||v.refillRun?.hydrant===h))).sort((a,b)=>distance(e,a)-distance(e,b));
  for(const h of free){try{
   const at=[h.position.x,h.position.z],parking=reserveParking(e,{type:'OD',kerbside:true,target:at,actionPoint:at,accessTarget:at},engines,obstacles());
   if(Math.hypot(parking.target[0]-at[0],parking.target[1]-at[1])>SUPPLY_REACH)continue;
   e.parking=parking;e.refillRun={phase:'outbound',hydrant:h,skip:[...skip,h]};travel(e,parking);return true;
  }catch{}}
  return false;
 }
 function start(e){if(!canRoadRefill(e))return false;if(go(e)){emit(`${e.id} — va faire le plein au poteau, toujours disponible.`);return true;}emit(`${e.id} — aucun poteau accessible, plein au CIS.`);return false;}
 function finish(e){stow(e);e.refillRun.phase='pack';}
 function toggle(e){if(!e.refillRun)return start(e);if(e.refillRun.phase==='outbound'){delete e.refillRun;home(e);}else finish(e);return true;}
 // Départ urgent : le tuyau est débranché aussitôt.
 function cancel(e){if(!e.refillRun)return;stow(e);e.supplyProgress=0;delete e.refillRun;}
 function update(minutes){for(const e of engines){
  const r=e.refillRun;if(!r||e.path)continue;
  if(e.status!=='idle'){cancel(e);continue;}
  if(r.phase==='outbound'){
   const supply=findHydrantSupply(e,[r.hydrant],engines);
   if(supply&&connectSupply(e,supply)){r.phase='connect';continue;}
   if(r.skip.length>=4||!go(e,r.skip)){delete e.refillRun;emit(`${e.id} — aucun poteau accessible, plein au CIS.`);home(e);}
   continue;
  }
  // Poteau défaillant découvert au raccordement : on passe au suivant.
  if(r.phase==='connect'&&!e.hydrant){if(e.supplyProgress>0)continue;if(!go(e,r.skip)){delete e.refillRun;home(e);}continue;}
  if(r.phase==='connect'&&e.supplyProgress>=1)r.phase='fill';
  if(r.phase==='fill'){if(!e.hydrant){finish(e);continue;}e.water=Math.min(e.capacity,e.water+1000*waterMinutes(minutes));if(e.water>=e.capacity-.01){e.water=e.capacity;finish(e);}continue;}
  if(r.phase==='pack'&&!equipmentBusy(e)){delete e.refillRun;if(!tankLow(e))emit(`${e.id} — citerne pleine.`);home(e);}
 }}
 return {start,toggle,cancel,update};
}
