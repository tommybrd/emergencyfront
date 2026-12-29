// Marche du personnage : les touches donnent une direction, la vitesse la rejoint en douceur. Rien d'autre.
export const WALK_SPEED=5,RUN_SPEED=9,WALK_EASE=9,TAP=.35;
const upright=key=>key==='ArrowUp'||key==='ArrowDown';
export function createWalk(){
 const keys=new Map(),v={x:0,z:0};
 return {
  // Barre Espace maintenue : même marche, plus vite.
  running:false,
  // Un appui compte au moins TAP seconde, même relâché aussitôt. Haut puis Gauche se combinent en diagonale ; sur un même axe, le dernier appui l'emporte.
  press(key){if(keys.get(key)?.held)return;for(const [k,s]of keys)if(!s.held&&k!==key&&upright(k)===upright(key))keys.delete(k);keys.set(key,{held:true,left:TAP});},
  release(key){const s=keys.get(key);if(!s)return;s.held=false;if(s.left<=1e-6)keys.delete(key);},
  releaseAll(){this.running=false;for(const k of[...keys.keys()])this.release(k);},
  clear(){this.running=false;keys.clear();v.x=v.z=0;},
  pressed(dt){const now=new Set(keys.keys());for(const [k,s]of keys){s.left-=dt;if(!s.held&&s.left<=1e-6)keys.delete(k);}return now;},
  // Avance `position` vers la direction voulue (x, z), de longueur 1 au plus ; renvoie la vitesse en m/s.
  step(position,x,z,dt){
   const d=Math.max(1,Math.hypot(x,z)),k=1-Math.exp(-WALK_EASE*dt),pace=this.running?RUN_SPEED:WALK_SPEED;v.x+=(x/d*pace-v.x)*k;v.z+=(z/d*pace-v.z)*k;
   const speed=Math.hypot(v.x,v.z);if(!x&&!z&&speed<.05){v.x=v.z=0;return 0;}
   position.x+=v.x*dt;position.z+=v.z*dt;return speed;
  },
  velocity:v
 };
}
// Angle rejoint par le plus court chemin.
export const turnTo=(from,to,k)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*k;
