import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const clips=[];
globalThis.Audio=class{constructor(src){this.src=String(src);this.paused=true;this.ended=false;this.currentTime=0;this.volume=1;this.playbackRate=1;this.plays=0;clips.push(this);}pause(){this.paused=true;}play(){this.paused=false;this.ended=false;this.plays++;return Promise.resolve();}};
const node=()=>({gain:{value:0},connect(){}});
globalThis.window={AudioContext:class{constructor(){this.destination={};this.currentTime=0;}createGain(){return node();}resume(){return Promise.resolve();}}};
const {vehicleSoundLevels,engineDistanceGain,DEPARTURE_SECONDS}=await import('../dist/vehicle-sounds.js');
const {activateAudio,syncTruckSounds,startDeparture,setVolume}=await import('../dist/audio.js');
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
// Lecture : rien avant l'activation du son, montée progressive, tout s'arrête en pause.
syncTruckSounds({engine:1});assert.equal(clip('moteur-camion.wav').plays,0);
await activateAudio();setVolume(.5);
for(let i=0;i<80;i++)syncTruckSounds({engine:1,rate:1.06,reverse:1});
const engine=clip('moteur-camion.wav'),reverse=clip('bip-recul.wav'),departure=clip('depart-camion.mp3');
assert(!engine.paused&&engine.loop&&engine.volume>.1&&engine.volume<.2);assert.equal(engine.playbackRate,1.06);assert(!reverse.paused);assert.equal(departure.plays,0);
syncTruckSounds({engine:1,reverse:0});assert(reverse.paused,'The reverse beep stops at once');
startDeparture();for(let i=0;i<40;i++)syncTruckSounds({departure:1});assert.equal(departure.plays,1);departure.ended=true;departure.paused=true;for(let i=0;i<5;i++)syncTruckSounds({departure:1});assert.equal(departure.plays,1,'Played once per departure');
syncTruckSounds({engine:1},true);assert(engine.paused);
for(const file of ['moteur-camion.wav','bip-recul.wav'])assert.equal(readFileSync(new URL('../dist/'+file,import.meta.url)).toString('ascii',0,4),'RIFF');
console.log('PASS moteur, bip de recul, manœuvre incendie et départ : niveaux, distance et arrêt en pause');
