// Conversion d'un modèle de véhicule équipé vers le repère Valmont :
// avant vers +z, sol à y=0, centré, mètres. Roues et feux bleus sont isolés pour être animés.
import {triangles} from './glb.mjs';
export const box=list=>{const a=[1/0,1/0,1/0],b=[-1/0,-1/0,-1/0];for(const t of list)for(let i=0;i<9;i++){const k=i%3;if(t.p[i]<a[k])a[k]=t.p[i];if(t.p[i]>b[k])b[k]=t.p[i];}return {min:a,max:b,size:b.map((v,i)=>v-a[i]),mid:b.map((v,i)=>(v+a[i])/2)};};
// SketchUp enregistre souvent chaque face deux fois (recto et verso) : une seule suffit.
export function dedupe(list,step=1e-4){const seen=new Set();return list.filter(t=>{const k=[0,3,6].map(i=>t.p.slice(i,i+3).map(v=>Math.round(v/step)).join()),id=[...k].sort().join('|');if(new Set(k).size<3||seen.has(id))return false;seen.add(id);return true;});}
// Pièces d'un seul tenant : triangles reliés par au moins un sommet.
export function pieces(list,step=1e-4){
 const up=list.map((_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;},owner=new Map();
 list.forEach((t,i)=>{for(const k of[0,3,6]){const id=t.p.slice(k,k+3).map(v=>Math.round(v/step)).join();if(owner.has(id))up[find(i)]=find(owner.get(id));else owner.set(id,i);}});
 const by=new Map();list.forEach((t,i)=>{const r=find(i);if(!by.has(r))by.set(r,[]);by.get(r).push(t);});
 return [...by.values()].map(tris=>({tris,...box(tris)}));
}
const hsl=([r,g,b])=>{const a=Math.max(r,g,b),i=Math.min(r,g,b),d=a-i,l=(a+i)/2,s=d?d/(1-Math.abs(2*l-1)):0,h=!d?0:a===r?((g-b)/d+6)%6:a===g?(b-r)/d+2:(r-g)/d+4;return[h*60,s,l];};
const srgb=c=>c.map(v=>v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055);
export const materialInfo=(json,i)=>{const m=json.materials?.[i]||{},p=m.pbrMetallicRoughness||{},c=p.baseColorFactor||[1,1,1,1],tex=p.baseColorTexture?.index;return {name:m.name||`matière ${i}`,color:m.srgb?c.slice(0,3):srgb(c.slice(0,3)),alpha:c[3]??1,image:tex===undefined?null:json.textures[tex].source};};
const isBlue=m=>{const [h,s]=hsl(m.color);return m.image===null&&h>=195&&h<=255&&s>=.45;};
// options : lamps:false (la recette isole elle-même les feux), length (longueur réelle), turn (0, 90, 180, 270° autour de la verticale), drop(piece,index)
export function convert(glb,options={}){
 const {list,skipped}=glb.list?glb:triangles(glb),raw=list.length;let tris=dedupe(list);const mats=(glb.json.materials||[]).map((_,i)=>materialInfo(glb.json,i)),mat=i=>mats[i]||{name:'sans matière',color:[.8,.8,.8],alpha:1,image:null};
 let b=box(tris);const turn=options.turn??(b.size[0]>b.size[2]?90:0),a=turn*Math.PI/180,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
 const apply=f=>{tris=tris.map(t=>{const p=[];for(let i=0;i<9;i+=3)p.push(...f(t.p[i],t.p[i+1],t.p[i+2]));return {...t,p};});};
 apply((x,y,z)=>[c*x+s*z,y,-s*x+c*z]);
 let all=pieces(tris);if(options.drop){all=all.filter((p,i)=>!options.drop(p,i));tris=all.flatMap(p=>p.tris);}
 b=box(tris);const k=options.length?options.length/b.size[2]:1;
 apply((x,y,z)=>[(x-b.mid[0])*k,(y-b.min[1])*k,(z-b.mid[2])*k]);all=pieces(tris);b=box(tris);
 // Pneu : pièce ronde de profil, posée au sol, sur un côté. Tout ce qui tient dedans tourne avec elle.
 const tyres=all.filter(p=>p.size[1]>.5&&p.size[1]<1.35&&Math.abs(p.size[1]-p.size[2])<.12*p.size[1]&&p.size[0]<.65*p.size[1]&&p.min[1]<.12&&Math.abs(p.mid[0])>b.size[0]*.22).sort((p,q)=>q.size[1]-p.size[1]);
 const wheels=[];for(const p of tyres)if(!wheels.some(w=>Math.hypot(...w.mid.map((v,i)=>v-p.mid[i]))<p.size[1]*.6))wheels.push({mid:[...p.mid],radius:p.size[1]/2,width:p.size[0],tris:[]});
 const lamps=[],body=[];
 for(const p of all){
  const w=wheels.find(w=>Math.hypot(p.mid[1]-w.mid[1],p.mid[2]-w.mid[2])<w.radius*.95&&p.size[1]<=w.radius*2.04&&p.size[2]<=w.radius*2.04&&Math.abs(p.mid[0]-w.mid[0])<w.width);
  if(w){w.tris.push(...p.tris);continue;}
  if(options.lamps===false){body.push(...p.tris);continue;}
  const blue=p.tris.filter(t=>isBlue(mat(t.mat)));
  if(blue.length>p.tris.length*.5&&p.size[0]<2.1&&p.size[1]<.6&&p.size[2]<.8&&p.mid[1]>b.size[1]*.25){lamps.push({mid:p.mid,size:p.size,tris:p.tris,zone:p.mid[1]<b.size[1]*.6?'pénétration':p.mid[2]>0?'avant':'arrière'});continue;}
  // Rampe de toit : seuls les éléments bleus s'allument, le support reste sur la caisse.
  if(blue.length&&p.min[1]>b.size[1]*.85&&p.size[0]<2.2&&p.size[1]<.4&&p.size[2]<.8){for(const side of blue.some(t=>t.p[0]<0)&&blue.some(t=>t.p[0]>0)?[-1,1]:[0]){const tris=side?blue.filter(t=>side*(t.p[0]+t.p[3]+t.p[6])>0):blue;if(!tris.length)continue;const q=box(tris);lamps.push({mid:q.mid,size:q.size,tris,zone:q.mid[2]>0?'avant':'arrière'});}body.push(...p.tris.filter(t=>!isBlue(mat(t.mat))));continue;}
  body.push(...p.tris);
 }
 return {body,wheels,lamps,mats,mat,box:b,turn,scale:k,report:{trianglesLus:raw,trianglesUtiles:tris.length,pieces:all.length,matieres:mats.length,images:(glb.json.images||[]).length,taille:b.size.map(v=>+v.toFixed(2)),roues:wheels.map(w=>({x:+w.mid[0].toFixed(2),z:+w.mid[2].toFixed(2),rayon:+w.radius.toFixed(2),triangles:w.tris.length})),feux:lamps.map(l=>({zone:l.zone,x:+l.mid[0].toFixed(2),y:+l.mid[1].toFixed(2),z:+l.mid[2].toFixed(2)})),ignores:skipped.length}};
}
