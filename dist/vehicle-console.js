import {rescueTruck} from './extrication.js';
import {firstAidFire} from './operations.js';
import {placementError,tacticalKinds} from './tactical-placement.js';
import {pumpCapacity} from './hydraulics.js';
import {foamError} from './foam.js';
import {escapeHtml} from './player-profile.js';
import {AMBER_PATTERNS,amberDefault} from './signalling.js';
import {nozzleAllowed,nozzleLimit,nozzleCount,lanceFlows,lanceLabel,JETS,LANCE_REACH,equipmentStatus} from './hydraulics.js';
import {aerialActionError,aerialBusy,aerialStatus,aerialReturnError} from './aerial-operations.js';
import {canManualRecovery} from './traffic-recovery.js';

const symbols={radio:'<rect x="7" y="10" width="18" height="20" rx="2"/><path d="M11 10V2m0 14h10M11 21h10m-10 4h6M21 3q7 0 7 7"/>',noria:'<path d="M6 10h20l-5-5m5 5-5 5M26 22H6l5 5m-5-5 5-5"/>',
 lake:'<path d="M3 24q4-4 8 0t8 0t8 0M3 29q4-4 8 0t8 0t8 0M7 20V8h13v12m-4 0h8m-6-4h4"/>',
 foam:'<path d="m4 24 7-7m-2-3 5-5 6 6-5 5zM20 7l7-3m-4 7 7-1"/><circle cx="24" cy="21" r="3"/><circle cx="29" cy="25" r="2"/><circle cx="18" cy="25" r="2"/>',
 beacon:'<path d="M9 24V14a7 7 0 0 1 14 0v10M6 25h20M16 2v3M3 10l4 2m19 0 4-2M6 4l3 4m14 0 3-4"/>',
 horn:'<path d="M4 13h6l10-6v16l-10-6H4zM24 10q6 5 0 10M28 7q8 8 0 16"/>',
 pedal:'<path d="M4 10h5l8-5v14l-8-5H4zM21 7q6 5 0 10M13 25h16l-3-4H16zM21 26v2"/>',
 amber:'<rect x="3" y="11" width="28" height="11" rx="2"/><path d="M8 13v7m6-7v7m6-7v7m6-7v7M7 6V3m10 3V1m10 5V3"/>',
 roadSign:'<rect x="3" y="3" width="28" height="20" rx="2"/><path d="m8 7 18 12M26 7 8 19M10 27h14M17 23v4"/>',
 mast:'<path d="M16 27V9m-4 18h8M8 6h17v6H8zM16 1v2M3 4l3 2m22 0 3-2M3 16l3-2m22 0 3 2"/>',
 flood:'<path d="M6 11h9v9H6zM10 20v6H4m14-14 11-5m-11 9h13m-13 4 11 5"/>',
 ladder:'<path d="m5 22 21-17m-18 20L29 8M9 19l4 4m0-8 4 4m0-8 4 4m0-8 4 4M4 26h25M26 5h5v6"/>',
 aerialNozzle:'<path d="M4 27 18 14m-9 13 14-13M7 22l4 4m0-8 4 4m0-8 4 4M19 13V8h10v7H19m3-7V5h4m2-3 4-1m-3 4 4 1"/>',
 stretcher:'<path d="M4 18h26M7 16v-4h19v4M11 12V9h9l4 3M8 18v7m18-7v7M3 5l4-3 4 3M7 2v7M27 21v7m-4-3 4 3 4-3"/>',
 hydrant:'<path d="M10 25V11h13v14M7 25h19M9 11V7h15v4M13 7V4h7v3M6 13h4m13 0h5v8m-14-6h5"/>',
 follow:'<circle cx="17" cy="15" r="8"/><circle cx="17" cy="15" r="3"/><path d="M17 2v5m0 16v5M4 15h5m16 0h5"/>',
 station:'<path d="M4 26V11l13-8 13 8v15M8 26V14h18v12M8 18h18M8 22h18M17 3v6"/>',
 placeChoice:'<rect x="5" y="4" width="24" height="22" rx="3"/><path d="M13 21V9h5a4 4 0 0 1 0 8h-5"/>',
 placeMap:'<path d="M17 27s-8-8.2-8-14a8 8 0 0 1 16 0c0 5.8-8 14-8 14z"/><circle cx="17" cy="13" r="3"/>',
 incident:'<rect x="8" y="5" width="19" height="23" rx="2"/><path d="M13 5V2h8v3M13 12h9m-9 5h9m-9 5h6M4 13v10"/>',
 unblock:'<path d="M7 9a11 11 0 1 1-1 13M7 3v7H1M9 22v-8h11l5 5v3zM20 14v5h5"/><circle cx="12" cy="23" r="2"/><circle cx="22" cy="23" r="2"/>',
 left:'<path d="M29 15H4m8-7-8 7 8 7"/>',
 right:'<path d="M4 15h25m-8-7 8 7-8 7"/>',
 outward:'<path d="M14 15H2m7-6-7 6 7 6m11-6h12m-7-6 7 6-7 6"/>',
 alternate:'<path d="M14 10H3m5-5-5 5 5 5m11 5h12m-5-5 5 5-5 5"/>',
 flash:'<path d="m14 3-7 12h8l-2 12 13-15h-9l4-9"/>',
 nozzle:'<path d="m5 26 7-7m-3-3 7-7 8 8-7 7zM20 5l7-3m-2 7 6-2m-3 7h5"/>'
};
export function consoleIcon(name){return `<svg viewBox="0 0 34 30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${symbols[name]||symbols.beacon}</svg>`;}
function key({action,icon,label,color='',on=false,disabled=false,busy=false,caption=''}){
 const hint=escapeHtml(label);
 return `<button type="button" class="signalKey ${color} ${busy?'keyBusy':''}" ${action} title="${hint}" aria-label="${hint}" aria-pressed="${!!on}" ${disabled?'disabled':''}>${consoleIcon(icon)}${caption?`<small>${caption}</small>`:''}</button>`;
}

