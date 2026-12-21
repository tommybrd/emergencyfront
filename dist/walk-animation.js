// Marche des personnages : jambes et bras balancés depuis la hanche et l'épaule quand une personne se déplace.
// Chaque personne créée par person() est suivie ; le pas avance avec la distance parcourue (sur place, retour au repos).
// Un membre posé par un autre module (lance, brancard, bras levé, marche déjà animée) n'est jamais touché.
const walkers=new Set();
const HIP=.745,SHOULDER=1.33,STEP=.75,LEG=.55,ARM=.38;
export function registerWalker(g){walkers.add(g);}
export function walkerCount(){return walkers.size;}
// Diagnostic : personnes en train de marcher.
export function activeWalkers(){return [...walkers].filter(g=>g.parent&&g.visible&&(g.userData.walkRig?.amount||0)>.2);}

function rig(g){
 const legs=[[],[]],arms=[[],[]];
 for(const m of g.children){
  if(!m.isMesh||m.geometry?.type!=='BoxGeometry')continue;
  const {x,y}=m.position;
  for(const side of[0,1]){
   const sx=side?.15:-.15,ax=side?.36:-.36;
   if(Math.abs(x-sx)<.03&&y<HIP-.05)legs[side].push(m);
   else if(Math.abs(x-ax)<.04&&y>.8&&y<SHOULDER-.05)arms[side].push(m);
  }
 }
 const limb=(parts,pivot)=>parts.length?{lead:parts[0],pivot,parts:parts.map(m=>({m,y:m.position.y,z:m.position.z})),applied:0}:null;
 g.userData.walkRig={limbs:[limb(legs[0],HIP),limb(legs[1],HIP),limb(arms[0],SHOULDER),limb(arms[1],SHOULDER)],phase:0,amount:0,last:g.position.clone()};
 return g.userData.walkRig;
}

// Rotation autour du pivot (hanche ou épaule) plutôt qu'autour du centre de la pièce.
function swing(l,angle){
 const c=Math.cos(angle),s=Math.sin(angle);
 for(const p of l.parts){const dy=p.y-l.pivot,dz=p.z;p.m.rotation.x=angle;p.m.position.y=l.pivot+dy*c-dz*s;p.m.position.z=dy*s+dz*c;}
 l.applied=angle;
}
// Libre si personne d'autre ne l'a tourné depuis notre dernier passage.
const free=l=>l&&Math.abs(l.lead.rotation.x-l.applied)<1e-6;

export function updateWalkers(dt){
 dt=Math.min(Math.max(dt,0),.1);
 for(const g of walkers){
  if(!g.parent){walkers.delete(g);continue;}
  const r=g.userData.walkRig||rig(g);
  const moved=Math.hypot(g.position.x-r.last.x,g.position.z-r.last.z);r.last.copy(g.position);
  if(!g.visible)continue;
  const walking=moved>.004&&moved<4,speed=walking&&dt>0?moved/dt:0;
  r.amount+=((walking?Math.min(1,.35+speed/1.6):0)-r.amount)*Math.min(1,dt*10);
  if(walking)r.phase+=Math.min(moved/STEP*Math.PI,2.4);
  if(r.amount<.01&&!walking){r.amount=0;r.phase=0;}
  const a=Math.sin(r.phase)*r.amount,[left,right,armL,armR]=r.limbs;
  // Jambe et bras opposés vont ensemble, comme dans une vraie marche.
  if(free(left))swing(left,a*LEG);if(free(right))swing(right,-a*LEG);
  if(free(armL))swing(armL,-a*ARM);if(free(armR))swing(armR,a*ARM);
 }
}
