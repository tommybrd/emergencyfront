// Règles communes au panneau d’engagement et à la simulation.
import {outOfKits} from './vsav-supplies.js';
import {foamIncident} from './foam.js';
export const firstAidFire=c=>c?.type==='INC'&&c.site?.kind!=='building'&&c.requires!=='CCF'&&!c.electricVehicle&&!c.batteryFire&&['bin','vehicle','motorcycle'].includes(c.scene);
export const fireCapable=(e,c)=>e.firstAid?firstAidFire(c):['FPT','CCF'].includes(e.kind)&&capability(e,c)==='resolve';
export const canEngage=e=>outOfKits(e)||e.outing?.short?false:e.outing&&['departing','moving'].includes(e.status)?true:e.capacity>0&&e.water<1&&!e.firstAid&&!e.refillRun?false:e.localVolunteer?['ready','returning'].includes(e.status):e.external?e.status==='ready'&&!e.doctorAway:['ready','idle','returning'].includes(e.status)||e.refillRun&&e.status==='moving'||e.onPrevention&&['departing','enroute','scene'].includes(e.status)||e.kind==='VLCG'&&(e.status==='yardMoving'||e.status==='departing'&&!!(e.commuteDestination||e.yardRoutine));
export const accessCapable=e=>['VTU','FPT','VSR'].includes(e?.kind);
export function capability(e,c){
 return primaryCapability(e,c)||(c.reconComplete&&c.accessClosed&&accessCapable(e)?c.type==='OD'?'resolve':'firstAid':null)||(c.askedKinds?.includes(e.kind)?'command':null);
}
function primaryCapability(e,c){
 // VL CODIS : réservé au chef de salle, sur les interventions de secours.
 if(e.kind==='VLCS')return e.salleActive&&!c.prevention&&['INC','AVP','SUAP','OD'].includes(c.type)?'command':null;
 if(c.surveillance)return ['VSAV','VTU','FPT'].includes(e.kind)?'resolve':null;
 if(c.prevention)return ['VTU','FPT'].includes(e.kind)?'resolve':null;
 if(e.kind==='PC')return ['INC','AVP','OD','SUAP'].includes(c.type)?'command':null;
 if(e.kind==='VPCE')return c.type==='INC'||foamIncident(c)?'supply':null;
 if(e.kind==='VLI')return ['SUAP','AVP'].includes(c.type)||(c.type==='INC'||c.scene==='elevator')&&c.victimsKnown&&c.patients?.some(p=>!p.evacuated&&!p.deceased)?'nursing':null;
 if(e.kind==='CCGC')return c.type==='INC'?'supply':null;
 if(e.kind==='VPL')return c.waterRescue?'waterRescue':null;
 if(e.kind==='SAMU')return ['SUAP','AVP'].includes(c.type)||c.victimsKnown&&c.patients?.some(p=>p.severe&&!p.evacuated&&!p.deceased)||c.smurCalled&&c.status!=='closed'?'medical':null;
 if(c.animalRescue&&['EPA','VTU','FPT'].includes(e.kind))return 'resolve';
 if(c.searchPerson&&!c.searchDone&&['VTU','FPT','CCF'].includes(e.kind))return 'resolve';
 // A VSAV may leave in anticipation: it waits on site and takes over once the person is found.
 if(c.searchPerson&&!c.searchDone&&e.kind==='VSAV')return 'resolve';
 if(e.kind==='EPA')return c.type==='INC'&&c.requires!=='CCF'||c.reconComplete&&c.elevatedRescue&&!c.elevatedRescue.done?'aerial':null;
 if(e.kind==='VLCG')return ['INC','AVP','SUAP','OD'].includes(c.type)?'command':null;
 if(e.kind==='VTU')return ['SUAP','AVP'].includes(c.type)?'firstAid':c.type==='OD'?'resolve':null;
 if(e.kind==='VSAV')return ['SUAP','AVP','INC'].includes(c.type)||c.scene==='elevator'?'resolve':null;
 if(e.kind==='CCF')return ['INC','OD'].includes(c.type)?'resolve':c.type==='AVP'?'command':null;
 if(e.kind==='VSR')return c.type==='AVP'?'roadRescue':null;
 if(e.kind==='FPT')return c.type==='OD'||c.type==='INC'&&c.requires!=='CCF'?'resolve':c.type==='AVP'?(e.lightPump||e.roadRescueEquipment===false?'command':'roadRescue'):null;
 return null;
}
export function engagementError(engines,c,staff,roster){
 if(!c||c.status==='closed')return 'Cette intervention est terminée.';
 if(c.siteCompletedAt!=null)return 'Opérations sur place terminées · remise des victimes au CH en cours.';
 if(c.policeOnly)return 'Mission de police : demandez les forces de l’ordre depuis la fiche.';
 if(!engines.length)return 'Sélectionnez au moins un moyen.';
 if(new Set(engines.map(e=>e.id)).size!==engines.length)return 'Un moyen ne peut pas être engagé deux fois.';
 for(const e of engines){if(e.dedicated&&!e.crew&&roster&&!roster.some(p=>p.present&&!p.engine&&p.role===(e.kind==='VLI'?'nurse':'captain')))return `${e.id} : personnel dédié indisponible.`;if(e.firstAid&&firstAidFire(c)&&e.water<1)return `${e.id} : citerne vide, plein nécessaire pour l’incendie.`;if(outOfKits(e))return `${e.id} : matériel épuisé, réapprovisionnement au CIS nécessaire.`;if(!canEngage(e))return `${e.id} n’est pas disponible.`;if(!capability(e,c))return `${e.id} n’est pas adapté à cette intervention.`;}
 const required=engines.reduce((n,e)=>n+(e.external||e.dedicated||e.crew?0:e.size),0);
 // L'équipage d'un engin au stade compte dans l'effectif libre : s'il part avec son engin, il n'arme pas les autres.
 staff-=engines.reduce((n,e)=>n+(e.outing?e.crew||0:0),0);
 return required>staff?`Effectif insuffisant : ${required} personnels nécessaires, ${staff} disponibles.`:null;
}
// Porte fermée : l'engin du chef d'agrès l'ouvre s'il le peut, sinon un autre engin équipé déjà sur place.
export const accessOpener=(e,c,engines)=>{const able=x=>x.call===c.id&&x.status==='scene'&&accessCapable(x)&&x.crew>=2&&x.extricationTask==null;return able(e)?e:engines.find(able)||null;};
