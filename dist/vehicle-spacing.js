// Oriented vehicle footprints, with a clearance margin on every side.
export function footprint(model,x=model.position.x,z=model.position.z,yaw=model.rotation.y){if(model.userData.staticFootprint)return {x,z,yaw,...model.userData.staticFootprint};const scale=model.scale?.x||1,kind=model.userData.kind,tail=(model.userData.rearOverhang||0)*scale;return{x:x-Math.sin(yaw)*tail/2,z:z-Math.cos(yaw)*tail/2,yaw,length:((model.userData.length||4.45)+.8)*scale+tail,width:((['FPT','VSR','CCF','EPA','CCGC'].includes(kind)?3.15:kind==='VLCG'?2.25:2.6)+.3)*scale};}
// Deux cercles englobants disjoints : inutile de comparer les rectangles.
// Calcul à plat, sans tableau : il tourne des milliers de fois par seconde.
export function overlaps(a,b){const reach=(a.length+a.width+b.length+b.width)/2,dx=b.x-a.x,dz=b.z-a.z;if(dx*dx+dz*dz>=reach*reach)return false;
 const as=Math.sin(a.yaw),ac=Math.cos(a.yaw),bs=Math.sin(b.yaw),bc=Math.cos(b.yaw),al=a.length/2,aw=a.width/2,bl=b.length/2,bw=b.width/2,same=Math.abs(as*bs+ac*bc),cross=Math.abs(as*bc-ac*bs);
 return Math.abs(dx*as+dz*ac)<al+same*bl+cross*bw&&Math.abs(dx*ac-dz*as)<aw+cross*bl+same*bw&&Math.abs(dx*bs+dz*bc)<bl+same*al+cross*aw&&Math.abs(dx*bc-dz*bs)<bw+cross*al+same*aw;}
export function clearMove(model,x,z,yaw,others){
 const p=model.position,mx=x-p.x,mz=z-p.z,move=Math.sqrt(mx*mx+mz*mz),turn=Math.atan2(Math.sin(yaw-model.rotation.y),Math.cos(yaw-model.rotation.y)),steps=Math.max(1,Math.ceil(move/.5),Math.ceil(Math.abs(turn)/.08)),reach=(move+22)**2;
 let nearby=null;for(const o of others){if(o===model||o.visible===false)continue;const dx=o.position.x-p.x,dz=o.position.z-p.z;if(dx*dx+dz*dz<reach)(nearby||=[]).push(footprint(o));}
 if(!nearby)return true;
 for(let i=1;i<=steps;i++){const f=footprint(model,p.x+mx*i/steps,p.z+mz*i/steps,model.rotation.y+turn*i/steps);for(const o of nearby)if(overlaps(f,o))return false;}
 return true;
}

export function clearPlacement(model,x,z,yaw,others){const f=footprint(model,x,z,yaw),near=(f.length+f.width)/2+30;return !others.some(o=>o!==model&&o.visible!==false&&Math.abs(o.position.x-x)<near&&Math.abs(o.position.z-z)<near&&overlaps(f,footprint(o)));}

// Shared by movement and intersection arbitration: a vehicle unable to
// advance behind its leader must not keep the leader's crossing reserved.
export function queueLeader(v,actors,dx,dz,yaw){const d=Math.hypot(dx,dz);if(d<.001)return null;return actors.find(o=>{
 if(o===v||!o.path||o.reversing||Math.cos(o.model.rotation.y-yaw)<.65)return false;
 const x=o.model.position.x-v.model.position.x,z=o.model.position.z-v.model.position.z,ahead=(x*dx+z*dz)/d,side=Math.abs(x*dz-z*dx)/d;
 const gap=((v.model.userData.length||4.45)*(v.model.scale.x||1)+(o.model.userData.length||4.45)*(o.model.scale.x||1))/2+3;
 return ahead>0&&ahead<gap&&side<2.7;
});}
