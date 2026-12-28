// Garde-fou de mémoire : compte régulièrement ce que le jeu garde en 3D et libère l'inutile dès qu'un plafond est dépassé.
// Rien de visible n'est retiré : un objet caché dont la forme est libérée est simplement renvoyé à la carte graphique quand il réapparaît.
export const LIMITS=Object.freeze({objects:16000,geometries:6500,textures:360,people:500});
const MAPS=['map','normalMap','emissiveMap','roughnessMap','alphaMap'];
export function hiddenResources(world){
 const shown=new Set(),hidden=new Set();let objects=0;
 (function walk(o,visible){objects++;visible&&=o.visible!==false;const into=visible?shown:hidden;if(o.geometry)into.add(o.geometry);for(const m of[].concat(o.material||[]))for(const k of MAPS)if(m[k])into.add(m[k]);for(const c of o.children)walk(c,visible);})(world,true);
 for(const x of shown)hidden.delete(x);return {objects,hidden};
}
// Relevé joint au diagnostic du jeu et au récap du bouton 💡.
export const memoryStats={objects:0,geometries:0,textures:0,cleanings:0};
export function createMemoryGuard({world,info,trimPeople,trimTraces,limits=LIMITS,every=20000,rest=90000}){
 let nextAt=0,freeAt=0;const stats=memoryStats;
 function check(now){
  if(!info?.memory)return stats;const {objects,hidden}=hiddenResources(world);Object.assign(stats,{objects,geometries:info.memory.geometries,textures:info.memory.textures});
  let acted=trimPeople(limits.people)>0;
  if(objects>limits.objects)acted=trimTraces()||acted;
  // Un temps de repos entre deux libérations : sans lui, un décor qui va et vient serait renvoyé sans cesse.
  if((stats.geometries>limits.geometries||stats.textures>limits.textures)&&now>=freeAt){freeAt=now+rest;for(const x of hidden)x.dispose();acted=true;}
  if(acted)stats.cleanings++;return stats;
 }
 return {stats,check,tick(now){if(now<nextAt)return;nextAt=now+every;check(now);}};
}
