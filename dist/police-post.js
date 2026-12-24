// Poste du chef de bord : sécuriser, écarter les curieux, dépister, demander des concours, puis rendre compte au 17.
// Sans ordre du joueur, son équipage poursuit seul après un délai. Durées : équilibrage de jeu.
import {FORCE_RANK} from './police-missions.js';
import {breathResult} from './police-accident.js';
export const POLICE_WAIT=30;
const MINUTES={zone:2,crowd:2,breath:3};
export const policePost=(v,c)=>{if(c.policePost?.unit!==v.id)c.policePost={unit:v.id,done:{},current:null,since:0,wait:0};return c.policePost;};
const covered=(v,c)=>!c.security||c.security.secured||FORCE_RANK[v.force]>=FORCE_RANK[c.security.force];
const duties=c=>['zone',...(c.type==='AVP'?['crowd','breath']:c.type==='INC'?['crowd']:[]),...(c.security?.opj?['opj']:[]),'report'];
const isDone=(c,key)=>!!(c.policePost?.done[key]||key==='zone'&&c.security?.secured||key==='crowd'&&c.policeAccident?.crowd||key==='breath'&&c.policeAccident?.breath||key==='opj'&&c.security?.opjRequested);
export const policeNext=c=>duties(c).find(key=>!isDone(c,key))||null;
export function policeOrder(v,c,key,minute){
 const post=policePost(v,c);if(post.current||policeNext(c)!==key||key==='zone'&&!covered(v,c))return false;
 post.wait=0;if(MINUTES[key]){post.current=key;post.since=minute;}else post.done[key]=true;
 return true;
}
export function tickPolicePost(v,c,minute,dt){
 if(v.status!=='scene'||c.status==='closed')return;
 const post=policePost(v,c),key=post.current;
 if(key){
  if(minute-post.since<MINUTES[key])return;
  post.current=null;post.done[key]=true;
  if(key==='crowd')(c.policeAccident??={since:minute}).crowd=true;
  if(key==='breath')(c.policeAccident??={since:minute}).breath=breathResult(c);
  return;
 }
 const next=policeNext(c);
 if(!next||next==='report'||next==='zone'&&!covered(v,c)){post.wait=0;return;}
 post.wait+=dt;if(post.wait>=POLICE_WAIT)policeOrder(v,c,next,minute);
}
const breathText=c=>c.policeAccident?.breath==='positive'?'positif, conducteur pris en charge':'négatif';
export function policeReport(c){
 const parts=['Zone sécurisée'];
 if(c.type==='AVP')parts.push('curieux écartés',`dépistage ${breathText(c)}`);else if(c.type==='INC')parts.push('curieux écartés');
 if(c.security?.opj)parts.push('OPJ demandé');
 return `Compte rendu : ${parts.join(', ').toLowerCase().replace('opj','OPJ')}.`;
}
// Ordres de l'onglet Action. bac : la BAC est déjà demandée ou sur place.
export function policeOrders(v,c,{bac=false,busy=false}={}){
 if(v?.status!=='scene'||!c)return [];
 const post=policePost(v,c),next=policeNext(c),orders=[],blocked=next==='zone'&&!covered(v,c);
 if(!post.current){
  if(next==='zone')orders.push({key:'zone',label:'Sécuriser la zone',primary:!blocked,disabled:blocked,title:blocked?'Situation trop dangereuse : la BAC est nécessaire':''});
  if(next==='crowd')orders.push({key:'crowd',label:'Écarter les curieux',primary:true});
  if(next==='breath')orders.push({key:'breath',label:'Dépister le conducteur',primary:true});
  if(next==='opj')orders.push({key:'opj',label:'Demander un OPJ',primary:true,title:'Officier de police judiciaire, pour les constatations'});
  if(next==='report')orders.push({key:'report',label:busy?'Ondes occupées · compte rendu':'Transmettre le compte rendu',primary:true,disabled:busy,title:busy?'Attendez que les ondes soient libres':'Rendre compte au 17'});
  if(!next)orders.push({key:'quit',label:'Reprendre la patrouille',primary:true});
 }
 if(c.security&&!c.security.secured&&v.force!=='BAC'&&!bac)orders.push({key:'bac',label:'Demander la BAC',primary:blocked});
 return orders;
}
const TITLES={zone:'Zone sécurisée',crowd:'Curieux écartés',breath:'Dépistage du conducteur',opj:'Constatations OPJ',report:'Compte rendu au 17'};
export function policeSteps(v,c,minute){
 const post=policePost(v,c),next=policeNext(c);
 return duties(c).map(key=>{
  const done=isDone(c,key),running=post.current===key;let body='';
  if(running)body=`${Math.min(99,Math.round((minute-post.since)/MINUTES[key]*100))} %`;
  else if(key==='zone'&&!done&&!covered(v,c))body='BAC nécessaire';
  else if(key==='breath'&&done)body=c.policeAccident?.breath==='positive'?'Positif, conducteur pris en charge':'Négatif';
  else if(key==='opj'&&done)body=c.security?.opjDone?'Terminées':'OPJ demandé';
  return {title:TITLES[key],done,current:key===next,body};
 });
}
