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
 assert(d>1.5,'Il marche : '+d);assert.notEqual(b.leg,0,'Ses jambes bougent');assert(Math.hypot(b.look[0]-a.look[0],b.look[1]-a.look[1])<.5,'Il avance à l’écran avant que la caméra ne suive');
 frames(60);const c=agresBody();assert(Math.hypot(c.look[0]-c.position[0],c.look[1]-c.position[1])<8,'La caméra ne le perd pas');
 game.agresKey('ArrowRight',false);frames(2);assert.equal(agresBody().leg,0,'Arrêté, ses jambes aussi');}
}
console.log('PASS prise de garde : poste pris par la croix ou Échap, vue sur le personnage, marche visible');
