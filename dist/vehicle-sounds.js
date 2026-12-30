import {nozzleCount} from './hydraulics.js';

// Quels bruits de camion s'entendent, d'après l'état des engins. gainOf : gain de vue de l'engin (caméra), 0 à 1.
const HEAVY=new Set(['FPT','CCF','CCGC','EPA','VSR','PC','VPCE']),VANS=new Set(['VTU','VSAV','VPL','SAMU']);
const loudness=e=>HEAVY.has(e.kind)&&!e.firstAid?1:VANS.has(e.kind)||e.firstAid?.45:0;
export const DEPARTURE_SECONDS=32;
// L'échelle bouge : stabilisateurs, dressage, descente ou repli.
const ladderMoves=e=>{const a=e.aerial;return !!a&&!a.waiting&&(a.phase==='pack'?a.extension>0||a.stabilizers>0:!!a.mode&&['stabilize','raise','lower'].includes(a.phase));};
// Moteur : il tourne sur la route, au départ et sur les lieux ; à l'arrêt, le joueur peut le couper ou l'allumer (engineManual).
export const engineRunning=e=>!!e.path||(e.engineManual??(['departing','scene'].includes(e.status)&&!!e.crew&&e.driverAboard!==false));
// Coup de démarreur : l'instant où un moteur arrêté se met à tourner (conducteur à bord, bouton Moteur, départ de l'hôpital).
export const IGNITION_SECONDS=5.2;
const STARTER=1,SETTLE=3000,seen=new WeakMap();
export function trackIgnition(engines,minute,now){
 const lit=[];
 for(const e of engines){
  // Au départ, le moteur attend le conducteur : deux équipiers montés, donc un autre que le chef d'agrès.
  const crew=e.status==='departing'?e.boarding||[]:[];e.driverAboard=crew.filter(b=>minute-e.alertAt>=b.duration).length>=Math.min(2,crew.length);
  // Le choix fait au bouton vaut jusqu'à ce que l'engin roule.
  if(e.path&&e.engineManual!=null)e.engineManual=null;
  const running=engineRunning(e),was=seen.get(e);
  if(!was){seen.set(e,{running,offAt:-Infinity});continue;}
  // Un arrêt de moins de trois secondes entre deux étapes n'est pas une vraie coupure, sauf au bouton.
  if(running&&!was.running&&(e.engineManual||now-was.offAt>=SETTLE)){e.ignitedAt=now;lit.push(e);}
  if(!running&&was.running)was.offAt=now;
  was.running=running;
 }
 return lit;
}
const rolling=e=>!!e.path&&!e.controlWaiting&&!e.trafficWaiting;
const attacking=(e,call)=>e.status==='scene'&&call?.type==='INC'&&call.status!=='closed'&&(nozzleCount(e)>0||!!e.hydrant||e.supplyProgress>0||!!e.aerial?.mode||(e.hoses||[]).some(h=>h.progress>0));
// Un moteur s'éteint avec la distance bien plus vite qu'une sirène.
export function engineDistanceGain(distance){const t=Math.max(0,Math.min(1,(distance-24)/120));return (1-t)*(1-t);}
export function vehicleSoundLevels(engines,calls,gainOf,now=0){
 const levels={engine:0,rate:.88,reverse:0,works:0,ignition:0,departure:0};
 for(const e of engines){
  const size=loudness(e);if(!size||e.model?.visible===false)continue;
  if(!engineRunning(e))continue;
  const gain=gainOf(e);if(gain<.01)continue;
  const moving=rolling(e),level=gain*size*(moving?1:.55);
  const lit=now>=e.ignitedAt?(now-e.ignitedAt)/1000:Infinity;if(lit<IGNITION_SECONDS)levels.ignition=Math.max(levels.ignition,gain*size);
  // Pas de ronronnement tant que le démarreur tourne.
  if(level>levels.engine&&lit>=STARTER){levels.engine=level;levels.rate=(moving?1.06:.88)*(size<1?1.18:1);}
  if(moving&&e.reversing)levels.reverse=Math.max(levels.reverse,gain);
  // Même bip que la marche arrière.
  if(ladderMoves(e))levels.reverse=Math.max(levels.reverse,gain);
  if(attacking(e,calls.find(c=>c.id===e.call)))levels.works=Math.max(levels.works,gain);
  if(now>=e.leftAt&&now-e.leftAt<DEPARTURE_SECONDS*1000&&e.status==='enroute')levels.departure=Math.max(levels.departure,gain*size);
 }
 // L'accélération du départ remplace le ronronnement de base au lieu de s'y ajouter.
 levels.engine*=(1-.6*levels.departure)*(1-.5*levels.ignition);
 return levels;
}
