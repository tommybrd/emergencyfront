import * as T from 'three';
import {lampGlow} from './rotary-beacons.js';

// Feux arrière rouges : les optiques du modèle (`userData.tailLights`) s'allument avec les phares.
// Aucune lampe n'est ajoutée à la scène : verre lumineux et halo suffisent, le budget de lumières ne bouge pas.
const middle=new T.Vector3(),size=new T.Vector3();
function halo(lamp){
 lamp.geometry.computeBoundingBox();lamp.geometry.boundingBox.getCenter(middle);lamp.geometry.boundingBox.getSize(size);
 const glow=lampGlow('#ff1206',1,0);glow.name='Halo de feu arrière';glow.position.set(middle.x,middle.y,lamp.geometry.boundingBox.min.z-.14);
 glow.scale.set(Math.min(.75,Math.max(.4,size.x*2.2)),Math.min(.95,Math.max(.4,size.y*1.7)),1);glow.visible=false;
 // Sans ce réglage, le rendu cinéma tire le rouge vers l'orange.
 lamp.material.toneMapped=false;lamp.material.needsUpdate=true;lamp.add(glow);return glow;
}
export function updateTailLights(model,on,night=false){
 const lamps=model.userData.tailLights;if(!lamps?.length)return;
 const state=on?night?2:1:0;if(model.userData.tailState===state)return;model.userData.tailState=state;
 for(const lamp of lamps){
  const glow=lamp.userData.glow||=halo(lamp);lamp.material.emissiveIntensity=state?1:0;glow.visible=!!state;glow.material.opacity=night?.7:.45;
 }
}
