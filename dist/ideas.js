// « 💡 Idée » : ce que le joueur envoie depuis le jeu devient une issue GitHub, avec un récap de la garde. Repris de MarketFront (dist/ideas.js).
// Règles pures, sans interface : récap, texte de l'issue, lien pré-rempli, envoi et file d'attente (ideas-ui.js dessine le formulaire).
//  - Sans clé, GitHub s'ouvre avec l'issue déjà remplie ; le joueur la valide là-bas.
//  - Avec une clé du propriétaire, limitée aux issues de ce dépôt, l'issue part sans quitter le jeu. La clé est collée par le joueur, gardée
//    dans ce navigateur, envoyée à api.github.com seulement, jamais écrite dans une issue : tous les textes passent par `clean`.
// Les clés de stockage portent le nom du jeu : MarketFront partage la même adresse, donc le même stockage.
export const REPO='tommybrd/emergencyfront',API=`https://api.github.com/repos/${REPO}/issues`,LIST=`https://github.com/${REPO}/issues`;
export const KEYS={key:'emergencyfront-ideas-key-v1',queue:'emergencyfront-ideas-queue-v1',draft:'emergencyfront-ideas-draft-v1',plain:'emergencyfront-ideas-plain-v1'};
export const LOCK='emergencyfront-ideas';
export const TYPES={idee:{i:'💡',n:'Idée',label:'idée',ex:'Ex. : pouvoir demander un VSAV de plus par la radio'},bug:{i:'🐞',n:'Bug',label:'bug',ex:'Ex. : le FPTSR reste arrêté au carrefour, la rue est libre'},reglage:{i:'🎚️',n:'Réglage',label:'réglage',ex:'Ex. : les départs s’enchaînent trop vite la nuit'}};
export const KEY_URL=`https://github.com/settings/personal-access-tokens/new?name=EmergencyFront+idees&description=Envoyer+des+issues+depuis+le+jeu&target_name=${REPO.split('/')[0]}&expires_in=365&issues=write`;
export const MAX_TEXT=6000,MAX_BODY=60000,MAX_LINK=7400;
// Seule une clé limitée est acceptée : une clé classique ouvrirait tous les dépôts du compte.
export const goodKey=k=>/^github_pat_[A-Za-z0-9_]{40,255}$/.test(String(k??'').trim());
export const clean=t=>String(t??'').replace(/\b(?:github_pat_|gh[pousr]_)[A-Za-z0-9_]{8,}/g,'[clé retirée]');
// Un @ écrit dans le jeu n'interpelle personne sur GitHub.
const calm=t=>clean(t).replace(/@(?=[A-Za-z0-9])/g,'@\u200b'),cell=t=>calm(t).replace(/\s+/g,' ').replace(/</g,'&lt;').replace(/\|/g,'\\|').trim();
const cutTo=(t,n)=>t.length>n?t.slice(0,n-1).replace(/[\ud800-\udbff]$/,'')+'…':t;

// Le récap : des lignes [nom, valeur], les plus utiles d'abord. `c` est lu par ideas-ui.js au moment où le joueur touche 💡 ; ce qui manque est laissé de côté.
const list=(a,n=99)=>(Array.isArray(a)?a:[]).filter(Boolean).slice(0,n).join(' ; ');
export const clock=m=>{const t=((Math.floor(m)%1440)+1440)%1440;return `${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;};
const span=m=>{const t=Math.max(0,Math.round(m));return t<60?`${t} min`:`${Math.floor(t/60)} h ${String(t%60).padStart(2,'0')}`;};
// Le nom choisi par le joueur ne sort jamais : la radio et les boutons peuvent le reprendre.
export function mask(text,name){const n=String(name??'').trim();if(!n)return String(text??'');return String(text??'').replace(new RegExp(`(?<![\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?![\\p{L}\\p{N}])`,'giu'),'[joueur]');}
// Engins : ceux qui travaillent un par un avec leur statut, les autres groupés sous le même statut.
function fleetText(units){const groups=new Map(),busy=[];for(const u of units){const call=u.call?` (I${String(u.call).padStart(2,'0')})`:'';if(u.call||!u.idle)busy.push(`${u.id} : ${u.status}${call}`);else groups.set(u.status,[...(groups.get(u.status)||[]),u.id]);}
 return [...busy,...[...groups].map(([status,ids])=>`${status} : ${ids.join(', ')}`)];}
export function recapOf(c={}){const s=c.state??{},R=[],put=(k,v,n=700)=>{v=cutTo(clean(mask(v??'',c.name)).replace(/\s+/g,' ').trim(),n);if(v)R.push([k,v]);};
 put('Garde',[c.place,Number.isFinite(s.minute)?clock(s.minute):'',Number.isFinite(s.minute-s.shiftStart)?`en garde depuis ${span(s.minute-s.shiftStart)}`:'',s.training?'entraînement':s.dayPlan?'journée préparée':Number.isFinite(s.minute)?'garde libre':'',s.ended?'garde terminée':s.paused?'en pause':Number.isFinite(s.minute)?(s.pace>1?`vitesse ×${s.pace}`:'vitesse normale'):''].filter(Boolean).join(', '));
 put('Interventions',c.calls?.length?`${c.calls.length} en cours : ${list(c.calls,8)}`:c.calls?'aucune en cours':'');
 put('Engins',list(fleetText(c.units??[])),1100);
 put('Effectif',Number.isFinite(s.freeStaff)?`${s.freeStaff} disponibles, ${(s.roster??[]).filter(p=>p.present).length} présents`:'');
 put('Écran',[c.panels?.length?`ouvert : ${c.panels.join(', ')}`:'aucun panneau ouvert',c.selected?`sélection : ${c.selected}`:''].filter(Boolean).join(', '));
 put('Erreurs',c.errors?.length?list(c.errors,5):'aucune');
 put('Gestes',list(c.acts,12));
 put('Radio',(s.logs??[]).slice(-6).reverse().map(l=>`${clock(l.at)} ${cutTo(String(l.message??''),110)}`).join(' ; '),800);
 put('Appareil',c.device);put('Version',c.version);return R;}
// Le diagnostic du jeu (debug-report.js), resserré : il n'accompagne que l'envoi direct, un lien serait trop long.
export function stateText(report,name,max=24000){if(!report)return '';let t=String(report);try{t=JSON.stringify(JSON.parse(t));}catch{}return cutTo(clean(mask(t,name)).replace(/`/g,'ʼ'),max);}

