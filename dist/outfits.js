// Tenues du personnage joueur, dans l'ordre de l'onglet Tenue : une tenue du modèle, sa coiffe et ses équipements.
import {breathingApparatus,captain,dressedPerson,forestResponder,lightHelmet,medicalResponder,smurResponder} from './models.js';
import {setHat} from './human-model.js';
const base=(parent,name,look)=>{const g=dressedPerson(parent,0,0,look);g.name=name;return g;};
const CAPS={police:['Police nationale · patrouille','#141d32','POLICE'],gendarme:['Gendarmerie · patrouille','#1c2740','GENDARMERIE'],municipal:['Police municipale · patrouille','#1b2f57','POLICE'],bac:['BAC · tenue civile']};
// Patrouille des trois forces, avec la casquette de service (la BAC reste tête nue).
export function patrolOfficer(parent,look='police'){const [name,cap,text]=CAPS[look]||CAPS.police,g=base(parent,name,look);if(cap)setHat(g,'cap',cap,'Casquette',{text});return g;}
export const FORCE_LOOK={PN:'police',PM:'municipal',GN:'gendarme',BAC:'bac'};
const BUILD={
 smur:p=>smurResponder(p,0,0),
 police:p=>patrolOfficer(p,'police'),
 gendarme:p=>patrolOfficer(p,'gendarme'),
 bac:p=>patrolOfficer(p,'bac'),
 ward:p=>base(p,'Personnel hospitalier · tenue de bloc','ward'),
 station:p=>{const g=base(p,'Sapeur-pompier · service','station');g.userData.uniform='station';return g;},
 sport:p=>base(p,'Sapeur-pompier · sport','sport'),
 ceremony(p){const g=base(p,'Sapeur-pompier · cérémonie','ceremony');setHat(g,'kepi','#1d2636','Képi');return g;},
 sap:p=>medicalResponder(p,0,0),
 road(p){const g=base(p,'Sapeur-pompier · secours routier','road');lightHelmet(g,'#d8322a');return g;},
 fire:(p,profile)=>captain(p,0,0,{...profile,outfit:'fire'}),
 fireAri(p,profile){const g=captain(p,0,0,{...profile,outfit:'fire'});g.name='Sapeur-pompier · feu sous ARI';breathingApparatus(g,true);return g;},
 forest:p=>forestResponder(p,0,0),
 water(p){const g=base(p,'Sapeur-pompier · sauvetage aquatique','water');lightHelmet(g,'#e0c13b',{goggles:false});return g;},
 ropes(p){const g=base(p,'Sapeur-pompier · secours en hauteur','ropes');lightHelmet(g,'#f0f1e9');return g;},
 chemical(p){const g=base(p,'Sapeur-pompier · risque chimique','chemical');setHat(g,'hood','#dbe83d','Scaphandre');return g;},
 wasps(p){const g=base(p,'Sapeur-pompier · destruction de nid','wasps');setHat(g,'veil','#f0f1e9','Tenue apicole');return g;}
};
export function dressedResponder(parent,look,profile){const g=(BUILD[look]||BUILD.station)(parent,profile);g.userData.kitOutfit=look;return g;}
export const OUTFIT_KEYS=Object.freeze(Object.keys(BUILD));
