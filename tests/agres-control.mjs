import assert from 'node:assert/strict';
import './game-environment.mjs';
let clock=0;Object.defineProperty(performance,'now',{value:()=>clock,configurable:true});
const game=await import('../dist/scene.js');
const {state,engines,agresAction,agresBody,agresClickGround,renderRolePanel}=game;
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
{const from=agresBody().position;game.agresKey('ArrowUp');frames(20);game.agresKey('ArrowUp',false);const to=agresBody().position,moved=Math.hypot(to[0]-from[0],to[1]-from[1]);
 assert(moved>3&&moved<6,'Flèche haut : le personnage marche (~5 m/s) : '+moved.toFixed(2));frames(5);const still=agresBody().position;assert(Math.hypot(still[0]-to[0],still[1]-to[1])<.01,'Touche relâchée : il s’arrête');}
renderRolePanel();assert.match(document.getElementById('rolePanel').innerHTML,/Flèches/,'Aide : flèches pour marcher');
// Alerte : l'engin attend que son chef d'agrès soit monté.
const c={id:501,type:'SUAP',name:'Malaise sur la voie publique',setting:'sidewalk',scene:'patient',requires:'VSAV',casualties:'single',severity:0,at:state.minute,status:'waiting',duration:20,progress:0,allowComplications:false};
state.calls.push(c);game.onCall(c);state.freeStaff=14;game.dispatchUnits([own.id],c);assert.equal(own.status,'departing');
for(let i=0;i<400;i++)game.advanceSimulation(.25);
assert.equal(own.status,'departing','Pas de départ sans le chef d’agrès');assert.match(own.controlWaiting||'',/chef d’agrès/);
renderRolePanel();assert.match(document.getElementById('rolePanel').innerHTML,/data-agres="board"/,'Bouton « Monter dans l’engin »');
agresAction('board');frames(400,()=>!!agresBody().aboard);
assert.equal(agresBody().aboard,own.id,'Le personnage rejoint la portière et monte');assert.equal(agresBody().visible,false,'Dans la cabine, il disparaît');
for(let i=0;i<4000&&own.status!=='scene';i++)game.advanceSimulation(.25);
assert.equal(own.status,'scene','L’engin part puis arrive sur les lieux');assert.equal(agresBody().aboard,own.id,'Le joueur reste à bord tant qu’il ne descend pas');
renderRolePanel();assert.match(document.getElementById('rolePanel').innerHTML,/data-agres="alight"/,'Bouton « Descendre de l’engin »');
agresAction('alight');frames(1);
assert.equal(agresBody().aboard,null);assert.equal(agresBody().visible,true);const door=cabDoor(own);assert(Math.hypot(agresBody().position[0]-door[0],agresBody().position[1]-door[1])<.3,'Il descend par la portière');
// Retour : l'engin ne repart pas sans lui.
const at=own.model.position.clone();game.returnEngine(own);for(let i=0;i<200;i++)game.advanceSimulation(.25);
// Un appel spontané peut réengager l'engin pendant le retour : dans les deux cas il attend son chef.
assert(['returning','departing'].includes(own.status),own.status);{assert(own.model.position.distanceTo(at)<1,'L’engin attend le chef d’agrès avant de rentrer');assert.match(own.controlWaiting||'',/chef d’agrès/);
 agresAction('board');frames(400,()=>!!agresBody().aboard);assert.equal(agresBody().aboard,own.id);for(let i=0;i<200;i++)game.advanceSimulation(.25);assert(own.model.position.distanceTo(at)>1,'Une fois à bord, l’engin rentre');}
// En route, on ne descend pas.
assert.match(agresBodyBar({id:'VSAV 1',path:[[0,0],[1,1]],model:{}},{aboard:true}),/data-agres="alight" disabled/);
state.role=undefined;state.playerEngine=null;state.agresChoice=null;
console.log('PASS chef d’agrès : marche libre (clic ou flèches), montée et descente à la demande, l’engin attend son chef pour partir et rentrer');
