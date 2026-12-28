import {POLICE_POSTS} from './police-layout.js';
// Colonne des moyens : chaque vue de base n'y montre que ses véhicules ; sans vue active, elle reste la liste complète.
export const FLEET_BASES={centre:{title:'CIS Centre',button:'garage'},sud:{title:'CIS Sud',button:'garageSouth'},police:{title:'Police et gendarmerie',button:'viewPolice'},samu:{title:'SAMU · Centre hospitalier',button:'viewSamu'}};
export function onFleetBase(base,e){
 if(!base)return true;
 if(e.kind==='VLCS')return false;
 if(base==='centre')return !e.external;
 if(base==='sud')return !!e.localVolunteer;
 return base==='samu'&&e.kind==='SAMU';
}
const POLICE_STATUS={patrol:['En patrouille','isAvailable'],called:['Demandée','isUnavailable'],enroute:['En route','isUnavailable'],scene:['Sur les lieux','isUnavailable'],returning:['Retour au commissariat','isReturning']};
// Mobilisation directe de la BAC ou de la gendarmerie sur l'intervention sélectionnée.
function reserveCard({force,delay,target,engaged,locked},forces){
 const action=locked?'Mobilisée par la salle':engaged?'Déjà engagée':target==null?'Choisir une intervention':`Mobiliser · I${String(target).padStart(2,'0')} · ~${delay} min`;
 return `<button data-police-force="${force}" title="${forces[force].label} · ${action}" class="fleetCard isAvailable" ${locked||engaged||target==null?'disabled':''}><span class="mini">${force}</span><span class="fleetInfo">${action}</span></button>`;
}
const waits=v=>v.parked&&v.status!=='called';
export const policeStatusText=v=>v.guarding?'Attend la dépanneuse':waits(v)?POLICE_POSTS[v.post]?.at||'Au commissariat':(POLICE_STATUS[v.status]||POLICE_STATUS.enroute)[0];
const FOCUS='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>';
// Une section par poste : ses voitures, et l'icône qui y amène la vue.
export function policeFleet(units,forces,reserve=[]){
 const open=reserve.filter(r=>r.target!=null),cards=list=>list.map(v=>{const [,tone]=waits(v)?POLICE_STATUS.patrol:POLICE_STATUS[v.status]||POLICE_STATUS.enroute,status=policeStatusText(v);return `<button data-police-unit="${v.id}" title="${v.id} · ${status}" class="fleetCard ${tone}"><span class="mini">${v.id}</span><span class="fleetInfo">${status}<span class="crew">${forces[v.force]?.label||v.force}</span></span></button>`;}).join('');
 return Object.entries(POLICE_POSTS).map(([key,post])=>{const list=units.filter(v=>!v.retired&&v.post===key);return `<section class="fleetGroup" style="--rows:${Math.max(1,Math.ceil(list.length/2))}"><h3>${post.label} <span>${list.length}</span><button type="button" class="postFocus" data-post-focus="${key}" title="Voir sur la carte" aria-label="Voir sur la carte : ${post.label}">${FOCUS}</button></h3><div class="fleetGroupCards">${cards(list)}</div></section>`;}).join('')+(open.length?`<section class="fleetGroup" style="--rows:${Math.ceil(open.length/2)}"><h3>À mobiliser</h3><div class="fleetGroupCards">${open.map(r=>reserveCard(r,forces)).join('')}</div></section>`:'');
}
// Vue d'ensemble : une seule carte par force pour les voitures garées.
export function policeWaiting(units,forces){
 return Object.keys(forces).map(force=>[force,units.filter(v=>v.force===force&&waits(v)&&v.call==null)]).filter(([,list])=>list.length).map(([force,list])=>{const status=`${list.length} ${(POLICE_POSTS[list[0].post]?.at||'au commissariat').replace(/^./,c=>c.toLowerCase())}`;return `<button data-post-focus="${list[0].post}" title="${forces[force].label} · ${status}" class="fleetCard isAvailable"><span class="mini">${force}</span><span class="fleetInfo">${status}<span class="crew">${forces[force].label}</span></span></button>`;});
}
