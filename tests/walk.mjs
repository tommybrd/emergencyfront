import assert from 'node:assert/strict';
import {createWalk,turnTo,WALK_SPEED,RUN_SPEED,TAP} from '../dist/walk.js';
const run=(w,p,seconds,dt=1/60,log)=>{for(let t=0;t<seconds-1e-9;t+=dt){const k=w.pressed(dt),x=(k.has('ArrowRight')?1:0)-(k.has('ArrowLeft')?1:0),s=w.step(p,x,0,dt);log?.push(s);}};
// Touche maintenue : la vitesse monte sans à-coup, puis s'éteint au relâchement.
{const w=createWalk(),p={x:0,z:0},v=[];w.press('ArrowRight');run(w,p,1,1/60,v);assert(v[0]<1.2,'Départ progressif');assert(Math.abs(v.at(-1)-WALK_SPEED)<.05);assert(v.every((s,i)=>!i||Math.abs(s-v[i-1])<.8),'Aucun saut de vitesse');w.release('ArrowRight');const at=p.x;run(w,p,1);assert.equal(w.step(p,0,0,1/60),0);assert(p.x-at<1,'Arrêt court : '+(p.x-at));}
// Appui relâché aussitôt : un vrai pas. Appuis répétés : il ne s'arrête jamais entre deux.
{const w=createWalk(),p={x:0,z:0};w.press('ArrowRight');w.release('ArrowRight');run(w,p,2);assert(p.x>1.3&&p.x<2.2,'Un pas : '+p.x);}
{const w=createWalk(),p={x:0,z:0},v=[];for(let i=0;i<8;i++){w.press('ArrowRight');w.release('ArrowRight');run(w,p,.45,1/60,i?v:undefined);}assert(Math.min(...v)>1,'Marche continue : '+Math.min(...v));}
// Relâchée après un appui long, la touche ne compte plus dès l'image suivante.
{const w=createWalk();w.press('ArrowUp');for(let i=0;i<60;i++)w.pressed(1/60);w.release('ArrowUp');assert.equal(w.pressed(1/60).size,0);}
// Le dernier appui l'emporte ; même distance quelle que soit la cadence d'images.
{const w=createWalk(),p={x:0,z:0};w.press('ArrowRight');w.release('ArrowRight');w.press('ArrowLeft');w.release('ArrowLeft');run(w,p,1);assert(p.x<-1);}
{const d=dt=>{const w=createWalk(),p={x:0,z:0};w.press('ArrowRight');run(w,p,2,dt);return p.x;};assert(Math.abs(d(1/75)-d(1/30))<.15);}
// Espace : la course accélère et ralentit en douceur, et s'arrête avec la fenêtre.
{const w=createWalk(),p={x:0,z:0},v=[];w.press('ArrowRight');run(w,p,1);w.running=true;run(w,p,1,1/60,v);assert(Math.abs(v.at(-1)-RUN_SPEED)<.05);assert(v.every((s,i)=>!i||s-v[i-1]<.8),'Accélération douce');w.running=false;run(w,p,1);assert(Math.abs(w.step(p,1,0,1/60)-WALK_SPEED)<.05,'Retour à la marche');w.running=true;w.releaseAll();assert.equal(w.running,false);w.press('ArrowRight');w.running=true;run(w,p,.1);w.clear();assert.equal(w.running,false);}
assert(Math.abs(turnTo(3,-3,1)-(3+(2*Math.PI-6)))<1e-9,'Demi-tour par le plus court chemin');assert(TAP>0);
console.log('PASS marche : départ et arrêt progressifs, appuis brefs, cadence d’images');
