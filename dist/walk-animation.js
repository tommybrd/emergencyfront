// Marche des personnages : jambes et bras balancés depuis la hanche et l'épaule quand une personne se déplace.
// Chaque personne créée par person() est suivie ; le pas avance avec la distance parcourue (sur place, retour au repos).
// Un membre posé par un autre module (lance, brancard, bras levé, marche déjà animée) n'est jamais touché.
const walkers=new Set();
const STEP=.75,LEG=.5,ARM=.42;
export function registerWalker(g){walkers.add(g);}
export function walkerCount(){return walkers.size;}
// Diagnostic : personnes en train de marcher.
export function activeWalkers(){return [...walkers].filter(g=>g.parent&&g.visible&&(g.userData.walkRig?.amount||0)>.2);}

function rig(g){
 const limb=i=>({part:g.children[i],applied:0});
 g.userData.walkRig={limbs:[limb(1),limb(2),limb(3),limb(4)],phase:0,amount:0,last:g.position.clone()};
 return g.userData.walkRig;
}
// Chaque membre a son origine à la hanche ou à l'épaule : une rotation suffit.
function swing(l,angle){l.part.rotation.x=angle;l.applied=angle;}
// Libre si personne d'autre ne l'a tourné depuis notre dernier passage.
const free=l=>l&&Math.abs(l.part.rotation.x-l.applied)<1e-6;

export function updateWalkers(dt){
 dt=Math.min(Math.max(dt,0),.1);
 for(const g of walkers){
  if(!g.parent||g.userData.removed){walkers.delete(g);continue;}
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