const lanceState=h=>h.progress<1?'Établissement':h.relocate>0?'Déplacement':h.open===false?'Fermée':'En action';
// Une lance à débit variable par binôme : la console établit ou replie les lances,
// les réglages du binôme (débit, jet, position) s'ouvrent dans une popup à côté de lui.
const lanceBlocked=(e,incident,scene=e.status==='scene')=>!scene||e.firstAid&&!firstAidFire(incident)||!!e.noria||e.tacticalPlacement==='Aspiration au lac';
export function lancePanel(e,incident,scene,selected=null){
 const count=nozzleCount(e),blocked=lanceBlocked(e,incident,scene);
 const rows=(e.hoses||[]).filter(x=>x.index<count).map(x=>`<button type="button" class="lanceRow" data-lance-select="${x.index}" aria-pressed="${x.index===selected}" title="Ouvrir les réglages du binôme ${x.index+1}"><b>Binôme ${x.index+1}</b><span>${x.flow} L/min · ${JETS[x.jet]?.label||'Droit'} · ${lanceState(x)} ›</span></button>`).join('');
 return `<div class="lancePanel" role="group" aria-label="Lances">${rows}${count?'<p class="nozzleCrew">Cliquez un binôme, ici ou sur la carte, pour régler sa lance.</p>':''}<div class="lanceSeg"><button type="button" data-nozzle="lance" data-number="${count+1}" ${blocked||!nozzleAllowed(e,'lance',count+1)?'disabled':''}>+ Établir une lance</button><button type="button" data-nozzle="lance" data-number="${Math.max(0,count-1)}" ${!count?'disabled':''}>− Replier une lance</button></div></div>`;
}
export const JET_ICONS={droit:'➝',diffuse:'◁',protection:'⛨'};
export function lancePopup(e,incident,index,moving=null){
 const h=index<nozzleCount(e)?e.hoses?.[index]:null;if(!h)return '';const blocked=lanceBlocked(e,incident),off=blocked?'disabled':'';
 const foamErr=index===0&&e.foamCapacity?(e.foamOn?null:foamError(e,incident)):null;
 const foam=index===0&&e.foamCapacity?`<button type="button" class="lanceFoam" data-foam aria-pressed="${!!e.foamOn}" ${!e.foamOn&&foamErr?'disabled':''} title="${escapeHtml(e.foamOn?`Couper la mousse · ${Math.ceil(e.foamReserve)} L d’émulseur`:foamErr||`Mousse · dosage automatique · ${Math.ceil(e.foamReserve)} L`)}" aria-label="Mousse">🫧</button>`:'';
 const flows=lanceFlows(e).map(f=>`<button type="button" data-lance-flow="${f}" data-lance="${index}" aria-pressed="${h.flow===f}" ${off} title="${f} L/min">${f}</button>`).join('');
 const jets=Object.entries(JETS).map(([id,j])=>`<button type="button" data-lance-jet="${id}" data-lance="${index}" aria-pressed="${h.jet===id}" ${off} title="${escapeHtml(j.label+' · '+j.hint)}" aria-label="Jet ${escapeHtml(j.label)}">${JET_ICONS[id]||'•'}</button>`).join('');
 const move=`<button type="button" data-lance-move="${index}" aria-pressed="${moving===index}" ${blocked||h.progress<1?'disabled':''} title="${moving===index?'Annuler le déplacement':`Déplacer · cliquer ensuite sur la carte · ${LANCE_REACH} m maximum`}" aria-label="Déplacer">⌖</button>`;
 const open=`<button type="button" data-lance-open="${index}" aria-pressed="${h.open!==false}" ${off} title="${h.open===false?'Ouvrir la lance':'Fermer la lance'}" aria-label="${h.open===false?'Ouvrir la lance':'Fermer la lance'}">⏻</button>`;
 return `<div class="lancePopupHead" title="${escapeHtml(lanceState(h)+' · '+lanceLabel(e,h))}"><b>Binôme ${index+1} · ${escapeHtml(e.id)}</b><button type="button" data-lance-close aria-label="Fermer les réglages du binôme">×</button></div><div class="lanceDetail lanceIcons" role="group" aria-label="Réglages du binôme ${index+1}"><div class="lanceSeg" aria-label="Débit en L/min">${flows}${foam}</div><div class="lanceSeg">${jets}<span class="lanceGap"></span>${move}${open}</div>${moving===index?'<p class="nozzleCrew">Cliquez sur la carte · Échap pour annuler</p>':''}</div>`;
}
function waterInstrument(e){
 const capacity=Math.max(1,Number(e.capacity)||1),water=Math.max(0,Math.min(capacity,Number(e.water)||0)),percent=Math.round(water/capacity*100),low=percent<=30,critical=percent<=15;
 const supplied=!!e.hydrant&&e.supplyProgress>=1,status=water===0?'Citerne vide':critical?'Réserve critique':low?'Réserve faible':'Niveau normal',number=n=>Math.round(n).toLocaleString('fr-FR');
 const hint=escapeHtml(`${status} · ${number(water)} litres sur ${number(capacity)} · ${supplied?'Alimentation établie':equipmentStatus(e)||'Eau de la citerne'}`);
 return `<div class="waterInstrument ${critical?'critical':low?'low':''}" title="${hint}"><div class="tankGauge" role="meter" aria-label="Niveau d’eau dans la citerne" aria-valuemin="0" aria-valuemax="${capacity}" aria-valuenow="${water}" aria-valuetext="${number(water)} litres · ${percent} % · ${status}" style="--tank-level:${percent}%"><span class="tankFluid"></span><span class="tankTicks"></span><svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 2C8 6 3 12 3 17a7 7 0 0 0 14 0c0-5-5-11-7-15Z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></div><div class="tankReadout"><div class="tankNumbers"><b class="tankPercent">${percent}<small>%</small></b><span class="tankLitres"><strong>${number(water)}</strong><small>/ ${number(capacity)} L</small></span></div><div class="tankFlow">${consoleIcon('nozzle')}<span>${number(e.pumpFlow??e.flow??0)} L/min</span><span class="tankCondition ${supplied?'supplied':''}" aria-label="${escapeHtml(supplied?'Alimentation établie':status)}">${supplied?consoleIcon('hydrant'):low?'⚠':'●'}</span></div></div></div>`;
}

