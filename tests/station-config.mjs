import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {fleet} from '../dist/sim.js';
import {CATALOG,defaultComposition,normalizeComposition,compositionErrors,saveComposition,loadComposition,composedFleet} from '../dist/station-config.js';
import {roads,terrainMultiplier,vehiclePace,travelMultiplier} from '../dist/roads.js';
import {vehicle} from '../dist/models.js';
import {initFoam} from '../dist/foam.js';
import {installSceneLighting} from '../dist/scene-lighting.js';
import {manualPlacement} from '../dist/tactical-placement.js';
import {fireLevel,fireBar} from '../dist/fire-status.js';
import {capability} from '../dist/operations.js';
const masterRows=defaultComposition(fleet).map(r=>r.type==='VSAV'?{...r,type:'VSAV_MASTER'}:r);
assert.deepEqual(compositionErrors(masterRows),[],'Renault fourgon covers ambulance missions');
const masterSpecs=composedFleet(fleet,masterRows).filter(e=>e.kind==='VSAV');
assert(masterSpecs.length);assert(masterSpecs.every(e=>e.ambulanceModel!=='master'));
assert.equal(new Set(masterSpecs.map(e=>e.id)).size,masterSpecs.length);
for(const spec of masterSpecs){const model=vehicle(new T.Scene(),spec.kind,undefined,spec);assert.equal(model.userData.bodyStyle,'renault-cell-ambulance');assert.equal(model.userData.station,'CIS Centre');}
for(const kind of ['VSAV','VLCG','VTU','VPL','FPT','CCF','EPA','VSR']){
 const model=vehicle(new T.Scene(),kind);let badges=0;model.traverse(o=>{if(o.name==='Écusson CIS Centre')badges++;});assert.equal(badges,2,kind+' has original CIS insignia on both sides');
}
assert(!CATALOG.VSAV_MAN&&!CATALOG.VSAV_MASTER);
for(const old of ['VSAV_MAN','VSAV_MASTER']){const rows=defaultComposition(fleet);const i=rows.findIndex(r=>r.type==='VSAV');rows[i]={type:old,signalFront:'round-single',signalRear:'none',signalAmber:'round-double'};const normalized=normalizeComposition(rows,fleet);assert.equal(normalized[i].type,'VSAV');assert.equal(normalized[i].signalRear,'none');assert.equal(normalized[i].signalAmber,'round-double');}
console.log('PASS single validated cell ambulance, legacy variants migrate with signal settings, CIS identity preserved');
const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
const rows=defaultComposition(fleet);assert.equal(rows.length,11);assert.deepEqual(compositionErrors(rows),[]);assert.equal(loadComposition(fleet,storage),null);
const slot=rows.findIndex(r=>r.type==='FPTL');rows[slot]={type:'CCF8000',signal:'round',foam:false,lighting:false};assert(!saveComposition(rows,fleet,storage).error);
const specs=composedFleet(fleet,loadComposition(fleet,storage));assert.equal(new Set(specs.map(e=>e.id)).size,specs.length);assert.equal(specs.filter(e=>e.kind==='VLCG').length,1);assert(specs.filter(e=>e.kind==='VSAV').every(e=>e.home[0]>=-56.4&&e.home[1]===71));assert(specs.some(e=>e.tankCapacity===8000&&e.foamEnabled===false));
const rescueRows=defaultComposition(fleet),rescueSlot=rescueRows.findIndex(r=>r.type==='FPTL');rescueRows[rescueSlot]={type:'VSR',signal:'standard',foam:false,lighting:false};const rescueSpec=composedFleet(fleet,rescueRows).find(e=>e.kind==='VSR');assert(rescueSpec);assert.equal(rescueSpec.id,'VSR');assert.equal(rescueSpec.tankCapacity,0);assert.equal(capability(rescueSpec,{type:'AVP'}),'roadRescue');assert.equal(capability(rescueSpec,{type:'INC'}),null);
const bad=rows.map(r=>({...r,type:''}));assert(compositionErrors(bad).length);assert(saveComposition(bad,fleet,storage).error);assert.equal(loadComposition(fleet,{getItem:()=>'{bad'}),null);assert.equal(normalizeComposition([{type:'VSAV'}],fleet)[0].type,'FPTL');
const world=new T.Scene();for(const type of['VSAV','FPT','CCF','EPA','VSR']){const model=vehicle(world,type,undefined,{signalStyle:'round'});assert(model.userData.beacons.some(b=>b.geometry.type==='CylinderGeometry'));}
const vsr=vehicle(world,'VSR');assert.equal(vsr.userData.bodyStyle,'road-rescue');assert(vsr.userData.rearOverhang>0);assert(vsr.userData.length>7);
const short=vehicle(world,'VSAV',undefined,{signalStyle:'short'}),wide=vehicle(world,'VSAV',undefined,{signalStyle:'wide'});assert(short.userData.frontBlue[0].geometry.parameters.width<wide.userData.frontBlue[0].geometry.parameters.width);assert(short.userData.rearBlue.length===2&&short.userData.rearBlue.every(b=>b.geometry.type==='CylinderGeometry'&&Math.abs(b.position.x)>.8),'Rear corner beacons on the VSAV signal pod');assert(short.userData.rearAmber.every(l=>l.geometry.parameters.height<.08),'Thin amber row');
assert.equal(short.userData.bodyStyle,'renault-cell-ambulance');assert.equal(short.userData.penetrationLights.length,0);assert(short.userData.wheels.length===4);assert(short.userData.frontBlue.length>0);
const e={kind:'FPT',foamEnabled:false,lightingEnabled:false,model:vehicle(world,'FPT')};initFoam(e);installSceneLighting(world,e);assert.equal(e.foamCapacity,0);assert(!e.zoneLightRig);
assert(vehiclePace({kind:'VLCG'})>vehiclePace({kind:'FPT'}));assert(vehiclePace({kind:'CCF',tankCapacity:8000})<vehiclePace({kind:'CCF',tankCapacity:4000}));assert.equal(travelMultiplier({status:'transport',beacons:true}),.7);assert.equal(travelMultiplier({beacons:true}),1.3);
const trail=roads.find(r=>r.trail),trailMid=[(trail.a[0]+trail.b[0])/2,(trail.a[1]+trail.b[1])/2];assert.equal(terrainMultiplier(trailMid),.32,'all response vehicles are slowed strongly on dirt tracks');assert.equal(terrainMultiplier([70,-30]),1,'paved streets keep their normal pace');assert.equal(terrainMultiplier(trailMid,{kind:'CCF'}),.78,'the all-terrain CCF keeps most of its pace on forest tracks');
const trailLength=Math.hypot(trail.b[0]-trail.a[0],trail.b[1]-trail.a[1]),trailPoint=[trailMid[0]+(trail.b[1]-trail.a[1])/trailLength*5.3,trailMid[1]-(trail.b[0]-trail.a[0])/trailLength*5.3],vpce={kind:'VPCE',call:901,status:'scene',model:vehicle(new T.Scene(),'VPCE')},trailCall={id:901,type:'OD',status:'active',setting:'forest',target:trailMid,actionPoint:trailMid};assert(manualPlacement(vpce,trailCall,trailPoint,[vpce],[vpce.model]).option,'VPCE can be positioned from a dirt track');
const fire={type:'INC',progress:0,spread:1.2};assert.equal(fireLevel(fire),3);fire.progress=.5;assert.equal(fireLevel(fire),1);assert(fireBar(fire,[]).includes('Coefficient de propagation R = 1,00'));assert(!/N[0-3] ·|Intensité/.test(fireBar(fire,[])),'Coefficient replaces the levels');assert(fireBar(fire,[],true).includes('R 1,00'));fire.fireContained=true;assert.equal(fireLevel(fire),0);
// Ancienne composition v2 : la place du VLI disparaît, le CCFS devient un CCFM et le reste est gardé.
{const now=defaultComposition(fleet),old=[{type:'VLI'},now[0],{type:'VPCE'},...now.slice(1)];old[old.findIndex(r=>r.type==='CCF')]={type:'CCF8000',signalFront:'round-single'};old[1]={type:'VSR',signalFront:'wide'};const only={getItem:k=>k==='valmont.station.v2'?JSON.stringify(old):null},rows=loadComposition(fleet,only);assert.equal(rows.length,11);assert.equal(rows[0].type,'VSR');assert.equal(rows[1].type,'VPL');assert(!rows.some(r=>['VLI','VPCE','CCF8000'].includes(r.type)));assert(composedFleet(fleet,rows).some(e=>e.id==='CCFM 2'));}
// Composition v3 : seule la place du VPCE disparaît, les choix du joueur restent en face du bon engin.
{const now=defaultComposition(fleet),old=[now[0],{type:'VPCE'},...now.slice(1)];old[old.length-1]={...old.at(-1),lighting:false};const only={getItem:k=>k==='valmont.station.v3'?JSON.stringify(old):null},rows=loadComposition(fleet,only);assert.equal(rows.length,11);assert.equal(rows.at(-1).type,'PC');assert.equal(rows.at(-1).lighting,false);assert(composedFleet(fleet,rows).some(e=>e.id==='VPC'));}
console.log('PASS station persistence, slots, coverage, identity, actual signal models/equipment, vehicle pace and dynamic fire levels');
// A large tanker can actually leave and return to a former light-pump bay.
globalThis.localStorage=storage;
let seed=91;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const game=await import('../dist/scene.js');
const {footprint,overlaps}=await import('../dist/vehicle-spacing.js');
const tanker=game.engines.find(e=>e.tankCapacity===8000&&e.foamEnabled===false);
assert(tanker);assert.deepEqual(tanker.home,fleet.filter(e=>e.kind!=='VLCG')[slot].home);
game.state.schedule=[];game.state.shiftEnd=100000;
const call={id:1,type:'INC',name:'Feu de végétation',requires:'CCF',at:game.state.minute,status:'waiting',duration:5000,progress:0,allowComplications:false};
game.state.calls.push(call);game.onCall(call);game.selectIncident(1);assert.equal(game.engageUnits([tanker.id]),null);
function until(predicate,label){for(let i=0;i<2400&&!predicate();i++){game.state.minute+=.25;game.tickEngines(.25);for(const other of game.vehicleObstacles())if(other!==tanker.model&&other.visible!==false)assert(!overlaps(footprint(tanker.model),footprint(other)),'Configured tanker collision');}assert(predicate(),label);}
until(()=>tanker.status==='scene','Configured tanker reaches the fire');game.returnEngine(tanker);until(()=>tanker.status==='ready','Configured tanker returns to its chosen bay');
console.log('PASS configured CCF 8000 leaves a former FPTL bay, reaches a fire and returns without collision');

