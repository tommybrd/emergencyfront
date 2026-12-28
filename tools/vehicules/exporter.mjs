// node tools/vehicules/exporter.mjs <recette> <dossier des modèles> : écrit dist/vehicules/<id>.js
// Le fichier d'origine n'est jamais publié : seule la géométrie allégée et recolorée du véhicule l'est.
import {alleger} from './alleger.mjs';
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {readModel} from './fichier.mjs';import {convert} from './convert.mjs';import {simplify} from './simplify.mjs';
const SCALE=8000,cross=(p)=>{const u=[p[3]-p[0],p[4]-p[1],p[5]-p[2]],v=[p[6]-p[0],p[7]-p[1],p[8]-p[2]];return [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];},unit=n=>{const l=Math.hypot(...n)||1;return n.map(v=>v/l);};
const hex=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('');
// Normales lissées sauf aux arêtes vives.
export function creased(list,deg=38){
 const cos=Math.cos(deg*Math.PI/180),key=(p,i)=>p.slice(i,i+3).map(v=>Math.round(v*2000)).join(),raw=list.map(t=>cross(t.p)),one=raw.map(unit),at=new Map();
 list.forEach((t,i)=>{for(const k of[0,3,6]){const id=key(t.p,k);if(!at.has(id))at.set(id,[]);at.get(id).push(i);}});
 return list.map((t,i)=>[0,3,6].map(k=>{const n=[0,0,0];for(const j of at.get(key(t.p,k)))if(one[j][0]*one[i][0]+one[j][1]*one[i][1]+one[j][2]*one[i][2]>cos)for(let a=0;a<3;a++)n[a]+=raw[j][a];return unit(n);}));
}
export function pack(parts,colorOf){
 const palette=[],position=[],normal=[],color=[],index=[],out={};let vertices=0;
 for(const [name,list]of parts){if(!list.length)continue;
  const normals=creased(list),ids=new Map(),start=index.length;
  list.forEach((t,i)=>{const c=colorOf(t);let k=palette.indexOf(c);if(k<0)k=palette.push(c)-1;
   for(let v=0;v<3;v++){const p=t.p.slice(v*3,v*3+3).map(a=>Math.round(a*SCALE)),n=normals[i][v].map(a=>Math.round(a*127)),id=[...p,...n,k].join();if(!ids.has(id)){ids.set(id,vertices++);position.push(...p);normal.push(...n);color.push(k);}index.push(ids.get(id));}});
  out[name]=[start,index.length-start];
 }
 if(vertices>65535)throw Error('Modèle trop lourd : '+vertices+' sommets.');
 const b64=a=>Buffer.from(a.buffer).toString('base64');
 return {scale:SCALE,vertices,triangles:index.length/3,palette,parts:out,position:b64(Int16Array.from(position)),normal:b64(Int8Array.from(normal)),color:b64(Uint8Array.from(color)),index:b64(Uint16Array.from(index))};
}
export function build(model,recipe){
 const r=convert(model,recipe.convert),mat=t=>r.mat(t.mat);
 const light=(list,locked=()=>false)=>{const by=new Map();for(const t of list){const g=recipe.group?recipe.group(t):t.node.split('/')[2]||'';if(!by.has(g))by.set(g,[]);by.get(g).push(t);}return [...by].flatMap(([g,l])=>simplify(l,recipe.limit(g),locked));};
 const move=t=>{const d=recipe.shift?.(t,mat(t));return d?{...t,p:t.p.map((v,i)=>v+d[i%3])}:t;},tag=recipe.tag||(t=>t);
 const body=recipe.cut(light(r.body.filter(t=>!recipe.drop(t,mat(t))),t=>mat(t).image!==null&&!recipe.flat||recipe.locked(t,mat(t))).map(t=>tag(move(t),mat(t))));
 const parts=new Map();for(const t of body){const k=recipe.part(t,mat(t));if(!parts.has(k))parts.set(k,[]);parts.get(k).push(t);}
 r.wheels.forEach((w,i)=>parts.set('roue'+i,light(w.tris)));
 for(const [name,list]of recipe.lamps(r.lamps))parts.set(name,light(list));
 const data=pack(parts,t=>t.paint||recipe.color(mat(t))||hex(mat(t).color));
 return {id:recipe.id,size:r.box.size.map(v=>+v.toFixed(3)),wheels:r.wheels.map(w=>[...w.mid,w.radius].map(v=>+v.toFixed(4))),...data};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const [,,name,folder]=process.argv,recipe=(await import(`./recettes/${name}.mjs`)).default,{model}=readModel(path.join(folder,recipe.source)),{data}=alleger(build(model,recipe));
 const target=fileURLToPath(new URL(`../../dist/vehicules/${recipe.id}.js`,import.meta.url));
 fs.writeFileSync(target,`// Fichier généré par tools/vehicules/exporter.mjs · auteur du modèle et licence : credits.html\nexport default ${JSON.stringify(data)};\n`);
 console.log(`${recipe.id} : ${data.triangles} triangles, ${data.vertices} sommets, ${(fs.statSync(target).size/1024).toFixed(0)} Ko`);for(const [k,[,n]]of Object.entries(data.parts))console.log(' ',k,n/3);
}