const sirenModes=e=>`<div class="sirenModes" role="group" aria-label="Volume du deux-tons"><span>${e.kind==='SAMU'?'Deux-tons SMUR':e.kind==='POLICE'?'Sirène':'Deux-tons'}</span>${[['auto','Auto','Volume réduit de 21 h à 7 h'],['day','Jour','Volume de jour'],['night','Nuit','Volume réduit']].map(([mode,label,hint])=>`<button type="button" data-siren-mode="${mode}" aria-pressed="${(e.sirenMode||'auto')===mode}" title="${hint}">${label}</button>`).join('')}</div>`;
function signalButtons(e,autoSiren,prefix='data-'){
 const name=e.kind==='SAMU'?'Deux-tons SMUR':e.kind==='POLICE'?'Sirène':'Deux-tons';
 return [
  {action:`${prefix}blue`,icon:'beacon',label:'Gyrophares bleus',color:'blueKey',caption:'BLEUS',on:e.beacons},
  {action:`${prefix}siren`,icon:'horn',label:autoSiren&&!e.siren?`${name} automatique actif · forcer le mode permanent`:`${name} en mode permanent`,color:'hornKey',caption:'SIRÈNE',on:e.siren||autoSiren},
  {action:`${prefix}siren-once`,icon:'pedal',label:`${name} · maintenir appuyé`,color:'momentaryKey',caption:'APPEL',on:e.sirenHeld}
 ];
}
const signalStatus=(e,autoSiren)=>`<div class="controllerStatus"><b>SIGNALISATION</b><span class="controllerLed ${e.beacons?'lit':''}"></span><span>${e.sirenHeld?'APPEL CA':e.siren?'SIRÈNE CONTINUE':autoSiren?'SIRÈNE AUTO':e.beacons?'BLEUS ACTIFS':'VEILLE'}</span></div>`;
// Pupitre réduit du SMUR et de la police : ils n'ont ni pompe ni balisage à régler.
export function signalPanel(e,{autoSiren=false,prefix='data-',screen=''}={}){return `<div class="signalController"><div class="signalScreen">${screen}${signalStatus(e,autoSiren)}<div class="consoleButtons" role="group" aria-label="Commandes embarquées">${signalButtons(e,autoSiren,prefix).map(key).join('')}</div>${sirenModes(e)}</div></div>`;}
export function vehicleConsole(e,{boarding=false,autoSiren=false,follow=false,returnLabel='Retour au CIS',incident=null,engines=[],supply=null,lakeSupply=null,lance=null,lanceMove=null,screen=''}={}){
 const scene=e.status==='scene',fire=e.capacity>0&&e.kind!=='CCGC',amber=amberDefault(e);
 const attackOn=e.aerial?.mode==='attack',rescueOn=e.aerial?.mode==='rescue',attackError=e.kind==='EPA'?aerialActionError(e,incident,'attack',engines):null,rescueError=e.kind==='EPA'?aerialActionError(e,incident,'rescue',engines):null;
 const buttons=[
  ...signalButtons(e,autoSiren),
  ...(e.kind==='VSR'?[{action:'data-support-action="road-sign"',icon:'roadSign',label:e.roadSignDeployed?'Replier le panneau de signalisation':'Déployer le panneau de signalisation',color:'amberKey',on:e.roadSignDeployed,disabled:!!e.path||!['scene','idle','ready'].includes(e.status)}]:[]),
  ...(rescueTruck(e)&&incident?.extrication&&!incident.extrication.done?[{action:'data-extricate',icon:'stretcher',label:incident.extrication.ordered?'Désincarcération en cours':e.status==='scene'?'Lancer la désincarcération de la victime coincée':'Désincarcération possible une fois sur place',color:'workKey',caption:'DÉSINC.',on:!!incident.extrication.ordered,disabled:!scene||!!incident.extrication.ordered}]:[]),
  ...(e.zoneLightRig?[{action:'data-zone-light',icon:e.kind==='EPA'?'flood':'mast',label:e.kind==='EPA'?'Éclairage de zone':'Mât d’éclairage',color:'workKey',on:e.zoneLighting,disabled:!scene,busy:e.zoneLighting?e.zoneLightRig.extension<1:e.zoneLightRig.extension>0}]:[]),
  ...(e.kind==='EPA'?[
   {action:'data-ladder',icon:'ladder',label:incident?.elevatedRescue&&!incident.elevatedRescue.done?(rescueError||'Brancardage · rejoindre la fenêtre puis descendre la victime'):'Déployer ou replier l’échelle',color:'workKey',on:e.ladderDeployed,disabled:!scene||(aerialBusy(e)&&e.aerial?.mode!=='position')||!!(incident?.elevatedRescue&&!incident.elevatedRescue.done&&rescueError)},
   {action:'data-aerial-action="attack"',icon:'aerialNozzle',label:attackOn?'Couper la lance sur nacelle et replier':attackError||'Lance sur nacelle · 500 L/min',color:'waterKey',on:attackOn,disabled:attackOn?e.aerial.phase==='pack':!!attackError,busy:attackOn&&e.aerial.phase!=='attack'},
   {action:'data-aerial-action="rescue"',icon:'stretcher',label:rescueOn?aerialStatus(e):rescueError||'Brancardage par nacelle · puis relais VSAV',color:'workKey',on:rescueOn,disabled:!!rescueError,busy:rescueOn}
  ]:[]),
  ...(['CCF','FPT'].includes(e.kind)?[{action:'data-noria',icon:'noria',label:e.noria?'Arrêter la noria':'Noria · ravitailler les engins et refaire le plein au poteau',color:'waterKey',on:!!e.noria,disabled:!e.noria&&(!scene||incident?.type!=='INC')}]:[]),
  ...(e.kind==='CCF'?[{action:'data-lake-supply',icon:'lake',label:e.hydrant?.userData?.supplyKind==='lake'?'Ranger les aspiraux':lakeSupply?'Aspirer dans le lac · installation puis remplissage':'Aspiration : choisir la position au lac, puis installer les aspiraux',color:'waterKey',on:e.hydrant?.userData?.supplyKind==='lake',disabled:!scene||e.hydrant?.userData?.supplyKind!=='lake'&&(!lakeSupply||!!e.hydrant),busy:e.hydrant?.userData?.supplyKind==='lake'&&e.supplyProgress<1}]:[]),
  ...(fire?[{action:'data-hydrant',icon:'hydrant',label:e.hydrant?.userData?.supplyKind==='lake'?'Aspiration au lac active':e.hydrant?'Débrancher le poteau d’incendie':e.supplyProgress>0?'Rangement de l’alimentation':supply?`Alimenter sur poteau · ${Math.round(supply.distance)} m de tuyaux`:'Aucun poteau accessible · citerne uniquement',color:'waterKey',on:!!e.hydrant,disabled:!scene||e.hydrant?.userData?.supplyKind==='lake'||!e.hydrant&&!supply,busy:e.hydrant?e.supplyProgress<1:e.supplyProgress>0}]:[])
 ];
 const modes=e.model.userData.rearAmber?.length>=8?`<div class="amberModes" role="group" aria-label="Sens de la rampe orange vus depuis l’arrière"><button type="button" class="signalKey amberKey offKey" data-amber-mode="off" title="Éteindre la rampe orange" aria-label="Rampe arrière · OFF" aria-pressed="${!amber}">OFF</button>${AMBER_PATTERNS.map(([mode,label])=>key({action:`data-amber-mode="${mode}"`,icon:mode,label:'Rampe arrière · '+label,color:'amberKey',on:amber&&(e.amberPattern||'alternate')===mode})).join('')}</div>`:e.model.userData.rearAmber?.length?`<div class="amberModes"><button data-amber-mode="off" aria-pressed="${!amber}">OFF</button><button data-amber-mode="flash" aria-pressed="${!!amber}">Orange</button></div>`:'';
 const pump=fire?`<div class="pumpScreen">${waterInstrument(e)}<p class="nozzleCrew">Pompe · ${pumpCapacity(e).toLocaleString('fr-FR')} L/min max${e.pumpLimited?' · Débit partagé à la limite de pompe':''}</p><p class="nozzleCrew">${nozzleCount(e)} lance(s) demandée(s) · ${nozzleLimit(e)} ${e.kind==='CCF'?'ligne(s) disponible(s)':'binôme(s) disponible(s)'}${nozzleCount(e)>nozzleLimit(e)?' · Lances en attente d’effectif':''}</p>${e.hydrant&&e.supplyProgress>=1&&!e.longSupplyProvider?'<p class="nozzleCrew">Alimentation établie · binôme d’alimentation libéré</p>':''}${lancePanel(e,incident,scene,lance)}</div>`:'';
 return `<div class="signalController ${e.kind==='EPA'?'aerialController':''}"><i class="caseScrew screwTL" aria-hidden="true"></i><i class="caseScrew screwTR" aria-hidden="true"></i><div class="signalScreen">${screen}${signalStatus(e,autoSiren)}<div class="consoleButtons" role="group" aria-label="Commandes embarquées">${buttons.map(key).join('')}</div>${modes?`<div class="controllerLabel">BALISAGE ARRIÈRE</div>${modes}`:''}${sirenModes(e)}${pump}${e.firstAid?'<p class="nozzleCrew">Lance diphasique : 110 L/min. Incendie : poubelle, véhicule ou deux-roues. Repliez le matériel avant le transport d’une victime.</p>':''}${e.aerial?.mode?`<div class="aerialReadout" role="status">${consoleIcon(e.aerial.mode==='attack'?'aerialNozzle':'stretcher')}<span>${escapeHtml(aerialStatus(e))}${e.aerial.flow>0?` · ${Math.round(e.aerial.flow)} L/min`:e.aerial.phase==='pack'?'':` · ${Math.round(e.aerial.progress*100)} %`}${e.aerial.sourceId?`<small>${escapeHtml(e.aerial.sourceId)}</small>`:''}</span></div>`:''}</div><i class="caseScrew screwBL" aria-hidden="true"></i><i class="caseScrew screwBR" aria-hidden="true"></i></div>`;
}

