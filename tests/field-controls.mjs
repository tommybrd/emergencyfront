import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import './game-environment.mjs';
import * as T from 'three';
import {vehicle,medicalResponder} from '../dist/models.js';
import {signalPanel,vehicleConsole as consoleFor} from '../dist/vehicle-console.js';
import {radioTitle} from '../dist/radio-titles.js';
import {agresPanel,agresKit,agresOutfit,sceneOrders,radioQueue} from '../dist/agres-view.js';
import {callLead,playerLeads,playerRuns} from '../dist/player-role.js';
import {capability} from '../dist/operations.js';
import {departureOrder} from '../dist/guard-campaign.js';
import {salleSpec,salleCallOf} from '../dist/salle-vehicle.js';
import {tickExtrications,extricationStatus} from '../dist/extrication.js';
import {remainingRouteDistance,smoothRoute} from '../dist/route3d.js';
import {sirenViewGain,sirenScheduleScale} from '../dist/audio.js';
import {formatRadio} from '../dist/radio-voice.js';
import {reserveParking} from '../dist/parking.js';
import {locateIncident} from '../dist/incident-location.js';
import {installAmberEffects,updateAmberEffects,installRotaryBeacons,installBlueLedEffects,updateBlueLedEffects} from '../dist/rotary-beacons.js';
import {setNozzle,setLanceFlow,nozzleLimit,tickWater,initWater,tickEquipment,stow} from '../dist/hydraulics.js';
import {dynamicTube} from '../dist/dynamic-tube.js';
import {supplyCrew} from '../dist/supply-crew.js';
import {recallButtonState,cancelVolunteer,volunteerPanel,requestVolunteers,tickVolunteers,volunteerPool} from '../dist/reinforcements.js';
import {createShift} from '../dist/sim.js';
import {createTrafficControl} from '../dist/traffic-control.js';
import {vehicleConsole,lancePopup} from '../dist/vehicle-console.js';
const world=new T.Scene(),model=vehicle(world,'FPT'),engine={id:'FPTSR',kind:'FPT',model,size:6,status:'scene'};
const parking=reserveParking(engine,{type:'INC',target:[250,160],accessTarget:[250,160],actionPoint:[250,169]},[engine]);assert(Math.hypot(parking.target[0]-250,parking.target[1]-169)<40,'Park near the incident, not at the start of a long road');assert(parking.target[1]>160,'Prefer the incident side of the road');
for(let i=0;i<12;i++){const c={id:i,type:'INC',name:'Feu',setting:'tower',target:[0,0]};locateIncident(c,()=>i/12);const slot=reserveParking(engine,c,[engine]);assert(Math.hypot(slot.target[0]-c.actionPoint[0],slot.target[1]-c.actionPoint[1])<75,'Building access remains close while leaving intersections clear');}
assert.equal(remainingRouteDistance([3,0],[[0,0],[10,0],[10,20]],1),27);assert.equal(remainingRouteDistance([10,12],[[0,0],[10,0],[10,20]],2),8);assert.equal(remainingRouteDistance([0,0],null),null);
assert.equal(sirenViewGain(30,{x:0,y:0,z:0}),1);assert(sirenViewGain(30,{x:1.3,y:0,z:0})<=.04);assert(sirenViewGain(30,{x:0,y:0,z:0},true)<.1);assert.equal(sirenViewGain(400,{x:0,y:0,z:0}),0);assert.equal(sirenScheduleScale(12*60),1);assert(sirenScheduleScale(23*60)<.5);assert(sirenScheduleScale(6*60)<.5);
assert.equal(formatRadio(12,'VSAV 1','Sur les lieux. Reconnaissance en cours.'),'Centre de secours, ici VSAV 1, intervention 12. Sur les lieux. Reconnaissance en cours.');
assert.equal(formatRadio(12,'VSAV 1','prend le départ — en route sur les lieux.'),'Centre de secours, ici VSAV 1, intervention 12. Départ, en route sur les lieux.');
const medic=medicalResponder(world);assert(!medic.userData.interventionHelmet?.visible,'SAP responder starts without a helmet');assert.equal(medic.userData.uniform,'ssuap');
const ambulance=vehicle(world,'VSAV');installBlueLedEffects(ambulance);updateBlueLedEffects(ambulance,true,20,true);assert(ambulance.userData.blueLedEffects.lamps.some(l=>l.glow.visible));assert(ambulance.userData.blueLedEffects.lamps.some(l=>!l.glow.visible),'LED modules alternate instead of one global flash');
const light=vehicle(world,'FPT',undefined,{lightPump:true});installRotaryBeacons(light);installAmberEffects(light);assert.equal(light.userData.rotaryBeacons.length,2);assert(light.userData.beacons.every(l=>l.geometry.type==='CylinderGeometry'));assert.equal(light.userData.rearAmber.length,8);
const amberConsole=vehicleConsole({kind:'FPT',status:'scene',model:light,capacity:2000,water:2000,crew:4,nozzles:{lance:0}});const amberKeys=amberConsole.match(/<button[^>]*amberMain[^>]*>/g);assert.equal(amberKeys?.length,1,'Une seule touche orange');assert(!amberConsole.includes('>OFF</button>'));assert(/data-amber-mode="off"[^>]*aria-pressed="true"/.test(amberKeys[0]),'Allumé sur les lieux : la touche coupe');
{const unlit=vehicleConsole({kind:'FPT',status:'scene',amber:false,model:light,capacity:2000,water:2000,crew:4,nozzles:{lance:0}});assert(!unlit.includes('amberModes'),'Le sens ne se choisit que rampe allumée');assert(!/data-amber-mode="off"/.test(unlit));assert(/amberMain[^>]*aria-pressed="false"/.test(unlit));}
updateAmberEffects(light,true,'alternate',1000,true);assert(light.userData.amberEffects.beam.visible);assert(light.userData.amberEffects.lamps.some(l=>l.glow.visible));updateAmberEffects(light,false,'alternate',1000,true);assert(!light.userData.amberEffects.beam.visible);assert(light.userData.amberEffects.lamps.every(l=>!l.glow.visible));
// Establishment and packing reuse their geometry, with an actual reel and crew
// travelling round the chassis to a hydrant in front of the truck.
model.position.set(260,.2,27);model.rotation.y=Math.PI/2;initWater(engine);engine.hydrant={position:new T.Vector3(271,0,34)};
const visuals=supplyCrew(world,[engine]),record=visuals.records[0],geometry=record.hose.geometry;const phases=new Set(),locations=[];
for(let i=0;i<40;i++){tickEquipment(engine,.5);visuals(i);phases.add(record.phase);if(record.crew[0].visible)locations.push(record.crew[0].position.clone());assert.equal(record.hose.geometry,geometry);assert([...geometry.attributes.position.array].every(Number.isFinite));}
assert(phases.has('unloading')&&phases.has('laying')&&phases.has('connecting')&&phases.has('returning'));assert(locations.some(p=>p.distanceTo(locations[0])>5));assert(record.reel.g.visible);assert(record.hose.visible);assert(record.crew.every(p=>!p.visible));
stow(engine);tickEquipment(engine,3);visuals(41);assert(record.crew.every(p=>p.visible));tickEquipment(engine,12);visuals(50);assert(!record.group.visible);
const shift=createShift();shift.minute=22*60;const menu=volunteerPanel(shift);assert.equal((menu.match(/data-recall-level=/g)||[]).length,2);assert(menu.includes('Équipe d’astreinte'));const first=requestVolunteers(shift,1,()=>0);assert.equal(first,10);assert.equal(requestVolunteers(shift,1),0);assert.equal(requestVolunteers(shift,2,()=>0),27);assert.equal(volunteerPool(shift).length+shift.roster.length,50);shift.minute+=30;tickVolunteers(shift,()=>{});assert.equal(shift.roster.filter(p=>p.kind==='SPV'&&p.present).length,37);
// Vehicles can enter the safety disc in a queue: the leader needs the grant,
// even if a following emergency vehicle appears first in the engine array.
const lead={model:vehicle(world,'VLCG'),path:[[-5,2.1],[70,2.1]],segment:1,status:'traffic'},follower={model:vehicle(world,'VSAV'),path:[[-16,2.1],[70,2.1]],segment:1,status:'enroute'};
lead.model.position.set(-5,0,2.1);follower.model.position.set(-16,0,2.1);lead.model.rotation.y=follower.model.rotation.y=Math.PI/2;
const control=createTrafficControl([[0,0]]);control.update([follower,lead],0);assert.equal(control.reason(lead,-4,2.1),null);assert.equal(control.reason(follower,-15,2.1),null,'Same lane and exit: the follower crosses in convoy, spacing stays physical');lead.model.position.x=40;control.update([follower,lead],1);assert.equal(control.reason(follower,-15,2.1),null);
// A clear first metre must not authorize a turn that becomes blocked midway.
const turner={model:vehicle(world,'VLCG'),path:smoothRoute([[-22,2.1],[-2.1,2.1],[-2.1,60]]),segment:1,status:'traffic'},obstacle={model:vehicle(world,'VLCG'),path:null,status:'ready'};
turner.model.position.set(-22,0,2.1);turner.model.rotation.y=Math.PI/2;obstacle.model.position.set(-2.1,0,12);
const curvedControl=createTrafficControl([[0,0]]);curvedControl.update([turner,obstacle],0);assert(curvedControl.reason(turner,-17,2.1),'Wait outside a turn whose exit lane is obstructed');
obstacle.model.position.z=55;curvedControl.update([turner,obstacle],1);assert.equal(curvedControl.reason(turner,-17,2.1),null,'Grant the complete turn as soon as its path is clear');
const tube=dynamicTube(2,6);tube.points.forEach((p,i)=>p.set(0,0,i));tube.update(.1);const points=tube.geometry.attributes.position,normal=tube.geometry.attributes.normal,index=tube.geometry.index.array;const a=new T.Vector3().fromBufferAttribute(points,index[0]),b=new T.Vector3().fromBufferAttribute(points,index[1]),d=new T.Vector3().fromBufferAttribute(points,index[2]),out=new T.Vector3().fromBufferAttribute(normal,index[0]);assert(b.sub(a).cross(d.sub(a)).dot(out)>0,'Hoses have outward-facing triangles and remain visible from outside');
console.log('PASS nearby parking, remaining road distance, off-screen sirens, concise radio, helmets, FPTL and amber lamps, visible hose crew/reel, two recall groups and intersection queue leader');

