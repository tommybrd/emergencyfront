// Bouton 💡 (dist/ideas.js) : clé, récap, issue, lien pré-rempli et file d'attente. Faux GitHub : aucune vraie requête ne part d'ici.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import './game-environment.mjs';
globalThis.fetch=()=>{throw new Error('Une vraie requête est partie');};
const store=new Map(),st={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
const ID=await import('../dist/ideas.js');
const KEY='github_pat_'+'A1b2'.repeat(20);

// Un dépôt et un stockage propres à ce jeu : MarketFront partage la même adresse.
{
 assert.equal(ID.REPO,'tommybrd/emergencyfront');assert(ID.KEY_URL.includes('name=EmergencyFront+idees'));
 for(const k of [...Object.values(ID.KEYS),ID.LOCK])assert(k.startsWith('emergencyfront-ideas'),k);
 const code=['ideas.js','ideas-ui.js'].map(f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8').replace(/^\s*\/\/.*$/gm,'')).join('');
 assert(!/marketfront|businessFront/i.test(code),'Rien ne vise MarketFront');
 const worker=readFileSync(new URL('../dist/sw.js',import.meta.url),'utf8');
 assert(/method !== 'GET' \|\| !event\.request\.url\.startsWith\(self\.registration\.scope\)\) return/.test(worker),'Le service worker laisse passer api.github.com');
 console.log('PASS idées : dépôt, stockage et service worker');
}
// La clé : une seule sorte acceptée, jamais recopiée.
{
 assert(ID.goodKey(KEY)&&!ID.goodKey('ghp_'+'a'.repeat(36))&&!ID.goodKey('')&&!ID.goodKey(KEY+' x'));
 const classic='ghp_'+'z'.repeat(36),issue=ID.issueOf({place:'Chef de salle',type:'bug',text:`ma clé ${KEY} et ${classic}`,recap:[['Erreurs',KEY]],state:ID.stateText(`{"a":"${KEY}"}`)});
 const link=decodeURIComponent(ID.linkOf({place:'Chef de salle',type:'bug',text:KEY,recap:[['x',KEY]]}).url);
 for(const text of [JSON.stringify(issue),link])assert(!text.includes('A1b2A1b2')&&!text.includes('zzzz'),'Une clé collée par erreur ne part jamais');
 console.log('PASS idées : clé limitée, jamais écrite');
}
// Le récap d'une vraie garde, sans le nom du joueur.
{
 const S=await import('../dist/scene.js'),{debugReport}=await import('../dist/debug-report.js'),s=S.state,name='Prénom-Secret';
 for(let i=0;i<40&&!s.calls.length;i++)S.advanceSimulation(5);
 s.playerProfile={...s.playerProfile,name};s.logs.push({at:s.minute,message:`Capitaine ${name} : sur les lieux.`});
 const c={place:'Chef de salle',name,state:s,calls:['I01 Malaise, en attente'],units:S.engines.map(e=>({id:e.id,status:S.statusText(e),call:e.call,idle:e.status==='ready'})),panels:['main courante'],acts:[`Capitaine ${name} (il y a 3 s)`],errors:[],device:'souris',version:294};
 const R=ID.recapOf(c),rows=Object.fromEntries(R),state=ID.stateText(debugReport(s,S.engines,S.camera,S.controls),name),all=JSON.stringify(R)+state;
 assert.deepEqual(R.map(r=>r[0]),['Garde','Interventions','Engins','Effectif','Écran','Erreurs','Gestes','Radio','Appareil','Version']);
 assert(!all.includes(name)&&/\[joueur\]/.test(rows.Radio)&&/\[joueur\]/.test(rows.Gestes),'Le nom du joueur est masqué');
 assert(!/undefined|NaN|\[object/.test(JSON.stringify(R)),JSON.stringify(R));assert(rows.Engins.includes('VSAV 1')&&rows.Effectif.includes('présents')&&/\d\d:\d\d, en garde depuis/.test(rows.Garde),JSON.stringify(rows));
 assert(state.startsWith('{')&&state.length<=24000);assert(ID.recapOf().length>=1&&ID.recapOf({state:null}).length>=1,'Un récap se fait même sans données');
 assert.equal(ID.mask('Capitaine Tom et la tombe',' tom '),'Capitaine [joueur] et la tombe');assert.equal(ID.mask('x (a.b','a.b'),'x ([joueur]');
 console.log('PASS idées : récap d’une garde, nom du joueur masqué');
 // L'issue et le lien, avec ce vrai récap.
 const issue=ID.issueOf({place:'Chef de salle',type:'reglage',text:'Les départs s’enchaînent trop vite la nuit, je voudrais pouvoir les espacer un peu plus depuis les réglages.\nDeuxième ligne @quelquun',recap:[...R,['Test','<b>x</b> | y']],state});
 assert(issue.title.length<95&&issue.title.startsWith('Chef de salle : Les départs')&&!issue.title.includes('\n'));assert.deepEqual(issue.labels,['réglage']);
 assert(!/@quelquun/.test(issue.body)&&/&lt;b>x/.test(issue.body)&&/\\\|/.test(issue.body),'Personne n’est interpellé, le tableau tient');
 assert(ID.bodyOf({type:'bug',text:'é'.repeat(9e4),recap:R,state:'x'.repeat(9e4)}).length<=ID.MAX_BODY);
 const short=ID.linkOf({place:'Chef de salle',type:'bug',text:'court',recap:R}),long=ID.linkOf({place:'Chef de salle',type:'bug',text:'long '.repeat(1100),recap:Array.from({length:14},(_,i)=>['Ligne '+i,'é'.repeat(500)])});
 for(const l of [short,long])assert(l.url.length<=ID.MAX_LINK&&l.url.startsWith('https://github.com/tommybrd/emergencyfront/issues/new?title=')&&!/labels=/.test(l.url));
 assert(long.cut&&new URL(long.url).searchParams.get('title').startsWith('Chef de salle : long'));assert(new URL(short.url).searchParams.get('body').includes('| Garde |'));
 console.log(`PASS idées : issue et lien pré-rempli (${short.url.length} caractères)`);
}
// L'envoi : coupure, clé refusée, une seule fois, dans l'ordre.
{
 const ans=(status,h={},j={})=>({status,headers:{get:k=>h[k]??null},json:async()=>j}),calls=[];let next=[];
 const f=async(url,o)=>{calls.push([url,o]);const r=next.shift();if(r==='net')throw new Error('net');return r;};
 const issue=ID.issueOf({place:'Chef de salle',type:'idee',text:'a',recap:[]}),a=ID.enqueue(st,issue),b=ID.enqueue(st,issue);
 assert.equal(ID.readQueue(st).length,2);assert.deepEqual(await ID.flush(st,null,f),{});assert.equal(calls.length,0,'Sans clé, rien ne part');
 next=['net'];let r=await ID.flush(st,KEY,f);assert(r[a].wait&&ID.readQueue(st).length===2&&calls.length===1,'Réseau coupé : tout est gardé');
 assert.equal(calls[0][0],'https://api.github.com/repos/tommybrd/emergencyfront/issues');assert(!calls[0][1].body.includes(KEY)&&calls[0][1].headers.Authorization.endsWith(KEY),'La clé ne voyage que dans l’en-tête');
 next=[ans(401)];r=await ID.flush(st,KEY,f);assert(r[a].bad&&ID.readQueue(st).length===2,'Clé refusée : gardé');
 next=[ans(403,{'retry-after':'60'})];assert((await ID.flush(st,KEY,f))[a].wait);
 next=[ans(201,{},{number:7,html_url:'https://github.com/x/y/issues/7'}),ans(201,{},{number:8,html_url:'javascript:alert(1)'})];r=await ID.flush(st,KEY,f);
 assert(r[a].n===7&&r[b].url===ID.LIST&&!ID.readQueue(st).length,'Au retour, chaque message part');const sent=calls.length;await ID.flush(st,KEY,f);assert.equal(calls.length,sent,'et une seule fois');
 const c=ID.enqueue(st,issue),d=ID.enqueue(st,issue);next=[ans(422),ans(201,{},{number:9})];r=await ID.flush(st,KEY,f);assert(r[c].no&&r[d].ok,'Un message refusé ne bloque pas les autres');
 store.set(ID.KEYS.queue,'{cassé');assert.equal(ID.readQueue(st).length,0);
 console.log('PASS idées : file d’attente, réseau coupé, clé refusée');
}
process.exit(0);
// Le panneau ne garde le clavier que pendant l'écriture : sinon les flèches n'arrivent plus au personnage.
assert.match(readFileSync(new URL('../dist/ideas-ui.js',import.meta.url),'utf8'),/if\(!isTyping\(ev\.target\)\)return;if\(ev\.key\.startsWith\('Arrow'\)&&!ev\.target\.value\)ev\.target\.blur\(\)/);
