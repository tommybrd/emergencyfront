// Poste du médecin SMUR : examiner, soigner, rendre compte au Centre 15, puis choisir le transport.
// Sans ordre du joueur, son équipe poursuit seule après un délai.
export const SMUR_WAIT=30;
const present=p=>!p.evacuated&&!p.deceased;
// Victime grave que cette équipe prend, ou reprend, en charge.
const nextPatient=(e,c,engines)=>c.patients?.find(p=>present(p)&&p.severe&&!p.trapped&&!p.medicalComplete&&p.medicalUnit===e.id)
 ||c.patients?.find(p=>present(p)&&p.severe&&!p.trapped&&!p.medicalComplete&&(!p.medicalUnit||!engines.some(u=>u.id===p.medicalUnit&&u.call===c.id)));
// Victime soignée dont le transport reste à décider ou à faire.
const treated=(e,c)=>c.patients?.find(p=>present(p)&&p.medicalComplete&&p.medicalUnit===e.id&&p.smur?.choice!=='leave');
export function smurFocus(e,c,engines){
 if(!c?.reconComplete)return null;
 const done=treated(e,c);if(done&&!done.smur?.choice)return done;
 return nextPatient(e,c,engines)||done||null;
}
// Ambulance des pompiers qui peut emmener la victime : la sienne, ou une ambulance engagée encore libre.
export function smurCarrier(e,c,p,engines){
 const own=engines.find(u=>u.id===p?.assignedTo&&u.id!==e.id);if(own)return own;
 return engines.find(u=>u.kind==='VSAV'&&u.call===c.id&&['departing','enroute','scene'].includes(u.status)&&!c.patients.some(q=>q!==p&&q.assignedTo===u.id&&present(q)))||null;
}
const carries=(e,p)=>e.medicalTransport&&p.assignedTo===e.id;
export function smurStep(e,c,engines){
 if(!c?.reconComplete)return 'wait';
 const p=smurFocus(e,c,engines);
 if(!p)return 'done';
 if(!p.medicalComplete)return !p.smur?.exam?'exam':!p.smur.care&&(p.medicalProgress||0)>=.2?'care':'work';
 if(p.smur?.choice)return 'transport';
 return p.smur?.report?'choice':'report';
}
// Vrai tant que l'équipe attend l'ordre du médecin.
export function smurHold(e,c,engines,dt){
 const step=smurStep(e,c,engines),p=smurFocus(e,c,engines),stop=step==='exam'||step==='care'||['report','choice'].includes(step)&&carries(e,p);
 if(!stop){e.smurWait=0;return false;}
 const key=step==='choice'?'report':step;e.smurWait=(e.smurWaitFor===key?e.smurWait||0:0)+dt;e.smurWaitFor=key;
 if(e.smurWait<SMUR_WAIT)return true;
 e.smurWait=0;p.smur??={};if(step==='exam')p.smur.exam=true;else if(step==='care')p.smur.care=true;else p.smur.choice='carry';
 return false;
}
export function smurReport(c,p){
 const others=c.patients.filter(q=>q!==p&&present(q)&&q.severe&&!q.medicalComplete).length;
 return `Bilan médical : victime ${(p.health??0)>=80?'stabilisée':'grave, soins poursuivis'}, transport médicalisable.${others?` ${others} autre${others>1?'s':''} victime${others>1?'s':''} grave${others>1?'s':''} à voir.`:''}`;
}
// Ordres de l'onglet Action.
export function smurOrders(e,c,engines,busy=false){
 if(e?.status!=='scene'||!c)return [];
 const step=smurStep(e,c,engines),p=smurFocus(e,c,engines);
 if(step==='exam')return [{key:'exam',label:'Examiner la victime',primary:true}];
 if(step==='care')return [{key:'care',label:'Commencer les soins',primary:true}];
 if(step==='report')return [{key:'report',label:busy?'Ondes occupées · bilan':'Transmettre le bilan',primary:true,disabled:busy,title:busy?'Attendez que les ondes soient libres':'Rendre compte au Centre 15'}];
 if(step==='choice'){
  const carrier=smurCarrier(e,c,p,engines),none=!carrier,title=none?'Aucun VSAV disponible sur l’intervention':'';
  return [carries(e,p)?{key:'carry',label:`Transporter avec ${e.id}`,primary:true}:{key:'escort',label:'Escorter le VSAV',primary:!none,disabled:none,title},{key:'leave',label:'Laisser au VSAV',disabled:none,title:title||'Transport par les pompiers, sans médecin'}];
 }
 if(step==='done')return [{key:'quit',label:'Rentrer à l’hôpital',primary:true}];
 return [];
}
// Déroulé affiché sur la tablette.
export function smurSteps(e,c,engines){
 const step=smurStep(e,c,engines),p=smurFocus(e,c,engines),pct=Math.round((p?.medicalProgress||0)*100);
 if(step==='wait')return [{title:'Premier bilan des pompiers',body:'Vous prenez le relais ensuite.',current:true}];
 if(step==='done'&&c.patients?.some(p=>present(p)&&p.severe&&p.trapped))return [{title:'Victime pas encore accessible',body:'Les pompiers la dégagent, vous la prenez en charge ensuite.',current:true}];
 if(step==='done')return [{title:'Prise en charge',body:'Aucune victime grave à soigner.',done:true}];
 const rank={exam:0,work:1,care:1,report:2,choice:3,transport:3}[step],early=step==='work'&&!p.smur?.care;
 const waiting=step==='transport'?(p.smur.choice==='carry'?'Installation dans l’ambulance':'En attente du départ du VSAV'):'';
 return [
  {title:'Examen de la victime',done:rank>0&&!early,current:rank===0||early,body:early?'Examen en cours':''},
  {title:'Soins sur place',done:rank>1,current:rank===1&&!early,body:rank===1&&!early?`${pct} %`:''},
  {title:'Bilan au Centre 15',done:!!p.smur?.report,current:rank===2},
  {title:'Transport',done:false,current:rank===3,body:waiting}];
}
