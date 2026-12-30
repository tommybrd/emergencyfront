import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {vehicle,addPenetrationLights} from '../dist/models.js';
import {loadVehicleModels,modelFor,modelReady} from '../dist/vehicle-models.js';
import {installBlueLedEffects,updateBlueLedEffects,installAmberEffects,updateAmberEffects,installRotaryBeacons,updateRotaryBeacons} from '../dist/rotary-beacons.js';
import {updateHazardLamps} from '../dist/hazard-lamps.js';
import {applyVehicleLivery} from '../dist/vehicle-livery.js';
import {applyServiceSignals,loadServiceSignals} from '../dist/service-signals.js';
import {createAerialVisuals} from '../dist/aerial-visuals.js';
import {initAerial,aerialReachable,AERIAL} from '../dist/aerial-operations.js';
import {installSceneLighting,updateSceneLighting} from '../dist/scene-lighting.js';
import {updateRoadSign} from '../dist/road-sign.js';
import {rollWheels} from '../dist/wheel-motion.js';
const IDS={VLCG:'vlcg-kangoo-ze45',VSR:'vsr-midlum-francoisg',FPT:'fpt-midlum-francoisg',CCF:'ccfm-losol3d',EPA:'epa-bspp-vmodding'};
const make=(kind,options={})=>{const g=vehicle(new T.Scene(),kind,undefined,{id:kind+' 1',...options});installRotaryBeacons(g);installBlueLedEffects(g);installAmberEffects(g);addPenetrationLights(g);g.updateMatrixWorld(true);return g;};
// Qui reçoit quel modèle : le léger et le 8 000 L gardent leur silhouette, le choix « dessiné » reste possible.
for(const [kind,id]of Object.entries(IDS)){assert.equal(modelFor({kind}),id);assert(!modelReady(id));}
assert.equal(modelFor({kind:'CCF',lightForest:true}),'origine');assert.equal(modelFor({kind:'CCF',tankCapacity:8000}),'origine');assert.equal(modelFor({kind:'CCF',longChassis:true}),'origine');assert.equal(modelFor({type:'CCFL'}),'origine');assert.equal(modelFor({type:'CCF'}),IDS.CCF);assert.equal(modelFor({kind:'FPT',lightPump:true}),'fptl-d12-alkis');assert.equal(modelFor({type:'FPTL'}),'fptl-d12-alkis');assert.equal(modelFor({kind:'FPT',lightPump:true,model3d:'origine'}),'origine');for(const type of ['FPT','FPTSR'])assert.equal(modelFor({type}),IDS.FPT);assert.equal(modelFor({type:'FPTSR',model3d:'origine'}),'origine');assert.equal(modelFor({kind:'EPA',model3d:'origine'}),'origine');
// Fichiers absents : les modèles dessinés servent de secours.
assert.deepEqual(Object.keys(IDS).map(k=>make(k).userData.bodyStyle),['hilux-pickup','road-rescue','double-cab-pumper','off-road-cage','single-cab-aerial']);
assert(await loadVehicleModels(Object.keys(IDS).map(kind=>({kind}))));
const expected={VLCG:['renault-kangoo',4,0,0,4.3],VSR:['renault-midlum-vsr',4,2,9,8.95],FPT:['renault-midlum-fpt',4,1,6,8.19],CCF:['renault-midlum-ccfm',4,1,0,6.87],EPA:['renault-d-epa',4,1,0,9.81]};
for(const [kind,[style,front,rear,amber,length]]of Object.entries(expected)){
 const g=make(kind),u=g.userData;assert.equal(u.bodyStyle,style);assert.equal(u.kind,kind);assert.deepEqual([u.frontBlue.length,u.rearBlue.length,u.rearAmber.length,u.penetrationLights.length],[front,rear,amber,0],kind);assert(Math.abs(u.length-length)<.05);
 assert(u.wheels.length===4&&u.wheels.every(w=>Math.abs(w.position.y-.1-w.userData.wheelRadius)<.02));rollWheels(g,1);assert(u.wheels.every(w=>w.rotation.x>1));
 const seen=new Set();for(let t=0;t<9000;t+=20){updateBlueLedEffects(g,true,t);updateRotaryBeacons(g,true,t/1000,new T.Vector3(0,8,30));u.beacons.forEach((l,i)=>l.material.emissiveIntensity>1&&seen.add(i));}assert.equal(seen.size,front+rear);updateBlueLedEffects(g,false,0);updateRotaryBeacons(g,false,0);assert(u.beacons.every(l=>l.material.emissiveIntensity<.1));
 updateHazardLamps(g,true,0);assert(u.hazardLamps.length>=4&&u.hazardLamps.every(l=>l.mesh.visible));updateHazardLamps(g,false,0);
 assert.equal(u.station,'CIS Centre');assert.equal(u.registrationPlates.length,2);assert(u.registrationPlates[0].position.z>0&&u.registrationPlates[1].position.z<0);assert(u.headlights.length===2&&u.headlights.every(l=>l.position.z>1.5));
 assert.equal(u.grilleLights.length,kind==='VLCG'?2:0,'feux de calandre ajoutés seulement s’il en manque');const skins=[];g.traverse(o=>{if(o.userData.marking)skins.push(o);});assert.equal(skins.length,{VLCG:1,VSR:1,FPT:1,CCF:0,EPA:2}[kind]);applyVehicleLivery(g,'plain');assert(skins.every(o=>o.material===u.plainLiveryMaterial));applyVehicleLivery(g,'service');assert(skins.every(o=>o.material.map));
}
// Une composition enregistrée garde les feux du modèle ; un autre choix les remplace, socle et capot compris.
const kept=make('CCF',{signalFront:'round',signalRear:'round',signalAmber:'standard'});assert.deepEqual([kept.userData.beacons.length,kept.children.filter(o=>o.name==='Capot de rampe').length],[5,2]);
const aerialKept=make('EPA',{signalFront:'standard',signalRear:'round-single'});assert.equal(aerialKept.userData.beacons.length,5);
const vsr=make('VSR',{signalFront:'none',signalRear:'round-double',signalAmber:'none'});assert.deepEqual([vsr.userData.frontBlue.length,vsr.userData.rearBlue.length,vsr.userData.rearAmber.length],[0,2,0]);assert(!vsr.children.some(o=>/^(Capot|Balisage|Feu bleu)/.test(o.name)));
const amber=make('VSR');updateAmberEffects(amber,true,'alternate',0,false);assert(amber.userData.rearAmber.some(l=>l.material.emissiveIntensity>1));
// Kangoo du chef de groupe : le pick-up reste au choix, et les réglages VLCG s'y appliquent.
assert.equal(make('VLCG').userData.playerVehicle,'van');const hilux=make('VLCG',{commandVehicle:'hilux'});assert.deepEqual([hilux.userData.bodyStyle,hilux.userData.playerVehicle],['hilux-pickup','hilux']);
const config=loadServiceSignals(),kangoo=make('VLCG');applyServiceSignals(kangoo,'van',config);assert.equal(kangoo.userData.beacons.length,4);config.van.signalFront='round-single';applyServiceSignals(kangoo,'van',config);assert.equal(kangoo.userData.beacons.length,1);config.van.signalFront='standard';applyServiceSignals(kangoo,'van',config);assert.equal(kangoo.userData.beacons.length,4);
// VSR : panneau de signalisation caché tant qu'il est replié.
const road={kind:'VSR',model:make('VSR'),status:'scene'};updateRoadSign(road,1);assert(!road.model.userData.roadSign.pivot.visible);road.roadSignDeployed=true;updateRoadSign(road,2);assert(road.model.userData.roadSign.pivot.visible);
// et son mât d'éclairage, rentré au repos ; le panneau se déploie sans message radio.
installSceneLighting(new T.Scene(),road);assert(!road.zoneLightRig.mount.visible);road.zoneLighting=true;updateSceneLighting(road,2);assert(road.zoneLightRig.mount.visible&&road.zoneLightRig.lights.every(l=>l.light.visible));road.zoneLighting=false;updateSceneLighting(road,3);assert(!road.zoneLightRig.mount.visible);
{const {supportAction}=await import('../dist/support-console.js');assert.deepEqual(supportAction({kind:'VSR',status:'scene'},null,'road-sign',{},[],[]),{});}
// FPT : dévidoirs séparés, rideaux gardés sans livrée, mât rentré au repos, réglages enregistrés sans effet sur les feux d'origine.
{const w=new T.Scene(),g=vehicle(w,'FPT',undefined,{id:'FPTSR',signalFront:'standard',signalRear:'round-single'}),u=g.userData;assert.equal(u.beacons.length,5);assert.equal(u.carriedHoseReels.length,2);assert(u.rearOverhang>.5&&u.carriedHoseReels.every(r=>r.parent===g&&r.children.length===1));
 applyVehicleLivery(g,'plain');assert(g.children.find(o=>o.name==='Rideaux des coffres').material.map);
 const f={id:'FPTSR',kind:'FPT',model:g,status:'scene'};installSceneLighting(w,f);assert(!f.zoneLightRig.mount.visible);f.zoneLighting=true;updateSceneLighting(f,2);assert(f.zoneLightRig.mount.visible&&f.zoneLightRig.lights.every(l=>l.light.visible));f.zoneLighting=false;updateSceneLighting(f,1);assert(f.zoneLightRig.mount.visible,'Le mât se replie avant de disparaître');updateSceneLighting(f,2);assert(!f.zoneLightRig.mount.visible);
 const double=make('FPT',{signalRear:'round-double'});assert.equal(double.userData.rearBlue.length,2);assert(!double.children.some(o=>o.name==='Capot de rampe'&&o.position.z<0&&o.parent===double&&double.userData.nativeBlue.Rear.parts.includes(o)));
 assert.equal(vehicle(new T.Scene(),'FPT',undefined,{id:'FPTL 1',lightPump:true}).userData.bodyStyle,'light-pumper');}
