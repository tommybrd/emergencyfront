import {walkRoute} from './building-actions.js';
import {revealFault,FAULT_DETECTED_AT} from './hydrant-care.js';

export const SUPPLY_REACH=80;
const length=path=>path.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-path[i][0],p[1]-path[i][1]),0);
export function hydrantPresent(h,hydrants){
 if(h?.userData?.outOfService||!h?.parent||!hydrants.includes(h))return false;
 for(let p=h;p;p=p.parent)if(p.visible===false)return false;
 return true;
}
export function supplyPath(e,anchor){
 const p=e.model.position,yaw=e.model.rotation.y,size=e.model.userData.length||7,dx=anchor.x-p.x,dz=anchor.z-p.z;
 const localX=Math.cos(yaw)*dx-Math.sin(yaw)*dz,localZ=Math.sin(yaw)*dx+Math.cos(yaw)*dz;
 const toWorld=(x,z)=>[p.x+Math.cos(yaw)*x+Math.sin(yaw)*z,p.z-Math.sin(yaw)*x+Math.cos(yaw)*z];
 const side=(localX<0?-1:1)*3.2,pump=-size/2-.22,behind=-size/2-1,points=[toWorld(0,pump),toWorld(0,behind)];
 if(localZ>behind){points.push(toWorld(side,behind));points.push(toWorld(side,Math.abs(localX)<2.5?size/2+1.8:localZ));}
 points.push([anchor.x,anchor.z]);const route=[points[0]];
 for(let i=1;i<points.length;i++){const leg=walkRoute(points[i-1],points[i]);if(!leg)return null;route.push(...leg.slice(1));}
 return route;
}
export function findHydrantSupply(e,hydrants=[],engines=[],reach=SUPPLY_REACH){
 if(!e.capacity||e.status!=='scene'&&!e.refillRun||e.supplyProgress>0&&!e.hydrant)return null;
 let best=null;
 for(const h of hydrants){
  if(!hydrantPresent(h,hydrants)||Math.hypot(h.position.x-e.model.position.x,h.position.z-e.model.position.z)>reach)continue;
  if(engines.some(v=>v!==e&&(v.hydrant===h||v.supplyProgress>0&&v.supplyHydrant===h)))continue;
  const anchor=h.position.clone();anchor.x+=Math.sign(e.model.position.x-h.position.x||1)*.43;anchor.y=.8;
  const route=supplyPath(e,anchor);if(!route)continue;
  const distance=length(route);if(distance>reach||best&&distance>=best.distance)continue;
  best={hydrant:h,anchor,route,distance};
 }
 return best;
}
export function connectSupply(e,supply){
 if(!supply||e.hydrant||e.supplyProgress>0)return false;
 e.hydrant=e.supplyHydrant=supply.hydrant;e.supplyAnchor=supply.anchor.clone();e.supplyRoute=supply.route;e.supplyLength=supply.distance;
 e.supplyOrigin=[e.model.position.x,e.model.position.z,e.model.rotation.y];
 e.supplyDuration=.7*Math.max(supply.hydrant.userData?.supplyKind==='lake'?28:20,10+supply.distance/2);e.supplyPackDuration=.7*Math.max(15,8+supply.distance/2);
 return true;
}
export function validateSupply(e,hydrants,engines=[]){
 if(!e.hydrant)return true;
 // Le défaut caché d'un poteau se révèle à l'ouverture : la manœuvre a déjà coûté du temps.
 if(e.hydrant.userData?.hiddenFault&&e.supplyProgress>=FAULT_DETECTED_AT){revealFault(e.hydrant);e.dryHydrant=true;e.hydrant=null;return false;}
 const provider=e.longSupplyProvider&&engines.find(v=>v.id===e.longSupplyProvider);
 const origin=e.supplyOrigin,valid=(!e.longSupplyProvider||provider?.status==='scene'&&provider.call===e.call&&provider.crew>=2)&&hydrantPresent(e.hydrant,hydrants)&&Math.hypot(e.model.position.x-e.hydrant.position.x,e.model.position.z-e.hydrant.position.z)<=(e.hydrant.userData?.supplyKind==='lake'?24:(e.supplyReach||SUPPLY_REACH))&&
  (!origin||Math.hypot(e.model.position.x-origin[0],e.model.position.z-origin[1])<.5&&Math.abs(e.model.rotation.y-origin[2])<.05);
 if(!valid)e.hydrant=null;
 return valid;
}