// Only offer equipment the crew can operate now; automatic care stays automatic.
export function incidentVehicleActions(e,{incident,engines=[],supply=null,lakeSupply=null}={}){
 if(e.status!=='scene'||e.call!==incident?.id||incident.status==='closed')return '';
 const actions=[],add=(command,icon,label,on=false,value='')=>actions.push({command,icon,label,on,value});
 if(e.kind==='PC')add('support-console','radio','Coordination');if(e.kind==='VPCE')add('support-console','hydrant','Longue alimentation');
 if(['CCF','FPT'].includes(e.kind)&&incident.type==='INC')add('noria','noria','Noria',!!e.noria);
 if(e.capacity&&(!e.firstAid||firstAidFire(incident))&&incident.type==='INC'&&!incident.fireContained&&(!incident.inspection||incident.fireConfirmed===true)&&e.tacticalPlacement!=='Aspiration au lac')add('nozzle','nozzle','Lances',Object.values(e.nozzles||{}).some(Boolean));
 if(e.capacity&&e.hydrant?.userData?.supplyKind!=='lake'&&(e.hydrant||supply))add('hydrant','hydrant',e.hydrant?'Alimentation établie / replier':'Alimenter sur poteau',!!e.hydrant);
 if(e.kind==='CCF'&&(lakeSupply||e.hydrant?.userData?.supplyKind==='lake'))add('lake-supply','lake','Aspiration au lac',e.hydrant?.userData?.supplyKind==='lake');
 if(e.foamOn||!foamError(e,incident))add('foam','foam','Lance à mousse',e.foamOn);
 if(e.zoneLightRig)add('zone-light',e.kind==='EPA'?'flood':'mast','Éclairage de zone',e.zoneLighting);
 if(e.kind==='EPA')for(const mode of['attack','rescue'])if(!aerialActionError(e,incident,mode,engines)||e.aerial?.mode===mode||mode==='attack'&&incident.type==='INC'||mode==='rescue'&&incident.elevatedRescue&&!incident.elevatedRescue.done)add('aerial-action',mode==='attack'?'aerialNozzle':'stretcher',mode==='attack'?'Lance sur nacelle':'Brancardage par nacelle',e.aerial?.mode===mode,mode);
 if(!actions.length)return '';
 return `<div class="incidentEquipment" role="group" aria-label="Actions disponibles · ${escapeHtml(e.id)}"><small>Actions</small>${actions.map(a=>`<button class="incidentEquipmentKey ${a.on?'active':''}" data-work="${escapeHtml(e.id)}" data-command="${a.command}" data-command-value="${a.value}" title="${a.label} · ouvrir la commande" aria-label="${escapeHtml(e.id)} · ${a.label}">${consoleIcon(a.icon)}</button>`).join('')}</div>`;
}

