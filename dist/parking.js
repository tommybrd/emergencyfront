import {inRiver,RIVER} from './river-layout.js';
import {clearPlacement,clearMove,footprint,overlaps} from './vehicle-spacing.js';
import {roads,projectRoad,block} from './roads.js';
import {smoothRoute} from './route3d.js';
import {junctions} from './automatic-siren.js';
import {BEACH,inLake} from './beach-layout.js';
import {AERIAL,aerialReachable,aerialTarget} from './aerial-operations.js';
const crossings=junctions(roads);
// Penalize a building standing between the engine and the actual incident face.
function facadePenalty(a,b){return block.buildings.some(v=>{let lo=0,hi=1;for(const [start,delta,center,half]of[[a[0],b[0]-a[0],v.x,v.w/2-.2],[a[1],b[1]-a[1],v.z,v.d/2-.2]]){if(Math.abs(delta)<1e-8){if(Math.abs(start-center)>half)return false;}else{const t1=(center-half-start)/delta,t2=(center+half-start)/delta;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));if(lo>hi)return false;}}return hi>0&&lo<1;})?300:0;}
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const streetFurniture=roads.filter(r=>!r.trail&&Math.hypot(r.b[0]-r.a[0],r.b[1]-r.a[1])>25).flatMap(r=>{const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len=Math.hypot(dx,dz),x=(r.a[0]+r.b[0])/2,z=(r.a[1]+r.b[1])/2;return [-1,1].map(side=>({position:{x:x+dz/len*6*side,z:z-dx/len*6*side},rotation:{y:0},userData:{staticFootprint:{width:side===1?.9:1.4,length:side===1?.9:1.4}}}));});
// asDriven : l'engin prend son cap dès le premier demi-mètre, comme en roulant ; sans cela, une place pouvait être acceptée sans qu'il puisse en ressortir.
export function parkingManeuversClear(model,parking,obstacles,asDriven=false,parked=false){
 const others=[...obstacles,...streetFurniture].filter(o=>o!==model),probe={position:{x:0,z:0},rotation:{y:parking.yaw},scale:model.scale,userData:model.userData};
 // Place sur la chaussée : l'arrivée est vérifiée depuis le milieu de la rue ; la sortie se fait tout droit, sinon par le milieu.
 const ways=parking.exits?parking.exits.map(p=>[parking.target,p]):[[parking.target,parking.exit]];
 return(parked||drives(smoothRoute([parking.via||parking.entry,parking.approach,parking.target])))&&ways.some(drives);
 function drives(path){
  probe.position.x=path[0][0];probe.position.z=path[0][1];probe.rotation.y=parking.yaw;
  if(!clearPlacement(probe,probe.position.x,probe.position.z,probe.rotation.y,others))return false;
  for(const p of path.slice(1)){
   const dx=p[0]-probe.position.x,dz=p[1]-probe.position.z,d=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
   if(asDriven&&d>.5){const x=probe.position.x+dx/d*.5,z=probe.position.z+dz/d*.5;if(!clearMove(probe,x,z,yaw,others))return false;probe.position.x=x;probe.position.z=z;probe.rotation.y=yaw;}
   if(!clearMove(probe,...p,yaw,others))return false;
   probe.position.x=p[0];probe.position.z=p[1];probe.rotation.y=yaw;
  }
  return clearMove(probe,probe.position.x,probe.position.z,parking.yaw,others);
 }
}
// Sortie de place : tout droit dans la voie si elle est libre, sinon en passant par le milieu de la rue.
export function parkingExit(model,parking,obstacles){
 if(!parking.exits)return{exit:parking.exit};
 const others=obstacles.filter(o=>o!==model),straight=clearMove({position:{x:parking.target[0],z:parking.target[1]},rotation:{y:Math.atan2(parking.exit[0]-parking.target[0],parking.exit[1]-parking.target[1])},scale:model.scale,userData:model.userData},...parking.exit,Math.atan2(parking.exit[0]-parking.target[0],parking.exit[1]-parking.target[1]),others);
 return straight||!parking.exitFar?{exit:parking.exit}:{exit:parking.exitFar,through:parking.exits[1]};
}
// Les camions stationnent sur la chaussée, le long du trottoir ; les autres véhicules les doublent par le milieu de la rue.
export const ROAD_HALF=4.5,CURB_LANE=3.2,PASSING_LINE=-.3;
const TRUCKS=['FPT','VSR','CCF','EPA','CCGC','VSAV','VTU','VPL','PC','VPCE'];
export const parksOnRoad=(engine,road)=>TRUCKS.includes(engine.kind)&&!road.trail&&!road.express&&!road.ramp;
// Mise à l'eau des plongeurs : personne d'autre ne s'y gare pendant un sauvetage nautique.
const SLIPWAY=[120,-161.1];
export function reserveParking(engine,incident,engines,obstacles=engines.map(e=>e.model)){
 if(engine.kind==='VPL'&&incident.waterRescue)return{target:SLIPWAY.slice(),entry:[128,-157.1],approach:[123,-161.1],exit:[112,-157.1],yaw:-Math.PI/2};
 const reserved=engines.filter(e=>e!==engine&&e.parking),access=incident.accessTarget||incident.target,action=incident.actionPoint||incident.target;
 if(incident.waterRescue||incident.setting==='beach'){
  const slot=BEACH.parking.find(p=>!reserved.some(e=>distance(e.parking.target,p.target)<9));
  if(slot)return Object.fromEntries(Object.entries(slot).map(([k,v])=>[k,Array.isArray(v)?v.slice():v]));
 }
 const supplyPartners=incident.type==='INC'&&engine.kind==='EPA'?reserved.filter(e=>e.call===incident.id&&e.capacity>0):[];
 // Sport, visites, tournée des poteaux, plein d'eau : rien ne presse, on libère la chaussée.
 const urgent=!incident.kerbside&&!incident.prevention&&!incident.hydrantRound;
 const candidates=[],onStreet=incident.type==='AVP'||['road','express'].includes(incident.setting)||incident.site?.kind==='road';
 for(const road of roads){
  if(road.name.includes('(simulation)'))continue;
  const dx=road.b[0]-road.a[0],dz=road.b[1]-road.a[1],len=Math.hypot(dx,dz);if(len<18)continue;
  // Bends are not junctions: a fixed 20 m end margin left short streets
  // with only their lamp-post midpoint. Keep a vehicle-sized end clearance;
  // actual junction and swept-maneuver checks below still protect access.
  const dir=[dx/len,dz/len],laneWidth=road.express?5:road.trail?1.3:2.1,projection=projectRoad(access,road),base=(projection[0]-road.a[0])*dir[0]+(projection[1]-road.a[1])*dir[1],margin=Math.min(Math.max(6,(engine.model.userData.length||8)/2+2),len/2);
  const positions=new Set([Math.max(margin,Math.min(len-margin,base))]);
  for(let d=margin;d<=len-margin;d+=1.5)positions.add(d);
  for(const d of positions)for(const side of[-1,1])for(const curb of urgent&&parksOnRoad(engine,road)?[true,false]:[false]){
   const center=[road.a[0]+dir[0]*d,road.a[1]+dir[1]*d],shoulder=curb?CURB_LANE:laneWidth+4,target=[center[0]+dir[1]*side*shoulder,center[1]-dir[0]*side*shoulder],heading=[-side*dir[0],-side*dir[1]],yaw=Math.atan2(...heading),body=footprint(engine.model,...target,yaw);
   if(crossings.some(p=>distance(p,target)<(engine.kind==='VLCG'?9:curb?11:14)+body.length/2))continue;
   // Balisage d'un accident : la zone de travail reste libre.
   if(curb&&onStreet&&distance(target,action)<14+body.length/2)continue;
   if(incident.narrowAccess&&(engine.model.userData.length||0)>7.5&&distance(target,action)<18)continue;
   if((target[0]-RIVER.x)*(action[0]-RIVER.x)<0||Math.abs(target[0]-RIVER.x)<RIVER.halfWidth+RIVER.bankWidth+body.width/2)continue;
   if(inLake(target)||inRiver(target,body.width/2)||block.buildings.some(b=>overlaps(body,{x:b.x,z:b.z,width:b.w+1,length:b.d+1,yaw:0})))continue;
   if(incident.waterRescue&&distance(target,SLIPWAY)<16)continue;
   if(incident.type==='INC'&&distance(target,action)<(['VSAV','SAMU','POLICE'].includes(engine.kind)?18:9))continue;
   if(reserved.some(e=>overlaps(body,footprint(e.model,...e.parking.target,e.parking.yaw))))continue;
   if(!clearPlacement(engine.model,...target,yaw,[...obstacles,...streetFurniture]))continue;
   const lane=[center[0]+dir[1]*side*laneWidth,center[1]-dir[0]*side*laneWidth];
   const aerial=engine.kind==='EPA'&&incident.site?.kind==='building',reachable=!aerial||aerialReachable({model:{position:{x:target[0],y:.2,z:target[1]},rotation:{y:yaw},userData:engine.model.userData}},aerialTarget(incident,incident.elevatedRescue?'rescue':'attack'));
   const oppositeSide=((action[0]-center[0])*dir[1]-(action[1]-center[1])*dir[0])*side<-.5;
   // Vis-à-vis de deux camions : la rue serait fermée.
   if(curb&&reserved.some(e=>{const x=e.parking.target[0]-target[0],z=e.parking.target[1]-target[1];return Math.abs(x*heading[1]-z*heading[0])>4.5&&Math.abs(x*heading[1]-z*heading[0])<8&&Math.abs(x*heading[0]+z*heading[1])<(body.length+footprint(e.model).length)/2+10;}))continue;
   const along=(base,m)=>[base[0]+heading[0]*m,base[1]+heading[1]*m],passing=[center[0]+dir[1]*side*PASSING_LINE,center[1]-dir[0]*side*PASSING_LINE];
   // Longueur de rue disponible derrière et devant la place, dans le sens de l'arrivée.
   const behind=side<0?d:len-d,front=len-behind;
   for(const [i,through]of(curb&&behind>22?[false,true]:[false]).entries())candidates.push({target,entry:along(lane,through?-20:-8),...(through?{via:along(passing,-10)}:{}),approach:along(target,-3),exit:along(lane,8),...(curb?{exits:[along(lane,8),along(passing,10)],...(front>22?{exitFar:along(lane,20)}:{})}:{}),yaw,score:i*.01+(curb?0:8)+(supplyPartners.length&&!supplyPartners.some(e=>distance(target,e.parking.target)<=AERIAL.supplyDistance)?800:0)+(oppositeSide?10:0)+distance(target,action)+distance(target,access)*.2+facadePenalty(target,action)+(reachable?0:2000)});
  }
 }
 // Rank actual parking spaces, not just roads: a long boulevard must not send
 // the first engine to its far end when the incident is at the opposite end.
 candidates.sort((a,b)=>a.score-b.score);
 if(!candidates.length)throw new Error('Aucun emplacement disponible.');
 // Pas d'écart fixe : deux engins se garent aussi près que leurs entrées et sorties réelles le permettent.
 const placed=(model,p)=>({position:{x:p.target[0],z:p.target[1]},rotation:{y:p.yaw},scale:model.scale,userData:model.userData,visible:true});
 const neighbours=reserved.filter(e=>e.parking.exit).map(e=>({e,at:placed(e.model,e.parking),parked:distance([e.model.position.x,e.model.position.z],e.parking.target)<1.5})).filter(n=>n.e.parking.entry&&n.e.parking.approach&&parkingManeuversClear(n.e.model,n.e.parking,[],true,n.parked));
 const around=[...obstacles,...neighbours.map(n=>n.at)];
 const shares=p=>{const own=[placed(engine.model,p)];return neighbours.every(n=>distance(n.e.parking.target,p.target)>30||parkingManeuversClear(n.e.model,n.e.parking,own,true,n.parked));};
 const choice=candidates.find(p=>parkingManeuversClear(engine.model,p,around,true)&&shares(p))||candidates.find(p=>parkingManeuversClear(engine.model,p,obstacles,true))||candidates.find(p=>parkingManeuversClear(engine.model,p,obstacles));
 if(!choice)throw new Error('Aucun emplacement accessible.');
 const {score,...parking}=choice;return parking;
}
