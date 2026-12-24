import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {vehicle} from '../dist/models.js';
import {block} from '../dist/roads.js';
import {locateIncident} from '../dist/incident-location.js';
import {reserveParking,parkingManeuversClear} from '../dist/parking.js';
import {footprint,overlaps} from '../dist/vehicle-spacing.js';
const houses=block.buildings.filter(b=>['house','town'].includes(b.style));
const world=new T.Scene(),fpt={kind:'FPT',model:vehicle(world,'FPT')},epa={kind:'EPA',model:vehicle(world,'EPA')};
let checked=0;
for(let i=0;i<houses.length;i++){
 const c={name:'Feu de cheminée',type:'INC',setting:'home'};
 locateIncident(c,()=> (i+.1)/houses.length);
 if(!c.address.includes('Faubourgs'))continue;
 fpt.parking=null;epa.parking=null;
 const p=reserveParking(fpt,c,[fpt]);
 const distance=Math.hypot(p.target[0]-c.actionPoint[0],p.target[1]-c.actionPoint[1]);
 assert(distance<25,`Faubourgs ${houses[i].x},${houses[i].z}: first pump ${distance.toFixed(1)} m from facade`);
 assert(distance>=9,'Keep fire standoff');
 assert(parkingManeuversClear(fpt.model,p,[]),'Entry and exit remain clear of furniture');
 fpt.parking=p;
 const q=reserveParking(epa,c,[fpt,epa]);
 assert(!overlaps(footprint(fpt.model,...p.target,p.yaw),footprint(epa.model,...q.target,q.yaw)),'EPA reservation stays clear of pump');
 checked++;
}
assert.equal(checked,5);
console.log('PASS five Faubourgs buildings: nearby pump, safe standoff, furniture clearance and separate EPA reservation');
const chief={kind:'VLCG',model:vehicle(world,'VLCG')};
for(let i=0;i<5;i++){
 const c={id:800+i,name:'Feu de bâtiment',type:'INC',setting:'tower'};locateIncident(c,()=>i/5);
 fpt.parking=null;epa.parking=null;chief.parking=null;
 fpt.parking=reserveParking(fpt,c,[fpt]);epa.parking=reserveParking(epa,c,[fpt,epa]);
 const p=reserveParking(chief,c,[fpt,epa,chief]);
 for(const e of[fpt,epa])assert(!overlaps(footprint(chief.model,...p.target,p.yaw),footprint(e.model,...e.parking.target,e.parking.yaw)));
 assert(Math.hypot(p.target[0]-c.actionPoint[0],p.target[1]-c.actionPoint[1])<75,'Command car remains close to the incident frontage');
}
// Place réellement attribuée en v251 : la VL CODIS voisine gênait la sortie du FPTL, resté coincé.
{
 const model=(kind,length,x,z,y,rearOverhang=0)=>({position:{x,z},rotation:{y},scale:{x:1},visible:true,userData:{kind,length,rearOverhang}});
 const parking={target:[-64.7706,-15.1492],entry:[-73.6038,-16.5545],approach:[-67.6313,-14.2458],exit:[-58.3464,-21.3726],yaw:1.8767},engine=model('FPT',6.6,...parking.target,parking.yaw,.8),neighbour=model('VLCS',4.45,-68.818,-9.2569,-2.84);
 assert(parkingManeuversClear(engine,parking,[],true));assert(!parkingManeuversClear(engine,parking,[neighbour],true),'Refused when the engine cannot drive out');
}
console.log('PASS command car near five tower incidents with pump/EPA parking reserved, without overlapping them');
