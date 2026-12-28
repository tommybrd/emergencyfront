import * as T from 'three';
// Le nombre de lumières actives fait partie des ombrages de three.js : une lampe de plus ou de moins
// et tous les matériaux sont recompilés, soit 130 à 165 ms d'image figée à chaque gyrophare allumé.
// Ce budget garde donc toujours l'un de ces trois paliers, complété par des lampes à zéro.
export const STEPS=[[0,0],[4,2],[4,6]],HOLD=4000;
const spot=new T.Vector3();
export function stepFor(points,spots){const i=STEPS.findIndex(([p,s])=>points<=p&&spots<=s);return i<0?STEPS.length-1:i;}
export function createLightBudget(world,renderer,camera){
 let fillers=null,level=0,easedAt=0,warmed=0,list=[];const hidden=[];
 const install=()=>{if(fillers)return;const [points,spots]=STEPS.at(-1),make=(n,Kind)=>Array.from({length:n},()=>{const l=new Kind('#000000',0,.01);l.name='Lampe de réserve';l.visible=false;l.userData.filler=true;world.add(l);return l;});fillers={points:make(points,T.PointLight),spots:make(spots,T.SpotLight)};};
 const pad=(points,spots,[p,s])=>{fillers.points.forEach((l,i)=>{l.visible=i<p-points;});fillers.spots.forEach((l,i)=>{l.visible=i<s-spots;});};
 const collect=o=>{if(!o.visible)return;if((o.isPointLight||o.isSpotLight)&&!o.userData.filler)list.push(o);const c=o.children;for(let i=0;i<c.length;i++)collect(c[i]);};
 // Au-delà du palier le plus haut, seules les lampes les plus proches du regard restent allumées.
 const keep=(lights,max,focus)=>{if(lights.length<=max)return lights.length;const ranked=lights.map(l=>[l.getWorldPosition(spot).distanceToSquared(focus),l]).sort((a,b)=>a[0]-b[0]);for(const [,l]of ranked.slice(max)){l.visible=false;hidden.push(l);}return max;};
 return{
  // À appeler juste avant le rendu ; `release` juste après rend leur état aux lampes mises de côté.
  apply(focus,now){
   install();list=[];collect(world);
   // Une lampe à zéro n'éclaire rien : elle ne prend pas de place dans le budget.
   for(const l of list)if(!(l.intensity>0)){l.visible=false;hidden.push(l);}
   const lit=list.filter(l=>l.intensity>0),[maxP,maxS]=STEPS.at(-1),points=keep(lit.filter(l=>l.isPointLight),maxP,focus),spots=keep(lit.filter(l=>l.isSpotLight),maxS,focus),wanted=stepFor(points,spots);
   // On monte aussitôt, on ne redescend qu'après quelques secondes : un clignotement ne change jamais de palier.
   if(wanted>=level){level=wanted;easedAt=now;}else if(now-easedAt>HOLD){level=wanted;easedAt=now;}
   pad(points,spots,STEPS[level]);return level;
  },
  release(){while(hidden.length)hidden.pop().visible=true;},
  // Prépare les trois paliers pendant l'écran de chargement, puis de nouveau quand des pièces ont été ajoutées.
  warm(){install();warmed++;for(const step of STEPS){pad(0,0,step);renderer.compile?.(world,camera);}pad(0,0,STEPS[level]);return warmed;},
  get level(){return level;}
 };
}