for(const kind of ['EPA','CCGC','CCF'])for(const signalStyle of ['standard','round','wide']){const m=vehicle(new T.Group(),kind,undefined,{signalStyle});assert(m.userData.beacons.every(b=>b.geometry.type==='CylinderGeometry'),kind+' must not have isolated square beacons');}
console.log('PASS standalone beacons round on EPA, tankers and all forest trucks, including legacy styles');

const recallShift=createShift();recallShift.minute=9*60;
assert(requestVolunteers(recallShift,1,()=>0)>0);
assert(recallButtonState(recallShift,1).active);
assert(recallButtonState(recallShift,1).disabled);
const batchCount=recallShift.recallBatches.length;
assert.equal(requestVolunteers(recallShift,1,()=>0),0);
assert.equal(recallShift.recallBatches.length,batchCount);
assert(!recallButtonState(recallShift,2).disabled,'General recall remains available after duty recall');
cancelVolunteer(recallShift,recallShift.recallBatches[0].id);
assert(!recallButtonState(recallShift,1).disabled,'Cancelled recall can be requested again');
requestVolunteers(recallShift,1,()=>0);recallShift.minute+=30;tickVolunteers(recallShift,()=>{});
assert(recallButtonState(recallShift,1).disabled,'Recall remains marked after crew arrival');
console.log('PASS recall feedback, duplicate prevention, escalation, cancellation and arrivals');

