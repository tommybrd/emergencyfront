// Le bouton 💡 de la barre du haut : un petit formulaire qui envoie une idée, un bug ou un réglage au dépôt (règles dans ideas.js).
// Retient aussi les derniers gestes, en mémoire seulement, pour le récap joint. Repris de MarketFront (dist/ideas-ui.js).
import * as ID from './ideas.js';
import {pageErrors} from './debug-report.js';
import {isTyping} from './typing.js';
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e;};
const OK_SHOWN=1500;
const btn=(text,cls,on,props={})=>{const b=el('button',{type:'button',className:cls,textContent:text,...props});b.addEventListener('click',on);return b;};
const link=(text,cls,href)=>el('a',{className:cls,href,target:'_blank',rel:'noopener noreferrer',textContent:text});
const store={getItem:k=>{try{return localStorage.getItem(k);}catch{return null;}},setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>{try{localStorage.removeItem(k);}catch{}}};

// ---- Ce qui s'est passé juste avant ----
const acts=[],ago=t=>{const s=Math.round((Date.now()-t)/1000);return s<60?`il y a ${s} s`:`il y a ${Math.round(s/60)} min`;};
const wordsOf=node=>{const out=[],walk=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);while(walk.nextNode()){const t=walk.currentNode.data.trim();if(t&&!walk.currentNode.parentElement?.closest('[hidden]'))out.push(t);}return out.join(' ').replace(/\s+/g,' ');};
function rememberActs(){document.addEventListener('click',ev=>{const b=ev.target?.closest?.('button,a,summary,select');if(!b||b.closest('#ideaPanel')||b.id==='ideaButton')return;const t=(b.tagName==='SELECT'?b.getAttribute('aria-label'):wordsOf(b)||b.getAttribute('aria-label')||b.id||'')?.slice(0,48);if(!t)return;acts.unshift({t,at:Date.now()});acts.length=Math.min(acts.length,12);},true);}
const device=()=>{const u=navigator.userAgent,touch=matchMedia('(pointer:coarse)').matches,os=/iPhone|iPad/.test(u)?'iOS':/Android/.test(u)?'Android':/Mac/.test(u)?(navigator.maxTouchPoints>1?'iPadOS':'Mac'):/Windows/.test(u)?'Windows':/Linux/.test(u)?'Linux':'',nav=/Edg\//.test(u)?'Edge':/Firefox|FxiOS/.test(u)?'Firefox':/Chrome|CriOS/.test(u)?'Chrome':/Safari/.test(u)?'Safari':'';return [touch?'écran tactile':'souris',os,nav,`${innerWidth} × ${innerHeight}`,navigator.onLine===false?'hors ligne':''].filter(Boolean).join(', ');};
// Panneaux du jeu visibles au moment d'ouvrir le formulaire.
const PANELS={incidentPanel:'intervention',vehiclePanel:'commandes de l’engin',rolePanel:'mon poste',agresKit:'mon personnage',lancePopup:'réglages du binôme',journal:'main courante',fleetSidebar:'moyens'};
const openPanels=()=>Object.entries(PANELS).filter(([id])=>{const e=document.getElementById(id);if(!e||e.hidden||e.classList.contains('hidden'))return false;const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&getComputedStyle(e).visibility!=='hidden';}).map(([id,name])=>id==='fleetSidebar'?wordsOf(document.getElementById('fleetTitle'))||name:name);

// read() : ce que scene.js sait de la garde, {place, name, state, calls, units, selected} ; report() : le diagnostic du jeu.
export function installIdeas({read,report=()=>''}){
 const anchor=document.getElementById('settings');if(!anchor?.before||document.getElementById('ideaButton'))return null;
 rememberActs();
 const dot=el('u',{hidden:true}),b=btn('','',()=>p.hidden?open():close(),{id:'ideaButton',title:'Envoyer une idée, un bug ou un réglage'});b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded','false');b.append(el('span',{textContent:'💡',ariaHidden:'true'}),dot);anchor.before(b);
 const p=el('section',{id:'ideaPanel',hidden:true});p.setAttribute('aria-label','Envoyer une idée');document.body.append(p);
 let view='form',type='idee',text='',place='Garde',recap=[],state='',res=null,cut=false,url='',busy=false,last=null;
 try{const d=JSON.parse(store.getItem(ID.KEYS.draft));if(typeof d?.text==='string'){text=d.text.slice(0,ID.MAX_TEXT);type=ID.TYPES[d.type]?d.type:type;}}catch{}
 const keep=()=>{try{if(text.trim())store.setItem(ID.KEYS.draft,JSON.stringify({type,text}));else store.removeItem(ID.KEYS.draft);}catch{}};
 const key=()=>{const k=store.getItem(ID.KEYS.key);return ID.goodKey(k)?k:null;},plain=()=>!!store.getItem(ID.KEYS.plain),waiting=()=>ID.readQueue(store).length;
 const badge=()=>{const n=waiting();dot.hidden=!n;dot.textContent=n;};
 // Lu une fois, à l'ouverture : le récap raconte le moment où le joueur a touché 💡.
 function look(){let g={};try{g=read()??{};}catch(e){g={};console.warn('Récap incomplet :',e);}place=g.place||'Garde';
  let diag='',version='';try{diag=report();version=JSON.parse(diag).version;}catch{}
  recap=ID.recapOf({...g,version,panels:openPanels(),errors:pageErrors.slice(-5).reverse().map(e=>`${e.message}${e.file?` (${e.file}${e.line?':'+e.line:''})`:''}${e.times>1?` ×${e.times}`:''}, ${ago(e.at)}`),acts:acts.map(a=>`${a.t} (${ago(a.at)})`),device:device()});
  state=ID.stateText(diag,g.name);}
 // Fluidité du jeu, mesurée sur la seconde qui suit l'ouverture.
 function pace(){let n=0,t0=0;const f=t=>{t0||=t;n++;if(t-t0<1000){requestAnimationFrame(f);return;}const fps=Math.round((n-1)*1000/(t-t0)),row=recap.find(r=>r[0]==='Appareil');if(!row||document.hidden)return;row[1]=row[1].replace(/, \d+ images par seconde/,'')+`, ${fps} images par seconde`;p.querySelector('dl')?.replaceWith(rows());};requestAnimationFrame(f);}
 const rows=()=>el('dl',{},...recap.flatMap(([a,v])=>[el('dt',{textContent:a}),el('dd',{textContent:v})]));
 const head=t=>el('div',{className:'ideaHead'},el('h2',{textContent:t}),btn('×','ideaClose',close,{ariaLabel:'Fermer'}));
 const body=(...kids)=>el('div',{className:'ideaBody'},...kids.filter(Boolean)),note=t=>el('p',{className:'ideaNote',textContent:t});
 const box=(cls,title,t,role='status')=>el('div',{className:cls,role},el('b',{textContent:title}),t);
 const go=(name)=>()=>{view=name;draw();};
 const VIEW={
  form(){const T=ID.TYPES,direct=!!key(),area=el('textarea',{id:'ideaText',value:text,maxLength:ID.MAX_TEXT,placeholder:T[type].ex}),send_=btn(direct||!plain()?'Envoyer':'Préparer l’issue','ideaGo',send,{disabled:!text.trim()}),n=waiting();area.setAttribute('aria-label','Votre message');area.addEventListener('input',()=>{text=area.value;send_.disabled=!text.trim();keep();});
   const tabs=el('div',{className:'ideaTabs'},...Object.entries(T).map(([k,v])=>{const x=btn(`${v.i} ${v.n}`,'',()=>{type=k;keep();area.placeholder=v.ex;for(const y of tabs.children)y.setAttribute('aria-pressed',String(y===x));});x.setAttribute('aria-pressed',String(k===type));return x;}));
   return [head('Une idée ?'),tabs,body(
    n?el('div',{className:'ideaBox wait'},el('b',{textContent:`${n} message${n>1?'s attendent':' attend'} d’être envoyé${n>1?'s':''}`}),btn(direct?'Réessayer maintenant':'🔑 Donner la clé','ideaLink',async()=>{if(!key()){go('key')();return;}await retry();if(view==='form')draw();})):null,
    area,el('details',{},el('summary',{textContent:'📎 Récap de debug joint'}),rows(),direct&&state?el('p',{className:'ideaMore',textContent:'Le diagnostic du jeu (positions, trajets et état des engins) part avec.'}):''),send_,
    note(direct?'Part directement, sans quitter le jeu. Le message et le récap sont publics. La garde continue pendant que vous écrivez.':'Le message et le récap sont publics : ils arrivent sur la page GitHub du jeu. La garde continue pendant que vous écrivez.'),
    direct?btn('🔑 Retirer la clé de cet appareil','ideaLink',()=>{store.removeItem(ID.KEYS.key);draw();}):plain()?btn('🔑 Envoyer sans quitter le jeu','ideaLink',go('key')):null)];},
  key(){const input=el('input',{type:'password',id:'ideaKey',autocomplete:'off',spellcheck:false,placeholder:'github_pat_…'}),err=el('p',{className:'ideaNote ideaError',role:'alert'});input.setAttribute('aria-label','Clé GitHub');
   const save=btn(text.trim()?'Garder la clé et envoyer':'Garder la clé','ideaGo',()=>{const k=input.value.trim();if(!ID.goodKey(k)){err.textContent=/^gh[pousr]_/.test(k)?'Cette clé ouvre trop de choses. Créez-en une avec le lien ci-dessus : elle commence par « github_pat_ ».':'Cette clé n’est pas complète : elle commence par « github_pat_ ».';return;}try{store.setItem(ID.KEYS.key,k);}catch{err.textContent='Ce navigateur refuse de garder la clé.';return;}input.value='';if(text.trim())send();else go('form')();});
   return [head('🔑 Une seule fois sur cet appareil'),body('Pour envoyer sans quitter le jeu, donnez-lui le droit de créer des issues. Réservé au propriétaire du dépôt.',
    el('ol',{},el('li',{},link('Créez la clé sur GitHub','',ID.KEY_URL),' : elle est déjà limitée aux issues.'),el('li',{textContent:`Dans « Repository access », choisissez « Only select repositories », puis ${ID.REPO.split('/')[1]}.`}),el('li',{textContent:'Collez-la ici.'})),input,err,save,
    btn('Continuer sans clé, en pré-rempli','ideaAlt',()=>{try{store.setItem(ID.KEYS.plain,'1');}catch{}if(text.trim())prefill();else go('form')();}),note('Elle reste dans ce navigateur et ne part que vers GitHub. Vous pouvez la supprimer à tout moment, ici ou sur GitHub.'))];},
  sending:()=>[head('💡 Envoi en cours…'),body('Un instant.')],
  sent(){const R=res??{},again=btn('Écrire une autre idée','ideaAlt',()=>{view='form';look();draw();pace();p.querySelector('textarea')?.focus();});
   // Envoyé : un simple OK, puis le panneau se referme seul.
   if(R.ok){setTimeout(()=>{if(view==='sent'&&res===R&&!p.hidden)close();},OK_SHOWN);return [body(box('ideaBox','✓ OK','C’est envoyé.'))];}
   if(R.wait)return [head('💡 En attente'),body(box('ideaBox wait','GitHub ne répond pas.','Votre message est gardé. Il partira tout seul dès que possible.'),again)];
   if(R.link)return [head('💡 Issue prête'),body(box('ideaBox','GitHub s’ouvre, tout est rempli.','Touchez « Create » sur GitHub pour la valider.'),link('Rouvrir GitHub','ideaGo',url),cut?note('Le récap était trop long pour un lien : il est raccourci.'):null,cut?copy():null,again)];
   return [head('💡 Pas envoyé'),body(box('ideaBox bad',R.full?'Ce navigateur ne peut rien garder.':R.bad?'La clé n’a pas le droit d’envoyer.':'GitHub a refusé ce message.',R.bad?'Elle est expirée, ou elle ne couvre pas ce dépôt. Votre message est gardé.':'Votre message est gardé.','alert'),R.bad?btn('Changer la clé','ideaGo',go('key')):null,btn('L’envoyer en pré-rempli','ideaAlt',prefill),btn('Revenir au message','ideaAlt',go('form')))];}};
 function copy(){const c=btn('Copier le récap complet','ideaAlt',async()=>{try{await navigator.clipboard.writeText(ID.bodyOf(last));c.textContent='Copié : collez-le dans l’issue';}catch{c.textContent='La copie est refusée par le navigateur';}});return c;}
 function draw(){p.replaceChildren(...VIEW[view]());badge();}
 const draft=()=>({place,type,text,recap,state}),done=()=>{text='';keep();};
 function prefill(){last=draft();({url,cut}=ID.linkOf(last));res={link:true};view='sent';link('','',url).click();done();draw();}
 async function send(){if(busy||!text.trim())return;const k=key();if(!k){if(plain())prefill();else go('key')();return;}
  busy=true;view='sending';draw();const id=ID.enqueue(store,ID.issueOf(draft()));
  if(!id)res={full:true};else{let all={};try{all=await turn(k);}catch{}res=all[id]??Object.values(all).find(r=>r.bad)??{wait:true};if(res.ok||res.wait)done();else ID.drop(store,id);}
  busy=false;view='sent';draw();}
 // Une seule page à la fois vide la file : rien ne part deux fois.
 const turn=k=>navigator.locks?.request?navigator.locks.request(ID.LOCK,()=>ID.flush(store,k)):ID.flush(store,k);
 async function retry(){const k=key();if(!busy&&k&&waiting()&&navigator.onLine!==false){busy=true;try{await turn(k);}catch{}busy=false;badge();}}
 function open(){look();if(!busy)view='form';p.hidden=false;p.scrollTop=0;b.setAttribute('aria-expanded','true');draw();pace();if(!matchMedia('(pointer:coarse)').matches)p.querySelector('textarea')?.focus();}
 function close(){p.hidden=true;b.setAttribute('aria-expanded','false');b.focus({preventScroll:true});b.blur();}
 // Écrire ne pilote ni la caméra ni l'engin. Mais un bouton du panneau, ou une zone encore vide, ne garde pas les flèches du personnage.
 p.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.stopPropagation();close();return;}if(!isTyping(ev.target))return;if(ev.key.startsWith('Arrow')&&!ev.target.value)ev.target.blur();else ev.stopPropagation();});
 badge();setTimeout(retry,4000);addEventListener('online',retry);setInterval(retry,120000);return {open,close};}
