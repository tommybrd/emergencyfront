import assert from 'node:assert/strict';
import './game-environment.mjs';
let clock=0;Object.defineProperty(performance,'now',{value:()=>clock,configurable:true});
const game=await import('../dist/scene.js');
const {state,engines,agresAction,agresBody,agresClickGround,renderRolePanel}=game;
const {crewLeader}=await import('../dist/crew-identity.js');
const {cabDoor,agresBodyBar}=await import('../dist/agres-view.js');
const frames=(n,test=()=>false)=>{for(let i=0;i<n&&!test();i++){clock+=50;globalThis.frame(clock);}};
state.schedule=[];state.next=0;state.nextMaintenanceAt=Infinity;state.paused=false;state.minute=10*60;
const own=engines.find(e=>e.kind==='VSAV'&&!e.external&&e.status==='ready');
state.role='agres';state.agresChoice=own.id;state.playerEngine=own.id;state.agresAboard=null;
frames(2);
// À pied au départ : le joueur peut se déplacer librement et autant qu'il veut.
assert.equal(agresBody().visible,true,'Le chef d’agrès commence à pied');
agresAction('walk');assert.equal(agresBody().walking,true);
const start=agresBody().position;agresClickGround([start[0]+6,start[1]]);frames(40,()=>Math.hypot(agresBody().position[0]-start[0]-6,agresBody().position[1]-start[1])<.2);
assert(Math.hypot(agresBody().position[0]-start[0]-6,agresBody().position[1]-start[1])<.3,'Le personnage marche jusqu’au point cliqué');
assert.equal(agresBody().walking,true,'Le mode déplacement reste actif pour enchaîner');
agresAction('walk');assert.equal(agresBody().walking,false);
// Flèches du clavier : marche directe, sans passer par le clic.
{const from=agresBody().position;game.agresKey('ArrowUp');frames(20);game.agresKey('ArrowUp',false);frames(20);const to=agresBody().position,moved=Math.hypot(to[0]-from[0],to[1]-from[1]);
 assert(moved>3&&moved<6,'Flèche haut : le personnage marche (~5 m/s) : '+moved.toFixed(2));frames(5);const still=agresBody().position;assert(Math.hypot(still[0]-to[0],still[1]-to[1])<.01,'Touche relâchée : il s’arrête');}
renderRolePanel();assert.doesNotMatch(document.getElementById('rolePanel').innerHTML,/Flèches|Déplacer mon personnage/,'Ni aide clavier ni bouton de déplacement');
assert.doesNotMatch(agresBodyBar(null,{aboard:false}),/data-agres="board"/,'Sans engin, rien à rejoindre');
// Tenue : caserne en attendant, puis choix libre sans bouger le personnage.
const {agresKitAction,agresKitState}=game;
assert.equal(agresKitState().worn,'station');assert.equal(agresKitState().vest,false);
{const at=agresBody().position;for(const look of['fire','forest','sap','station','fire']){agresKitAction('outfit',look);frames(2);assert.equal(agresKitState().worn,look);assert.deepEqual(agresBody().position,at,'Se changer ne déplace pas le personnage');}
 agresKitAction('vest');assert.equal(agresKitState().vest,true);agresKitAction('vest');assert.equal(agresKitState().vest,false);}
const c={id:501,type:'SUAP',name:'Malaise sur la voie publique',setting:'sidewalk',scene:'patient',requires:'VSAV',casualties:'single',severity:0,at:state.minute,status:'waiting',duration:20,progress:0,allowComplications:false};
state.calls.push(c);game.onCall(c);state.freeStaff=14;game.dispatchUnits([own.id],c);assert.equal(own.status,'departing');
// Au déclenchement : l'onglet Bip s'ouvre seul, sans bipeur commandant.
{const kitHtml=()=>document.getElementById('agresKit').innerHTML;renderRolePanel();assert.match(kitHtml(),/ringing[^]*Malaise sur la voie publique[^]*data-kit-go/);assert.doesNotMatch(document.getElementById('captainPager').innerHTML||'',/VOTRE ENGIN/);
 game.agresKitAction('go');assert.equal(agresBody().boarding,true,'« Acquitter » : le bip se tait et le personnage rejoint son engin');assert.doesNotMatch(kitHtml(),/kitBody/,'Le bip se referme');game.agresKey('ArrowUp');frames(1);game.agresKey('ArrowUp',false);}
