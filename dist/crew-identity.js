import {GRADES} from './player-profile.js';
const names=['Alexandre','Camille','Julien','Sarah','Thomas','Léa','Hugo','Emma','Lucas','Manon','Antoine','Julie','Maxime','Chloé','Nicolas','Élodie','Baptiste','Clara','Romain','Marine','Adrien','Lucie','Benjamin','Pauline','Mathieu','Anaïs','Quentin','Laura','Simon','Alice','Florian','Margaux','Clément','Mélanie','Valentin','Justine','Guillaume','Audrey','Raphaël','Céline','Dylan','Inès','Pierre','Océane','Vincent','Maëlle','Louis','Amandine','Théo','Charlotte'];
// Prénoms rangés en alternance : masculin, féminin.
export const isWoman=name=>names.indexOf(name)%2===1;
const grades=['Sergent','Caporal','Sapeur','Adjudant','Caporal-chef','Sapeur'];
export function crewIdentity(p,profile){
 if(p.role==='captain')return {name:profile?.name||p.name||'Vous',grade:GRADES[profile?.grade||p.grade]||'Capitaine',rank:10};
 if(p.role==='nurse')return {name:names[(p.id-1)%names.length],grade:'Infirmier',rank:0};
 const explicit=grades.includes(p.grade)?p.grade:null;if(explicit)return {name:p.name||names[(p.id-1)%names.length],grade:explicit,rank:{Sapeur:0,Caporal:1,'Caporal-chef':2,Sergent:3,Adjudant:4}[explicit]};
 const i=(p.id-1)%grades.length;return {name:names[(p.id-1)%names.length],grade:grades[i],rank:[3,1,0,4,2,0][i]};
}
export function engineCrew(e,state){return(e.crewIds||[]).map(id=>(e.localVolunteer?e.localCrew||[]:state.roster).find(p=>p.id===id&&p.engine===e.id)).filter(Boolean).map(p=>({...p,...crewIdentity(p,state.playerProfile)}));}
export function crewLeader(e,state){const crew=engineCrew(e,state);return crew.length?crew.reduce((a,b)=>b.rank>a.rank?b:a):null;}