const smallCrew={kind:'CCF',status:'scene',crew:4};initWater(smallCrew);
assert(!setNozzle(smallCrew,'large',1),'CCF: no 500 L/min lance');assert(setNozzle(smallCrew,'lance',2));
tickEquipment(smallCrew,30);tickWater(smallCrew,1);assert.equal(smallCrew.flow,500);
assert(!setNozzle(smallCrew,'lance',3),'No third line');assert(!setLanceFlow(smallCrew,0,500),'CCF lance capped at 250 L/min');assert(setLanceFlow(smallCrew,1,150));
tickWater(smallCrew,1);assert.equal(smallCrew.flow,400);
smallCrew.buildingCrew=2;tickWater(smallCrew,1);assert.equal(smallCrew.flow,0);
smallCrew.buildingCrew=0;assert.equal(nozzleLimit(smallCrew),2);
smallCrew.crew=6;assert.equal(nozzleLimit(smallCrew),2);assert(!setNozzle(smallCrew,'large',1));
smallCrew.crew=4;smallCrew.hydrant={};smallCrew.supplyProgress=.5;assert.equal(nozzleLimit(smallCrew),0);
console.log('PASS CCF: no large hose, two small or LDT + small, shared water, busy crew gating, no third line');
for(const [minute,expected] of [[7*60,1],[21*60,.42],[6*60+59,.42],[20*60+59,1]]){
 assert.equal(sirenScheduleScale(minute),expected);
}
assert.doesNotMatch(vehicleConsole({kind:'VSAV',status:'ready',model:ambulance}),/data-siren-mode|sirenModes/);
console.log('PASS volume du deux-tons automatique, réduit de 21 h à 7 h, sans réglage dans le panneau');