export function titleOf(place,text){const t=clean(text).trim().split('\n')[0].replace(/\s+/g,' ').trim(),short=t.length>72?t.slice(0,71).replace(/\s\S*$/,'')+'…':t;return `${place} : ${short||'sans titre'}`;}
const table=R=>'| | |\n|---|---|\n'+R.map(([a,b])=>`| ${cell(a)} | ${cell(b)} |`).join('\n');
export function bodyOf({type,text,recap=[],state=''}){const T=TYPES[type]??TYPES.idee;
 return cutTo(`${calm(text).trim().slice(0,MAX_TEXT)}\n\n**Type :** ${T.i} ${T.n}\n\n<details><summary>📎 Récap de debug</summary>\n\n${table(recap)}\n\n</details>`+(state?`\n\n<details><summary>Diagnostic du jeu</summary>\n\n\`\`\`json\n${clean(state)}\n\`\`\`\n\n</details>`:''),MAX_BODY);}
export const issueOf=({place,type,text,recap,state})=>({title:titleOf(place,text),body:bodyOf({type,text,recap,state}),labels:[(TYPES[type]??TYPES.idee).label]});
// La page GitHub pré-remplie. Un lien a une longueur limitée : le récap perd d'abord ses dernières lignes, puis le texte sa fin (`cut` le signale).
// Sans étiquette : GitHub répond « introuvable » à qui n'a pas le droit d'en poser.
export function linkOf({place,type,text,recap=[]}){const make=(t,R)=>`https://github.com/${REPO}/issues/new?`+new URLSearchParams({title:titleOf(place,t),body:bodyOf({type,text:t,recap:R})});
 let R=[...recap],t=clean(text).trim(),url=make(t,R);while(url.length>MAX_LINK&&R.length){R.pop();url=make(t,R);}while(url.length>MAX_LINK&&t.length>40){t=cutTo(t,Math.floor(t.length*.85));url=make(t,R);}
 return {url,cut:R.length<recap.length||t.length<clean(text).trim().length};}

// ---- Envoi. Le message entre d'abord dans la file : une coupure ou une page fermée ne perd rien. ----
export const readQueue=st=>{try{const q=JSON.parse(st.getItem(KEYS.queue));return Array.isArray(q)?q.filter(x=>x&&x.id&&x.issue?.title):[];}catch{return [];}};
const writeQueue=(st,q)=>{try{if(q.length)st.setItem(KEYS.queue,JSON.stringify(q.slice(-20)));else st.removeItem(KEYS.queue);return true;}catch{return false;}};
export function enqueue(st,issue,id=`${Date.now()}-${Math.random().toString(36).slice(2,8)}`){return writeQueue(st,[...readQueue(st),{id,issue}])?id:null;}
export const drop=(st,id)=>writeQueue(st,readQueue(st).filter(x=>x.id!==id));
// Un essai. {ok,n,url} · {wait} réseau ou GitHub muet, plus tard · {bad} clé refusée · {no} message refusé.
export async function post(issue,key,f=fetch){let r;try{r=await f(API,{method:'POST',headers:{Accept:'application/vnd.github+json','Content-Type':'application/json',Authorization:`Bearer ${key}`,'X-GitHub-Api-Version':'2022-11-28'},body:JSON.stringify(issue),referrerPolicy:'no-referrer'});}catch{return {wait:true};}
 if(r.status===201){const j=await r.json().catch(()=>({}));return {ok:true,n:j.number??null,url:/^https:\/\/github\.com\//.test(j.html_url??'')?j.html_url:LIST};}
 if(r.status===429||r.status===410||r.status>=500||(r.status===403&&(r.headers?.get?.('retry-after')||r.headers?.get?.('x-ratelimit-remaining')==='0')))return {wait:true};
 return [401,403,404].includes(r.status)?{bad:true,status:r.status}:{no:true,status:r.status};}
// Vide la file, le plus ancien d'abord, et s'arrête au premier obstacle ; un message refusé quitte la file, il bloquerait les autres. Rend {id: résultat}.
export async function flush(st,key,f=fetch){const out={};if(!key)return out;for(const {id,issue} of readQueue(st)){if(!readQueue(st).some(x=>x.id===id))continue;const r=out[id]=await post(issue,key,f);if(r.ok||r.no)drop(st,id);else break;}return out;}
