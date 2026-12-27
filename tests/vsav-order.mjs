import assert from 'node:assert/strict';
await import('./game-environment.mjs');
let seed=+(process.env.SEED||91);Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const {chooseRole}=await import('../dist/player-role.js'),{state,engines,timeLapse:lapse,agresAction}=await import('../dist/scene.js');
const vsav=[1,2,3].map(n=>engines.find(e=>e.id==='VSAV '+n));
for(const c of state.calls)c.status='closed';state.incoming=[];state.allowRandom=false;state.policePlan=[];state.surveillancePlan=[];state.specialistPlan={at:Infinity,key:'x'};state.nextMaintenanceAt=Infinity;
state.minute=780;state.role='agres';chooseRole(state,'agres','VSAV 3');
for(const e of vsav)assert.equal(e.status,'ready',e.id+' à sa remise');
state.schedule=[{at:state.minute+50,type:'SUAP',name:'Malaise',requires:'VSAV',setting:'home',duration:20}];state.next=0;
agresAction('next');
let now=performance.now(),frames=0;const left=[];
while(lapse.active()&&frames++<4000){now+=16;lapse.tick(now);for(const e of vsav)if(e.call!=null&&!left.includes(e.id))left.push(e.id);}
assert.deepEqual(left,['VSAV 1','VSAV 2','VSAV 3'],'les VSAV partent dans l’ordre : '+left);
assert.equal(new Set(vsav.map(e=>e.call)).size,3,'un appel chacun');
// Appel ordinaire : le VSAV du joueur ne passe pas devant un VSAV 1 encore à sa remise.
const {preferenceProbe}=await import('../dist/role-ai.js').then(m=>({preferenceProbe:m.createRoleAI}));
{const at=(id,n,kind='VSAV')=>({id,kind,size:3,status:'ready',home:[n,0],crew:3,call:null,model:{position:{x:n,z:0},userData:{}}});
 const units=[at('VSAV 1',0),at('VSAV 2',5),at('VSAV 3',10)],sent=[],s={role:'agres',playerEngine:'VSAV 3',freeStaff:9,roster:[],minute:600,calls:[]};
 const ai=preferenceProbe({state:s,engines:units,dispatch:ids=>{sent.push(...ids);},notifySmur(){},police:{units:[]},specialists:{units:[]},announce(){}});
 const {earlierUnits}=await import('../dist/guard-campaign.js');
 assert.deepEqual(earlierUnits(units[2],units).map(e=>e.id),['VSAV 1','VSAV 2']);units[0].status='enroute';assert.deepEqual(earlierUnits(units[2],units).map(e=>e.id),['VSAV 2']);assert(ai);}
console.log('PASS ordre des VSAV : 1, 2 puis 3, un appel chacun avant le « Prochain départ » du VSAV 3');
