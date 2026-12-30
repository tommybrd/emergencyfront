import {createRadioVoice} from './radio-voice.js';
let ctx,master,on=true,volume=.45,sampleUntil=0,pendingSound=null,sirenGain=0,smurSirenGain=0,heldGain=1,voiceSpeaking=false;
// Bip sélectif de départ : plus discret que le bipeur du commandant (retour joueur : trop fort).
const PAGER_GAIN=.3,CAPTAIN_PAGER_GAIN=.5;
const pager=new Audio(new URL('./bipeur.mp3',import.meta.url));pager.preload='auto';pager.volume=volume*PAGER_GAIN;
const captainPager=new Audio(new URL('./bipeur-commandant.wav',import.meta.url));captainPager.preload='auto';captainPager.volume=volume*CAPTAIN_PAGER_GAIN;
const twoTone=new Audio(new URL('./deux-tons.mp3',import.meta.url));twoTone.preload='auto';twoTone.volume=volume;
const oneShot=new Audio(new URL('./deux-tons.mp3',import.meta.url));oneShot.preload='auto';oneShot.loop=false;oneShot.volume=volume;
const smurToneUrl=new URL('./deux-tons-smur.wav',import.meta.url);
const smurTone=new Audio(smurToneUrl);smurTone.preload='auto';smurTone.volume=volume;
const smurOneShot=new Audio(smurToneUrl);smurOneShot.preload='auto';smurOneShot.loop=false;smurOneShot.volume=volume;
// Deux-tons d'une seconde environ, joués tels quels en boucle : Web Audio évite le blanc entre deux tours. Le volume est réglé ici, jamais dans les fichiers.
function loopClip(url,level){
 let buffer=null,loading=null,source=null,output=null,spare=null,value=0;
 const load=()=>{loading??=fetch(url).then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data)).then(b=>{buffer=b;}).catch(()=>{spare=new Audio(url);spare.loop=true;spare.volume=value;});};
 return {
  get paused(){return spare?spare.paused:!source;},
  get volume(){return value;},
  set volume(v){value=v*level;if(output)output.gain.value=value;if(spare)spare.volume=value;},
  play(){if(!ctx)return;if(spare){spare.play().catch(()=>{});return;}if(!buffer){load();return;}output??=ctx.createGain();output.connect(ctx.destination);output.gain.value=value;source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(output);source.start();},
  pause(){if(spare)spare.pause();if(source){source.stop();source.disconnect();source=null;}}
 };
}
const policeTone=loopClip(new URL('./sirene-police.wav',import.meta.url),.31),gendarmerieTone=loopClip(new URL('./sirene-gendarmerie.wav',import.meta.url),.42),buildingAlarm=loopClip(new URL('./alarme-incendie.wav',import.meta.url),.24);

