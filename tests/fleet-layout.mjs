import assert from 'node:assert/strict';
import './game-environment.mjs';
import {readFileSync} from 'node:fs';
import {cityDensity} from '../dist/real-neighborhood.js';
const {state,engines,onCall,selectIncident,engageUnits,tickEngines,returnEngine,capability}=await import('../dist/scene.js');
const {footprint,overlaps}=await import('../dist/vehicle-spacing.js');
state.schedule=[];state.shiftEnd=100000;
assert(!engines.some(e=>e.kind==='CCGC'));assert.equal(engines.filter(e=>e.kind==='CCF'&&!e.external).length,2);assert(engines.some(e=>e.kind==='PC'&&e.id==='VPC')&&!engines.some(e=>e.kind==='VPCE'),'Le VPC est au Centre, le VPCE n’y est plus');assert.equal(engines.filter(e=>e.kind==='VSAV'&&!e.external).length,3);
const fleetCss=readFileSync(new URL('../dist/fleet-sidebar.css',import.meta.url),'utf8');assert.match(fleetCss,/#fleetSidebar #fleet\{[^}]*overflow:hidden/);assert(cityDensity(8*60)>cityDensity(2*60));assert.equal(cityDensity(17*60),1);
assert(!engines.some(e=>e.kind==='VLI')&&!state.roster.some(p=>p.role==='nurse'),'ni VLI ni infirmier au CIS Centre');assert(engines.filter(e=>e.kind==='CCF'&&!e.external).every(e=>/^CCFM/.test(e.id)&&e.capacity===4000),'deux CCFM');
const divers=engines.find(e=>e.kind==='VPL'),light=engines.find(e=>e.id==='FPTL 1'),ccf=engines.find(e=>e.id==='CCFM 1');assert(!divers.model.userData.rearOverhang,'VPL sans remorque');assert.equal(divers.home[0],-105);assert.equal(light.capacity,2000);assert(light.model.userData.length<engines.find(e=>e.id==='FPTSR').model.userData.length);assert.equal(capability(light,{type:'INC',requires:'CCF'}),null);
for(let i=0;i<engines.length;i++)for(let j=i+1;j<engines.length;j++)assert(!overlaps(footprint(engines[i].model),footprint(engines[j].model)));
const c={id:1,type:'INC',name:'Feu de véhicule',requires:'FPT',at:480,status:'waiting',progress:0};state.calls.push(c);onCall(c);selectIncident(1);assert.equal(engageUnits([light.id,ccf.id]),null);
const step=()=>{state.minute+=.25;tickEngines(.25);for(const moving of[light,ccf])for(const e of engines)if(e!==moving)assert(!overlaps(footprint(moving.model),footprint(e.model)),moving.id+' overlaps '+e.id);};
for(let i=0;i<4000&&[light,ccf].some(e=>e.status!=='scene');i++)step();assert.equal(light.status,'scene');assert.equal(ccf.status,'scene');returnEngine(light);returnEngine(ccf);
for(let i=0;i<4000&&[light,ccf].some(e=>e.status!=='ready');i++)step();assert.equal(light.status,'ready');assert.equal(ccf.status,'ready');console.log('PASS fleet replacement, garage sides, shorter FPTL, no overlaps, departures and returns');

// Garde enregistrée avant la v281 : le VLI disparaît, le CCFS devient CCFM 2 et l'infirmier un équipier.
{const {saveGuard,migrateFleet,restoreGuard}=await import('../dist/guard-save.js');const T=await import('three');const data=new Map(),storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null};
 state.calls=[];const p=state.roster.find(p=>p.id===5);p.role='nurse';const vli={...engines.find(e=>e.id==='VTU'),id:'VLI 1',kind:'VLI',home:[-56.4,71]},second=engines.find(e=>e.id==='CCFM 2');second.id='CCFS 2';second.tankCapacity=second.capacity=8000;second.water=8000;second.longChassis=true;
 const at=new T.Vector3();assert.equal(saveGuard(state,[...engines,vli],[],{position:at},{target:at},storage),null);second.id='CCFM 2';second.longChassis=undefined;second.capacity=4000;second.tankCapacity=undefined;
 const saved=migrateFleet(JSON.parse([...data.values()][0]));assert(!saved.specs.some(s=>s.kind==='VLI'||s.id==='CCFS 2'));const spec=saved.specs.find(s=>s.id==='CCFM 2');assert.equal(spec.tankCapacity,undefined);
 restoreGuard(saved,state,engines,[],{position:new T.Vector3()},{target:new T.Vector3()},()=>{});assert.equal(second.capacity,4000);assert.equal(second.water,4000);assert(!second.longChassis);assert(!state.roster.some(p=>p.role==='nurse'));console.log('PASS reprise d’une garde v280 sans VLI ni CCFS');}

// Garde enregistrée avant la v282 : le VPCE disparaît, son personnel est libéré et le PC 41 devient le VPC.
{const {saveGuard,migrateFleet,restoreGuard}=await import('../dist/guard-save.js');const T=await import('three');const data=new Map(),storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null};
 const pc=engines.find(e=>e.id==='VPC'),pump=engines.find(e=>e.id==='FPTSR'),p=state.roster.find(p=>p.present&&!p.engine&&p.role!=='captain'),free=state.freeStaff;
 pc.id='PC 41';p.engine='VPCE';pump.longSupplyProvider='VPCE';const carrier={...engines.find(e=>e.id==='VTU'),id:'VPCE',kind:'VPCE',home:[-78,71],longSupplyTarget:'FPTSR'},at=new T.Vector3();
 assert.equal(saveGuard(state,[...engines,carrier],[],{position:at},{target:at},storage),null);pc.id='VPC';
 const saved=migrateFleet(JSON.parse([...data.values()][0]));assert(!saved.specs.some(s=>s.kind==='VPCE'));assert(saved.specs.some(s=>s.id==='VPC'&&s.kind==='PC'));assert(!JSON.stringify(saved).includes('PC 41'));
 restoreGuard(saved,state,engines,[],{position:new T.Vector3()},{target:new T.Vector3()},()=>{});assert(!state.roster.some(p=>p.engine==='VPCE'));assert.equal(state.freeStaff,free);assert(!pump.longSupplyProvider);console.log('PASS reprise d’une garde v281 sans VPCE, PC 41 devenu VPC');}
