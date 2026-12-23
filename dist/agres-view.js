// Poste de chef d'agrès : où se trouve le personnage et ce qu'il peut faire à chaque étape de sa mission.
import {boardingPosition} from './crew.js';
import {crewLeader} from './crew-identity.js';
import {escapeHtml} from './player-profile.js';
import {fireCapable} from './operations.js';
import {nozzleCount,nozzleLimit,protectsAccident} from './hydraulics.js';
import {rescueTruck,extricationStatus} from './extrication.js';
import {ANY_ENGINE,callLead} from './player-role.js';

const MUSTER=[-73,82],RECON_WALK=14;
// Le joueur commande son personnage à tout moment : marche, montée et descente de l'engin.
export const BOARD_RANGE=4.5;
// Portière du chef d'agrès : côté droit de la cabine (x local négatif), à l'avant de l'engin.
export function cabDoor(e){
 const p=e.model.position,yaw=e.model.rotation.y,ahead=(e.model.userData.length||6)*.28,side=1.9;
 return [p.x+Math.sin(yaw)*ahead-Math.cos(yaw)*side,p.z+Math.cos(yaw)*ahead+Math.sin(yaw)*side];
}
// L'engin ne roule pas : on peut y monter ou en descendre.
export const engineStopped=e=>!!e&&(!e.path||!!e.controlWaiting?.includes('chef d’agrès'));
// Onglet Action du personnage : monter dans l'engin ou en descendre, selon où il se trouve.
export function agresBodyBar(e,body){
 if(!body)return '';
 if(body.aboard){
  const stopped=engineStopped(e);
  return `<p>À bord${e?' de '+escapeHtml(e.id):''}</p>${act('alight','Descendre de l’engin',{primary:stopped&&body.callWaiting,disabled:!stopped,title:stopped?'Descendre par la portière du chef d’agrès':'L’engin roule : attendez l’arrêt'})}`;
 }
 const near=body.distance!=null&&body.distance<=BOARD_RANGE,where=body.distance==null?'À pied':`À pied · ${near?'à la portière':Math.round(body.distance)+' m de l’engin'}`;
 const board=e?act('board',body.boarding?'Je rejoins l’engin…':'Monter dans l’engin',{primary:!!body.engineWaiting,disabled:!engineStopped(e)&&!body.boarding,title:engineStopped(e)?'Rejoindre la portière et monter':'L’engin roule'}):'';
 // Au clavier, les flèches suffisent : le déplacement au doigt n'est proposé que sur écran tactile (CSS).
 const walk=act('walk',body.walking?'✓ Touchez la carte':'Marcher au doigt',{title:'Touchez la carte pour marcher'}).replace('class=""','class="agresTouch"');
 return `<p>${where}</p>${board}${walk}${e?'':'<small>Aucun engin pour le moment.</small>'}`;
}
export function agresPhase(e,c){
 if(!e)return 'attente';
 if(e.status==='departing')return 'montee';
 if(e.status==='enroute'||e.status==='positioning')return 'route';
 if(e.status==='scene'&&c)return 'scene';
 if(['transport','hospital','returning'].includes(e.status))return 'retour';
 return 'attente';
}
const PHASE_LABELS={attente:'En attente de déclenchement',montee:'Je monte dans l’engin',route:'En route',scene:'Sur les lieux',retour:'Retour'};
export function agresPose(e,c,minute){
 const phase=agresPhase(e,c);
 if(!e)return {visible:true,point:MUSTER};
 const p=e.model.position;
 if(phase==='montee'){
  const b=e.boarding?.[0];if(!b?.path?.length)return {visible:false};
  const fraction=(minute-e.alertAt-b.delay)/((b.duration-b.delay)||1);
  return fraction>=1?{visible:false}:{visible:true,point:boardingPosition(b,Math.max(0,fraction)).point};
 }
 if(phase==='scene'){
  const dx=c.target[0]-p.x,dz=c.target[1]-p.z,distance=Math.hypot(dx,dz)||1,walk=Math.min(distance-1,RECON_WALK)*Math.max(0,Math.min(1,c.reconComplete?1:c.reconProgress||0));
  return {visible:true,point:[p.x+2.4+dx/distance*Math.max(0,walk),p.z+dz/distance*Math.max(0,walk)]};
 }
 if(phase==='attente')return {visible:true,point:[p.x+3,p.z+3]};
 return {visible:false};
}
// Le joueur incarne le chef d'agrès de l'engin : son nom n'est connu qu'une fois l'équipage constitué.
export function agresLabel(s,e){const chief=e&&crewLeader(e,s);return chief?`${chief.grade} ${chief.name}`:'Chef d’agrès';}
const step=(done,label,body='',current=false)=>`<li class="${done?'done':current?'current':''}"><b><i aria-hidden="true">${done?'✓':''}</i>${label}</b>${body}</li>`;
const act=(action,label,{primary=false,disabled=false,title=''}={})=>`<button class="${primary?'agresPrimary':''}" data-agres="${action}" ${disabled?'disabled':''} ${title?`title="${escapeHtml(title)}"`:''}>${label}</button>`;
function roadSteps(e,c,lanes){
 const on=nozzleCount(e)>0,short=!on&&nozzleLimit(e)<1,r=c.extrication,ready=on&&e.hoses?.[0]?.progress>=1;
 const protect=step(on,'Protection incendie',`${on?`<small>${ready?'Lance en attente près des véhicules':'Lance en cours d’établissement'}</small>${lanes?`<div class="agresLanes">${lanes}</div>`:''}`:''}<div class="agresActions">${act('protect',on?'Replier la lance':'Établir une lance',{primary:!on,disabled:short,title:short?'Pas de binôme disponible pour le moment':on?'':'Une lance prête en cas de départ de feu'})}</div>`,!on);
 if(!r||!rescueTruck(e))return protect;
 const wait=!r.done&&!r.ordered;
 return protect+step(r.done,'Désincarcération',wait?`<small>Une victime est coincée</small><div class="agresActions">${act('extricate','Lancer la désincarcération',{primary:true})}</div>`:`<small>${escapeHtml(extricationStatus(c))}</small>`,!r.done);
}
// Panneau unique du chef d'agrès : en-tête (engin et phase), fiche de l'intervention, étapes, puis actions.
// options.next : état du bouton « Prochain départ » ; options.callCard : fiche détaillée préparée par la scène.
function agresScreen(s,e,c,engines,options={}){
 const phase=agresPhase(e,c),name=e?.id||(s.agresChoice===ANY_ENGINE?'Prochain engin déclenché':s.agresChoice);
 const head=`<div class="agresHead"><div class="agresHeadTop"><span class="agresEyebrow">Chef d’agrès</span><span class="agresPhase phase-${phase}">${PHASE_LABELS[phase]}</span></div><b class="agresEngine">${escapeHtml(name)}</b></div>`;
 const card=c?(options.callCard||`<section class="agresCall"><div class="agresCallTitle"><span class="incidentIdentifier">I${String(c.id).padStart(2,'0')}</span><b>${escapeHtml(c.name||'')}</b>${c.playerReinforced?'<span class="reinforceBadge" title="Renfort demandé">R</span>':''}</div></section>`):'';
 const tools=e&&c&&['route','retour'].includes(phase)?`<div class="agresTools">${act('driver','🚒 Vue cabine (V)',{primary:true,title:'Siège du chef d’agrès : écran, GPS et commandes ; volant au choix'})}</div>`:'';
 if(phase==='attente'||!c){
  const n=options.next||{};
  return head+`<section class="agresWait"><p>Le CODIS déclenche votre engin : le bipeur sonne au départ.</p>${act('next','☎ » Prochain départ',{primary:true,disabled:!!n.blocked,title:n.blocked||'Le prochain appel pour votre engin arrive tout de suite'})}${n.blocked?`<small>${escapeHtml(n.blocked)}</small>`:''}</section>`;
 }
 if(phase!=='scene')return head+card+tools;
 const lead=callLead(c,engines),leads=!lead||lead.id===e.id;
 const orders=!leads?`<p class="agresLead">${lead.kind==='VLCG'?'Le VLCG dirige l’intervention : vous exécutez ses ordres.':`${escapeHtml(lead.id)} est référent de l’intervention : vous exécutez ses ordres.`}</p>`:(lead?'<p class="agresLead">Vous êtes le référent : vous dirigez l’intervention.</p>':'');
 const fire=e.capacity&&fireCapable(e,c)&&!c.fireContained&&c.reconComplete,started=c.reconLaunched||c.reconComplete||c.reconProgress>0;
 const lanes=(e.hoses||[]).filter(x=>x.index<nozzleCount(e)).map(x=>`<button class="agresLane" data-agres-lance="${x.index}" title="Régler le binôme ${x.index+1} : débit, jet, position, ouverture">Binôme ${x.index+1}<span>${x.flow} L/min ›</span></button>`).join('');
 const vsav=options.vsav?options.vsav.map(s=>step(s.done,s.title,s.await?`<div class="agresActions"><button class="agresPrimary" data-agres="vsav:${s.key}">${escapeHtml(s.button)}</button></div>`:'',s.await)).join(''):'';
 const lances=fire?`<div class="agresActions agresCounter"><button data-agres="lance-" ${nozzleCount(e)?'':'disabled'} aria-label="Retirer un binôme">−</button><span>${nozzleCount(e)} / ${nozzleLimit(e)} binômes</span><button data-agres="lance+" ${nozzleCount(e)<nozzleLimit(e)?'':'disabled'} aria-label="Engager un binôme">+</button></div>${lanes?`<div class="agresLanes">${lanes}</div>`:''}<div class="agresActions">${act('hydrant',e.hydrant?'Replier l’alimentation':'Alimenter sur poteau')}</div>`:`<small>${c.reconComplete?(c.victimCount?'L’équipage prend les victimes en charge.':'Aucune lance nécessaire.'):'Après la reconnaissance.'}</small>`;
 const recon=step(c.reconComplete,'Reconnaissance',started?(c.reconComplete?'':`<small>${Math.round((c.reconProgress||0)*100)} %</small>`):`<div class="agresActions">${act('recon','Partir en reconnaissance',{primary:true})}</div>`,!c.reconComplete);
 const bilan=step(c.bilanSent,'Bilan à la salle',c.reconComplete&&!c.bilanSent?`<div class="agresActions">${act('bilan','Transmettre le bilan',{primary:true})}</div>`:'',c.reconComplete&&!c.bilanSent);
 const access=c.accessClosed&&c.reconComplete?step(!c.accessClosed,'Accès fermé',c.accessTask?'<small>Ouverture en cours</small>':`<div class="agresActions">${act('access','Ouvrir la porte',{primary:true})}</div>`,true):'';
 // FPT sur accident : protection incendie, puis désincarcération si une victime est coincée.
 const road=protectsAccident(e,c)&&c.reconComplete&&c.siteCompletedAt==null?roadSteps(e,c,lanes):'';
 return head+card+orders+`<ol class="agresSteps">${leads?recon+(c.prevention?'':bilan):''}${access}${vsav||road||step(nozzleCount(e)>0||!fire&&c.reconComplete,'Binômes',lances,fire&&!nozzleCount(e))}</ol>`+tools;
}

