// Compteur discret (Réglages › Affichage) : images par seconde, image la plus longue et objets dessinés.
const KEY='valmont.performances',EVERY=500;
export function createPerformanceOverlay(){
 let on=false,el=null,at=0,last=0,frames=0,worst=0,calls=0;
 try{on=localStorage.getItem(KEY)==='1';}catch{}
 const reset=now=>{at=now;frames=worst=calls=0;};
 return {
  visible:()=>on,
  toggle(){on=!on;last=0;try{localStorage.setItem(KEY,on?'1':'0');}catch{}if(!on){el?.remove();el=null;}},
  // Appelé après chaque dessin ; éteint, il ne coûte qu'un test.
  frame(now,info){
   if(!on)return;const gap=now-last;last=now;if(gap>2000||gap<=0){reset(now);return;}
   frames++;worst=Math.max(worst,gap);calls+=info.render.calls;if(now-at<EVERY)return;
   if(!el){el=document.createElement('div');el.id='perfOverlay';document.body.append(el);}
   el.textContent=overlayText(frames*1000/(now-at),worst,calls/frames);reset(now);
  }
 };
}
export const overlayText=(fps,worst,objects)=>`${Math.round(fps)} FPS · ${Math.round(worst)} ms · ${Math.round(objects)} objets`;
