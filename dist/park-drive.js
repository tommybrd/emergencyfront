// Garer son engin soi-même : une fois sur les lieux et à bord, les flèches le font avancer, reculer et tourner.
import {clearMove,clearPlacement,footprint,overlaps} from './vehicle-spacing.js';
import {parkingManeuversClear} from './parking.js';
import {placementError,tacticalKinds} from './tactical-placement.js';
import {nearestRoad,block} from './roads.js';
import {inRiver} from './river-layout.js';
import {inLake} from './beach-layout.js';
export const PARK_REACH=60,FORWARD=4.5,REVERSE=2.4,STEER=.6;
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const parkPhase=(e,c)=>!!e&&!!c&&e.call===c.id&&e.status==='scene'&&!e.path&&c.status!=='closed'&&c.siteCompletedAt==null;
// Raison de ne pas bouger l'engin maintenant, ou null.
export function parkError(e,c){
 if(!parkPhase(e,c))return 'Possible une fois sur les lieux.';
 if(e.noria)return 'Noria en cours : arrêtez-la avant de déplacer l’engin.';
 if(e.kind==='SAMU'&&e.patientAssigned)return 'Victime prise en charge : le véhicule reste auprès d’elle.';
 return tacticalKinds.includes(e.kind)?placementError(e,c):null;
}
const inside=(model,x,z,yaw)=>{const f=footprint(model,x,z,yaw);return block.buildings.some(b=>overlaps(f,{x:b.x,z:b.z,yaw:0,width:b.w,length:b.d}));};
const wet=(model,x,z,yaw)=>{const l=(model.userData.length||4.45)/2;return[-l,0,l].some(k=>{const p=[x+Math.sin(yaw)*k,z+Math.cos(yaw)*k];return inLake(p)||inRiver(p,.6);});};
// Arbres et jardinières d'un décor, sous la forme d'obstacles carrés.
export function plantedObstacles(root){
 const list=[];root.traverse(o=>{const r=o.userData.treeClearance;if(!r)return;o.updateWorldMatrix(true,false);const m=o.matrixWorld.elements,size=Math.min(2,r*2.6);list.push({position:{x:m[12],z:m[14]},rotation:{y:0},userData:{staticFootprint:{width:size,length:size}}});});
 return list;
}
// Un pas de manœuvre. motion garde la vitesse entre deux images ; renvoie la raison d'un arrêt forcé.
export function driveStep(model,motion,keys,dt,{others=[],center=null}={}){
 const has=k=>keys.has(k),push=(has('ArrowUp')?1:0)-(has('ArrowDown')?1:0),turn=(has('ArrowLeft')?1:0)-(has('ArrowRight')?1:0),goal=push>0?FORWARD:push<0?-REVERSE:0;
 const v=motion.speed||0,rate=(push&&Math.sign(goal)===Math.sign(v||goal)?4:9)*dt;motion.speed=Math.abs(goal-v)<=rate?goal:v+Math.sign(goal-v)*rate;
 motion.steer=(motion.steer||0)+Math.max(-2.4*dt,Math.min(2.4*dt,turn*STEER-(motion.steer||0)));
 if(!motion.speed)return null;
 const p=model.position,yaw=model.rotation.y,step=motion.speed*dt,wheelbase=(model.userData.length||4.45)*.6,next=yaw+step/wheelbase*Math.tan(motion.steer),mid=(yaw+next)/2,x=p.x+Math.sin(mid)*step,z=p.z+Math.cos(mid)*step;
 const stop=reason=>{motion.speed=0;return reason;};
 if(center&&distance([x,z],center)>PARK_REACH&&distance([x,z],center)>distance([p.x,p.z],center))return stop('Trop loin de l’intervention.');
 if(wet(model,x,z,next)&&!wet(model,p.x,p.z,yaw))return stop('Bord de l’eau : impossible d’aller plus loin.');
 if(inside(model,x,z,next)&&!inside(model,p.x,p.z,yaw))return stop('Bâtiment trop proche.');
 // Un obstacle déjà collé à l'engin ne le bloque que s'il s'en rapproche encore.
 const now=footprint(model),near=others.filter(o=>o!==model&&o.visible!==false&&distance([o.position.x,o.position.z],[p.x,p.z])<24),free=[];
 for(const o of near){if(!overlaps(now,footprint(o)))free.push(o);else if(distance([o.position.x,o.position.z],[x,z])<distance([o.position.x,o.position.z],[p.x,p.z])-1e-6)return stop('Obstacle trop proche.');}
 if(!clearMove(model,x,z,next,free))return stop('Obstacle trop proche.');
 p.x=x;p.z=z;model.rotation.y=next;return null;
}
// Place ainsi choisie, avec la sortie vers la voie la plus proche : l'engin en repartira comme d'une place ordinaire.
export function parkedAt(model,others=[]){
 const target=[model.position.x,model.position.z],yaw=model.rotation.y,{point,road}=nearestRoad(target),dx=road.b[0]-road.a[0],dz=road.b[1]-road.a[1],len=Math.hypot(dx,dz)||1,lane=road.express?5:road.trail?1.3:2.1;
 const facing=(dx*Math.sin(yaw)+dz*Math.cos(yaw))/len>=0?1:-1,options=[];
 for(const way of[facing,-facing])for(const ahead of[8,11,14]){
  const h=[dx/len*way,dz/len*way],along=Math.max(1,Math.min(len-1,((point[0]-road.a[0])*dx+(point[1]-road.a[1])*dz)/len+way*ahead)),at=[road.a[0]+dx/len*along-h[1]*lane,road.a[1]+dz/len*along+h[0]*lane];
  options.push({target,yaw,exit:at,entry:[at[0]-h[0]*16,at[1]-h[1]*16],approach:[target[0]-Math.sin(yaw)*3,target[1]-Math.cos(yaw)*3]});
 }
 return options.find(p=>parkingManeuversClear(model,p,others,true,true))||options[0];
}