// Au départ, la tenue de l'engin revient d'office et le bip garde le déclenchement.
frames(2);assert.equal(agresKitState().worn,'fire','Au départ, le joueur garde la tenue qu’il a choisie');assert.equal(agresKitState().vest,false,'Pas de gilet d’office hors accident');{const type=c.type;c.type='AVP';assert.equal(agresKitState().vest,true,'Gilet d’office sur accident');c.type=type;}assert.match(agresKitState().pages[0].detail,/Malaise/);
agresKitAction('tab','pager');assert.match(document.getElementById('agresKit').innerHTML,/kitPager[^]*Malaise/);agresKitAction('tab','pager');assert.doesNotMatch(document.getElementById('agresKit').innerHTML,/kitBody/,'Un second clic referme l’onglet');
{const pages=agresKitState().pages,shown=pages.slice(),call=own.call;own.call=null;renderRolePanel();assert.equal(agresKitState().pages.length,0,'engin disponible : le bip est vide');own.call=call;agresKitState().pages.push(...shown);renderRolePanel();}
{const waiting=own.pendingStatus;own.pendingStatus={label:'Essai',text:'essai radio',callId:c.id};own.pendingRadio=[{callId:c.id,message:'Message d’essai'}];agresKitAction('tab','radio');assert.match(document.getElementById('agresKit').innerHTML,/<span>Essai</);
 const lcd=()=>document.getElementById('agresKit').innerHTML,pause=ms=>new Promise(r=>setTimeout(r,ms));{const said=c.radio?.length||0;own.pendingRadio.push({callId:c.id,message:'À ne pas passer'});agresKitAction('pick',2);agresKitAction('drop',2);assert.equal(own.pendingRadio.length,1,'message écarté');assert.doesNotMatch(lcd(),/À ne pas passer/);assert.equal(c.radio?.length||0,said,'rien n’est transmis');}agresKitAction('pick',1);agresKitAction('talk');assert.equal(own.pendingRadio.length,0,'le message choisi part en premier');assert(own.pendingStatus);assert.match(lcd(),/Émission[^]*Message d’essai/);agresKitAction('talk');assert(own.pendingStatus,'pas de double émission');await pause(1800);assert.match(lcd(),/bien reçu/);await pause(1200);agresKitAction('talk');assert.equal(own.pendingStatus,null);await pause(3000);assert.match(lcd(),/Rien à transmettre/);agresKitAction('tab','radio');own.pendingStatus=waiting;}
for(let i=0;i<400;i++)game.advanceSimulation(.25);
assert.equal(own.status,'departing','Pas de départ sans le chef d’agrès');assert.match(own.controlWaiting||'',/chef d’agrès/);
renderRolePanel();assert.doesNotMatch(document.getElementById('rolePanel').innerHTML,/data-agres="(board|alight|console)"/,'La tablette ne répète pas les actions du personnage');
assert.match(document.getElementById('agresKit').innerHTML,/votre engin vous attend/,'L’onglet Action signale que l’engin attend');
agresKitAction('tab','action');assert.match(document.getElementById('agresKit').innerHTML,/class="agresPrimary" data-agres="board"/,'Bouton « Monter dans l’engin »');agresKitAction('tab','action');
// L'équipage compte trois personnes, joueur compris : jamais un quatrième équipier ni un double du chef.
const world=own.model.parent,drawn=()=>{const found=[];const walk=o=>{if(!o.visible)return;if(own.crewIds.includes(o.userData.personId)){found.push(o.userData.personId);return;}o.children.forEach(walk);};walk(world);return found;};
const crewCheck=when=>{const ids=drawn();assert.equal(new Set(ids).size,ids.length,when+' : aucun équipier en double ('+ids+')');assert(ids.length<=own.size,when+' : '+ids.length+' équipiers affichés pour '+own.size);return ids.length;};
assert.equal(own.crewIds.length,3);
{const alertAt=own.alertAt,longest=Math.max(...own.boarding.map(b=>b.duration)),paused=state.paused,minute=state.minute;state.paused=true;for(const f of[.1,.4,.7,.95]){state.minute=alertAt+longest*f;frames(2);const seen=crewCheck('Embarquement '+f);if(f<.9){assert.equal(seen,3,'le joueur et ses deux équipiers sont visibles');assert(game.district.roofs.every(r=>!r.visible),'toit de la remise retiré pendant l’embarquement');
  const chief=crewLeader(own,state)?.id,mates=state.roster.filter(p=>p.id!==chief&&own.crewIds.includes(p.id)).map(p=>p.stationPoint.point);assert.equal(mates.length,2);if(own.boarding.every(b=>b.id===chief||state.minute-own.alertAt>b.delay+.01))assert(Math.hypot(mates[0][0]-mates[1][0],mates[0][1]-mates[1][1])>1,'jamais l’un sur l’autre');}}state.minute=minute;state.paused=paused;}