// FPTL Renault D12 : deux dévidoirs distincts à l'arrière, rampe, gyrophare arrière et feux de calandre d'origine.
{assert(await loadVehicleModels([{kind:'FPT',lightPump:true}]));const g=make('FPT',{id:'FPTL 1',lightPump:true}),u=g.userData;assert.equal(u.bodyStyle,'renault-d-fptl');assert.deepEqual([u.frontBlue.length,u.rearBlue.length],[4,1]);assert(Math.abs(u.length-7.19)<.05);
 assert.equal(u.carriedHoseReels.length,2);const xs=u.carriedHoseReels.map(r=>new T.Box3().setFromObject(r).getCenter(new T.Vector3()).x);assert(xs[0]*xs[1]<0,'un dévidoir de chaque côté : '+xs);assert.equal(u.registrationPlates.length,2);
 updateHazardLamps(g,true,0);assert(u.hazardLamps.length>=4);const f={id:'FPTL 1',kind:'FPT',lightPump:true,model:g,status:'scene'};installSceneLighting(new T.Scene(),f);assert(!f.zoneLightRig,'pas de mât sur le FPTL');}
// EPA : repos fidèle au modèle, puis échelle dirigée vers la cible, nacelle au point visé et gyrophare solidaire de la tourelle.
const world=new T.Scene(),model=vehicle(world,'EPA',undefined,{id:'EPA'});installBlueLedEffects(model);const e={id:'EPA',kind:'EPA',model,status:'scene',call:1,hoses:[]};initAerial(e);installSceneLighting(world,e);
const visuals=createAerialVisuals(world,[e]),state={calls:[{id:1,actionPoint:[0,0]}]},rig=model.userData.aerialRig,at=o=>o.getWorldPosition(new T.Vector3()),lamp=model.userData.rearBlue[0],home=lamp.position.clone();
visuals.update(state,0);assert(rig.sections.filter(s=>s.visible).length===3&&rig.stabilizers.every(s=>!s.leg.visible));const box=new T.Box3().setFromObject(rig.basket.children[0]);assert(Math.abs(box.max.z-4.9)<.05,'Nacelle repliée au-dessus de la cabine');assert(!e.zoneLightRig.mount.visible);
for(const target of [[0,14,16],[18,9,4],[-12,20,-10]]){
 Object.assign(e.aerial,{mode:'attack',phase:'attack',target,extension:1,stabilizers:1,connection:0});assert(aerialReachable(e,target));visuals.update(state,1);model.updateMatrixWorld(true);
 assert(at(rig.basket).distanceTo(new T.Vector3(...target))<.05,'Nacelle à la cible : '+at(rig.basket).toArray());assert(rig.sections.every(s=>s.visible)&&rig.stabilizers.every(s=>s.leg.visible));
 const axis=new T.Vector3(...model.userData.aerialOrigin),out=lamp.position.clone().sub(axis).setY(0).normalize(),aim=new T.Vector3(target[0]-axis.x,0,target[2]-axis.z).normalize();assert(out.dot(aim)<-.95,'Gyrophare à l’arrière de la tourelle');
}
assert(!aerialReachable(e,[0,3,3]));e.zoneLighting=true;updateSceneLighting(e,1);assert(e.zoneLightRig.mount.visible);
Object.assign(e.aerial,{mode:null,phase:'idle',extension:0,stabilizers:0,target:null});e.status='ready';visuals.update(state,2);assert(lamp.position.distanceTo(home)<1e-6&&rig.sections.filter(s=>s.visible).length===3);
model.userData.routineLadder=1;visuals.update(state,3);assert(rig.stabilizers.every(s=>s.leg.visible)&&at(rig.basket).y>8);assert(AERIAL.reach===30);
// Une LED entièrement sous capot bleu ressort quand elle s'allume et repasse sous la teinte une fois éteinte.
{const {installBlueLedEffects,updateBlueLedEffects}=await import('../dist/rotary-beacons.js'),{vehicle:build}=await import('../dist/models.js'),{loadVehicleModels:load}=await import('../dist/vehicle-models.js');await load([{kind:'VSAV'},{kind:'VLCG'}]);
for(const kind of ['VSAV','VLCG']){const m=build(new T.Group(),kind,undefined,{id:kind+' test',kind});installBlueLedEffects(m);const front=m.userData.frontBlue;assert(front.length&&front.every(l=>l.userData.sousCapot&&l.renderOrder===-1),kind);
 const seen=new Set();for(let t=0;t<7680;t+=20){updateBlueLedEffects(m,true,t);for(const l of front){assert.equal(l.renderOrder,l.material.emissiveIntensity>1?1:-1);if(l.renderOrder===1)seen.add(l);}}assert.equal(seen.size,front.length);updateBlueLedEffects(m,false,0);assert(front.every(l=>l.renderOrder===-1));}}
