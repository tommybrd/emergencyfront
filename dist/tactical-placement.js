import {lakePlacement} from './lake-supply.js';
import {roads,projectRoad,block} from './roads.js';
import {clearPlacement,footprint,overlaps} from './vehicle-spacing.js';
import {inLake} from './beach-layout.js';
import {parkingManeuversClear} from './parking.js';
import {aerialBusy} from './aerial-operations.js';

const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const tacticalKinds=['VSAV','EPA','FPT','VSR','CCF','VLI','VLCG','VTU','PC','VPCE','VPL','CCGC'];
export function placementError(e,c){
 if(!c||c.status==='closed'||c.siteCompletedAt!=null||e.call!==c.id||!tacticalKinds.includes(e.kind)||!['departing','enroute','scene'].includes(e.status))return 'Placement indisponible pendant cette phase.';
 if(e.longSupplyTarget||(e.containerProgress||0)>0)return 'Rangez la berce et son alimentation avant le déplacement.';
 if(e.ventilationCrew)return 'Ventilation en cours : attendez le rangement du matériel.';
 if(e.buildingCrew)return 'Mise en sécurité en cours : attendez le retour de l’équipe avant de déplacer l’engin.';
 if(aerialBusy(e)||e.externalFlow>0)return 'Repliez la nacelle et son alimentation avant de déplacer l’engin.';
 if(e.hydrant||e.supplyProgress>0||e.hoses?.some(h=>h.progress>0)||Object.values(e.nozzles||{}).some(Boolean))return 'Repliez les lances et l’alimentation avant de déplacer l’engin.';
 if(e.ladderDeployed||e.zoneLighting||e.zoneLightRig?.extension>0)return 'Repliez l’échelle et l’éclairage avant de déplacer l’engin.';
 if(e.kind==='VSAV'&&e.patientAssigned)return 'Prise en charge en cours : le VSAV reste auprès de la victime.';
 if(c.complication?.status==='active'&&c.complication.unitId===e.id)return 'Sauvetage en cours : cet engin doit rester en place.';
 return null;
}

export function tacticalChoices(e,c,engines,{hydrants=[],obstacles=engines.map(v=>v.model)}={}){
 if(placementError(e,c)||c.waterRescue||c.setting==='beach')return [];
 const access=c.accessTarget||c.target,action=c.actionPoint||access,candidates=[],forest=e.kind==='CCF'&&c.type==='INC'&&(c.requires==='CCF'||['forest','vegetation'].includes(c.scene)),reach=forest?130:85;
 for(const road of roads){
  if(road.name.includes('(simulation)'))continue;
  const dx=road.b[0]-road.a[0],dz=road.b[1]-road.a[1],len=Math.hypot(dx,dz);
  if(len<30||distance(projectRoad(access,road),access)>(forest?120:50))continue;
  const dir=[dx/len,dz/len],projection=projectRoad(action,road),base=(projection[0]-road.a[0])*dir[0]+(projection[1]-road.a[1])*dir[1];
  for(const shift of(e.kind==='EPA'?[0,-6,6,-12,12,-18,18,-36,36,-54,54]:forest?[0,-18,18,-36,36,-54,54,-72,72,-90,90,-108,108]:[0,-18,18,-36,36,-54,54]))for(const side of[-1,1])for(const lateralOffset of(e.kind==='EPA'?[4,5.5]:[4])){
   const at=Math.max(14,Math.min(len-14,base+shift)),laneWidth=road.express?5:road.trail?1.3:2.1,shoulder=laneWidth+lateralOffset;
   const center=[road.a[0]+dir[0]*at,road.a[1]+dir[1]*at],target=[center[0]+dir[1]*side*shoulder,center[1]-dir[0]*side*shoulder],heading=[-side*dir[0],-side*dir[1]],yaw=Math.atan2(...heading);
   if(distance(target,access)>reach||candidates.some(p=>distance(p.target,target)<(e.kind==='EPA'?1:10))||e.parking&&distance(e.parking.target,target)<8)continue;
   if(inLake(target)||block.buildings.some(b=>Math.abs(target[0]-b.x)<b.w/2+2.5&&Math.abs(target[1]-b.z)<b.d/2+2.5))continue;
   if(!clearPlacement(e.model,...target,yaw,obstacles)||engines.some(v=>v!==e&&v.parking&&(distance(target,v.parking.target)<18||overlaps(footprint(e.model,...target,yaw),footprint(v.model,...v.parking.target,v.parking.yaw)))))continue;
   if(c.type==='INC'&&distance(target,action)<(e.kind==='VSAV'?20:9))continue;
   const lane=[center[0]+dir[1]*side*laneWidth,center[1]-dir[0]*side*laneWidth];
   candidates.push({target,entry:[lane[0]-heading[0]*8,lane[1]-heading[1]*8],approach:[target[0]-heading[0]*3,target[1]-heading[1]*3],exit:[lane[0]+heading[0]*8,lane[1]+heading[1]*8],yaw,distance:Math.round(distance(target,action))});
  }
 }
 const choices=[];
  function pick(id,label,score){const remaining=candidates.filter(p=>choices.every(q=>distance(p.target,q.target)>15));remaining.sort((a,b)=>score(a)-score(b));const choice=remaining.find(p=>parkingManeuversClear(e.model,p,obstacles));if(choice)choices.push({...choice,id,label});}
 if(forest){
  // Feu de forêt : positions lues par rapport au sens de propagation (vent). L'aval est devant la tête du feu,
  // l'amont derrière, sur la zone déjà parcourue ; le flanc longe le côté du feu.
  const f=c.fireFront||{downwind:5,upwind:5,flank:5,direction:0},u=[Math.cos(f.direction||0),Math.sin(f.direction||0)];
  const along=p=>(p.target[0]-action[0])*u[0]+(p.target[1]-action[1])*u[1],across=p=>Math.abs((p.target[0]-action[0])*u[1]-(p.target[1]-action[1])*u[0]);
  pick('upwind','Amont · arrière du feu',p=>(along(p)<0?0:1000)+Math.abs(along(p)+f.upwind+15)+across(p)*.5);
  pick('flank','Flanc du feu',p=>Math.abs(across(p)-f.flank-15)+Math.abs(along(p))*.5);
  pick('downwind','Aval · tête du feu',p=>(along(p)>0?0:1000)+Math.abs(along(p)-f.downwind-20)+across(p)*.5);
  const lake=lakePlacement(e,c,engines,obstacles);if(lake)choices.push(lake);
  return choices;
 }
 pick('access',['VSAV','SAMU'].includes(e.kind)?'Accès victime':e.kind==='EPA'?(c.site?.kind==='building'?'Face au bâtiment':'Accès sauvetage'):'Attaque',p=>distance(p.target,action));
 if(e.capacity&&hydrants.length){const near=hydrants.filter(h=>distance([h.position.x,h.position.z],access)<85);if(near.length)pick('water','Près du poteau',p=>Math.min(...near.map(h=>distance(p.target,[h.position.x,h.position.z])))+distance(p.target,action)*.2);}
 pick('back',['VSAV','SAMU'].includes(e.kind)?'Accès dégagé':'En retrait',p=>Math.abs(distance(p.target,action)-40));
 const lake=lakePlacement(e,c,engines,obstacles);if(lake)choices.push(lake);
 return choices;
}