export function vehicleNavigation(e,follow=false,returnLabel='Retour au CIS',incident=null,placing=false){
 return `<span class="vehicleNav">${key({action:'data-follow',icon:'follow',label:'Suivre l’engin',on:follow})}${incident!==null?placementKeys(e,incident,placing):''}${e.kind==='SAMU'?'':key({action:'data-cis',icon:'station',label:aerialReturnError(e)||returnLabel,disabled:['ready','hospital','transport','reconditioning','returning'].includes(e.status)||!!aerialReturnError(e)})}</span>`;
}
// Placement sur les lieux, dans la gestion de l'engin : emplacements proposés ou position choisie sur la carte.
export function placementKeys(e,incident,placing=false){
 if(!tacticalKinds.includes(e.kind)||!incident||e.call!==incident.id||!['departing','enroute','scene'].includes(e.status)||incident.siteCompletedAt!=null)return '';
 const error=placementError(e,incident),proposed=!incident.waterRescue&&incident.setting!=='beach';
 return (proposed?key({action:`data-placement="${e.id}"`,icon:'placeChoice',label:error||(placing?'Fermer les emplacements proposés':'Choisir un emplacement proposé'),on:placing,disabled:!!error}):'')+key({action:'data-manual-place',icon:'placeMap',label:error||'Placer l’engin sur la carte',disabled:!!error});
}
export function vehicleRecoveryKey(e){return key({action:'data-unblock',icon:'unblock',label:canManualRecovery(e)?'Débloquer l’engin':'Déblocage disponible si le véhicule est bloqué en trajet',color:'warningKey',on:canManualRecovery(e),disabled:!canManualRecovery(e)});}
