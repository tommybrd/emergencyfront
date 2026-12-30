import {memoryStats} from './memory-guard.js';
export const VERSION=318;
// Deliberately allowlisted: no profile name, storage dump, URL query or credentials.
export function debugReport(state,engines,camera,controls,errors=[]){
 const point=v=>v?[v.x,v.y,v.z].map(n=>Math.round(n*100)/100):null;
 return JSON.stringify({version:VERSION,memory:{...memoryStats},generatedAt:new Date().toISOString(),clock:state.minute,speed:state.speed,speedMode:state.speedMode,pace:state.pace||1,paused:state.paused,citySeed:state.citySeed,selected:state.selected,player:{role:state.role||null,choice:state.agresChoice||null,posts:state.agresPosts||null,engine:state.playerEngine||null},viewport:[innerWidth,innerHeight,devicePixelRatio],camera:point(camera.position),target:point(controls.target),staff:{free:state.freeStaff,present:state.roster.filter(p=>p.present).length},volunteers:(state.recallRequests||[]).map(r=>({personId:r.personId,status:r.status,phase:r.phase,activity:r.activity,at:r.at,physicalReady:r.physicalReady})),calls:state.calls.filter(c=>c.status!=='closed').map(c=>({id:c.id,forPost:c.forPost,type:c.type,scene:c.scene,status:c.status,target:c.target,accessTarget:c.accessTarget,actionPoint:c.actionPoint,progress:c.progress,fireContained:c.fireContained,reconComplete:c.reconComplete,accessClosed:c.accessClosed,victims:c.victimCount,episode:c.episode,episodePart:c.episodePart,evolutionState:c.evolutionState,spreadBeforeArrival:c.spreadBeforeArrival,trafficEscalated:!!c.trafficEscalated,siteCompletedAt:c.siteCompletedAt})),vehicles:engines.map(e=>({id:e.id,kind:e.kind,firstAid:!!e.firstAid,base:e.localVolunteer?'CIS Sud':e.external?e.base:'CIS Centre',status:e.status,call:e.call,position:point(e.model.position),yaw:e.model.rotation.y,home:e.home,crew:e.crew,localCrew:e.localCrew?.map(p=>({phase:p.phase,activity:p.activity,departAt:p.departAt,stationAt:p.stationAt,changedAt:p.changedAt,arrivalAt:p.arrivalAt})),water:e.water,capacity:e.capacity,nozzles:e.nozzles,flow:e.flow,parking:e.parking,segment:e.segment,path:e.path?.slice(Math.max(0,(e.segment||0)-2)),trafficWaiting:e.trafficWaiting,controlWaiting:e.controlWaiting,departAt:e.departAt,workActive:e.workActive})),errors:errors.slice(-15)},null,2);
}
// Erreurs de la page (sans l'avis bénin « ResizeObserver loop » des navigateurs), communes au diagnostic et au récap du bouton 💡 (ideas-ui.js).
export const pageErrors=[];
const fileOf=text=>/([\w-]+\.js)(?:\?[^:]*)?(?::(\d+))?/.exec(String(text||''));
function keepError(error){const last=pageErrors.at(-1);if(last&&last.message===error.message&&last.line===error.line){last.times=(last.times||1)+1;last.at=Date.now();return;}pageErrors.push({...error,at:Date.now()});if(pageErrors.length>15)pageErrors.shift();}
globalThis.addEventListener?.('error',e=>{if(e.message&&!/^ResizeObserver loop/.test(e.message))keepError({message:e.message,file:fileOf(e.filename)?.[1],line:e.lineno,column:e.colno});});
globalThis.addEventListener?.('unhandledrejection',e=>{const at=fileOf(String(e.reason?.stack||'').split('\n').find(l=>/\.js/.test(l)));keepError({message:String(e.reason?.message||e.reason),file:at?.[1],line:at?.[2]?Number(at[2]):undefined});});
export function installDebug({state,engines,camera,controls,modal}){
 return ()=>{
  const report=debugReport(state,engines,camera,controls,pageErrors);
  modal('<h2>Diagnostic du jeu</h2><p>Copie ce rapport avec ta capture et une description du problème.</p><textarea id="debugReport" readonly aria-label="Rapport de diagnostic" style="width:100%;height:45vh"></textarea><p id="debugStatus" role="status"></p><div class="actions"><button id="copyDebug">Copier le rapport</button><button data-close>Fermer</button></div>');
  const area=document.getElementById('debugReport');area.value=report;
  document.getElementById('copyDebug').onclick=async()=>{const status=document.getElementById('debugStatus');try{await navigator.clipboard.writeText(report);status.textContent='Rapport copié.';}catch{area.focus();area.select();status.textContent='Rapport sélectionné : utilise Ctrl+C ou ⌘C pour le copier.';}};
 };
}