// Rue barrée devant l'intervention : l'engin recule ou avance un peu et se range le long de son trottoir,
// au lieu de rester au milieu de la voie où il bloquerait les suivants.
export function kerbSlot(model,others=[]){
 const start=[model.position.x,model.position.z],{road,distance:off}=nearestRoad(start),dx=road.b[0]-road.a[0],dz=road.b[1]-road.a[1],len=Math.hypot(dx,dz);
 if(off>4.6||len<18||road.trail||road.express||road.ramp)return null;
 const way=(dx*Math.sin(model.rotation.y)+dz*Math.cos(model.rotation.y))/len>=0?1:-1,h=[dx/len*way,dz/len*way],yaw=Math.atan2(...h);
 if(Math.abs(Math.sin(model.rotation.y-yaw))>.45)return null;
 const around=others.filter(o=>o!==model),s=((start[0]-road.a[0])*h[0]+(start[1]-road.a[1])*h[1]),from=way>0?0:-len,to=way>0?len:0,margin=(model.userData.length||4.5)/2+14;
 const point=(along,right)=>{const base=[road.a[0]+h[0]*along,road.a[1]+h[1]*along];return[base[0]-h[1]*right,base[1]+h[0]*right];};
 for(const move of[7,9,-9,-11,-13,-16,-19,-22,-25])for(const right of[6.1,3.2]){
  if(s+move<from+margin||s+move>to-margin)continue;
  const target=point(s+move,right),back=move<0;if(wet(model,...target,yaw)||inside(model,...target,yaw)||!clearPlacement(model,...target,yaw,around))continue;
  const route=[point(s+(back?move+8:move-6),2.1),target];if(Math.abs(move)<9)route.shift();
  const probe={position:{x:start[0],z:start[1]},rotation:{y:model.rotation.y},scale:model.scale,userData:model.userData};let free=true;
  for(const q of route){const a=Math.atan2(q[0]-probe.position.x,q[1]-probe.position.z)+(back?Math.PI:0);if(!clearMove(probe,...q,a,around)){free=false;break;}probe.position.x=q[0];probe.position.z=q[1];probe.rotation.y=a;}
  if(!free||!clearMove(probe,...target,yaw,around))continue;
  if(back)for(const q of route)q.gear=-1;
  return{path:[start,...route],yaw,target};
 }
 return null;
}
