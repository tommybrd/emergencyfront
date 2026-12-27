import * as T from 'three';
import {box} from './models.js';
// A programmed sequence stays readable while varying individual modules.
// Offsets never consume the simulation's random stream.
let blueRigSerial=0;
export function blueRampLit(index,count,now){
 const t=((now%7680)+7680)%7680,phase=Math.floor(t/1920),p=t%1920;
 if(phase===0){const beat=p%640,half=index<count/2?0:1,q=(beat-half*320+640)%640;return q<65||q>=125&&q<195;}
 if(phase===1){const beat=p%480,q=(beat-(index%2)*240+480)%480;return q<55||q>=100&&q<160;}
 if(phase===2){const step=Math.floor(p/120)%(2*count-2),head=step<count?step:2*count-2-step;return p%120<90&&(index===head||index===Math.max(0,head-1));}
 const beat=Math.floor(p/240),q=p%240,pair=[0,3,1,2,3,0,2,1][beat];
 return Math.floor(index*4/count)===pair&&(q<60||q>=105&&q<165);
}
// Halo d'une lampe allumée : fondu normal et couleur franche, il ne blanchit ni en plein jour ni sur une carrosserie claire.
let haloTexture;
function halo(){if(haloTexture)return haloTexture;const size=32,data=new Uint8Array(size*size*4).fill(255);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const r=Math.hypot((x+.5-size/2)/(size/2),(y+.5-size/2)/(size/2));data[(y*size+x)*4+3]=Math.round(Math.pow(Math.max(0,1-r),2.2)*255);}haloTexture=new T.DataTexture(data,size,size);haloTexture.magFilter=T.LinearFilter;haloTexture.needsUpdate=true;return haloTexture;}
export function lampGlow(color,size,opacity=.8){const s=new T.Sprite(new T.SpriteMaterial({map:halo(),color,transparent:true,opacity,depthWrite:false,toneMapped:false}));s.scale.set(size,size*.8,1);return s;}
// Bleu « cœur clair » choisi par Tommy le 27/12/2026 : LED presque blanche au centre, bleu franc autour.
// Sans capot translucide (rampes dessinées par le jeu), la LED reste plus bleue : c'est le halo posé devant qui l'éclaircit.
export const BLUE_CORE='#6fa6ff',BLUE_BARE='#245cff',BLUE_HALO='#1f63ff';
const bareHalo=lamp=>{const p=lamp.geometry?.parameters||{};return[Math.max(.42,(p.width||.2)*2),Math.max(.32,(p.height||.1)*3),((p.depth||.1)/2+.03)*(lamp.position.z<-.5?-1:1)];};
let blueTexture;
function blueHalo(){if(blueTexture)return blueTexture;const n=64,c=new T.Color(BLUE_HALO).convertLinearToSRGB(),data=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.hypot((x+.5-n/2)/(n/2),(y+.5-n/2)/(n/2)),white=.75*Math.pow(Math.max(0,1-r*2.2),1.5),i=(y*n+x)*4;['r','g','b'].forEach((k,j)=>data[i+j]=Math.round(255*(c[k]+(1-c[k])*white)));data[i+3]=Math.round(255*Math.pow(Math.max(0,1-r),2.2));}blueTexture=new T.DataTexture(data,n,n);blueTexture.colorSpace=T.SRGBColorSpace;blueTexture.magFilter=T.LinearFilter;blueTexture.needsUpdate=true;return blueTexture;}
function blueGlow(){const s=lampGlow('#ffffff',.7,0);s.material.map=blueHalo();return s;}
// Une LED allumée garde sa teinte : sans ce réglage, le rendu cinéma la tire vers le blanc.
// Module étroit : halo à sa taille, posé devant la face qui éclaire (`userData.halo` : largeur, hauteur, avancée).
const fitHalo=(glow,lamp)=>{const h=lamp.userData.halo;if(!h)return;glow.position.copy(lamp.position);glow.position.z+=h[2];glow.scale.set(h[0],h[1],1);};
// LED entièrement couverte par un capot translucide (`userData.sousCapot`) : allumée, elle passe devant la teinte
// et garde le même éclat qu'une LED dont la face est dégagée ; éteinte, elle reste sous le bleu.
const pierce=(lamp,on)=>{if(lamp.userData.sousCapot)lamp.renderOrder=on?1:-1;};
const vivid=lamp=>{lamp.material.toneMapped=false;lamp.material.needsUpdate=true;};
export function installBlueLedEffects(model){
 if(model.userData.blueLedEffects)return;
 const group=new T.Group();group.name='Halos LED bleus';model.add(group);
 const lamps=[...(model.userData.beacons||[]),...(model.userData.grilleLights||[])].filter(l=>l.geometry?.type!=='CylinderGeometry').map((lamp,i)=>{vivid(lamp);lamp.material.emissive.set(lamp.userData.halo?BLUE_CORE:BLUE_BARE);const glow=blueGlow();if(lamp.userData.sousCapot){lamp.material.transparent=true;glow.renderOrder=2;pierce(lamp,false);}lamp.userData.halo||=bareHalo(lamp);fitHalo(glow,lamp);group.add(glow);return{lamp,glow,side:lamp.position.x<0?0:1,index:i};});
 for(const rear of[false,true]){const row=lamps.filter(l=>(l.lamp.position.z<0)===rear).sort((a,b)=>a.lamp.position.x-b.lamp.position.x);const wide=row.length>=6&&row.at(-1).lamp.position.x-row[0].lamp.position.x>=1.15;row.forEach((l,i)=>{l.rank=i;l.count=row.length;l.wide=wide;l.offset=rear?370:0;});}
 model.userData.blueLedEffects={group,lamps,offset:(blueRigSerial++*733)%7680};
}
export function updateBlueLedEffects(model,enabled,now,night=false){const rig=model.userData.blueLedEffects;if(!rig)return;for(const {lamp,glow,side,index,rank,count,wide,offset}of rig.lamps){const time=now+rig.offset+offset,p=((time+index%2*25)%920+920)%920,on=enabled&&(wide?blueRampLit(rank,count,time):side===0?(p<85||p>=155&&p<240):(p>=460&&p<545||p>=615&&p<700));lamp.material.emissiveIntensity=on?3:.03;pierce(lamp,on);glow.visible=!!on;glow.material.opacity=on?(night?.95:.85):0;}}
// Feux de pénétration dessinés : même cœur clair et même halo que les rampes, en alternance gauche-droite.
export function updatePenetrationLights(model,enabled,pulse){model.userData.penetrationLights?.forEach((lamp,i)=>{
 if(!lamp.userData.glow){vivid(lamp);lamp.material.emissive.set(BLUE_BARE);const glow=lamp.userData.glow=blueGlow();lamp.userData.halo||=[.42,.3,.05];fitHalo(glow,lamp);glow.material.opacity=.85;(lamp.parent||model).add(glow);}
 const on=!!enabled&&pulse===(i%2===0);lamp.material.emissiveIntensity=on?3:.03;lamp.userData.glow.visible=on;
});}
// Fixed LED ring: only the illuminated sector and its projected beam travel.
// Socle noir évasé à nervures verticales, comme un gyrophare à LED réel ; posé sous la lentille.
function ribbedBase(model,lens,radius){
 const group=new T.Group();group.name='Socle nervuré du gyrophare';const h=(Number(lens.geometry.parameters.height)||.23)*lens.scale.y,r=radius*lens.scale.x,black=new T.MeshStandardMaterial({color:'#15191b',roughness:.7});
 const cone=new T.Mesh(new T.CylinderGeometry(r*1.02,r*1.32,h*.55,20),black);cone.position.y=-h/2-h*.275+.01;group.add(cone);
 for(let i=0;i<20;i++){const a=i*Math.PI*2/20,rib=new T.Mesh(new T.BoxGeometry(r*.12,h*.5,r*.2),black);rib.position.set(Math.sin(a)*r*1.22,-h/2-h*.27+.01,Math.cos(a)*r*1.22);rib.rotation.y=a;rib.rotation.x=0;group.add(rib);}
 group.position.copy(lens.position);model.add(group);return group;
}
function rotaryItems(model,lenses,color='#0754ff',baseParent=model){const items=[];for(const lens of lenses){if(lens.geometry.type!=='CylinderGeometry')continue;const radius=Number(lens.geometry.parameters.radiusBottom)||.22;const factor=.72;if(!lens.userData.rotarySized){lens.userData.rotarySized=true;lens.scale.multiplyScalar(factor);lens.position.y-=(Number(lens.geometry.parameters.height)||.23)*(1-factor)/2;const base=baseParent.children.find(m=>m!==lens&&m.geometry?.type==='CylinderGeometry'&&Math.abs(m.position.x-lens.position.x)<.01&&Math.abs(m.position.z-lens.position.z)<.01&&m.position.y<lens.position.y&&lens.position.y-m.position.y<.25);if(base){base.scale.x*=factor;base.scale.z*=factor;}}lens.material.transparent=true;lens.material.opacity=.5;lens.material.depthWrite=false;vivid(lens);const base=ribbedBase(model,lens,radius);const ring=new T.Group();ring.position.copy(lens.position);ring.scale.setScalar(.72);model.add(ring);const leds=Array.from({length:16},(_,i)=>{const a=i*Math.PI*2/16,led=box(ring,.075,.075,.04,new T.MeshStandardMaterial({color,emissive:color==='#0754ff'?BLUE_CORE:color,emissiveIntensity:0}),Math.sin(a)*.17,.01,Math.cos(a)*.17);led.rotation.y=a;vivid(led);return led;});const rotor=new T.Group();rotor.position.copy(lens.position);model.add(rotor);const beam=new T.SpotLight(color,0,22,.3,.65,1.4);beam.position.set(0,0,.13);const target=new T.Object3D();target.position.set(0,-1.8,6);rotor.add(beam,target);beam.target=target;beam.castShadow=false;beam.visible=false;items.push({lens,ring,leds,rotor,beam,ribbed:base});}return items;}
export function installRotaryBeacons(model){model.userData.rotaryBeacons=rotaryItems(model,model.userData.beacons);}
function updateRotators(model,items,enabled,seconds,camera){for(const [i,b]of items.entries()){if(enabled)b.rotor.rotation.y=seconds*7+i*1.4;const angle=b.rotor.rotation.y;b.beam.intensity=enabled?88:0;b.beam.visible=!!enabled;b.leds.forEach((led,j)=>{const sector=j*Math.PI*2/b.leds.length;led.material.emissiveIntensity=enabled?1.6*Math.pow(Math.max(0,Math.cos(angle-sector)),12):0;});const view=camera?Math.atan2(camera.x-model.position.x,camera.z-model.position.z)-model.rotation.y:0;const sweep=Math.pow(Math.max(0,Math.cos(angle-view)),14);b.lens.material.emissiveIntensity=enabled?.15+1.25*sweep:0;}return items.length>0;}
export function updateRotaryBeacons(model,enabled,seconds,camera){return updateRotators(model,model.userData.rotaryBeacons||[],enabled,seconds,camera);}