// VTU, VPL, VPC, SMUR 1 et VSAV 1 : feux d'origine, plaques, clignotants, et secours dessiné si le fichier manque.
{const rows=[['VTU',{id:'VTU'},'renault-master-vtu',1,1,0,2,5.53],['VPL',{id:'VPL 1'},'mercedes-sprinter-vpl',4,2,3,0,6.36],['PC',{id:'VPC'},'mercedes-atego-vpc',2,1,0,2,8.28],['SAMU',{id:'SMUR 1',signalFront:'wide',signalRear:'wide'},'ford-ranger-smur',6,2,0,0,5.63],['VSAV',{id:'VSAV 1'},'renault-master-tib',4,4,4,0,6.59]];
 assert.deepEqual(rows.map(([kind,o])=>vehicle(new T.Scene(),kind,undefined,o).userData.bodyStyle),['renault-master','master-panel-van','command-truck','renault-scenic','renault-cell-ambulance']);
 assert(await loadVehicleModels(rows.map(([kind,o])=>({kind,...o}))));
 for(const [kind,o,style,front,rear,amber,grille,length]of rows){const g=vehicle(new T.Scene(),kind,undefined,o),u=g.userData;installRotaryBeacons(g);installBlueLedEffects(g);installAmberEffects(g);assert.equal(u.bodyStyle,style);assert.equal(u.kind,kind);assert.deepEqual([u.frontBlue.length,u.rearBlue.length,u.rearAmber.length,u.grilleLights.length],[front,rear,amber,grille],style);assert(Math.abs(u.length-length)<.02);
  assert(u.wheels.length===4&&u.registrationPlates.length===2&&u.headlights.length===2);updateHazardLamps(g,true,0);assert(u.hazardLamps.length>=4&&u.hazardLamps.every(l=>l.mesh.visible));
  const seen=new Set();for(let t=0;t<9000;t+=20){updateBlueLedEffects(g,true,t);updateRotaryBeacons(g,true,t/1000,new T.Vector3(0,8,30));u.beacons.forEach((l,i)=>l.material.emissiveIntensity>1&&seen.add(i));}assert.equal(seen.size,front+rear,style+' : tous les feux bleus s’allument');}
 for(const kind of ['VTU','VPL','PC'])assert.notEqual(vehicle(new T.Scene(),kind,undefined,{model3d:'origine'}).userData.bodyStyle,rows.find(r=>r[0]===kind)[2]);
 // VPC : escalier et mât sortis sur les lieux, rentrés dès qu'il roule.
 const {updateCommandPost}=await import('../dist/command-post.js'),pc={model:vehicle(new T.Scene(),'PC'),status:'ready'},post=pc.model.userData.commandPost;updateCommandPost(pc,1);assert(!post.stairs.visible);pc.status='scene';for(let i=0;i<6;i++)updateCommandPost(pc,1);assert(post.stairs.visible&&post.mast.position.y>1.8);pc.path=[];updateCommandPost(pc,.1);assert(!post.stairs.visible&&post.mast.position.y===post.rest);
 const cell=vehicle(new T.Scene(),'VSAV',undefined,{id:'VSAV 1'}).userData;assert(cell.cot&&cell.interior&&cell.rearDoors.length===2);}