agresAction('board');frames(400,()=>!!agresBody().aboard);
assert.equal(agresBody().aboard,own.id,'Le personnage rejoint la portière et monte');assert.equal(agresBody().visible,false,'Dans la cabine, il disparaît');
// À bord, le panneau de commande s'ouvre seul : ni liste d'équipage, ni messages en double.
assert.match(document.getElementById('vehiclePanel').innerHTML,/signalController/);assert.doesNotMatch(document.getElementById('vehiclePanel').innerHTML,/crewRoster|Équipage<|agresMessages|data-siren-mode/);
for(let i=0;i<4000&&own.status!=='scene';i++)game.advanceSimulation(.25);
assert.equal(own.status,'scene','L’engin part puis arrive sur les lieux');frames(2);assert(game.district.roofs.every(r=>r.visible),'toit remis après le départ');assert.equal(agresBody().aboard,own.id,'Le joueur reste à bord tant qu’il ne descend pas');
agresKitAction('tab','action');assert.match(document.getElementById('agresKit').innerHTML,/data-agres="alight"/,'Bouton « Descendre de l’engin »');agresKitAction('tab','action');
// Flèches à bord : engin arrêté, il descend et marche ; une touche restée enfoncée ne le fait pas descendre.
game.agresKey('ArrowUp',true,true);frames(2);assert.equal(agresBody().aboard,own.id,'Touche maintenue : il reste à bord');
{game.agresKey('ArrowUp');frames(20);game.agresKey('ArrowUp',false);assert.equal(agresBody().aboard,null,'Flèche sur les lieux : il descend');assert.equal(agresBody().visible,true);const door=cabDoor(own),p=agresBody().position;assert(Math.hypot(p[0]-door[0],p[1]-door[1])>3,'et il marche aussitôt');
 agresAction('board');frames(400,()=>!!agresBody().aboard);assert.equal(agresBody().aboard,own.id);}
agresAction('alight');frames(1);
assert.equal(agresBody().aboard,null);assert.equal(agresBody().visible,true);const door=cabDoor(own);assert(Math.hypot(agresBody().position[0]-door[0],agresBody().position[1]-door[1])<.3,'Il descend par la portière');
// Renforts : demandés depuis l'onglet Radio, police comprise.
{agresKitAction('tab','radio');const kitHtml=()=>document.getElementById('agresKit').innerHTML;assert.match(kitHtml(),/data-kit-reinforce/);
 const {police}=game,before=police.units.filter(v=>v.call===c.id&&v.requested).length;game.requestReinforcement('POLICE',c);assert.equal(police.units.filter(v=>v.call===c.id&&v.requested).length,before+1,'Une patrouille est demandée');
 assert(c.radio.some(r=>/Demande de concours : Police/.test(r.message||'')));game.requestReinforcement('POLICE',c);assert.equal(police.units.filter(v=>v.call===c.id&&v.requested).length,before+1,'Pas de double demande');state.freeStaff=14;game.requestReinforcement('FPT',c);assert(game.engines.some(e=>e.kind==='FPT'&&e.call===c.id),'FPT ou FPTL engagé sur un secours à personne');for(const e of game.engines)if(e.kind==='FPT'&&e.call===c.id)game.returnEngine(e);agresKitAction('tab','radio');}
// VLCG sur les lieux : il commande, le chef d'agrès ne demande plus de renfort ; en route, il ne change rien.
{const vlcg=game.engines.find(e=>e.kind==='VLCG'),was={call:vlcg.call,status:vlcg.status},modal=document.getElementById('modal'),kitHtml=()=>document.getElementById('agresKit').innerHTML,opened=modal.open;agresKitAction('tab','radio');
 vlcg.call=c.id;vlcg.status='enroute';renderRolePanel();assert.match(kitHtml(),/data-kit-reinforce/,'VLCG en route : demande possible');
 vlcg.status='scene';renderRolePanel();assert.doesNotMatch(kitHtml(),/data-kit-reinforce/,'VLCG sur les lieux : plus de demande de renfort');agresAction('reinforce');assert.equal(modal.open,opened,'Demande refusée');
 Object.assign(vlcg,was);renderRolePanel();assert.match(kitHtml(),/data-kit-reinforce/);agresKitAction('tab','radio');}