for(const options of [{lightForest:true,tankCapacity:2000},{tankCapacity:4000},{tankCapacity:8000,longChassis:true}]){
 const forest={...options,kind:'CCF',status:'scene',crew:4,model:vehicle(new T.Scene(),'CCF',undefined,options)};initWater(forest);
 assert(setNozzle(forest,'lance',2));assert(!setNozzle(forest,'large',1));assert(!setNozzle(forest,'lance',3));
 const html=vehicleConsole(forest,{incident:{type:'INC'}});assert.doesNotMatch(vehicleConsole(forest,{incident:{type:'INC'},lanceOrders:false}),/data-nozzle|Établir une lance/,'chef d’agrès : lances dans l’onglet Action seulement');assert(html.includes('data-nozzle="lance"'));const popup=lancePopup(forest,{type:'INC'},0);assert(popup.includes('data-lance-flow="250"'));assert(!popup.includes('data-lance-flow="500"'));
}
console.log('PASS CCFL, CCFM and CCFS consoles expose only LDT and small hoses with two-line capacity');

for(const kind of ['SAMU','POLICE']){const panel=signalPanel({kind,beacons:true,siren:false},{prefix:'data-unit-'});assert.match(panel,/data-unit-blue/);assert.match(panel,/data-unit-siren-once/);assert.equal(panel.match(/hornKey/g).length,2,'sirène et coup bref : même couleur');assert.match(panel,/>BREF/);assert.doesNotMatch(panel,/APPEL/);assert.doesNotMatch(panel,/data-siren-mode/);}
assert.doesNotMatch(readFileSync(new URL('../dist/vehicle-console.js',import.meta.url),'utf8'),/manual-place/,'plus de touche de placement libre');
console.log('PASS pupitre SAMU et police : bleus, sirène et appel');

{const vsr={id:'VSR',kind:'VSR',call:7,status:'scene',crew:3},call={id:7,status:'open',reconComplete:true,extrication:{patient:0,progress:0,approach:0,packing:0,unitId:null,done:false},patients:[{trapped:true}]},said=[];
 tickExtrications([call],[vsr],1,(c,u,m)=>said.push(m),()=>true);assert.equal(call.extrication.progress,0,'désincarcération attend l’ordre du joueur');assert.match(extricationStatus(call),/à lancer/);
 call.extrication.ordered=true;tickExtrications([call],[vsr],7,(c,u,m)=>said.push(m),()=>true);tickExtrications([call],[vsr],3,(c,u,m)=>said.push(m),()=>true);assert(call.extrication.progress>0,'ordre donné : l’opération progresse');
 const auto={extrication:{patient:0,progress:0,approach:0,packing:0,unitId:null,done:false},id:8,status:'open',reconComplete:true,patients:[{trapped:true}]};tickExtrications([auto],[{...vsr,call:8}],7,()=>{},null);assert.equal(auto.extrication.ordered,true,'sans poste imposé : lancement automatique');}