// Tablette du chef d'agrès : barre d'application, écran, onglets (intervention, ticket, bilan, moyens).
const TABS=[['actions','◉','Intervention'],['ticket','▤','Ticket'],['bilan','✚','Bilan'],['moyens','⛟','Moyens']];
export function agresPanel(s,e,c,engines,options={}){
 const tab=c&&options.tabs?.[options.tab]?options.tab:'actions';
 let screen=agresScreen(s,e,c,engines,options);
 const cut=screen.indexOf('</b></div>')+10,head=screen.slice(0,cut);
 if(tab!=='actions')screen=head+options.tabs[tab];
 const bar=`<div class="tabletBar"><span>TABLETTE CA · SDIS 41</span><span>${e?`<b class="tabletTag">${escapeHtml(e.id)}</b>`:''}${options.clock?` ${escapeHtml(options.clock)}`:''}</span></div>`;
 const nav=c?`<nav class="tabletTabs" aria-label="Onglets de la tablette">${TABS.map(([id,icon,label])=>`<button data-agres-tab="${id}" aria-pressed="${id===tab}"><i aria-hidden="true">${icon}</i>${label}</button>`).join('')}</nav>`:'';
 return bar+nav+`<div class="tabletScreen">${screen}</div>`;
}

// Gestes courants de l'engin : notés dans la main courante, jamais proposés à la radio.
// La salle attend les départs, arrivées, bilans, victimes, renforts et fins d'intervention.
const ROUTINE_RADIO=/^(Établissement |Lance sur nacelle établie|Position atteinte|Rejoignons la position|Placement demandé|Mousse coupée|Ventilation |Escortons |Protection incendie de l’accident|Lance de protection)/;
export const routineRadio=message=>ROUTINE_RADIO.test(message);
// Mon personnage : quatre onglets repliables (action, tenue, bip, radio), à gauche du panneau de commande.
export const AGRES_OUTFITS={station:'Caserne',sport:'Sport',ceremony:'Cérémonie',sap:'Secours',road:'Secours routier',fire:'Feu',fireAri:'Feu + ARI',forest:'Forêt',water:'Eau',ropes:'Cordes',chemical:'Chimique',wasps:'Guêpes'};
// Tenue mise d'office : celle de l'engin au départ, la tenue de caserne en attendant.
export function agresOutfit(e){
 if(!e||e.status==='ready')return 'station';
 if(!e.firstAid&&['VSAV','VLI'].includes(e.kind))return 'sap';
 return e.kind==='CCF'?'forest':e.kind==='VPL'?'water':'fire';
}
export function agresKit({tab='',engine=null,person=null,outfit='station',vest=false,pages=[],status=null,radio=[],reinforce=false,clock=String}={}){
 const waiting=(status?1:0)+radio.length;
 const button=(id,label)=>`<button type="button" data-kit-tab="${id}" aria-expanded="${id===tab}">${label}</button>`;
 // L'engin attend son chef pour partir, ou il est arrivé : l'onglet Action le signale.
 const called=!!(person?.engineWaiting||person?.aboard&&person.callWaiting);
 let body='';
 if(tab==='action')body=`<div class="kitAction">${agresBodyBar(engine,person)}</div>`;
 if(tab==='outfit')body=`<div class="kitGrid">${Object.entries(AGRES_OUTFITS).map(([id,label])=>`<button type="button" data-kit-outfit="${id}" aria-pressed="${id===outfit}">${label}</button>`).join('')}<button type="button" class="kitWide" data-kit-vest aria-pressed="${!!vest}">Gilet haute visibilité</button></div>`;
 if(tab==='pager'){const [last]=pages;body=last?`<div class="kitPager"><b>${clock(last.at)} ${escapeHtml(last.engine)}</b><span>${escapeHtml(last.detail)}</span></div>`:'<small>Aucun déclenchement depuis votre prise de poste.</small>';}
 // Tous les messages en attente, empilés du plus ancien au plus récent, chacun avec son bouton.
 if(tab==='radio'){
  const row=(text,send)=>`<li><span>${text}</span><button type="button" class="kitSend" data-kit-send="${send}">Transmettre</button></li>`;
  body=waiting?`<ul class="kitStack">${status?row(`Statut · ${escapeHtml(status.label)}`,'status'):''}${radio.map((m,i)=>row(escapeHtml(m.message),`radio:${i}`)).join('')}</ul>`:'<small>Aucun message à transmettre.</small>';
 }
 if(tab==='radio'&&reinforce)body+='<button type="button" class="kitAsk" data-kit-reinforce title="Engins, SMUR ou police, par radio au CODIS">Demander un renfort</button>';
 return (body?`<div class="kitBody">${body}</div>`:'')+`<div class="kitTabs">${button('action',`Action${called?'<i class="kitCount" aria-label="votre engin vous attend">!</i>':''}`)}${button('outfit','Tenue')}${button('pager','Bip')}${button('radio',`Radio${waiting?`<i class="kitCount" aria-label="${waiting} message${waiting>1?'s':''} à transmettre">${waiting}</i>`:''}`)}</div>`;
}