export function sirenOnce(samu=false){if(!on)return;const clip=samu?smurOneShot:oneShot;clip.pause();clip.currentTime=0;clip.play().catch(()=>{});}
export const isSoundOn=()=>on;
export const getVolume=()=>volume;
export function sirenScheduleScale(minute){const h=minute/60%24;return (h>=21||h<7)?.42:1;}
export const radioVoice=createRadioVoice({enabled:()=>on&&volume>0,volume:()=>volume,onSpeaking:value=>{voiceSpeaking=value;},gap:1800});
globalThis.document?.addEventListener?.('visibilitychange',()=>{if(document.hidden)radioVoice.stop();});
async function ready(){ctx??=new(window.AudioContext||window.webkitAudioContext)();if(!master){master=ctx.createGain();master.connect(ctx.destination);}master.gain.value=on?volume:0;await ctx.resume();}
export async function toggleSound(){on=!on;if(!on)radioVoice.stop();else radioVoice.activate();await ready();if(!on){pendingSound=null;for(const clip of[oneShot,smurOneShot,twoTone,smurTone]){clip.pause();clip.currentTime=0;}stopPager();stopCaptainPager();}return on;}
export function setVolume(v){volume=Math.max(0,Math.min(1,v));if(!volume)radioVoice.stop();if(master)master.gain.value=on?volume:0;pager.volume=volume*PAGER_GAIN;captainPager.volume=volume*CAPTAIN_PAGER_GAIN;twoTone.volume=volume*(Date.now()<sampleUntil?1:sirenGain);smurTone.volume=volume*smurSirenGain;oneShot.volume=smurOneShot.volume=volume*heldGain;}
export function stopPager(){pager.pause();pager.currentTime=0;}
export function stopCaptainPager(){if(pendingSound==='captain')pendingSound=null;captainPager.pause();captainPager.currentTime=0;}
export async function activateAudio(){if(!on)return;radioVoice.activate();await ready();if(pendingSound){const type=pendingSound;pendingSound=null;sound(type);}}
export function sound(type,samu=false){if(!on)return;if(!ctx){if(['call','selective','routine','captain','printer'].includes(type))pendingSound=type;return;}if(type==='captain'){stopCaptainPager();captainPager.play().catch(()=>{});return;}if(type==='selective'){stopPager();pager.play().catch(()=>{});return;}if(type==='siren'){// Un départ simultané ne coupe pas l’enregistrement déjà en lecture.
 const clip=samu?smurTone:twoTone;if(clip.paused||clip.ended){clip.currentTime=0;clip.play().catch(()=>{});}return;}
 let t=ctx.currentTime;// Départ non urgent (prévention) : carillon doux à trois notes, distinct du bip du sélectif.
 const pattern=type==='routine'?[[660,.24],[880,.24],[660,.36]]:type==='call'?Array.from({length:12},(_,i)=>[i%2?440:480,.12]):type==='printer'?Array.from({length:24},(_,i)=>[120+(i%4)*65,.035]):[[1800,.045],[1300,.035]];for(const[f,d]of pattern){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type==='printer'?'sawtooth':'sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+.008);g.gain.setValueAtTime(.055,t+d-.008);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d);t+=d+.02;}}
export async function testPager(){if(!on)on=true;await ready();sound('selective');return on;}
export async function testCaptainPager(){if(!on)on=true;await ready();sound('captain');return on;}
export async function testTwoTone(){if(!on)on=true;await ready();sampleUntil=Date.now()+19000;twoTone.volume=volume;twoTone.pause();twoTone.currentTime=0;sound('siren');return on;}

export function stopSiren(samu=null){for(const clip of samu===true?[smurTone]:samu===false?[twoTone]:[twoTone,smurTone]){clip.pause();clip.currentTime=0;}}

// Audio.volume lève une erreur sur NaN ou Infinity : un gain invalide coupe le son sans casser l’image.
const unitGain=gain=>Number.isFinite(gain)?Math.max(0,Math.min(1,gain)):0;
export function syncSiren(active,gain=1,momentaryGain=1,smurActive=false,smurGain=gain){sirenGain=unitGain(gain);smurSirenGain=unitGain(smurGain);heldGain=unitGain(momentaryGain);oneShot.volume=smurOneShot.volume=volume*heldGain;if(Date.now()<sampleUntil)return;const duck=voiceSpeaking?.28:1;twoTone.volume=volume*sirenGain*duck;smurTone.volume=volume*smurSirenGain*duck;oneShot.volume=smurOneShot.volume=volume*heldGain*duck;twoTone.loop=smurTone.loop=true;if(active&&on)sound('siren');else if(!twoTone.paused)stopSiren(false);if(smurActive&&on)sound('siren',true);else if(!smurTone.paused)stopSiren(true);}

// Chaque force a son deux-tons : gendarmerie d'un côté, police (PM, PN, BAC) de l'autre.
export function syncBuildingAlarm(gain=0){syncLawTone(buildingAlarm,gain>.004,gain);}
function syncLawTone(clip,active,gain){clip.volume=volume*unitGain(gain)*(voiceSpeaking?.28:1);if(active&&on&&Date.now()>=sampleUntil){if(clip.paused)clip.play();}else if(!clip.paused)clip.pause();}
export function syncPoliceSiren(active,gain=0,gendarmerieActive=false,gendarmerieGain=0){syncLawTone(policeTone,active,gain);syncLawTone(gendarmerieTone,gendarmerieActive,gendarmerieGain);}
export function holdSiren(pressed,gain=heldGain,samu=false){heldGain=unitGain(gain);const clip=samu?smurOneShot:oneShot;clip.volume=volume*heldGain;clip.loop=true;if(pressed&&on){const other=samu?oneShot:smurOneShot;other.pause();other.currentTime=0;if(clip.paused||clip.ended){clip.currentTime=0;clip.play().catch(()=>{});}}else{for(const audio of [oneShot,smurOneShot]){audio.pause();audio.currentTime=0;}}}


// Bruits de camion (sons LaSonotheque.fr : 1443, 1298 et 1449) : moteur, bip de recul, manœuvre incendie et accélération du départ. Démarreur : Sound Fishing.
const truckClips={
 engine:{clip:new Audio(new URL('./moteur-camion.wav',import.meta.url)),level:.3},
 reverse:{clip:new Audio(new URL('./bip-recul.wav',import.meta.url)),level:.16},
 works:{clip:new Audio(new URL('./manoeuvre-incendie.mp3',import.meta.url)),level:.42},
 ignition:{clip:new Audio(new URL('./demarrage-camion.mp3',import.meta.url)),level:.85,once:true},
 departure:{clip:new Audio(new URL('./depart-camion.mp3',import.meta.url)),level:.5,once:true}
};
for(const item of Object.values(truckClips)){item.clip.preload='auto';item.clip.loop=!item.once;item.clip.preservesPitch=false;item.gain=0;}
export function stopTruckSounds(){for(const item of Object.values(truckClips)){item.gain=0;item.clip.pause();}}
globalThis.document?.addEventListener?.('visibilitychange',()=>{if(document.hidden)stopTruckSounds();});
export function startDeparture(){const {clip}=truckClips.departure;truckClips.departure.armed=true;clip.pause();clip.currentTime=0;}
// Deux engins qui démarrent ensemble : un seul coup de démarreur.
export function startIgnition(){const item=truckClips.ignition,{clip}=item;if(!clip.paused&&clip.currentTime<1.5)return;item.armed=true;clip.pause();clip.currentTime=0;}
export function syncTruckSounds(levels={},paused=false){
 if(!ctx||!on||paused){if(Object.values(truckClips).some(item=>!item.clip.paused))stopTruckSounds();return;}
 const duck=voiceSpeaking?.35:1;
 for(const [name,item]of Object.entries(truckClips)){
  const target=unitGain(levels[name]||0);
  // Montée et descente progressives ; le bip de recul et le démarreur, eux, sont nets.
  item.gain=name==='reverse'||name==='ignition'&&target>item.gain?target:item.gain+(target-item.gain)*.08;
  if(item.gain<.012&&target<.012){item.gain=0;if(!item.clip.paused)item.clip.pause();continue;}
  item.clip.volume=volume*unitGain(item.gain)*item.level*duck;
  if(name==='engine')item.clip.playbackRate=Math.max(.6,Math.min(1.4,levels.rate||1));
  if(item.once){if(!item.armed)continue;if(item.clip.ended){item.armed=false;continue;}}
  if(item.clip.paused)item.clip.play().catch(()=>{});
 }
}

// Full volume at vehicle-follow distance, then a smooth falloff to silence.
export function sirenDistanceGain(distance){const t=Math.max(0,Math.min(1,(distance-55)/300));return (1-t)*(1-t);}
// Screen visibility complements distance: nearby sirens outside the game view
// should be a faint background sound, including when a panel covers the engine.
export function sirenViewGain(distance,screen,covered=false){const base=sirenDistanceGain(distance);if(!screen||screen.z< -1||screen.z>1)return base*.035;const edge=Math.max(Math.abs(screen.x),Math.abs(screen.y)),t=Math.max(0,Math.min(1,(1.03-edge)/.18)),view=.035+.965*t*t*(3-2*t);return base*view*(covered?.08:1);}

// One shared noise bed: spatial gain follows the camera without extra audio files.
let ambience;
export function syncAmbience(levels={},paused=false){
 if(!ctx||!master)return;
 const gain=on&&!paused?Math.min(.055,(levels.fire||0)*.035+(levels.water||0)*.025+(levels.tools||0)*.03):0;
 if(!ambience&&gain>0){const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);let seed=73;for(let i=0;i<data.length;i++){seed=Math.imul(seed,1664525)+1013904223>>>0;data[i]=(seed/4294967296-.5)*.5;}const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),volumeNode=ctx.createGain();source.buffer=buffer;source.loop=true;filter.type='lowpass';filter.frequency.value=900;source.connect(filter);filter.connect(volumeNode);volumeNode.connect(master);volumeNode.gain.value=0;source.start();ambience={source,filter,gain:volumeNode};}
 if(ambience){ambience.filter.frequency.setTargetAtTime(levels.water>levels.fire?1800:600,ctx.currentTime,.2);ambience.gain.gain.setTargetAtTime(gain,ctx.currentTime,.2);}
}
