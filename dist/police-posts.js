// Bâtiments et parkings des forces de l'ordre (voir police-layout.js pour les emplacements).
import * as T from 'three';
import {box} from './models.js';
import {block} from './roads.js';
import {batchStatic} from './batching.js';
import {patrolOfficer,FORCE_LOOK} from './outfits.js';
import {POLICE_POSTS,baySlot,policeBuilding} from './police-layout.js';
const M=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.85,...o});
// Enseigne nette : toile aux proportions réelles du panneau.
function board(p,text,w,h,x,y,z,bg,fg){
 const c=document.createElement('canvas'),H=w/h>8?128:256;c.height=H;c.width=Math.min(4096,Math.round(H*w/h));const k=c.getContext('2d');k.fillStyle=bg;k.fillRect(0,0,c.width,H);k.fillStyle=fg;k.textAlign='center';k.textBaseline='middle';
 let size=H*.72;for(let i=0;i<40;i++){k.font=`800 ${size}px Arial`;if(!(k.measureText?.(text).width>c.width*.94))break;size*=.95;}k.fillText(text,c.width/2,H*.54);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false}));m.position.set(x,y,z);p.add(m);return m;
}
function buildPost(world,key,shared){
 const S=POLICE_POSTS[key],g=new T.Group(),{L,P,b,px,pw,gx,z0,zp,bz,f}=S,{VERRE,ASPH,TROTT,HAIE,METAL,MURET,TABLETTE}=shared;g.name='Poste '+key;g.position.set(S.x,.03,S.z);g.rotation.y=S.yaw;world.add(g);
 const mur=M(b.mur),bande=M(b.bande),cloture=M(b.bande,{transparent:true,opacity:.35}),h=b.n*3.1+.5;
 box(g,L,.1,P,TROTT,0,.05,0);box(g,pw,.04,P-1,ASPH,px+pw/2,.12,0);box(g,7,.05,5,ASPH,gx,.1,z0+1.5);
 box(g,b.l,h,b.p,mur,b.x,h/2+.1,bz);box(g,b.l+.5,.35,b.p+.5,M('#8c9592'),b.x,h+.2,bz);box(g,b.l-.6,.12,b.p-.6,M('#a7aea9'),b.x,h+.42,bz);
 box(g,b.l+.08,.95,b.p+.08,bande,b.x,3.45,bz);if(b.filet)box(g,b.l+.1,.14,b.p+.1,M(b.filet),b.x,2.9,bz);
 for(let e=0;e<b.n;e++){
  const y=e*3.1+(e?.35:0);
  for(let i=0,n=Math.round(b.l/2.7);i<n;i++){const x=b.x-b.l/2+(i+.5)*b.l/n;if(!e&&Math.abs(x-b.x)<2.6)continue;for(const s of[1,-1]){box(g,1.3,1.35,.06,VERRE,x,1.75+y,bz+s*(b.p/2+.02));box(g,1.5,.1,.16,TABLETTE,x,1.02+y,bz+s*(b.p/2+.05));}}
  for(let i=0;i<3;i++)for(const s of[1,-1])box(g,.06,1.35,1.2,VERRE,b.x+s*(b.l/2+.02),1.75+y,bz-b.p/2+(i+.5)*b.p/3);
 }
 // Entrée : porte vitrée, auvent, lanterne, rampe, drapeau.
 box(g,3.6,2.6,.1,VERRE,b.x,1.4,f+.05);box(g,.1,2.6,.14,METAL,b.x,1.4,f+.07);box(g,4.8,.2,1.8,bande,b.x,2.86,f+.9);box(g,4.4,.12,2.2,TABLETTE,b.x,.16,f+1.1);
 box(g,.45,.45,.45,M('#3d6fb0',{emissive:'#2a74d8',emissiveIntensity:.7}),b.x+2.9,2.5,f+.35).name='Lanterne';
 board(g,S.titre,b.l*.9,.8,b.x,3.45,f+.09,b.bande,b.encre).name='Enseigne';const roof=board(g,S.toit,b.l*.62,b.p*.42,b.x,h+.5,bz,b.bande,b.encre);roof.rotation.set(-Math.PI/2,0,0);roof.name='Marquage de toit';
 box(g,.1,7,.1,TABLETTE,b.x-b.l/2+1.5,3.5,f+3.4);['#22408c','#f4f4ef','#c8283a'].forEach((c,i)=>box(g,.42,.85,.04,M(c),b.x-b.l/2+1.78+i*.42,6.4,f+3.4));
 const ax=b.x+b.l*.38;box(g,.12,4.2,.12,METAL,ax,h+2.3,bz-1.5);box(g,1.2,.06,.06,METAL,ax,h+3.6,bz-1.5);box(g,.8,.06,.06,METAL,ax,h+4.1,bz-1.5);box(g,1.6,.9,1.2,M('#b8beb9'),b.x-b.l*.36,h+.9,bz-1);
 // Clôture, haie, portail coulissant resté ouvert.
 const fence=(w,d,x,z)=>{box(g,w,1.5,d,cloture,x,.95,z).castShadow=false;box(g,w+.02,.08,d+.02,METAL,x,1.72,z);box(g,w+.04,.3,d+.04,MURET,x,.25,z);},g1=gx-3.6,g2=gx+3.6;
 fence(.1,P,L/2-.1,0);fence(L-.3,.1,0,.1-z0);fence(g1-px,.1,(px+g1)/2,z0-.1);fence(L/2-g2,.1,(g2+L/2)/2,z0-.1);
 for(const x of[g1,g2])box(g,.4,1.9,.4,mur,x,1,z0-.1);box(g,Math.min(4.2,L/2-g2),1.35,.08,METAL,g2+Math.min(4.2,L/2-g2)/2,.95,z0-.45);
 for(const x of[b.x-b.l*.32,b.x+b.l*.32])box(g,b.l*.26,.8,1,HAIE,x,.5,z0-1);
 for(const x of[b.x-b.l/2+.6,b.x+b.l/2-.4]){box(g,.25,1.5,.25,M('#76563b'),x,.8,z0-2.6);const t=new T.Mesh(new T.IcosahedronGeometry(1.25,1),HAIE);t.position.set(x,2.4,z0-2.6);t.castShadow=true;g.add(t);}
 // Places repérées par force, abri au-dessus des dernières.
 for(const [force,slot]of S.autos){const x=baySlot(S,slot);for(const s of[-1.95,1.95])box(g,.12,.03,5.4,shared.TRAIT,x+s,.155,zp);const tag=board(g,force,1.7,.8,x,.16,zp+3.4,force==='BAC'?'#30353a':b.bande,'#ffffff');tag.rotation.set(-Math.PI/2,0,0);}
 if(S.auvent){const [slot,w]=S.auvent,x=baySlot(S,slot);box(g,w,.22,6.4,bande,x,3.1,zp);for(const sx of[-1,1])for(const sz of[-1,1])box(g,.16,3,.16,METAL,x+sx*(w/2-.2),1.6,zp+sz*2.9);}
 for(const x of[px+1.2,L/2-1.2]){box(g,.12,5,.12,METAL,x,2.6,z0-1.6);box(g,.9,.12,.4,M('#f4f1dc',{emissive:'#fff2c0',emissiveIntensity:.35}),x+(x>gx?-.4:.4),5.1,z0-1.6);}
 const guards=[[b.x+1.6,f+3,.6],[b.x+2.6,f+3.2,-2]].map(([x,z,yaw])=>{const p=patrolOfficer(g,FORCE_LOOK[key]);p.position.set(x,.14,z);p.rotation.y=yaw;return p;});
 batchStatic(g,guards);const plot=policeBuilding(key);if(!block.buildings.some(o=>o.post===key))block.buildings.push(plot);
 return g;
}
export function buildPolicePosts(world){
 const shared={VERRE:M('#2b4250',{roughness:.25,metalness:.2}),ASPH:M('#6d7672'),TROTT:M('#cfcfc4'),HAIE:M('#5d8a4e'),METAL:M('#4d5a60'),MURET:M('#b9b9ae'),TABLETTE:M('#cfcfc4'),TRAIT:M('#f2f2ea')};
 return Object.keys(POLICE_POSTS).map(key=>buildPost(world,key,shared));
}
