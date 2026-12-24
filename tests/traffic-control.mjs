import assert from 'node:assert/strict';
import {createTrafficControl} from '../dist/traffic-control.js';
import {clearMove,footprint,overlaps} from '../dist/vehicle-spacing.js';
const model=(x,z,yaw,length,kind)=>({position:{x,z},rotation:{y:yaw},userData:{length,kind},scale:{x:1},visible:true});
const routes=[[[2.1,65],[2.1,-65]],[[-2.1,-65],[-2.1,65]],[[-65,2.1],[65,2.1]],[[65,-2.1],[-65,-2.1]]];
const actors=routes.map(([a,b],i)=>({id:i,status:'enroute',segment:1,path:[a,b],model:model(...a,Math.atan2(b[0]-a[0],b[1]-a[1]),[9.05,8.4,6.25,4.45][i],['CCF','EPA','VSAV','VLCG'][i])}));
const control=createTrafficControl([[0,0]]),order=[];
for(let tick=0;tick<1200&&actors.some(v=>v.path);tick++){
 control.update(actors,tick*.1);
 for(const v of actors){if(!v.path)continue;const p=v.model.position,t=v.path[1],d=Math.hypot(t[0]-p.x,t[1]-p.z),step=Math.min(1,d),x=p.x+(t[0]-p.x)*step/d,z=p.z+(t[1]-p.z)*step/d;
 if(control.reason(v,x,z)||!clearMove(v.model,x,z,v.model.rotation.y,actors.map(v=>v.model)))continue;
 p.x=x;p.z=z;if(d<=step){order.push(v.id);v.path=null;}
 }
 for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++)assert(!overlaps(footprint(actors[i].model),footprint(actors[j].model)));
}
assert.equal(order.length,4,'Four approaches must all clear the junction without recovery');
const a={id:'A',status:'departing',wasAtStation:true,departAt:0,model:model(-84,62,Math.PI/2,9.05,'CCF')},b={id:'B',status:'departing',wasAtStation:true,departAt:0,model:model(-84,92,Math.PI/2,8.4,'EPA')};
control.update([a,b],1);assert(control.stationGranted(a));a.status='ready';control.update([a,b],1);assert(control.stationGranted(b),'Cancellation releases the reservation');b.status='ready';control.update([a,b],1);assert(!control.stationGranted(b));
const normal={id:'civil',status:'traffic',segment:1,path:[[-40,2.1],[40,2.1]],model:model(-40,2.1,Math.PI/2,4.45,'car')};
const urgent={id:'VSAV 1',status:'enroute',beacons:true,segment:1,path:[[2.1,-55],[2.1,40]],model:model(2.1,-55,0,6.25,'VSAV')};
const priorityControl=createTrafficControl([[0,0]]);priorityControl.update([normal],0);assert.equal(priorityControl.records.get('junction-0').owner,normal);
priorityControl.update([normal,urgent],1);assert.equal(priorityControl.records.get('junction-0').owner,urgent,'An approaching emergency vehicle reserves the junction before service traffic enters');
// Convoy: a follower on the same lane and exit crosses with the holder; cross traffic still waits.
{const convoy=createTrafficControl([[0,0]]),lead={id:'FPT',status:'enroute',beacons:true,segment:1,path:[[2.1,-14],[2.1,60]],model:model(2.1,-14,0,9.05,'FPT')},follow={id:'VSAV',status:'enroute',beacons:true,segment:1,path:[[2.1,-26],[2.1,60]],model:model(2.1,-26,0,6.25,'VSAV')},cross={id:'civil',status:'traffic',segment:1,path:[[-24,-2.1],[60,-2.1]],model:model(-24,-2.1,Math.PI/2,4.45,'car')};
 convoy.update([lead,follow,cross],0);const record=convoy.records.get('junction-0');assert.equal(record.owner,lead);assert(record.shared.has(follow),'Convoy follower shares the crossing');assert(!record.shared.has(cross));
 assert.equal(convoy.reason(follow,2.1,-10),null);assert(convoy.reason(cross,-12,-2.1));
 const turning={...follow,id:'VSAV 2',path:[[2.1,-26],[2.1,-2],[60,-2.1]]};convoy.release(follow);convoy.update([lead,turning,cross],1);assert(!record.shared.has(turning),'Different exit does not join');
 convoy.release(lead);assert(!record.shared.has(follow)&&record.owner!==lead);}
// Passage caserne : l'engin juste devant celui qui le tient passe avec lui ; un engin venu d'ailleurs attend.
{const gate=createTrafficControl([]),path=[[-111,150],[-111,40]],back={id:'VSAV',status:'transport',beacons:true,segment:1,path,model:model(-111,132,Math.PI,6.25,'VSAV')},front={id:'SMUR',status:'transport',beacons:true,segment:1,path,model:model(-111,190,Math.PI,4.45,'SAMU')},other={id:'EPA',status:'returning',segment:1,path:[[-60,140],[-60,80]],model:model(-60,125,Math.PI,8.4,'EPA')};
 gate.update([back,front,other],0);assert.equal(gate.records.get('station').owner,back);front.model.position.z=124;back.model.position.z=133;gate.update([back,front,other],1);
 assert.equal(gate.reason(front,-111,119),null,'the leader is never held up by its own follower');assert.equal(gate.reason(back,-111,119),null);assert(gate.reason(other,-60,119),'others wait their turn');
 front.path=null;front.model.position.z=20;back.path=null;gate.update([back,front,other],2);assert.equal(gate.reason(other,-60,119),null);}
// Patrouille appelée : prioritaire au carrefour sans que ses gyrophares soient réglés à la main ; éteints, elle attend son tour.
{const cross=createTrafficControl([[0,0]]),car={id:'civil',status:'traffic',segment:1,path:[[-40,2.1],[40,2.1]],model:model(-40,2.1,Math.PI/2,4.45,'car')},patrol={id:'Police 1',kind:'POLICE',call:4,status:'enroute',segment:1,path:[[2.1,-40],[2.1,40]],model:model(2.1,-40,0,4.45,'VLCG')};
 cross.update([car],0);cross.update([car,patrol],1);assert.equal(cross.records.get('junction-0').owner,patrol);
 const calm=createTrafficControl([[0,0]]);patrol.beacons=false;calm.update([car],0);calm.update([car,patrol],1);assert.equal(calm.records.get('junction-0').owner,car);}
console.log('PASS four conflicting approaches, no overlap, early emergency junction priority, FIFO station queue and cancellation, convoy crossing with distinct exits kept apart');
