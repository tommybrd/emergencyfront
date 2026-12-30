import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const clips=[];
globalThis.Audio=class{constructor(src){this.src=String(src);this.paused=true;this.ended=false;this.currentTime=0;this.volume=1;this.playbackRate=1;this.plays=0;clips.push(this);}pause(){this.paused=true;}play(){this.paused=false;this.ended=false;this.plays++;return Promise.resolve();}};
const node=()=>({gain:{value:0},connect(){}});
globalThis.window={AudioContext:class{constructor(){this.destination={};this.currentTime=0;}createGain(){return node();}resume(){return Promise.resolve();}}};
const {vehicleSoundLevels,engineDistanceGain,DEPARTURE_SECONDS,trackIgnition,engineRunning,IGNITION_SECONDS}=await import('../dist/vehicle-sounds.js');
const {activateAudio,syncTruckSounds,startDeparture,startIgnition,setVolume}=await import('../dist/audio.js');
const clip=name=>clips.find(c=>c.src.endsWith(name)),near=()=>1;
const truck=extra=>({kind:'FPT',status:'enroute',crew:6,path:[1,2],nozzles:{lance:0},hoses:[],...extra});
assert.equal(engineDistanceGain(10),1);assert(engineDistanceGain(80)<.4);assert.equal(engineDistanceGain(200),0);
// Moteur : plus discret à l'arrêt, muet en remise ; une berline ne fait pas un bruit de camion.
const level=(list,calls=[],now=1e6)=>vehicleSoundLevels(list,calls,near,now);
assert.equal(level([truck()]).engine,1);assert(level([truck({controlWaiting:'Feu rouge'})]).engine<.6);
assert.equal(level([truck({status:'ready',path:null})]).engine,0);assert.equal(level([truck({kind:'VLCG'})]).engine,0);assert(level([truck({kind:'VSAV'})]).engine<.5);
// Bip de recul : seulement quand l'engin recule vraiment.
assert.equal(level([truck({reversing:true})]).reverse,1);assert.equal(level([truck({reversing:true,controlWaiting:'Passage'})]).reverse,0);assert.equal(level([truck()]).reverse,0);
// EPA : même bip tant que l'échelle ou les stabilisateurs bougent, silence dès qu'ils s'arrêtent.
const ladder=aerial=>level([{kind:'EPA',status:'scene',crew:2,path:null,nozzles:{lance:0},hoses:[],aerial:{mode:'position',phase:'idle',waiting:null,extension:.4,stabilizers:1,...aerial}}]).reverse;
for(const phase of['stabilize','raise','lower','pack'])assert.equal(ladder({phase}),1,phase);
for(const phase of['idle','attack','deployed','connect'])assert.equal(ladder({phase}),0,phase);
assert.equal(ladder({phase:'raise',waiting:'Pas de place'}),0);assert.equal(ladder({phase:'pack',mode:null,extension:0,stabilizers:0}),0);
// Manœuvre : lance ou alimentation sur un feu en cours.
const fire={id:1,type:'INC',status:'active'},scene=x=>truck({status:'scene',path:null,call:1,...x});
assert.equal(level([scene({nozzles:{lance:1}})],[fire]).works,1);assert.equal(level([scene()],[fire]).works,0);assert.equal(level([scene({nozzles:{lance:1}})],[{...fire,type:'OD'}]).works,0);
assert.equal(level([truck({leftAt:1e6-2000})]).departure,1);assert.equal(level([truck({leftAt:1e6-DEPARTURE_SECONDS*1000-1})]).departure,0);
// Démarreur : une fois, quand le moteur s'allume vraiment.
{const e=truck({status:'ready',path:null,crew:0}),at=(minute,now)=>trackIgnition([e],minute,now).length;
 assert.equal(at(0,1e4),0);Object.assign(e,{status:'departing',crew:3,alertAt:0,boarding:[{duration:1},{duration:2},{duration:3}]});
 assert.equal(at(.5,2e4),0,'Personne à bord : moteur arrêté');assert.equal(engineRunning(e),false);assert.equal(at(1.5,21e3),0,'Le chef seul ne démarre pas');
 assert.equal(at(2,22e3),1,'Conducteur à bord : démarreur');assert.equal(at(2.1,22016),0,'Une seule fois');
 assert.equal(level([e],[],22100).ignition,1);assert.equal(level([e],[],22100).engine,0,'Pas de ronronnement sous le démarreur');assert(level([e],[],24e3).engine>0);assert.equal(level([e],[],22e3+IGNITION_SECONDS*1000).ignition,0);
 Object.assign(e,{status:'enroute',path:[1]});assert.equal(at(4,3e4),0,'Départ : déjà en marche');
 Object.assign(e,{status:'scene',path:null});assert.equal(at(9,6e4),0);e.engineManual=false;assert.equal(at(9,61e3),0);e.engineManual=true;assert.equal(at(9,61500),1,'Bouton Moteur : démarreur tout de suite');
 Object.assign(e,{status:'returning',path:[1]});at(12,7e4);assert.equal(e.engineManual,null,'Le bouton ne vaut plus après un trajet');
 Object.assign(e,{status:'awaiting',path:null});assert.equal(at(13,8e4),0);e.path=[1];assert.equal(at(13,81e3),0,'Courte coupure entre deux étapes : silence');e.path=null;at(14,9e4);e.path=[1];assert.equal(at(15,95e3),1);
 assert.equal(trackIgnition([truck()],0,0).length,0,'Partie reprise : pas de démarreur pour un moteur déjà en marche');}
// Lecture : rien avant l'activation du son, montée progressive, tout s'arrête en pause.
syncTruckSounds({engine:1});assert.equal(clip('moteur-camion.wav').plays,0);
await activateAudio();setVolume(.5);
for(let i=0;i<80;i++)syncTruckSounds({engine:1,rate:1.06,reverse:1});
const engine=clip('moteur-camion.wav'),reverse=clip('bip-recul.wav'),departure=clip('depart-camion.mp3');
assert(!engine.paused&&engine.loop&&engine.volume>.1&&engine.volume<.2);assert.equal(engine.playbackRate,1.06);assert(!reverse.paused);assert.equal(departure.plays,0);
syncTruckSounds({engine:1,reverse:0});assert(reverse.paused,'The reverse beep stops at once');
startDeparture();for(let i=0;i<40;i++)syncTruckSounds({departure:1});assert.equal(departure.plays,1);departure.ended=true;departure.paused=true;for(let i=0;i<5;i++)syncTruckSounds({departure:1});assert.equal(departure.plays,1,'Played once per departure');
{const starter=clip('demarrage-camion.mp3');assert.equal(starter.plays,0);startIgnition();syncTruckSounds({ignition:1});assert(!starter.paused&&!starter.loop&&starter.volume>.4,'Démarreur net dès la première image');starter.currentTime=.5;startIgnition();assert.equal(starter.currentTime,.5,'Deux engins ensemble : un seul coup de démarreur');starter.ended=true;starter.paused=true;syncTruckSounds({ignition:1});assert.equal(starter.plays,1);}
syncTruckSounds({engine:1},true);assert(engine.paused);
for(const file of ['moteur-camion.wav','bip-recul.wav'])assert.equal(readFileSync(new URL('../dist/'+file,import.meta.url)).toString('ascii',0,4),'RIFF');
console.log('PASS moteur, bip de recul, manœuvre incendie et départ : niveaux, distance et arrêt en pause');