// Gyrophares ronds : le faisceau tourne, l'éclat passe face à la caméra, et rien ne tourne sur une rampe à LED ni à l'arrêt.
{const view=new T.Vector3(4,8,30);
 for(const [kind,n]of [['FPT',3],['EPA',3],['CCF',3],['VSR',2],['VLCG',0]]){
  const g=make(kind),domes=g.userData.blueLedEffects.domes;assert.equal(domes.length,n,kind+' : gyrophares rotatifs');if(!n)continue;
  updateBlueLedEffects(g,true,0,true);updateRotaryBeacons(g,true,0,view);const before=domes.map(d=>d.rotor.rotation.y),peak=domes.map(()=>0),low=domes.map(()=>9);
  assert(domes.every(d=>d.rotor.visible&&d.sweep.visible&&d.glow.visible));
  for(let t=0;t<2;t+=.01){updateRotaryBeacons(g,true,t,view);domes.forEach((d,i)=>{const v=d.lamp.material.emissiveIntensity;peak[i]=Math.max(peak[i],v);low[i]=Math.min(low[i],v);assert(Math.hypot(d.glow.position.x-d.lamp.position.x,d.glow.position.z-d.lamp.position.z)<.14);});}
  assert(peak.every(v=>v>2.9)&&low.every(v=>v>1.2&&v<1.4),kind+' : un éclat par tour, jamais éteint');updateRotaryBeacons(g,true,.1,view);assert(domes.every((d,i)=>Math.abs(d.rotor.rotation.y-before[i])>.6));
  // Les faisceaux ne captent pas les clics et disparaissent feux éteints ; balayage au sol plus léger en plein jour.
  g.updateMatrixWorld(true);const ray=new T.Raycaster(new T.Vector3(0,20,g.userData.length/2+3),new T.Vector3(0,-1,0)),hits=[];for(const d of domes)for(const m of[...d.rotor.children,d.sweep])ray.intersectObject(m,false,hits);assert.equal(hits.length,0);
  updateBlueLedEffects(g,true,0,false);updateRotaryBeacons(g,true,.2,view);assert(domes.every(d=>d.sweep.visible&&d.floor.opacity<.4&&d.rotor.visible));
  updateBlueLedEffects(g,false,0);updateRotaryBeacons(g,false,0,view);assert(domes.every(d=>!d.rotor.visible&&!d.sweep.visible&&!d.glow.visible));
  if(kind==='EPA'){g.userData.aerialRig.follow(1);updateRotaryBeacons(g,true,0,view);const d=domes.find(d=>g.userData.rearBlue.includes(d.lamp));assert(Math.abs(d.rotor.position.x-d.lamp.position.x)<1e-6&&Math.abs(d.lamp.position.x)>1,'le gyrophare arrière suit la tourelle');}
 }}
console.log('PASS Kangoo VLCG, VSR, FPT et CCFM Midlum, EPA Renault D : feux, livrée, secours dessiné, choix, échelle, stabilisateurs et panneau');
