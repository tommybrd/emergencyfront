// Deux bilans pour le chef d'agrès d'un VSAV : l'état de la victime au SAMU, puis les moyens et le transport au CODIS.
import {destinationFor,HOSPITALS} from './hospital-choice.js';
import {assessMeans} from './means-assessment.js';
import {initialHealth} from './patient-health.js';

const hash=n=>{let h=2166136261;for(const ch of String(n)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0)/4294967296;};
const present=p=>!p.evacuated&&!p.deceased;
export const givesBilan=(e,c)=>e?.kind==='VSAV'&&!!c?.victimCount&&!c.prevention;
// La victime suivie par ce VSAV, sinon la première encore sur place.
export const bilanPatient=(e,c)=>c?.patients?.find(p=>p.assignedTo===e.id&&present(p))||c?.patients?.find(present)||null;
export const samuSent=(e,c)=>e?.samuBilan===c?.id;
// Constantes de jeu, déduites de l'état de la victime : stables pour un même appel, sans hasard partagé.
export function vitals(c,p){
 const i=c.patients.indexOf(p),hp=Math.max(0,Math.min(100,p.health??initialHealth(p))),low=(100-hp)/100,r=k=>hash(`${c.seed??c.id}:${i}:${k}`)-.5,severe=!!p.severe||hp<=25;
 return {pulse:Math.round(80+low*70+r('fc')*14),pressure:`${Math.max(6,Math.round(13-low*8+r('ta')*2))}/${Math.max(4,Math.round(8-low*4+r('tb')))}`,oxygen:Math.min(99,Math.round(98-low*18+r('sp')*2)),breaths:Math.round(16+low*20+r('fr')*3),awareness:hp<=25?'inconsciente':severe?'consciente, somnolente':'consciente'};
}
export const vitalsLine=v=>`pouls ${v.pulse}, tension ${v.pressure}, saturation ${v.oxygen} %, respiration ${v.breaths}`;
const going=(c,p)=>p.transportRequired===false?'maintien sur place':`transport vers le ${HOSPITALS[destinationFor(c,[p])].label}`;
export function samuBilan(e,c){
 const p=bilanPatient(e,c);if(!p)return null;const v=vitals(c,p),many=c.victimCount>1?` ${c.patients.indexOf(p)+1}`:'';
 return `Bilan SAMU : victime${many} ${v.awareness}, ${vitalsLine(v)}. ${p.transportRequired===false?'Maintien sur place demandé':`Demande ${going(c,p)}`}.`;
}
// key : état des moyens annoncé, pour ne pas le répéter ensuite.
export function codisBilan(e,c,engines){
 const a=assessMeans(c,engines),p=bilanPatient(e,c),count=c.victimCount,victims=count>1?`${count} victimes, une prise en charge`:'1 victime';
 return {key:a.key+':'+a.detail,message:`${a.key==='sufficient'?'Secours suffisants':a.label}${a.detail?` : ${a.detail}`:''}. ${victims}${p?`, ${going(c,p)}`:''}.`};
}