const fptRows=defaultComposition(fleet),fptSlot=fptRows.findIndex(r=>r.type==='FPTSR');fptRows[fptSlot]={type:'FPT',signalFront:'round-single',signalRear:'round-double',signalAmber:'round-single'};assert(compositionErrors(fptRows).length,'Standard FPT needs a separate rescue truck for full mission coverage');fptRows[fptRows.findIndex(r=>r.type==='FPTL')]={type:'VSR'};assert.deepEqual(compositionErrors(fptRows),[]);assert(!saveComposition(fptRows,fleet,storage).error);
const configuredFpt=composedFleet(fleet,loadComposition(fleet,storage)).find(e=>e.roadRescueEquipment===false);assert(configuredFpt);assert.equal(configuredFpt.id,'FPT 1');assert.equal(configuredFpt.size,6);assert.equal(configuredFpt.tankCapacity,3000);assert.equal(capability(configuredFpt,{type:'INC',requires:'FPT'}),'resolve');assert.notEqual(capability(configuredFpt,{type:'AVP'}),'roadRescue');assert.equal(configuredFpt.signalFront,'round-single');assert.equal(configuredFpt.signalRear,'round-double');
const {rescueTruck}=await import('../dist/extrication.js');assert(!rescueTruck(configuredFpt));assert(rescueTruck({kind:'FPT'}),'Legacy FPTSR remains rescue equipped');console.log('PASS distinct FPT, six crew, 3000 L, persisted signal counts and FPT + VSR coverage without FPTSR rescue tools');

