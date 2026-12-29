import assert from 'node:assert/strict';
// La prise de garde fermée par la croix ou Échap prend le poste affiché : le personnage est dans la cour et répond aux flèches.
import './game-environment.mjs';
const saved=new Map();globalThis.localStorage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,String(v)),removeItem:k=>saved.delete(k)};
const game=await import('../dist/scene.js'),{state,engines,showShiftBrief,agresBody}=game,$=id=>document.getElementById(id);
let clock=100000;const frames=n=>{for(let i=0;i<n;i++){clock+=50;globalThis.frame(clock);}};
const listeners=[];$('modal').addEventListener=(type,fn)=>{if(type==='close')listeners.push(fn);};$('modal').close=()=>{for(const fn of listeners.splice(0))fn();};
const start={},error={hidden:true};let role='agres',posts=['VSAV 3','EPA'];
const root=$('modalContent');root.querySelector=q=>q.includes('data-brief-start')?start:q.includes('rolePostsError')?error:q.includes('playerRole')?(role?{value:role}:null):null;
root.querySelectorAll=q=>q.includes('playerPost')?posts.map(value=>({value,checked:true,dataset:{}})):[];
const fresh=()=>{state.role=null;state.playerEngine=null;state.agresPosts=[];state.agresAboard=null;state.roleChosen=false;state.minute=state.shiftStart;state.paused=false;};
// Fenêtre dont le contenu a changé : aucun poste n’est pris à la place du joueur.
fresh();role=null;showShiftBrief();$('modal').close();assert.equal(state.roleChosen,false);
// Aucun piquet coché : le bouton l’explique et la fenêtre reste ouverte.
fresh();role='agres';posts=[];showShiftBrief();start.onclick();assert.equal(error.hidden,false);assert.equal(state.roleChosen,false);listeners.length=0;
// Croix ou Échap, avec plusieurs piquets ou un seul.
for(const choice of[['VSAV 3','EPA'],['VSAV 3']]){
fresh();posts=choice;showShiftBrief();$('modal').close();
assert.equal(state.role,'agres','Le poste affiché est pris');assert.equal(state.paused,false,'La garde commence');
frames(2);assert.equal(agresBody().visible,true,'Le personnage est dans la cour');
{const a=agresBody();assert(Math.hypot(a.look[0]-a.position[0],a.look[1]-a.position[1])<1,'La vue démarre sur lui '+JSON.stringify([a,state.agresPosts,state.playerEngine]));
 game.agresKey('ArrowRight');frames(8);const b=agresBody(),d=Math.hypot(b.position[0]-a.position[0],b.position[1]-a.position[1]);
 assert(d>1.5,'Il marche : '+d);assert.notEqual(b.leg,0,'Ses jambes bougent');assert(Math.hypot(b.look[0]-b.position[0],b.look[1]-b.position[1])<1.5,'La caméra l’accompagne');
 frames(60);const c=agresBody();assert(Math.hypot(c.look[0]-c.position[0],c.look[1]-c.position[1])<1.5,'Elle ne le perd pas');
 game.agresKey('ArrowRight',false);frames(40);assert(Math.abs(agresBody().leg)<.02,'Arrêté, ses jambes aussi');{const e=agresBody();assert(Math.hypot(e.look[0]-e.position[0],e.look[1]-e.position[1])<.1,'La vue se recentre');}
 // Appui relâché avant l'image suivante (constaté chez le joueur : il pivotait sans avancer) : un vrai pas, puis il s'arrête.
 const tap=k=>{game.agresKey(k);game.agresKey(k,false);},gap=(p,q)=>Math.hypot(q.position[0]-p.position[0],q.position[1]-p.position[1]);
 const t0=agresBody();tap('ArrowLeft');frames(20);const t1=agresBody();assert(gap(t0,t1)>1.3&&gap(t0,t1)<1.8,'Un appui bref : un pas, '+gap(t0,t1));frames(10);assert(gap(t1,agresBody())<.01,'Puis il s’arrête');
 for(let i=0;i<10;i++){tap('ArrowLeft');frames(4);}frames(10);const t2=agresBody();assert(gap(t1,t2)>9&&gap(t1,t2)<13,'Appuis enchaînés : marche continue, '+gap(t1,t2));
 tap('ArrowRight');frames(1);tap('ArrowLeft');frames(20);assert(gap(t2,agresBody())>1,'Le dernier appui l’emporte');}
}
console.log('PASS prise de garde : poste pris par la croix ou Échap, vue sur le personnage, caméra qui l’accompagne');