console.log('PASS désincarcération sur ordre du joueur');

{const e={id:'FPTSR',kind:'FPT',status:'scene',call:3,capacity:3000,water:3000,nozzles:{lance:2},hoses:[{index:0,flow:250},{index:1,flow:250}],crew:6,model:{position:{x:0,z:0}}},c={id:3,type:'INC',reconComplete:true,accessClosed:true,victimCount:1,reconLaunched:true,reconProgress:1,siteCompletedAt:null,target:[10,10]};
 const html=sceneOrders(e,c,[e]).html,tablet=agresPanel({agresChoice:'FPTSR'},e,c,[e]);assert.doesNotMatch(tablet,/data-agres(-lance)?=/,'la tablette suit, elle ne commande pas');assert.match(tablet,/2 \/ \d binômes engagés/);assert.match(html,/data-agres="lance\+"[^>]*>Établir une lance[^]*data-agres="lance-"[^>]*>Replier une lance[^]*data-agres="hydrant"/);
 assert.match(agresKit({tab:'action',engine:e,person:{aboard:false,distance:2},orders:{html,due:true}}),/kitOrders[^]*data-agres="access"[^]*data-agres="board"/,'ordres puis montée dans l’engin');assert.match(agresKit({orders:{html,due:true}}),/un ordre à donner/);assert.equal(sceneOrders({...e,status:'enroute'},c,[e]).html,'','en route : aucun ordre');
 assert.match(html,/data-agres="access"/,'chef d’agrès : ouvrir la porte');assert.match(html,/data-agres-lance="1"/,'chef d’agrès : réglage de chaque binôme');assert.doesNotMatch(html,/data-agres="console"/);const person=body=>agresKit({tab:'action',engine:e,person:body});assert.match(person({aboard:false,distance:20}),/À pied · 20 m[^]*data-agres="board"/,'chef d’agrès : monter dans l’engin');assert.match(person({aboard:true}),/data-agres="alight"/,'chef d’agrès : descendre de l’engin');assert.match(agresKit({person:{aboard:false,engineWaiting:true}}),/vous attend/);assert.doesNotMatch(agresKit({person:{aboard:false}}),/vous attend/);}
console.log('PASS poste chef d’agrès : porte, binômes, montée et descente');

{const mk=(id,kind,status,since)=>({id,kind,call:5,status,sceneSince:since,capacity:kind==='FPT'?3000:0,nozzles:{lance:0},hoses:[],crew:4,model:{position:{x:0,z:0}}}),c={id:5,type:'INC',reconComplete:false,siteCompletedAt:null,target:[0,0]};
 const fpt=mk('FPT 1','FPT','scene',3),vsav=mk('VSAV 1','VSAV','scene',1),vlcg=mk('VLCG','VLCG','enroute');
 assert.equal(callLead(c,[fpt,vsav]).id,'VSAV 1','le premier arrivé est référent');
 for(const status of['departing','enroute'])assert.equal(callLead(c,[fpt,vsav,{...vlcg,status}]).id,'VSAV 1','le VLCG en route ne commande pas encore');assert.equal(callLead(c,[fpt,vsav,{...vlcg,status:'scene'}]).id,'VLCG','le VLCG dirige une fois sur les lieux');
 const s={role:'agres',playerEngine:'FPT 1'};assert.equal(playerLeads(s,c,[fpt,vsav]),false);assert.equal(playerLeads(s,c,[fpt]),true,'référent : prend la direction');
 assert.doesNotMatch(sceneOrders(fpt,c,[fpt,vsav,{...vlcg,status:'scene'}]).html,/data-agres="recon"/,'sous les ordres du VLCG : pas de reconnaissance à lancer');
 assert.match(sceneOrders(fpt,c,[fpt]).html,/data-agres="recon"/,'référent : reconnaissance à lancer');}
console.log('PASS direction de l’intervention : VLCG ou référent');

