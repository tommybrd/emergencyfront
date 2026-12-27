import {clearMove,footprint,overlaps} from './vehicle-spacing.js';
import {nearestRoad} from './roads.js';

// Un camion en intervention reste sur la chaussée : les autres véhicules le doublent par le milieu de la rue,
// chacun son tour quand quelqu'un arrive en face.
export const OVERTAKE={look:62,plan:22,ramps:[10,7,5],shifts:[1.7,2,2.3,2.6,2.9,3.2],room:9,hold:15};
const at=v=>[v.model.position.x,v.model.position.z],gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const half=v=>(v.model.userData.length||4.45)*(v.model.scale?.x||1)/2;
const turn=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
const ease=k=>(1-Math.cos(Math.PI*Math.max(0,Math.min(1,k))))/2;
const urgent=v=>v.beacons||v.kind==='POLICE'&&v.call!=null;

export function createOvertaking({vehicles}){
 const active=new Map();let parked=[],serial=0;const order=new WeakMap();
 const rank=v=>{if(!order.has(v))order.set(v,++serial);return (urgent(v)?0:1e6)+order.get(v);};
 function update(list=vehicles()){
  parked=list.filter(o=>!o.path&&o.parking?.target&&o.status!=='ready'&&o.model?.visible!==false&&gap(at(o),o.parking.target)<3);
  for(const [v,r]of active)if(v.path!==r.path||v.segment>=r.until||v.model.visible===false)active.delete(v);
 }
 // Itinéraire à venir, mètre par mètre.
 function ahead(v){
  const out=[];let from=at(v),s=0;
  for(let i=v.segment;i<v.path.length&&s<OVERTAKE.look;i++){
   const to=v.path[i],d=gap(from,to);if(to.gear===-1)return null;if(d<.01)continue;
   const yaw=Math.atan2(to[0]-from[0],to[1]-from[1]),steps=Math.ceil(d);
   for(let k=1;k<=steps;k++)out.push({x:from[0]+(to[0]-from[0])*k/steps,z:from[1]+(to[1]-from[1])*k/steps,yaw,s:s+d*k/steps,next:i+1,whole:k===steps});
   s+=d;from=to;
  }
  return out;
 }
 // Véhicules qui arrivent en face, repérés le long de l'itinéraire, virages compris.
 function opposing(v,route,reach){
  const p=at(v),found=[];
  for(const o of vehicles()){
   if(o===v||!o.path||o.model.visible===false||gap(at(o),p)>reach+6)continue;
   let best=6,along=null;for(const q of route){if(q.s>reach)break;const d=Math.hypot(q.x-o.model.position.x,q.z-o.model.position.z);if(d<best&&turn(o.model.rotation.y,q.yaw)>2.2){best=d;along=q.s;}}
   if(along!=null)found.push({o,along});
  }
  return found;
 }
 function plan(v){
  const p=at(v),route=ahead(v);if(!route?.length)return null;
  const near=parked.filter(o=>o!==v&&gap(at(o),p)<OVERTAKE.look+10);if(!near.length)return null;
  const bodies=near.map(o=>footprint(o.model));let first=-1,last=-1;
  for(let i=0;i<route.length;i++){
   const q=route[i];if(first>=0&&q.s-route[last].s>18)break;
   const f=footprint(v.model,q.x,q.z,q.yaw);if(bodies.some(b=>overlaps(f,b))){if(first<0){if(q.s>OVERTAKE.plan)return null;first=i;}last=i;}
  }
  if(first<0)return null;
  const start=route[first].s-.4,stop=route[last].s+.4,yaw=route[first].yaw,dir=[Math.sin(yaw),Math.cos(yaw)],origin=route[first];
  // Écart déjà pris vers la gauche par l'itinéraire lui-même (entrée de place par le milieu de la rue).
  const taken=q=>turn(q.yaw,yaw)<.6?Math.max(0,(q.x-origin.x)*dir[1]-(q.z-origin.z)*dir[0]):0;
  const statics=vehicles().filter(o=>o!==v&&!o.path&&o.model?.visible!==false).map(o=>o.model);
  // Trop près pour se décaler : on recule d'abord un peu.
  // Une seule fois par camion : sans passage après ce recul, le véhicule attend comme derrière n'importe quel obstacle.
  if(start<4.5){
   if(v.passBacked&&gap(v.passBacked,p)<25)return null;
   if(turn(v.model.rotation.y,yaw)>.2)return null;
   const back=OVERTAKE.room-Math.max(0,start),target=[p[0]-dir[0]*back,p[1]-dir[1]*back];
   if(!clearMove(v.model,...target,v.model.rotation.y,vehicles().filter(o=>o!==v).map(o=>o.model)))return start<1?null:{wait:true};
   target.gear=-1;v.passBacked=p;v.path=[...v.path.slice(0,v.segment),target,...v.path.slice(v.segment)];if(v.escortJoinSegment!=null)v.escortJoinSegment++;
   return null;
  }
  const total=route.at(-1).s;
  for(const ramp of OVERTAKE.ramps)for(const shift of OVERTAKE.shifts){
   const before=Math.min(ramp,start),after=Math.min(ramp,total-stop);if(after<3)return null;
   const end=stop+after,points=[];let index=0;
   for(;index<route.length&&route[index].s<=end+.01;index++){const q=route[index],w=Math.max(0,shift-taken(q))*(q.s<start?ease((q.s-start+before)/before):q.s>stop?ease((stop+after-q.s)/after):1);points.push([q.x+Math.cos(q.yaw)*w,q.z-Math.sin(q.yaw)*w]);}
   if(points.some((q,i)=>i%3===0&&nearestRoad(q).distance>4.6)||nearestRoad(points[Math.min(points.length-1,first)]).distance>3)continue;
   const probe={position:{x:p[0],z:p[1]},rotation:{y:v.model.rotation.y},scale:v.model.scale,userData:v.model.userData};let clear=true;
   for(const q of points){const dx=q[0]-probe.position.x,dz=q[1]-probe.position.z;if(Math.hypot(dx,dz)<.02)continue;const heading=Math.atan2(dx,dz);if(!clearMove(probe,...q,heading,statics)){clear=false;break;}probe.position.x=q[0];probe.position.z=q[1];probe.rotation.y=heading;}
   if(!clear)continue;
   const length=half(v);
   if(opposing(v,route,end+OVERTAKE.hold).some(({o,along})=>!(o.passHold&&rank(o)>rank(v)&&along-half(o)>end+length)))return {wait:true,start};
   const lastPoint=route[index-1],rest=v.path.slice(lastPoint?.whole?lastPoint.next:(lastPoint?.next??v.segment+1)-1),path=[...v.path.slice(0,v.segment),...points,...rest];
   if(v.escortJoinSegment!=null)v.escortJoinSegment+=path.length-v.path.length;
   const tail=route[Math.min(route.length-1,index-1)],record={path,until:v.segment+points.length,yaw:tail.yaw,to:[tail.x+Math.sin(tail.yaw)*length,tail.z+Math.cos(tail.yaw)*length]};
   v.path=path;active.set(v,record);return null;
  }
  return null;
 }
 // Motif d'attente, ou null si le véhicule peut avancer.
 function check(v,dt){
  if(!v.path||!parked.length&&!active.size||v.yielding||active.has(v)||v.path[v.segment]?.gear===-1){v.passHold=null;return null;}
  const p=at(v),next=v.path[v.segment];if(!next)return null;
  const d=gap(p,next),dir=d>.1?[(next[0]-p[0])/d,(next[1]-p[1])/d]:[Math.sin(v.model.rotation.y),Math.cos(v.model.rotation.y)],yaw=Math.atan2(...dir);
  for(const [o,r]of active){
   if(o===v||turn(r.yaw,yaw)<2.2)continue;
   const x=r.to[0]-p[0],z=r.to[1]-p[1],along=x*dir[0]+z*dir[1]-half(v);
   if(along>-1&&along<5&&Math.abs(x*dir[1]-z*dir[0])<7)return v.passHold='Laisse passer le véhicule en face';
  }
  v.passClock=(v.passClock||0)-dt;if(v.passClock>0)return v.passHold||null;v.passClock=.4;
  const result=plan(v);v.passHold=result?.wait&&(result.start==null||result.start<11)?'Attend pour doubler':null;return v.passHold;
 }
 return {update,check,active,release:v=>{active.delete(v);v.passHold=null;}};
}