for(const type of ['CCFL','CCF','CCF8000']){const rows=defaultComposition(fleet);rows[rows.findIndex(r=>r.type==='FPTL')]={type};const spec=composedFleet(fleet,rows).find(e=>e.home[0]===-99.6&&e.home[1]===71);assert.equal(spec.size,4,type+' has exactly four crew');}
console.log('PASS CCFL, CCFM and CCFS configured with four personnel');

const {stationPath,migrateStationBay}=await import('../dist/station-routing.js');
for(const spec of fleet){
 const e={...spec,status:'ready',model:{userData:{}}};
 const road=(a,b)=>[a,b],path=stationPath(e,e.home,[0,105],'enroute',road);
 assert.equal(path[0][0],e.home[0]);assert(path.some(p=>p[0]===-70));
 const back=stationPath(e,[0,105],e.home,'returning',road);
 const reverseAt=back.findIndex(p=>p.gear===-1);assert(reverseAt>0);
 assert(back.slice(reverseAt).every(p=>Math.abs(p[0]-e.home[0])<.001),'reverse only along own bay, never across the courtyard');
 assert.deepEqual(back.at(-1).slice(0,2),e.home);
}
const oldBay={home:[-84,57]};assert(migrateStationBay(oldBay));assert.deepEqual(oldBay.home,[-99.6,71]);assert(!migrateStationBay(oldBay));
console.log('PASS every garage opens onto courtyard; return crosses forwards, reverses only into bay; former saves migrate');

