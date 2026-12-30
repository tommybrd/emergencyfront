import {SERVICES,POLICE_POSTS,serviceOf,serviceOfId} from './services.js';
// Trois postes de jeu : ce que le rôle ne gère pas reste confié à l'IA. Sans rôle, le joueur garde toutes les commandes.
export const ROLES={
 salle:{label:'Chef de salle',short:'Salle',detail:'J’engage tous les moyens.',hands:['qualify','dispatch','police','smur']},
 caserne:{label:'Chef de caserne',short:'Caserne',detail:'Je gère le personnel et les rappels.',hands:['recall']},
 agres:{label:'Chef d’agrès',short:'Agrès',detail:'Je mène mon engin et la scène.',hands:['scene']}
};
export const ROLE_KEY='valmont.role';
export const ANY_ENGINE='tous';
// Médecin SMUR : il tient les deux véhicules et part avec celui que la régulation engage.
export const ANY_SMUR='SMUR';
// « Mes piquets » : plusieurs engins de tous services, listés dans agresPosts ; le premier déclenché devient celui du joueur.
export const MANY='piquets';
export const manyPosts=s=>s?.role==='agres'&&s.agresChoice===MANY?s.agresPosts||[]:null;
const SMUR_POSTS=['SMUR 1','SMUR 2'];
const POST_ORDER=['VSAV','FPT','VSR','EPA','CCF','VTU'];
const AGRES_KINDS=['FPT','VSAV','CCF','VTU','EPA','VSR'];
export const isRole=role=>Object.hasOwn(ROLES,role);
export const hasRole=s=>isRole(s?.role);
// Sans rôle choisi (anciennes gardes, mode complet), le joueur tient tous les postes.
export const handles=(s,job)=>!hasRole(s)||ROLES[s.role].hands.includes(job);
export const ownEngine=e=>!e.external&&!e.mutualAid&&!e.localVolunteer;
export const agresChoices=engines=>engines.filter(e=>ownEngine(e)&&AGRES_KINDS.includes(e.kind));
// Véhicules proposés par service.
export const serviceEngines=(service,engines)=>service==='police'?POLICE_POSTS:service==='samu'?SMUR_POSTS.map(id=>({id})):agresChoices(engines).sort((a,b)=>POST_ORDER.indexOf(a.kind)-POST_ORDER.indexOf(b.kind)||a.id.localeCompare(b.id,'fr',{numeric:true}));
// Choix enregistré ramené à une liste d'engins ; les anciens choix « tous » et « SMUR » restent lus.
export function postIds(engine,engines){
 const fire=agresChoices(engines).map(e=>e.id),known=[...fire,...SMUR_POSTS,...POLICE_POSTS.map(p=>p.id)];
 const ids=engine===ANY_ENGINE?fire:engine===ANY_SMUR?SMUR_POSTS:[engine].flat().filter(id=>known.includes(id));
 return ids.length?[...ids]:fire;
}
export function loadRole(storage=globalThis.localStorage){try{const raw=JSON.parse(storage?.getItem(ROLE_KEY)||'null');return isRole(raw?.role)?{role:raw.role,engine:raw.engine||ANY_ENGINE,...(raw.scene?{scene:true}:{})}:null;}catch{return null;}}
export function saveRole(role,engine=ANY_ENGINE,storage=globalThis.localStorage,scene=false){try{storage?.setItem(ROLE_KEY,JSON.stringify({role,engine,...(scene?{scene:true}:{})}));}catch{}}
export function chooseRole(s,role,engine=ANY_ENGINE){
 if(role!=null&&!isRole(role))return false;
 // Un seul engin coché : le joueur le garde toute la garde. Les deux SMUR seuls : le médecin les tient à tour de rôle.
 if(Array.isArray(engine))engine=engine.length===2&&SMUR_POSTS.every(id=>engine.includes(id))?ANY_SMUR:engine.length===1?engine[0]:engine.length?engine:ANY_ENGINE;
 const many=Array.isArray(engine),agres=role==='agres';
 s.role=role;s.agresChoice=agres?many?MANY:engine:null;s.agresPosts=agres&&many?[...engine]:null;
 // En attente : à la caserne dès qu'un engin pompiers est armé, sinon à l'hôpital ou en patrouille.
 const idle=many?engine.some(id=>serviceOfId(id)==='pompiers')?null:engine.find(id=>serviceOfId(id)==='samu')||engine[0]:engine===ANY_ENGINE?null:engine===ANY_SMUR?'SMUR 1':engine;
 s.playerEngine=agres?idle:null;s.postTurns=null;return true;
}
// Tour de rôle entre les piquets : celui qui a servi le plus récemment passe en dernier.
export function markPost(s,id){s.postTurns={...(s.postTurns||{}),[id]:1+Math.max(0,...Object.values(s.postTurns||{}))};}
export const postTurn=(s,id)=>s.postTurns?.[id]||0;
export const nextPosts=(s,units)=>{
 const last=service=>Math.max(...units.filter(e=>serviceOf(e)===service).map(e=>postTurn(s,e.id)));
 const service=['pompiers','samu','police'].filter(id=>units.some(e=>serviceOf(e)===id)).sort((a,b)=>last(a)-last(b))[0];
 return units.filter(e=>serviceOf(e)===service).sort((a,b)=>postTurn(s,a.id)-postTurn(s,b.id));
};