{const e={id:'VSAV 1',kind:'VSAV',status:'scene',call:9,nozzles:{lance:0},hoses:[],crew:3,model:{position:{x:0,z:0}}},c={id:9,type:'SAP',name:'Malaise',reconComplete:true,victimCount:1,siteCompletedAt:null,target:[0,0]};
 // Statuts et radio se transmettent depuis l'onglet Radio du personnage : ni la tablette ni le panneau de commande ne les répètent.
 assert.doesNotMatch(agresPanel({agresChoice:'VSAV 1'},e,c,[e],{}),/à transmettre/);
 assert.equal(agresOutfit(null),'station');assert.equal(agresOutfit({...e,status:'ready'}),'station');for(const x of[e,{kind:'FPT',status:'departing'},{kind:'CCF',status:'scene'}])assert.equal(agresOutfit(x),'station','Aucune tenue imposée au départ');assert.equal(agresOutfit({kind:'SAMU',status:'departing'}),'smur');assert.equal(agresOutfit({kind:'POLICE',force:'BAC'}),'bac');
 const closed=agresKit({status:{label:'Départ'},radio:[{message:'Bilan'}]});assert.doesNotMatch(closed,/kitBody/,'fermé par défaut');assert.match(closed,/kitCount[^>]*>2</,'pastille des messages en attente');
 assert.match(agresKit({tab:'radio',status:{label:'Départ'},radio:[{message:'<b>'}]}),/data-kit-talk[^]*data-kit-pick="0" aria-pressed="true"[^>]*><span>Départ[^]*data-kit-pick="1" aria-pressed="false"/);
 assert.match(agresKit({tab:'radio',radio:[{message:'<b>'}]}),/data-kit-pick="0"[^>]*><span>&lt;b&gt;/);assert.doesNotMatch(agresKit({tab:'radio'}),/data-kit-pick|kitCount|data-kit-reinforce/);assert.match(agresKit({tab:'radio',reinforce:true}),/data-kit-reinforce/);assert.doesNotMatch(agresPanel({agresChoice:'VSAV 1'},e,c,[e],{}),/data-agres="reinforce"/,'renforts : dans l’onglet Radio seulement');
 assert.match(agresKit({tab:'outfit',outfit:'forest',vest:true}),/data-kit-outfit="forest" aria-pressed="true"[^]*data-kit-vest aria-pressed="true"/);
 assert.match(agresKit({tab:'pager',pages:[{at:2,engine:'VSAV 1',detail:'Malaise'},{at:1,engine:'VSAV 1',detail:'Chute'}]}),/Malaise/);assert.doesNotMatch(agresKit({tab:'pager',pages:[{at:2,engine:'VSAV 1',detail:'Malaise'},{at:1,engine:'VSAV 1',detail:'Chute'}]}),/Chute/,'un bip n’affiche que le dernier message');}
console.log('PASS statuts radio transmis par le chef d’agrès');
{const kit=air=>agresKit({tab:'radio',radio:[{message:'Suivant'}],air});assert.match(kit({phase:'tx',text:'Feu <éteint>'}),/onAir[^]*data-kit-talk disabled[^]*Feu &lt;éteint&gt;/,'émission : touche occupée, message à l’écran');assert.match(kit({phase:'rx'}),/CODIS : bien reçu/);assert.match(agresKit({tab:'radio'}),/data-kit-talk disabled[^]*Rien à transmettre/);
 for(const [text,title]of[['Coefficient de propagation R = 0,90. 40 % maîtrisé. Moyens suffisants.','Secours suffisants'],['Coefficient de propagation R = 1,20. 0 % maîtrisé. Renfort nécessaire. 1 VSAV à engager.','Secours insuffisants'],['Propagation enrayée — R = 0,90, le feu régresse.','Feu en régression'],['Le feu se propage — R = 1,17. Renfort incendie conseillé.','Feu en propagation'],['Foyer éteint. Mise en sécurité et prise en charge à terminer.','Feu éteint'],['Victime dégagée. Relais VSAV.','Victime dégagée']])assert.equal(radioTitle(text),title);assert(radioTitle('Un message très long que personne n’a prévu dans la liste des titres').length<=27);assert.equal(agresKit({tab:'radio',status:{label:'Départ'},radio:[{message:'A'}]}).match(/data-kit-drop=/g).length,2,'chaque message peut être écarté');assert.deepEqual(radioQueue({status:{label:'Départ'},radio:[{message:'A'},{message:'B'}]}).map(m=>m.key),['status','radio:0','radio:1']);assert.match(agresKit({tab:'radio',pick:9,radio:[{message:'A'},{message:'B'}]}),/data-kit-pick="1" aria-pressed="true"/);}
