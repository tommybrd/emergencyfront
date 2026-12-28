import * as T from 'three';
// Livrée du Scénic importé, peinte sur une seule planche de 2 048 px : flancs en haut, capot et hayon en bas à gauche, pavillon en bas à droite.
const SIZE=2048,BLUE='#2447c4',RED='#e0332c',WHITE='#f5f6f7',YELLOW='#eaf21d';
// Repères en mètres : z vers l'avant depuis le milieu de la voiture, y depuis le sol.
const FLANKS=[{x:z=>518+468*(.84-z),y:v=>504-504*(v-.37),dir:1},{x:z=>1495-468*(.84-z),y:v=>1227-493*(v-.37),dir:-1}];
// Capot et hayon : coordonnées 0 à 1 de leur propre dépliage.
const FRONT=(u,v)=>[u*997,1159+v*997];
const poly=(c,color,points)=>{c.fillStyle=color;c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill();};
function write(c,text,color,x,y,height,width){c.save();c.translate(x,y);c.fillStyle=color;c.font=`bold ${height}px Arial`;c.textAlign='center';c.textBaseline='middle';const w=c.measureText?.(text).width||width;c.scale(Math.min(1.25,width/w),1);c.fillText(text,0,0);c.restore();}
const HOOD=[[.16,.32],[.84,.32],[.785,.368],[.6,.4],[.57,.4],[.53,.362],[.47,.362],[.43,.4],[.4,.4],[.215,.368]],TAIL=[[.14,.648],[.235,.535],[.27,.51],[.4,.498],[.6,.498],[.73,.51],[.765,.535],[.86,.648]];
function chevrons(c,outline,[light,dark],step=.1){
 const pts=outline.map(p=>FRONT(...p)),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),top=Math.min(...ys),low=Math.max(...ys),h=low-top,mid=(Math.min(...xs)+Math.max(...xs))/2,w=step*997;
 c.save();c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();c.fillStyle=light;c.fillRect(Math.min(...xs),top,Math.max(...xs)-Math.min(...xs),h);
 for(const s of[-1,1])for(let i=0;i<14;i+=2)poly(c,dark,[[mid+s*(i*w-h),top],[mid+s*((i+1)*w-h),top],[mid+s*(i+1)*w,low],[mid+s*i*w,low]].map(([x,y])=>[s>0?Math.max(mid,x):Math.min(mid,x),y]));
 c.restore();
}
function gendarmerie(c){
 for(const f of FLANKS){
  const line=(z0,z1,v,h)=>poly(c,WHITE,[[z0,v],[z1,v+(z0-z1)*.03],[z1,v+(z0-z1)*.03+h],[z0,v+h]].map(([z,y])=>[f.x(z),f.y(y)]));
  for(const [z0,z1]of[[2.1,.8],[-.55,-2.2]]){const at=.74+(2.1-z0)*.03;line(z0,z1,at,.085);line(z0,z1,at+.105,.022);line(z0,z1,at-.043,.022);}
  write(c,'GENDARMERIE',WHITE,f.x(.12),f.y(.845),96,560);write(c,'NOTRE ENGAGEMENT, VOTRE SÉCURITÉ',WHITE,f.x(.12),f.y(.735),23,430);
 }
 tail(c,'GENDARMERIE','#2b5798',WHITE);hood(c,'GENDARMERIE',WHITE);roof(c,'GENDARMERIE',WHITE);
}
const hood=(c,text,ink)=>write(c,text,ink,...FRONT(.5,.222),74,430),tail=(c,text,band,ink)=>{poly(c,band,[[.14,.662],[.86,.662],[.86,.712],[.14,.712]].map(p=>FRONT(...p)));write(c,text,ink,...FRONT(.5,.688),42,330);};
const roof=(c,text,ink)=>write(c,text,ink,1525,1562,80,830);
function band(c,{band:color,bandInk,stripe,text,mark,ink}){
 for(const f of FLANKS){
  const area=(z0,z1,v,h,k,paint)=>poly(c,paint,[[z0,v],[z1,v+(z0-z1)*k],[z1,v+(z0-z1)*k+h],[z0,v+h]].map(([z,y])=>[f.x(z),f.y(y)]));
  area(.86,-1.28,.63,.2,.012,color);area(2.2,-2.25,.865,.035,.022,stripe);write(c,text,bandInk,f.x(-.2),f.y(.74),78,text.length>12?800:620);
 }
 hood(c,mark,ink);tail(c,mark,color,bandInk);roof(c,mark,ink);
}
// Vue de l'intérieur, la tôle est sombre : sans cela, les inscriptions du flanc opposé se lisent à l'envers à travers les vitres.
const lining=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=vec3(.018);');};
const paints=new Map();
// Matériau partagé par toutes les voitures d'un même service ; sans habillage, la caisse reste unie (BAC, voiture banalisée).
export function scenicPaint(key,skin,color){
 const id=skin?key:'uni'+color;if(paints.has(id))return paints.get(id);
 const material=new T.MeshStandardMaterial({color:skin?'#ffffff':color,roughness:.34,metalness:.12,side:T.DoubleSide});material.userData.shared=true;paints.set(id,material);material.onBeforeCompile=lining;material.customProgramCacheKey=()=>'scenic';if(!skin)return material;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE;const c=canvas.getContext('2d');c.fillStyle=skin.color;c.fillRect(0,0,SIZE,SIZE);
 if(c.beginPath){if(key==='GN')gendarmerie(c);else band(c,skin);const stripes=key==='GN'?[YELLOW,RED]:skin.chevron;if(stripes){chevrons(c,HOOD,stripes);chevrons(c,TAIL,stripes,.13);}}
 material.map=new T.CanvasTexture(canvas);material.map.colorSpace=T.SRGBColorSpace;material.map.anisotropy=8;return material;
}