// Brancardage puis accueil à l'hôpital, joueur à pied : trois personnes au total.
{const saved={patientAssigned:own.patientAssigned,patientProgress:own.patientProgress,status:own.status,transportAt:own.transportAt,hospitalArrivedAt:own.hospitalArrivedAt},paused=state.paused;state.paused=true;own.patientAssigned=true;
 for(const p of[.55,.7,.85]){own.patientProgress=p;frames(2);assert.equal(crewCheck('Brancardage '+p),3);}
 own.status='hospital';own.hospitalArrivedAt=state.minute-5;own.transportAt=state.minute+10;frames(2);assert.equal(crewCheck('Hôpital'),3);
 Object.assign(own,saved);state.paused=paused;frames(2);}
// Retour : l'engin ne repart pas sans lui.
const at=own.model.position.clone();game.returnEngine(own);for(let i=0;i<200;i++)game.advanceSimulation(.25);
// Un appel spontané peut réengager l'engin pendant le retour : dans les deux cas il attend son chef.
assert(['returning','departing'].includes(own.status),own.status);{assert(own.model.position.distanceTo(at)<1,'L’engin attend le chef d’agrès avant de rentrer');assert.match(own.controlWaiting||'',/chef d’agrès/);
 agresAction('board');frames(400,()=>!!agresBody().aboard);assert.equal(agresBody().aboard,own.id);for(let i=0;i<200&&own.model.position.distanceTo(at)<=1;i++)game.advanceSimulation(.25);assert(own.model.position.distanceTo(at)>1,'Une fois à bord, l’engin rentre');}
// En route, on ne descend pas, et les flèches le disent au lieu de ne rien faire.
if(own.path&&agresBody().aboard){clock+=5000;assert.doesNotMatch(game.bannerText(),/qui roule/);game.agresKey('ArrowUp');game.agresKey('ArrowUp',false);assert.equal(agresBody().aboard,own.id);assert.match(game.bannerText(),/à bord de VSAV \d, qui roule/,'Le message passe devant ceux qui attendent');
 // Engin arrêté, quel que soit son état : la flèche fait descendre.
 const kept={path:own.path,status:own.status,controlWaiting:own.controlWaiting},paused=state.paused;state.paused=true;
 for(const status of['scene','ready','idle','hospital','departing','refilling','reconditioning','maintenance']){own.path=null;own.controlWaiting=null;own.status=status;state.agresAboard=own.id;frames(1);game.agresKey('ArrowUp');frames(10);game.agresKey('ArrowUp',false);assert.equal(agresBody().aboard,null,status+' : il descend');assert.equal(agresBody().visible,true,status);}
 Object.assign(own,kept);state.agresAboard=own.id;state.paused=paused;frames(1);}else assert.fail('L’engin devait rouler');
assert.match(agresBodyBar({id:'VSAV 1',path:[[0,0],[1,1]],model:{}},{aboard:true}),/data-agres="alight" disabled/);
state.role=undefined;state.playerEngine=null;state.agresChoice=null;
console.log('PASS chef d’agrès : marche libre (clic ou flèches), montée et descente à la demande, l’engin attend son chef pour partir et rentrer');

{const {AGRES_OUTFITS}=await import('../dist/agres-view.js'),{dressedResponder,OUTFIT_KEYS}=await import('../dist/outfits.js'),T=await import('three');
 assert.deepEqual([...OUTFIT_KEYS].sort(),Object.values((await import('../dist/services.js')).SERVICES).flatMap(s=>Object.keys(s.outfits)).sort(),'chaque bouton de tenue a son modèle');assert.equal(Object.keys(AGRES_OUTFITS).length,12);
 const world=new T.Group(),profile={name:'Essai',outfit:'fire',grade:'captain'};
 for(const look of OUTFIT_KEYS){const g=dressedResponder(world,look,profile);assert.equal(g.userData.kitOutfit,look);assert(g.children.length>=6,look);const size=new T.Box3().setFromObject(g).getSize(new T.Vector3());assert(size.y>1.7&&size.y<2.4,look+' '+size.y);}
 {let bag=false;dressedResponder(world,'sap',profile).traverse(x=>{if(/Sac|Valise/.test(x.name))bag=true;});assert(!bag,'pas de valise à la main du chef d’agrès');}
 console.log('PASS douze tenues, un modèle par bouton');}