assert.match(agresKit({tab:'pager'}),/kitPager[^]*Aucun message/);{const kit=alert=>agresKit({tab:'pager',pages:[{at:2,engine:'FPTSR',detail:'Feu de véhicule'}],alert});assert.match(kit({aboard:false}),/ringing[^]*Feu de véhicule[^]*data-kit-go[^>]*>Acquitter</);assert.match(kit({aboard:true}),/data-kit-go[^>]*>Acquitter</);assert.doesNotMatch(kit(null),/ringing|data-kit-go/);assert.doesNotMatch(kit({aboard:false}),/J’y vais/);}
console.log('PASS messages radio du chef d’agrès retenus pour transmission');

{const car={...salleSpec(),status:'ready'},fire={id:4,type:'INC',status:'active'},visit={id:5,type:'OD',prevention:true};
 assert.equal(car.kind,'VLCS');assert.notEqual(car.kind,'VLCG','voiture du chef de salle distincte du VLCG');
 assert.equal(capability(car,fire),null,'VL CODIS réservé au chef de salle');car.salleActive=true;assert.equal(capability(car,fire),'command');assert.equal(capability(car,visit),null,'pas de déplacement sur une mission non urgente');
 const fpt={id:'FPT 1',call:4},other={id:'VSAV 1',call:6},s={role:'salle',salleScene:false};
 assert.equal(salleCallOf(s,[{...car,status:'enroute',call:4}]),null,'en route : les chefs d’agrès gardent la main');s.salleCall=salleCallOf(s,[{...car,status:'scene',call:4}]);
 assert.equal(s.salleCall,4);assert(playerRuns(s,fpt),'sur place : le chef de salle mène cette intervention');assert(!playerRuns(s,other),'les autres interventions restent aux chefs d’agrès IA');}
console.log('PASS VL CODIS : voiture du chef de salle, distincte du VLCG, conduite de l’intervention une fois sur place');

{const v=(id,x,status='ready')=>({id,status,home:[x,71],model:{position:{x,z:71}}}),c={target:[200,71]};
 const order=[v('VSAV 3',-40.2),v('VSAV 1',-51),v('VSAV 2',-45.6)].sort(departureOrder(c)).map(e=>e.id);
 assert.deepEqual(order,['VSAV 1','VSAV 2','VSAV 3'],'à la remise : VSAV 1 part en premier, même si VSAV 3 est plus près de la porte');
 const road={id:'VSAV 2',status:'idle',home:[-45.6,71],model:{position:{x:150,z:71}}};assert.equal([v('VSAV 1',-51),road].sort(departureOrder(c))[0].id,'VSAV 2','sur la route : le plus proche part');}
console.log('PASS ordre de départ : VSAV 1, 2, 3 depuis la remise, le plus proche depuis la route');

{const e={id:'VSAV 1',kind:'VSAV',status:'scene',call:9,nozzles:{lance:0},hoses:[],crew:3,model:{position:{x:0,z:0}}},c={id:9,type:'SUAP',name:'Malaise',reconComplete:true,bilanSent:true,victimCount:1,siteCompletedAt:null,target:[0,0]};
 const vsav=[{key:'stretcher',title:'Brancard',button:'Prendre le brancard',done:true},{key:'load',title:'Chargement',button:'Charger la victime dans le VSAV',await:true},{key:'depart',title:'Départ vers le CH',button:'Partir vers le CH'}],html=sceneOrders(e,c,[e],vsav).html;assert.match(agresPanel({agresChoice:'VSAV 1'},e,c,[e],{vsav}),/Brancard[^]*Chargement[^]*Départ vers le CH/);
 assert.match(html,/data-agres="vsav:load"/,'le chef d’agrès décide du chargement');assert.doesNotMatch(html,/data-agres="vsav:depart"/,'une étape à la fois');
 const route=agresPanel({agresChoice:'VSAV 1'},{...e,status:'enroute'},c,[e],{});assert.doesNotMatch(route,/data-agres=/,'en route : aucun bouton dans la tablette');}