// Seul le chef de salle engage les moyens : le chef de caserne reçoit ses ordres du CODIS, le chef d'agrès aussi.
export function engageRefusal(s,units){
 if(!hasRole(s))return null;
 if(s.role==='agres')return 'Le CODIS décide des départs : vous partez quand votre engin est déclenché.';
 if(s.role==='caserne')return 'Le CODIS déclenche vos engins : le chef de caserne ne décide pas des départs.';
 return null;
}
// Le chef de salle peut garder la conduite des interventions (salleScene) ou la déléguer aux chefs d'agrès IA.
export const playerRuns=(s,e)=>!hasRole(s)||s.role==='agres'&&e?.id===s.playerEngine||s.role==='salle'&&(!!s.salleScene||s.salleCall!=null&&e?.call===s.salleCall);
// Qui dirige l'intervention : le VLCG une fois arrivé sur les lieux (le chef d'agrès exécute alors ses ordres) ;
// avant son arrivée ou sans lui, le premier engin arrivé reste le référent.
export function callLead(c,engines){
 // Un VLCG déjà arrivé garde le commandement pendant qu'il change de place.
 const vlcg=engines.find(e=>e.call===c.id&&e.kind==='VLCG'&&(e.status==='scene'||e.status==='positioning'&&e.sceneSince!=null));if(vlcg)return vlcg;
 return engines.filter(e=>e.call===c.id&&e.status==='scene'&&e.kind!=='SAMU').sort((a,b)=>(a.sceneSince??Infinity)-(b.sceneSince??Infinity))[0]||null;
}
export const playerLeads=(s,c,engines)=>s.role==='agres'&&!c.hydrantRound&&callLead(c,engines)?.id===s.playerEngine;
export const playerAtCall=(s,c,engines)=>s.role==='agres'&&engines.some(e=>e.id===s.playerEngine&&e.call===c.id);
// Commandes retirées de l'interface selon le rôle : le contrôle est refait au clic pour un bouton encore affiché.
const SCENE='#move,#extinguish,[data-nozzle],[data-hydrant],[data-lance-select],[data-lance-open],[data-lance-move],[data-lance-jet],[data-lance-flow],[data-foam],[data-noria],[data-aerial-action],[data-ladder],[data-support-action],[data-lake-supply],[data-zone-light],[data-rescue],[data-placement],[data-placement-choice],[data-work]';
// Mât d'éclairage et panneau de toit : des signaux, comme les feux orange, que le chef de salle commande aussi.
const SIGNALS='[data-zone-light],[data-support-action="road-sign"]';
const DISPATCH='#return,[data-cis],[data-choose],[data-confirm],[data-departure-engage],[data-departure-edit],[data-recall],[data-captain-go],[data-abandon-incident]';
const POLICE='[data-police],[data-police-force],[data-police-signal],[data-specialist]',SMUR='[data-notify-smur],[data-orientation]';
export function roleRefusal(s,target,selected=null){
 if(!hasRole(s))return null;
 const hit=selector=>target?.closest?.(selector);
 if(hit(SCENE)&&!playerRuns(s,selected)&&!(s.role==='salle'&&hit(SIGNALS)))return s.role==='agres'?'Cet engin est commandé par son propre chef d’agrès.':'Les chefs d’agrès IA mènent cette intervention.';
 if(hit(DISPATCH)&&!handles(s,'dispatch'))return 'Le CODIS décide des engagements.';
 if(hit(POLICE)&&!handles(s,'police')&&!(selected?.kind==='POLICE'&&playerRuns(s,selected)&&hit('[data-police-signal]')))return 'La salle coordonne la police et les équipes spécialisées.';
 if(hit(SMUR)&&!handles(s,'smur'))return 'La salle gère la régulation médicale.';
 return null;
}
export const roleLabel=s=>hasRole(s)?ROLES[s.role].label:null;
const ROLE_ICONS={
 salle:'<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1zM19 19c0 2-3 2-6 2"/>',
 caserne:'<path d="M3 21V8l9-4 9 4v13M7 21v-9h10v9M7 15h10M7 18h10"/>',
 agres:'<path d="M2 17V9h11v8M13 11h4l4 3v3h-2M9 17h6M2 17h1M3 6l12-1"/><circle cx="6" cy="17.500" r="2"/><circle cx="17" cy="17.500" r="2"/>',
 '':'<path d="m12 3 9 5-9 5-9-5zM3 12.500l9 5 9-5M3 16.500l9 5 9-5"/>'
};
// Choix du poste : quatre icônes, puis la phrase et l'option du seul poste retenu (affichées par la feuille de style).
export function rolePicker(selected,engines,engine=ANY_ENGINE,scene=false){
 const posts=[...Object.entries(ROLES),['',{label:'Sans poste',short:'Tout',detail:'Je gère tout moi-même.'}]],current=isRole(selected)?selected:'';
 const card=([id,r])=>`<label class="roleCard"><input type="radio" name="playerRole" value="${id}" aria-label="${r.label} : ${r.detail}" ${current===id?'checked':''}><svg viewBox="0 0 24 24" aria-hidden="true">${ROLE_ICONS[id]}</svg>${r.short}</label>`;
 const on=postIds(engine,engines);
 const groups=Object.entries(SERVICES).map(([id,x])=>{const list=serviceEngines(id,engines);return `<div class="rolePosts" data-posts="${id}" role="group" aria-label="${x.label}"><div class="rolePostsHead"><span>${x.label}</span><button type="button" data-posts-all="${id}">${list.every(e=>on.includes(e.id))?'Aucun':'Tous'}</button></div><div class="rolePostList">${list.map(e=>`<label${e.label?` title="${e.label}"`:''}><input type="checkbox" name="playerPost" value="${e.id}" ${on.includes(e.id)?'checked':''}>${e.id}</label>`).join('')}</div></div>`;}).join('');
 return `<fieldset class="rolePicker" aria-label="Votre poste">${posts.map(card).join('')}${posts.map(([id,r])=>`<p class="roleHint" data-role-hint="${id}">${r.label} : ${r.detail[0].toLowerCase()+r.detail.slice(1)}</p>`).join('')}<div class="rolePostsAll">${groups}<p class="rolePostsError" role="alert" hidden>Choisissez au moins un engin.</p></div><div class="roleOption"><label class="roleScene"><input type="checkbox" id="roleScene" ${scene?'checked':''}> Je mène aussi les interventions</label></div></fieldset>`;
}
// Cases des piquets : « Tous / Aucun » par service, et au moins un engin pour commencer.
export const pickedPosts=root=>[...root.querySelectorAll('[name=playerPost]')].filter(x=>x.checked).map(x=>x.value);
export function wirePosts(root){
 const boxes=id=>[...root.querySelectorAll(`[data-posts="${id}"] [name=playerPost]`)],error=root.querySelector('.rolePostsError');
 const refresh=()=>{for(const b of root.querySelectorAll('[data-posts-all]'))b.textContent=boxes(b.dataset.postsAll).every(x=>x.checked)?'Aucun':'Tous';if(error&&pickedPosts(root).length)error.hidden=true;};
 for(const b of root.querySelectorAll('[data-posts-all]'))b.onclick=()=>{const list=boxes(b.dataset.postsAll),full=list.every(x=>x.checked);for(const x of list)x.checked=!full;refresh();};
 for(const x of root.querySelectorAll('[name=playerPost]'))x.onchange=refresh;
}
