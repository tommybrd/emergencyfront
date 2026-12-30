// Poste de chef d'agrès : où se trouve le personnage et ce qu'il peut faire à chaque étape de sa mission.
import {boardingPosition} from './crew.js';
import {crewLeader} from './crew-identity.js';
import {escapeHtml} from './player-profile.js';
import {fireCapable,accessOpener} from './operations.js';
import {canRoadRefill,roadRefillStatus} from './road-refill.js';
import {radioTitle} from './radio-titles.js';
import {situationWithMeans} from './command.js';
import {givesBilan,samuSent,samuBilan,codisBilan} from './vsav-bilan.js';
import {nozzleAllowed,nozzleCount,nozzleLimit,protectsAccident} from './hydraulics.js';
import {rescueTruck,extricationStatus} from './extrication.js';
import {ANY_ENGINE,ANY_SMUR,callLead,manyPosts} from './player-role.js';
import {SERVICES,serviceOf,serviceWords} from './services.js';
import {smurOrders,smurSteps} from './smur-post.js';
import {surveillanceEnd} from './surveillance.js';
import {policeOrders,policeSteps} from './police-post.js';

const MUSTER=[-73,82],RECON_WALK=14;
// Le joueur commande son personnage à tout moment : marche, montée et descente de l'engin.
export const BOARD_RANGE=4.5;
// Portière du chef d'agrès : côté droit de la cabine (x local négatif), à l'avant de l'engin.
export function cabDoor(e){
 const p=e.model.position,yaw=e.model.rotation.y,ahead=(e.model.userData.length||6)*.28,side=1.9;
 return [p.x+Math.sin(yaw)*ahead-Math.cos(yaw)*side,p.z+Math.cos(yaw)*ahead+Math.sin(yaw)*side];
}
// L'engin ne roule pas : on peut y monter ou en descendre.
export const engineStopped=e=>!!e&&(!e.path||!!e.controlWaiting?.includes('à bord'));
// Onglet Action du personnage : monter dans l'engin ou en descendre, selon où il se trouve.
export function agresBodyBar(e,body){
 if(!body)return '';
 if(body.aboard){
  const stopped=engineStopped(e),pad=(key,sign,label)=>`<button type="button" data-drive="${key}" aria-label="${label}">${sign}</button>`;
  if(body.parking)return `<p>Flèches ↑ ↓ pour avancer et reculer, ← → pour tourner.</p><div class="drivePad agresTouch">${pad('ArrowLeft','←','Tourner à gauche')}${pad('ArrowUp','↑','Avancer')}${pad('ArrowDown','↓','Reculer')}${pad('ArrowRight','→','Tourner à droite')}</div>${act('park','Se garer ici',{primary:true,title:'Garder cette place'})}`;
  const park=body.canPark?act('park','Déplacer l’engin',{disabled:!!body.parkError,title:body.parkError||'Garer l’engin où vous voulez avec les flèches'}):'';
  return `<p>À bord${e?' de '+escapeHtml(e.id):''}</p>${act('alight','Descendre de l’engin',{primary:stopped&&body.callWaiting,disabled:!stopped,title:stopped?'Descendre du véhicule':'L’engin roule : attendez l’arrêt'})}${park}`;
 }
 const near=body.distance!=null&&body.distance<=BOARD_RANGE,where=body.distance==null?'À pied':`À pied · ${near?'à la portière':Math.round(body.distance)+' m de l’engin'}`;
 const board=e?act('board',body.boarding?'Je rejoins l’engin…':'Monter dans l’engin',{primary:!!body.engineWaiting,disabled:!engineStopped(e)&&!body.boarding,title:engineStopped(e)?'Rejoindre la portière et monter':'L’engin roule'}):'';
 // Au clavier, les flèches suffisent : le déplacement au doigt n'est proposé que sur écran tactile (CSS).
 const walk=act('walk',body.walking?'✓ Touchez la carte':'Marcher au doigt',{title:'Touchez la carte pour marcher'}).replace('class=""','class="agresTouch"');
 return `<p>${where}</p>${board}${walk}${e?'':'<small>Aucun engin pour le moment.</small>'}`;
}
export function agresPhase(e,c){
 if(!e)return 'attente';
 if(e.refillRun)return 'retour';
 if(e.status==='departing')return 'montee';
 if(e.status==='enroute'||e.status==='positioning')return 'route';
 if(e.status==='scene'&&c)return 'scene';
 if(['transport','hospital','returning','awaitingEscortDeparture'].includes(e.status))return 'retour';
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
export function agresLabel(s,e){const chief=e&&crewLeader(e,s);return chief?`${chief.grade} ${chief.name}`:serviceWords(e).post;}
const step=(done,label,body='',current=false)=>`<li class="${done?'done':current?'current':''}"><b><i aria-hidden="true">${done?'✓':''}</i>${label}</b>${body}</li>`;
const act=(action,label,{primary=false,disabled=false,title=''}={})=>`<button class="${primary?'agresPrimary':''}" data-agres="${action}" ${disabled?'disabled':''} ${title?`title="${escapeHtml(title)}"`:''}>${label}</button>`;
// Déroulé d'un accident : la tablette montre l'avancement, les ordres se donnent dans l'onglet Action.
function roadSteps(e,c){
 const on=nozzleCount(e)>0,r=c.extrication,ready=on&&e.hoses?.[0]?.progress>=1;
 const protect=step(on,'Protection incendie',on?`<small>${ready?'Lance en attente près des véhicules':'Lance en cours d’établissement'}</small>`:'',!on);
 if(!r||!rescueTruck(e))return protect;
 return protect+step(r.done,'Désincarcération',`<small>${!r.done&&!r.ordered?'Une victime est coincée':escapeHtml(extricationStatus(c))}</small>`,!r.done);
}
const leadsCall=(e,c,engines)=>{const lead=callLead(c,engines);return !lead||lead.id===e.id;};
const fightsFire=(e,c)=>!!(e.capacity&&fireCapable(e,c)&&!c.fireContained&&c.reconComplete);
const roadWork=(e,c)=>protectsAccident(e,c)&&c.reconComplete&&c.siteCompletedAt==null;
// Ordres du chef d'agrès sur les lieux : les gestes dans l'onglet Action, ce qui se dit (reports) sur sa radio.
// due : un ordre attend sa décision, l'onglet le signale.
// Au retour, citerne entamée : aller faire le plein au poteau (l'engin reste disponible).
export function refillOrder(e){
 const running=e?.refillRun;if(!running&&!canRoadRefill(e))return null;
 const level=Math.floor(100*e.water/e.capacity);
 return {due:false,html:`<div class="kitOrders">${running?`<p>${roadRefillStatus(e)}</p>${running.phase==='pack'?'':act('refill','Arrêter le plein',{title:'Reprendre le retour vers le CIS'})}`:act('refill',`Remplir la citerne · ${level} %`,{primary:true,title:'Plein au poteau le plus proche, vous restez disponible'})}</div>`};
}
export function sceneOrders(e,c,engines,vsav=null){
 const orders=[],reports=[];let due=false;
 if(agresPhase(e,c)!=='scene')return {html:'',due,reports};
 const order=(action,label,options={})=>{orders.push(act(action,label,options));if(options.primary&&!options.disabled)due=true;};
 const give=(service,o)=>{if(o.say)reports.push({key:`${service}:${o.key}`,title:o.label,text:o.say,optional:!o.primary});else order(`${service}:${o.key}`,escapeHtml(o.label),o);};
 const result=()=>({html:orders.length?`<div class="kitOrders">${orders.join('')}</div>`:'',due,reports});
 if(serviceOf(e)==='samu'){for(const o of smurOrders(e,c,engines))give('smur',o);return result();}
 if(serviceOf(e)==='police'){for(const o of policeOrders(e,c,{bac:!!c.policeForces?.BAC}))give('police',o);return result();}
 const count=nozzleCount(e),limit=nozzleLimit(e);
 const samu=givesBilan(e,c)&&!samuSent(e,c)&&c.reconComplete?samuBilan(e,c):null;
 if(samu)reports.push({key:'samu',title:'Bilan au SAMU',text:samu});
 if(leadsCall(e,c,engines)){
  if(!c.reconComplete&&!c.reconLaunched&&!(c.reconProgress>0))order('recon','Partir en reconnaissance',{primary:true});
  if(c.reconComplete&&!c.bilanSent&&!c.prevention&&!samu)reports.push(givesBilan(e,c)?{key:'bilan',title:'Bilan au CODIS',text:codisBilan(e,c,engines).message}:{key:'bilan',title:'Bilan',text:situationWithMeans(c,engines).message});
 }
 // Dispositif prévisionnel : sans victime à prendre en charge, le chef d'agrès peut rentrer avant la fin.
 if(c.surveillance&&!c.surveillance.ended)order('leave','Quitter le dispositif · rentrer au CIS',{title:`Fin prévue à ${surveillanceEnd(c)}`});
 if(c.accessClosed&&c.reconComplete&&!c.accessTask){
  const opener=accessOpener(e,c,engines);
  order('access',!opener?'Porte fermée · engin d’ouverture attendu':opener===e?'Ouvrir la porte':`Faire ouvrir la porte par ${escapeHtml(opener.id)}`,{primary:true,disabled:!opener,title:opener?'':'Il faut un VTU, un FPT ou un VSR sur place : demandez-le dans l’onglet Radio'});
 }
 const next=vsav?.find(x=>x.await);if(next)order(`vsav:${next.key}`,escapeHtml(next.button),{primary:true});
 const road=!vsav&&roadWork(e,c),fire=!vsav&&!road&&(fightsFire(e,c)||e.capacity>0&&count>0);
 if(road){
  const r=c.extrication,short=!count&&limit<1;
  if(r&&rescueTruck(e)&&!r.done&&!r.ordered)order('extricate','Lancer la désincarcération',{primary:true});
  order('protect',count?'Replier la lance':'Établir une lance',{primary:!count,disabled:short,title:short?'Pas de binôme disponible pour le moment':count?'':'Une lance prête en cas de départ de feu'});
 }
 if(fire){
  const blocked=e.noria?'Noria en cours':e.tacticalPlacement==='Aspiration au lac'?'Engin en aspiration au lac':count>=limit||!nozzleAllowed(e,'lance',count+1)?'Pas de binôme disponible pour le moment':'';
  order('lance+','Établir une lance',{primary:!count,disabled:!!blocked,title:blocked||`${count} / ${limit} binômes engagés`});
  if(count)order('lance-','Replier une lance');
 }
 if(road||fire)for(const x of e.hoses||[])if(x.index<count)orders.push(`<button class="agresLane" data-agres-lance="${x.index}" title="Régler le binôme ${x.index+1} : débit, jet, position, ouverture">Binôme ${x.index+1}<span>${x.flow} L/min ›</span></button>`);
 if(fire){order('hydrant',e.hydrant?'Replier l’alimentation':'Alimenter sur poteau');}
 return result();
}
// Panneau unique du chef d'agrès : en-tête (engin et phase), fiche de l'intervention, puis étapes.
// options.next : état du bouton « Prochain départ » ; options.callCard : fiche détaillée préparée par la scène.
function agresScreen(s,e,c,engines,options={}){
 const phase=agresPhase(e,c),words=serviceWords(e),many=phase==='attente'||!c&&e?.kind==='POLICE'?manyPosts(s):null,name=many?`${many.length} piquets armés`:s.agresChoice===ANY_SMUR&&phase==='attente'?'SMUR 1 et 2':e?.id||(s.agresChoice===ANY_ENGINE?'Prochain engin déclenché':s.agresChoice);
 const head=`<div class="agresHead"><div class="agresHeadTop"><span class="agresEyebrow">${words.post}</span><span class="agresPhase phase-${phase}">${phase==='attente'&&words.waiting||PHASE_LABELS[phase]}</span></div><b class="agresEngine">${escapeHtml(name)}</b></div>`;
 const card=c?(options.callCard||`<section class="agresCall"><div class="agresCallTitle"><span class="incidentIdentifier">I${String(c.id).padStart(2,'0')}</span><b>${escapeHtml(c.name||'')}</b>${c.playerReinforced?'<span class="reinforceBadge" title="Renfort demandé">R</span>':''}</div></section>`):'';
 if(phase==='attente'||!c){
  const n=options.next||{};
  return head+`<section class="agresWait"><p>${e?.onRound&&e.call!=null?'Tournée poteaux en cours : vous restez disponible.':many?'Le premier engin déclenché vous bipe.':words.wait}</p>${many?`<div class="postTags">${many.map(id=>`<span${id===e?.id?' class="on"':''}>${escapeHtml(id)}</span>`).join('')}</div>`:''}${act('next','☎ » Prochain départ',{primary:true,disabled:!!n.blocked,title:n.blocked||'L’heure défile jusqu’au prochain appel pour votre engin'})}${n.blocked?`<small>${escapeHtml(n.blocked)}</small>`:''}</section>`;
 }
 if(phase!=='scene')return head+card;
 if(serviceOf(e)!=='pompiers')return head+card+`<ol class="agresSteps">${(serviceOf(e)==='samu'?smurSteps(e,c,engines):policeSteps(e,c,s.minute)).map(x=>step(x.done,x.title,x.body?`<small>${x.body}</small>`:'',x.current)).join('')}</ol>`;
 const lead=callLead(c,engines),leads=!lead||lead.id===e.id;
 const orders=!leads?`<p class="agresLead">${lead.kind==='VLCG'?'Le VLCG dirige l’intervention : vous exécutez ses ordres.':`${escapeHtml(lead.id)} est référent de l’intervention : vous exécutez ses ordres.`}</p>`:(lead?'<p class="agresLead">Vous êtes le référent : vous dirigez l’intervention.</p>':'');
 const fire=fightsFire(e,c),count=nozzleCount(e),started=c.reconLaunched||c.reconComplete||c.reconProgress>0;
 const vsav=options.vsav?options.vsav.map(x=>step(x.done,x.title,'',x.await)).join(''):'';
 const crews=`<small>${fire?`${count} / ${nozzleLimit(e)} binômes engagés`:c.surveillance?`Surveillance jusqu’à ${surveillanceEnd(c)}, aucune victime pour le moment.`:c.reconComplete?(c.victimCount?'L’équipage prend les victimes en charge.':'Aucune lance nécessaire.'):'Après la reconnaissance.'}</small>`;
 const recon=step(c.reconComplete,'Reconnaissance',started&&!c.reconComplete?`<small>${Math.round((c.reconProgress||0)*100)} %</small>`:'',!c.reconComplete);
 const medical=givesBilan(e,c),samu=medical?step(samuSent(e,c),'Bilan au SAMU','',c.reconComplete&&!samuSent(e,c)):'',bilan=step(c.bilanSent,medical?'Bilan au CODIS':'Bilan à la salle','',c.reconComplete&&!c.bilanSent&&(!medical||samuSent(e,c)));
 const access=c.accessClosed&&c.reconComplete?step(false,'Accès fermé',`<small>${c.accessTask?'Ouverture en cours':accessOpener(e,c,engines)?'À faire ouvrir : onglet Action':'VTU, FPT ou VSR nécessaire : renfort par la radio'}</small>`,true):'';
 // FPT sur accident : protection incendie, puis désincarcération si une victime est coincée.
 const road=roadWork(e,c)?roadSteps(e,c):'';
 return head+card+orders+`<ol class="agresSteps">${leads?recon:''}${samu}${leads&&!c.prevention?bilan:''}${access}${vsav||road||step(count>0||!fire&&c.reconComplete,'Binômes',crews,fire&&!count)}</ol>`;
}

// Tablette du chef d'agrès : barre d'application, écran, onglets (intervention, ticket, bilan, moyens).
const TABS=[['actions','◉','Intervention'],['ticket','▤','Ticket'],['bilan','✚','Bilan'],['moyens','⛟','Moyens']];
export function agresPanel(s,e,c,engines,options={}){
 const tab=c&&options.tabs?.[options.tab]?options.tab:'actions';
 let screen=agresScreen(s,e,c,engines,options);
 const cut=screen.indexOf('</b></div>')+10,head=screen.slice(0,cut);
 if(tab!=='actions')screen=head+options.tabs[tab];
 const bar=`<div class="tabletBar"><span>${serviceWords(e).tablet}</span><span>${e&&!(s.agresChoice===ANY_SMUR&&!c)?`<b class="tabletTag">${escapeHtml(e.id)}</b>`:''}${options.clock?` ${escapeHtml(options.clock)}`:''}</span></div>`;
 const nav=c?`<nav class="tabletTabs" aria-label="Onglets de la tablette">${TABS.map(([id,icon,label])=>`<button data-agres-tab="${id}" aria-pressed="${id===tab}"><i aria-hidden="true">${icon}</i>${label}</button>`).join('')}</nav>`:'';
 return bar+nav+`<div class="tabletScreen">${screen}</div>`;
}

// Gestes courants de l'engin : notés dans la main courante, jamais proposés à la radio.
// La salle attend les départs, arrivées, bilans, victimes, renforts et fins d'intervention.
const ROUTINE_RADIO=/^(Établissement |Lance sur nacelle établie|Position atteinte|Rejoignons la position|Placement demandé|Mousse coupée|Ventilation |Escortons |Protection incendie de l’accident|Lance de protection)/;
export const routineRadio=message=>ROUTINE_RADIO.test(message);
// Mon personnage : quatre onglets repliables (action, tenue, bip, radio), juste au-dessus du panneau de commande.
export const AGRES_OUTFITS=SERVICES.pompiers.outfits;
// Tenue de base : l'uniforme du SAMU ou de la police, sinon la tenue de caserne. Le départ d'un engin n'en impose aucune, le joueur choisit.
export function agresOutfit(e){
 if(serviceOf(e)==='samu')return 'smur';
 if(serviceOf(e)==='police')return e.force==='BAC'?'bac':e.force==='GN'?'gendarme':'police';
 return 'station';
}
// Messages en attente : le statut, puis bilans et demandes (reports) qui restent à faire, puis les autres du plus ancien au plus récent ; key désigne l'envoi correspondant.
export const radioQueue=({status=null,radio=[],reports=[]}={})=>[...(status?[{key:'status',title:status.label,text:`Statut : ${status.label}`}]:[]),...reports.map(r=>({...r,kept:true})),...radio.map((m,i)=>({key:`radio:${i}`,title:radioTitle(m.message),text:m.message}))];
// Radio portative : l'écran empile les titres des messages (texte complet au survol et à l'émission), la touche de côté transmet celui qui est choisi, la croix l'écarte.
// air : émission (« tx ») puis accusé de réception (« rx ») en cours.
export function agresHandset({status=null,radio=[],reports=[],pick=0,air=null,busy=false,engine=null}={}){
 const words=serviceWords(engine),queue=radioQueue({status,radio,reports}),chosen=Math.min(pick,queue.length-1),sending=air?.phase==='tx';
 const state=sending?'Émission':air?'Réception':busy?'Ondes occupées':queue.length?`${queue.length} en attente`:'Veille';
 const screen=sending?`<div class="radioAir"><span class="radioBars" aria-hidden="true">${'<i></i>'.repeat(7)}</span><p>«&nbsp;${escapeHtml(air.text)}&nbsp;»</p></div>`:air?`<div class="radioAir"><p>${words.ack}</p></div>`:queue.length?queue.map((m,i)=>`<div class="radioRow"><button type="button" class="radioLine" data-kit-pick="${i}" aria-pressed="${i===chosen}" title="${escapeHtml(m.text)}"><span>${escapeHtml(m.title)}</span></button>${m.kept?'':`<button type="button" class="radioDrop" data-kit-drop="${i}" title="Supprimer sans transmettre" aria-label="Supprimer sans transmettre : ${escapeHtml(m.text)}">×</button>`}</div>`).join(''):'<div class="radioAir"><p>Rien à transmettre</p></div>';
 return `<div class="radioSet${sending?' onAir':''}"><button type="button" class="radioTalk" data-kit-talk ${queue.length&&!air&&!busy?'':'disabled'} title="${busy&&!air?'Quelqu’un parle : attendez que les ondes soient libres':'Transmettre le message choisi'}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-3 0h6"/></svg>${sending?'Émission':'Parler'}</button><div class="radioScreen"><div class="radioTop"><span>${words.central}</span><span role="status">${state}</span></div><div class="radioLines">${screen}</div></div></div>`;
}
export function agresKit({tab='',engine=null,person=null,outfit='station',vest=false,pages=[],status=null,radio=[],reinforce=false,orders=null,pick=0,air=null,busy=false,alert=null,clock=String}={}){
 const reports=orders?.reports||[],waiting=(status?1:0)+radio.length+reports.filter(r=>!r.optional).length;
 const button=(id,label)=>`<button type="button" data-kit-tab="${id}" aria-expanded="${id===tab}">${label}</button>`;
 // L'engin attend son chef, il est arrivé, ou un ordre est à donner : l'onglet Action le signale.
 const called=!!(person?.engineWaiting||person?.aboard&&person.callWaiting);
 let body='';
 if(tab==='action')body=`<div class="kitAction">${orders?.html||''}${agresBodyBar(engine,person)}</div>`;
 if(tab==='outfit')body=`<div class="kitGrid">${Object.entries(serviceWords(engine).outfits).map(([id,label])=>`<button type="button" data-kit-outfit="${id}" aria-pressed="${id===outfit}">${label}</button>`).join('')}<button type="button" class="kitWide" data-kit-vest aria-pressed="${!!vest}">Gilet haute visibilité</button></div>`;
 if(tab==='pager'){const [last]=pages;body=last?`<div class="kitPager${alert?' ringing':''}"${alert?' role="alert"':''}><b>${clock(last.at)} ${escapeHtml(last.engine)}</b><span>${escapeHtml(last.detail)}</span></div>${alert?`<button type="button" class="kitGo" data-kit-go title="${alert.aboard?'Couper le bip':'Couper le bip et rejoindre l’engin'}">Acquitter</button>`:''}`:'<div class="kitPager"><span>Aucun message</span></div>';}
 if(tab==='radio')body=agresHandset({status,radio,reports,pick,air,busy,engine})+(reinforce?'<button type="button" class="kitAsk" data-kit-reinforce title="Engins, SMUR ou police, par radio">Demander un renfort</button>':'');
 return (body?`<div class="kitBody">${body}</div>`:'')+`<div class="kitTabs">${button('action',`Action${called||orders?.due?`<i class="kitCount" aria-label="${called?'votre engin vous attend':'un ordre à donner'}">!</i>`:''}`)}${button('outfit','Tenue')}${button('pager','Bip')}${button('radio',`Radio${waiting?`<i class="kitCount" aria-label="${waiting} message${waiting>1?'s':''} à transmettre">${waiting}</i>`:''}`)}</div>`;
}