export function manualPlacement(e,c,point,engines,obstacles){
 const error=placementError(e,c);if(error)return {error};
 if(c.waterRescue||c.setting==='beach')return {error:'Gardez l’accès nautique prévu pour cette intervention.'};
 const ranked=roads.filter(r=>!r.name.includes('(simulation)')).map(r=>({r,p:projectRoad(point,r)})).sort((a,b)=>distance(a.p,point)-distance(b.p,point));
 const near=ranked[0];if(!near||distance(near.p,point)>12)return {error:'Choisissez un emplacement près d’une route.'};
 const {r,p}=near,dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],len=Math.hypot(dx,dz),dir=[dx/len,dz/len],side=(point[0]-p[0])*dir[1]-(point[1]-p[1])*dir[0]>=0?1:-1,heading=[-side*dir[0],-side*dir[1]],yaw=Math.atan2(...heading),laneWidth=r.express?5:r.trail?1.3:2.1,lane=[p[0]+dir[1]*side*laneWidth,p[1]-dir[0]*side*laneWidth];
 const f=footprint(e.model,...point,yaw);
 if(inLake(point)||block.buildings.some(b=>overlaps(f,{x:b.x,z:b.z,yaw:0,length:b.d+1,width:b.w+1}))||!clearPlacement(e.model,...point,yaw,obstacles.filter(m=>m!==e.model)))return {error:'Emplacement occupé ou trop proche d’un bâtiment.'};
 if(c.type==='INC'&&distance(point,c.actionPoint||c.target)<(['VSAV','SAMU'].includes(e.kind)?20:9))return {error:'Choisissez une position un peu plus éloignée du foyer.'};
 const option={id:'manual',label:'Position choisie sur la carte',target:[...point],yaw,entry:[lane[0]-heading[0]*8,lane[1]-heading[1]*8],approach:[point[0]-heading[0]*3,point[1]-heading[1]*3],exit:[lane[0]+heading[0]*8,lane[1]+heading[1]*8]};
 if(!parkingManeuversClear(e.model,option,obstacles.filter(m=>m!==e.model)))return {error:'Manœuvre bloquée : choisissez un point légèrement décalé.'};
 return {option};
}