// One projected amber beam per ramp, with small shared-texture halos on lit LEDs.
// No shadows and no per-frame geometry allocation.
import {amberLit} from './signalling.js';
export function installAmberEffects(model){
 if(model.userData.amberEffects||!model.userData.rearAmber?.length)return;
 const group=new T.Group();group.name='Lumière de la rampe orange';model.add(group);const center=new T.Vector3();
 const lamps=model.userData.rearAmber.map(lamp=>{vivid(lamp);const glow=lampGlow('#ff7a00',.8,0);glow.position.copy(lamp.position);glow.position.z-=.065;glow.scale.set(.8,.7,1);fitHalo(glow,lamp);group.add(glow);center.add(lamp.position);return{lamp,glow};});center.divideScalar(lamps.length);
 const beam=new T.SpotLight('#ff8b0b',0,15,.9,.8,1.7),target=new T.Object3D();beam.position.copy(center);beam.position.z-=.25;target.position.set(center.x,.1,center.z-7);group.add(beam,target);beam.target=target;beam.castShadow=false;beam.visible=false;
 const rotators=model.userData.signalAmber?.startsWith('round')?rotaryItems(group,model.userData.rearAmber,'#ff9d16',model):[];
 model.userData.amberEffects={group,lamps,beam,rotators};
}
export function updateAmberEffects(model,enabled,pattern,now,night,camera){
 const rig=model.userData.amberEffects;if(!rig)return;
 if(rig.rotators.length){rig.beam.visible=false;rig.beam.intensity=0;for(const {glow} of rig.lamps)glow.visible=false;updateRotators(model,rig.rotators,enabled,now/1000,camera);return;}
 let lit=0,weighted=0;for(const [i,{lamp,glow}]of rig.lamps.entries()){const on=enabled&&amberLit(pattern,i,rig.lamps.length,now);lamp.material.emissiveIntensity=on?1.4:.03;glow.visible=!!on;glow.material.opacity=on?(night?.8:.55):0;if(on){lit++;weighted+=lamp.position.x;}}
 rig.beam.visible=lit>0;rig.beam.intensity=lit?(night?52:18)*Math.min(1,lit/2):0;if(lit){rig.beam.position.x=weighted/lit;rig.beam.target.position.x=weighted/lit;}
}
