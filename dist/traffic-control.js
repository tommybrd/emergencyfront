import {clearMove,queueLeader} from './vehicle-spacing.js';

const halfLength=v=>((v.model.userData.length||4.45)+.8)*(v.model.scale?.x||1)/2;
export const inStation=(x,z,pad=0)=>x>=-109-pad&&x<=-26+pad&&z>=59-pad&&z<=118+pad;
const point=v=>[v.model.position.x,v.model.position.z];
// Lit la route tous les 2 m sans rien fabriquer : visit(x,z) rend true pour s'arrêter.
function readRoute(v,limit,visit){let ax=v.model.position.x,az=v.model.position.z,travelled=0;if(visit(ax,az))return;for(let i=v.segment||1;i<(v.path?.length||0)&&travelled<limit;i++){const b=v.path[i],dx=b[0]-ax,dz=b[1]-az,d=Math.sqrt(dx*dx+dz*dz);if(d>=.001){for(let step=Math.min(2,d);;step=Math.min(d,step+2)){if(travelled+step>limit||visit(ax+dx*step/d,az+dz*step/d))return;if(step===d)break;}travelled+=d;}ax=b[0];az=b[1];}}

// One vehicle owns each conflict area until its rear has cleared it.
// Waiting is a normal traffic state, not a reason to teleport after 20 seconds.
// 14 m covers the crossing itself: a vehicle no longer holds the junction long after it has crossed.
const JUNCTION_RADIUS=14;
// Rectangle qui contient tous les points, chacun avec son rayon.
const boxOf=list=>list.reduce(([a,b,c,d],[p,r])=>[Math.min(a,p[0]-r),Math.min(b,p[1]-r),Math.max(c,p[0]+r),Math.max(d,p[1]+r)],[Infinity,Infinity,-Infinity,-Infinity]);
const apart=(a,b,pad)=>a[2]<b[0]-pad||a[0]>b[2]+pad||a[3]<b[1]-pad||a[1]>b[3]+pad;
export function createTrafficControl(crossings,roads=[]){
 const zones=[{id:'station',label:'Passage caserne',contains:inStation,box:[-109,59,-26,118]},...crossings.map((p,i)=>({id:'junction-'+i,label:'Priorité au carrefour',box:[p[0]-JUNCTION_RADIUS,p[1]-JUNCTION_RADIUS,p[0]+JUNCTION_RADIUS,p[1]+JUNCTION_RADIUS],contains:(x,z,pad=0)=>(x-p[0])**2+(z-p[1])**2<(JUNCTION_RADIUS+pad)**2}))];
 // One manoeuvre at a time in the staff car park; parked cars are obstacles,
 // not reservation owners. Arrivals wait in the access lane until it is free.
 zones.push({id:'staff-parking',label:'Manœuvre parking SPV',box:[-32,113,-16,144],contains:(x,z,pad=0)=>x>=-32-pad&&x<=-16+pad&&z>=113-pad&&z<=144+pad});
 const trails=roads.filter(r=>r.trail),mouths=trails.flatMap(r=>[r.a,r.b]).filter((p,i,a)=>a.findIndex(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.01)===i&&roads.some(r=>!r.trail&&[r.a,r.b].some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.01)));
 for(const p of mouths){const i=zones.findIndex(z=>z.id==='junction-'+crossings.findIndex(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.01));if(i>=0)zones.splice(i,1);}
 if(trails.length)zones.push({id:'forest',label:'Passage alterné · piste',box:boxOf([...mouths.map(p=>[p,20]),...trails.flatMap(r=>[[r.a,1.3],[r.b,1.3]])]),contains:(x,z,pad=0)=>mouths.some(p=>Math.hypot(x-p[0],z-p[1])<20+pad)||trails.some(r=>{const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],t=Math.max(0,Math.min(1,((x-r.a[0])*dx+(z-r.a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-r.a[0]-t*dx,z-r.a[1]-t*dz)<1.3+pad;})});
 let serial=0,parked=[];const records=new Map(zones.map(z=>[z.id,{owner:null,shared:new Set(),queue:new Map(),since:new Map()}]));
 // Issue de secours : l'attente à un passage réservé remet à zéro le compteur de blocage de l'engin,
 // qui ne pouvait donc jamais servir. Un engin seul qui peut avancer passe après ZONE_PATIENCE minutes.
 const ZONE_PATIENCE=1.5;
 // Une patrouille appelée roule gyrophares allumés sans réglage explicite : elle est prioritaire comme les secours.
 const priority=v=>(v.kind==='POLICE'?v.beacons??!!v.call:v.beacons)&&['enroute','transport','moving'].includes(v.status)?0:1;
 const holds=(record,v)=>record.owner===v||record.shared.has(v);
 // Where the vehicle leaves the zone along its route; null when it has no way out ahead.
 function exitPoint(v,zone){let entered=false,out=null;readRoute(v,80,(x,z)=>{const inside=zone.contains(x,z,2);if(entered&&!inside){out=[x,z];return true;}entered||=inside;return false;});return out;}
 // Escorte médicale : l'ambulance et la voiture qui l'accompagne franchissent le carrefour ensemble, même en plein virage.
 const convoy=(v,o)=>v.status==='transport'&&o.status==='transport'&&(o.escortVehicle===v.id||v.escortVehicle===o.id);
 // A follower directly behind a holder, same heading and same exit, crosses with it as a convoy.
 function follows(v,o,zone){
  if(!v.path||!o.path||Math.cos(v.model.rotation.y-o.model.rotation.y)<.85)return false;
  const a=point(v),b=point(o),dx=Math.sin(v.model.rotation.y),dz=Math.cos(v.model.rotation.y),x=b[0]-a[0],z=b[1]-a[1],ahead=x*dx+z*dz,side=Math.abs(x*dz-z*dx);
  if(ahead<=0||ahead>30||side>3)return false;
  const ev=exitPoint(v,zone),eo=exitPoint(o,zone);return !!ev&&!!eo&&Math.hypot(ev[0]-eo[0],ev[1]-eo[1])<6;
 }
 const crosses=(zone,points,pad)=>{for(let i=0;i<points.length;i+=2)if(zone.contains(points[i],points[i+1],pad))return true;return false;};
 // Réutilisés d'un carrefour à l'autre : en créer deux par carrefour et par image remplissait la mémoire.
 const wanted=new Set(),inside=[];
 function update(vehicles,minute){
  const active=vehicles.filter(v=>!v.escortWaiting&&!(v.parkingExitPending&&!v.parkingExitGranted)&&(v.path||v.status==='departing'&&(v.wasAtStation||inStation(...point(v)))&&minute>=v.departAt)),obstacles=vehicles.map(v=>v.model);parked=vehicles.filter(v=>!v.path).map(v=>v.model);
  // La route de chaque véhicule est lue une fois par passe, puis comparée au rectangle de chaque passage :
  // la relire pour chaque carrefour prenait à elle seule un quart du temps de calcul d'une image.
  const ahead=active.map(v=>{const points=[],box=[Infinity,Infinity,-Infinity,-Infinity];readRoute(v,priority(v)===0?55:25,(x,z)=>{points.push(x,z);if(x<box[0])box[0]=x;if(z<box[1])box[1]=z;if(x>box[2])box[2]=x;if(z>box[3])box[3]=z;return false;});return {v,points,pad:halfLength(v)+1,box};});
  for(const zone of zones){const record=records.get(zone.id);wanted.clear();inside.length=0;
   for(const a of ahead){const {v,points,pad,box}=a;if(zone.id==='staff-parking'&&!v.personal||zone.id!=='station'&&apart(box,zone.box,pad+1))continue;const occupies=!!v.path&&zone.contains(v.model.position.x,v.model.position.z,pad);
    if(occupies)inside.push(v);
    const departing=zone.id==='station'&&v.status==='departing'&&(v.wasAtStation||inStation(...point(v)))&&minute>=v.departAt;
    // La route est lue tous les 2 m : un mètre de marge pour ne pas manquer un coin de zone, sinon l'engin attendrait sans être inscrit.
    if(departing||occupies||crosses(zone,points,pad+1)){wanted.add(v);if(!record.queue.has(v)){record.queue.set(v,++serial);record.since.set(v,minute);}}
   }
   // Personne ici ni autour : rien à arbitrer.
   if(!wanted.size&&!record.queue.size&&!record.owner&&!record.shared.size)continue;
   for(const v of record.queue.keys())if(!wanted.has(v)){record.queue.delete(v);record.since.delete(v);}
   for(const v of record.shared)if(!wanted.has(v)||v===record.owner)record.shared.delete(v);
   if(record.owner&&(!wanted.has(record.owner)||(zone.id!=='station'&&!canStep(record.owner,active,obstacles)))){record.owner=null;const next=[...record.shared].find(v=>canStep(v,active,obstacles));if(next){record.owner=next;record.shared.delete(next);}}
   if((zone.id.startsWith('junction-')||zone.id==='forest')&&record.owner&&priority(record.owner)>0&&[...record.queue.keys()].some(v=>priority(v)===0)){record.owner=null;record.shared.clear();}
   if(!record.owner){
    const candidates=[...new Set([...inside,...record.queue.keys()])].sort((a,b)=>(inside.includes(a)?0:1)-(inside.includes(b)?0:1)||priority(a)-priority(b)||record.queue.get(a)-record.queue.get(b));
    // A queued follower must not reserve the intersection against the vehicle
    // directly in front of it, even when both already touch the safety area.
    record.owner=candidates.find(v=>zone.id==='station'||approachClear(v,active,record)&&canStep(v,active,obstacles)&&(priority(v)===0||v.makingRoom||(v.blockedSeconds||0)>=12||minute-(record.since.get(v)??minute)>=ZONE_PATIENCE||passageClear(v,zone,obstacles)))||null;
   }
   // Passage caserne : l'engin juste devant celui qui le tient passe avec lui, sinon ils s'attendraient l'un l'autre.
   if(zone.id==='station'&&record.owner)for(const holders=[record.owner],i={at:0};i.at<holders.length;i.at++)for(const v of record.queue.keys())if(!holders.includes(v)&&(convoy(v,holders[i.at])||directlyAhead(v,holders[i.at]))){holders.push(v);record.shared.add(v);}
   if(record.owner&&(zone.id.startsWith('junction-')||zone.id==='forest'))for(const v of [...record.queue.keys()].sort((a,b)=>record.queue.get(a)-record.queue.get(b))){
    const holders=[record.owner,...record.shared];
    if(!holds(record,v)&&priority(v)<=Math.max(...holders.map(priority))&&holders.some(o=>convoy(v,o)||follows(v,o,zone)))record.shared.add(v);
   }
  }
  untangle(active,obstacles);
 }
 // Passage que v attend à son prochain pas : celui d'un autre, sinon null.
 function awaited(v){
  const a=point(v),b=v.path?.[v.segment||1];if(!b)return null;const d=Math.hypot(b[0]-a[0],b[1]-a[1]),k=d<.001?0:Math.min(.5,d)/d,x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k,pad=halfLength(v)+1;
  return zones.find(zone=>!(zone.id==='staff-parking'&&!v.personal)&&zone.contains(x,z,pad)&&!holds(records.get(zone.id),v))||null;
 }
 // Deux carrefours voisins : chacun tient le sien et attend celui de l'autre. Le moins avancé cède son passage, sinon la rue se fige.
 function untangle(active,obstacles){
  for(const zone of zones){
   if(!zone.id.startsWith('junction-'))continue;
   const record=records.get(zone.id),v=record.owner,other=v&&awaited(v);if(!other||!other.id.startsWith('junction-'))continue;
   const rival=records.get(other.id),o=rival.owner;if(!o||o===v||awaited(o)!==zone)continue;
   const deep=(q,w)=>w.contains(...point(q),-2)?0:1,rank=(q,w)=>deep(q,w)*10+priority(q);
   const first=rank(v,zone)<=rank(o,other)?v:o,taken=first===v?rival:record;
   if(!canStep(first,active,obstacles))continue;
   taken.owner=first;taken.shared.clear();
  }
 }
 // Un véhicule qui attend pour doubler laisse le carrefour à celui d'en face, sinon chacun attend l'autre.
 function canStep(v,active,obstacles){if(v.passHold)return false;const p=v.model.position,target=v.path?.[v.segment||1];if(!target)return true;const dx=target[0]-p.x,dz=target[1]-p.z,d=Math.hypot(dx,dz);if(d<.07)return true;const step=Math.min(.5,d),yaw=Math.atan2(dx,dz)+(target.gear===-1?Math.PI:0);return !(target.gear!==-1&&queueLeader(v,active,dx,dz,yaw))&&clearMove(v.model,p.x+dx/d*step,p.z+dz/d*step,yaw,obstacles);}
 // o roule juste devant v, dans le même sens et dans la même file.
 function directlyAhead(o,v){if(o===v||!o.path)return false;const a=point(v),b=v.path?.[v.segment||1];if(!b)return false;const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.001)return false;const x=o.model.position.x-a[0],z=o.model.position.z-a[1],ahead=(x*dx+z*dz)/len,side=Math.abs(x*dz-z*dx)/len;return ahead>0&&ahead<25&&side<3&&Math.cos(o.model.rotation.y-v.model.rotation.y)>.6;}
 // L'ambulance ou la voiture d'escorte déjà passée ne retient pas l'autre moitié du convoi à l'entrée du carrefour.
 function approachClear(v,active,record){return !active.some(o=>directlyAhead(o,v)&&!(convoy(v,o)&&!record.queue.has(o)));}
 // Check the whole turn before admitting a new vehicle. Free space at the
 // exit alone is not enough: a long chassis can still be trapped mid-turn.
 function passageClear(v,zone,obstacles){
  const model=v.model,probe={position:{x:model.position.x,z:model.position.z},rotation:{y:model.rotation.y},scale:model.scale,userData:model.userData},others=obstacles.filter(o=>o!==model);
  let entered=zone.contains(probe.position.x,probe.position.z,halfLength(v)+3),travelled=0;
  for(let i=v.segment||1;i<(v.path?.length||0)&&travelled<100;i++){
   const target=v.path[i],dx=target[0]-probe.position.x,dz=target[1]-probe.position.z,d=Math.hypot(dx,dz);if(d<.07)continue;
   const yaw=Math.atan2(dx,dz)+(target.gear===-1?Math.PI:0),start={...probe.position};
   for(let at=Math.min(2,d);;at=Math.min(d,at+2)){
    const x=start.x+dx*at/d,z=start.z+dz*at/d;
    if(!clearMove(probe,x,z,yaw,others))return false;
    probe.position.x=x;probe.position.z=z;probe.rotation.y=yaw;
    const inside=zone.contains(x,z,halfLength(v)+3);if(entered&&!inside)return true;entered||=inside;
    if(at===d)break;
   }
   travelled+=d;
  }
  return true;
 }
 function reason(v,x,z){const pad=halfLength(v)+1;for(const zone of zones){if(zone.id==='staff-parking'&&!v.personal)continue;if(!zone.contains(x,z,pad))continue;const record=records.get(zone.id);if(holds(record,v))continue;
   return zone.label;
  }return null;}
 // Piste tenue par un autre véhicule : l'attente est normale, sauf si un véhicule à l'arrêt barre déjà la voie devant v.
 function trailTaken(v){const owner=records.get('forest')?.owner;return !!owner&&owner!==v&&canStep(v,[],parked);}
 function stationGranted(v){return records.get('station').owner===v;}
 function release(v){for(const r of records.values()){r.queue.delete(v);r.since.delete(v);r.shared.delete(v);if(r.owner===v)r.owner=null;}}
 return{update,reason,trailTaken,stationGranted,release,zones,records};
}