const {volunteerFleet}=await import('../dist/volunteer-station.js');
const {applyStationComposition}=await import('../dist/station-live.js');
const southRows=defaultComposition(volunteerFleet);southRows[1]={type:'PC',signalFront:'round-single',signalRear:'none',signalAmber:'round-double'};
const centreBefore=storage.getItem('valmont.station.v1');
assert(!saveComposition(southRows,volunteerFleet,storage).error);
assert.equal(storage.getItem('valmont.station.v1'),centreBefore,'South save does not overwrite Centre');
const southSpecs=composedFleet(volunteerFleet,loadComposition(volunteerFleet,storage),fleet);
assert.equal(southSpecs.length,3);const pcSouth=southSpecs.find(e=>e.kind==='PC');
assert(pcSouth.localVolunteer&&pcSouth.external);assert.equal(pcSouth.id,'VPC Sud');assert.equal(pcSouth.size,2);assert.deepEqual(pcSouth.home,[240,220]);assert.equal(pcSouth.signalRear,'none');
const makeLocal=spec=>({...spec,status:'ready',crew:0,model:{position:{x:spec.home[0],z:spec.home[1]}}});
const locals=volunteerFleet.map(makeLocal);locals[1].status='returning';
const hooks={templateFleet:fleet,create:makeLocal,remove:()=>{}};
assert.equal(applyStationComposition(locals,volunteerFleet,southRows,hooks).pending,1);
locals[1].status='ready';locals[1].localReturning=true;
assert.equal(applyStationComposition(locals,volunteerFleet,southRows,hooks).pending,1,'Walking crew is preserved until released');
locals[1].localReturning=false;
assert.equal(applyStationComposition(locals,volunteerFleet,southRows,hooks).changed,1);
assert(locals.some(e=>e.id==='VPC Sud'));assert(!locals.some(e=>e.id==='FPTL Sud'));
console.log('PASS separate South composition, SPV metadata, live replacement and deferred return');