console.log('PASS VSAV du chef d’agrès : brancard, chargement et départ à la main');

{const {setFireProtection,nozzleCount}=await import('../dist/hydraulics.js');
 const e={id:'FPTSR',kind:'FPT',status:'scene',call:4,capacity:3000,water:3000,nozzles:{lance:0},hoses:[0,1].map(index=>({key:'lance',index,flow:250,progress:0,open:true,jet:'droit'})),crew:6,model:{position:{x:0,z:0}}};
 const c={id:4,type:'AVP',reconComplete:false,victimCount:1,patients:[{trapped:true}],siteCompletedAt:null,target:[10,10],extrication:{patient:0,progress:0,approach:0,packing:0,unitId:null,done:false,waiting:true}};
 const panel=()=>sceneOrders(e,c,[e]).html;
 assert.equal(setFireProtection(e,c,true),false,'pas de lance avant la reconnaissance');assert.doesNotMatch(panel(),/data-agres="(protect|extricate)"/);
 c.reconComplete=true;assert.match(panel(),/data-agres="extricate"[^]*data-agres="protect"/,'accident : protection incendie et désincarcération proposées');
 assert.equal(setFireProtection(e,c,true),true);assert.equal(nozzleCount(e),1);assert.equal(e.hoses[0].open,false,'lance en attente : pas d’eau');assert.match(panel(),/Replier la lance/);
 c.extrication.ordered=true;assert.doesNotMatch(panel(),/data-agres="extricate"/);
 assert.equal(setFireProtection(e,c,false),true);assert.equal(nozzleCount(e),0);
 assert.doesNotMatch(agresPanel({agresChoice:'FPTSR'},{...e,lightPump:true},c,[e]),/Désincarcération/,'FPTL : pas de matériel de désincarcération');
 assert.equal(setFireProtection(e,{...c,type:'SUAP'},true),false);}
console.log('PASS FPTSR sur accident : protection incendie et désincarcération');

{const html=agresKit({tab:'radio',status:{label:'Sur les lieux'},radio:[{message:'Premier'},{message:'Second'}]});
 assert.match(html,/Sur les lieux[^]*data-kit-pick="1"[^>]*><span>Premier[^]*data-kit-pick="2"[^>]*><span>Second/,'messages en attente empilés');
 const {capability}=await import('../dist/operations.js');const fptl={kind:'FPT',lightPump:true},sap={type:'SUAP',reconComplete:true};
 assert.equal(capability(fptl,sap),null);assert(capability(fptl,{...sap,askedKinds:['FPT']}),'FPT demandé par le chef d’agrès : le FPTL peut partir');}
{const {routineRadio}=await import('../dist/agres-view.js');for(const m of ['Établissement de la lance sur nacelle, alimentation par FPTL Sud (poteau).','Position atteinte : Façade.','Ventilation terminée, matériel rangé.'])assert(routineRadio(m),m);for(const m of ['Foyer éteint.','Victime dégagée. Relais VSAV.','Lance sur nacelle coupée. Alimentation du fourgon à rétablir.'])assert(!routineRadio(m),m);}
console.log('PASS messages radio empilés, FPTL sur demande de FPT');
// Issue 27 : le menu « Vitesse du jeu » resté actif ne garde plus les flèches ; une zone de texte, si.
{const {isTyping}=await import('../dist/typing.js');for(const el of[null,{tagName:'BODY'},{tagName:'SELECT'},{tagName:'INPUT',type:'range'},{tagName:'INPUT',type:'checkbox'},{tagName:'BUTTON'}])assert(!isTyping(el));for(const el of[{tagName:'TEXTAREA'},{tagName:'INPUT',type:'text'},{tagName:'INPUT'},{tagName:'DIV',isContentEditable:true}])assert(isTyping(el));console.log('PASS flèches libres après un menu, texte protégé');}
