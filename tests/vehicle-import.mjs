import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {vehicle} from '../dist/models.js';
import {readGlb,writeGlb} from '../tools/vehicules/glb.mjs';
import {readDae} from '../tools/vehicules/dae.mjs';
import {simplify} from '../tools/vehicules/simplify.mjs';
import {convert} from '../tools/vehicules/convert.mjs';
// Notre propre VTU Master sert de fichier d'essai : déplacé, tourné, agrandi et à faces doublées, comme un export SketchUp.
const g=vehicle(new T.Group(),'VTU');g.updateMatrixWorld(true);
const hidden=new Set([g.userData.ring]);const groups=new Map(),v=new T.Vector3();
g.traverse(o=>{if(!o.isMesh||hidden.has(o)||[].concat(o.material)[0].transparent)return;const color=[].concat(o.material)[0].color,key=color.getHexString(),geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry,a=geo.attributes.position,out=groups.get(key)||{color,data:[]};groups.set(key,out);for(let n=0;n<(o.isInstancedMesh?o.count:1);n++){const m=o.matrixWorld.clone();if(o.isInstancedMesh){const own=new T.Matrix4();o.getMatrixAt(n,own);m.multiply(own);}const tri=[];for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);tri.push([-v.z*2+40,v.y*2+3,v.x*2-7]);}for(let i=0;i+2<tri.length;i+=3)out.data.push(...tri[i],...tri[i+1],...tri[i+2],...tri[i],...tri[i+2],...tri[i+1]);}});
const list=[...groups.values()],file=writeGlb(list.map((x,i)=>({name:`m${i}`,positions:new Float32Array(x.data),mat:i})),list.map((x,i)=>({name:`c${i}`,pbrMetallicRoughness:{baseColorFactor:[x.color.r,x.color.g,x.color.b,1]}})));
const plain=convert(readGlb(file),{turn:90}),L=plain.box.size[2]/2,r=convert(readGlb(file),{turn:90,length:L}),real=new T.Box3();
g.traverse(o=>{if(o.isMesh&&!hidden.has(o))real.expandByObject(o);});
if(process.env.DETAIL)console.log(JSON.stringify(r.report));
assert(r.report.trianglesUtiles<=r.report.trianglesLus/2,'les faces doublées sont retirées');
assert(Math.abs(r.box.min[1])<1e-6&&Math.abs(r.box.mid[0])<1e-6&&Math.abs(r.box.mid[2])<1e-6,'posé au sol et centré');
assert.equal(r.wheels.length,4,'quatre roues isolées');
for(const w of r.wheels)assert(Math.abs(w.radius-.36)<.02,`rayon ${w.radius}`);
assert(r.wheels.filter(w=>w.mid[2]>0).length===2&&r.wheels.filter(w=>w.mid[0]>0).length===2,'deux essieux, deux côtés');
const known=[...g.userData.beacons].map(o=>new T.Box3().setFromObject(o).getCenter(new T.Vector3())),shift=real.getCenter(new T.Vector3());
for(const p of known)assert(r.lamps.some(l=>Math.min(Math.abs(l.mid[0]-(p.x-shift.x)),Math.abs(l.mid[0]+(p.x-shift.x)))<.12&&Math.abs(l.mid[2]-(p.z-shift.z))<.12),`feu bleu retrouvé en z ${p.z.toFixed(2)}`);
// Le même véhicule en Collada façon SketchUp : pouces, z vers le haut, pièces dans une bibliothèque de groupes.
const inch=x=>+(x/.0254).toFixed(5),dae=`<?xml version="1.0"?><COLLADA version="1.4.1"><asset><unit meter="0.0254" name="inch"/><up_axis>Z_UP</up_axis></asset>
<library_visual_scenes><visual_scene id="S"><node name="SketchUp"><instance_node url="#G"/></node></visual_scene></library_visual_scenes>
<library_nodes><node id="G" name="Master &amp; Cie"><matrix>1 0 0 10 0 1 0 -20 0 0 1 5 0 0 0 1</matrix>${list.map((x,i)=>`<node name="p${i}"><instance_geometry url="#g${i}"><bind_material><technique_common><instance_material symbol="M" target="#m${i}"/></technique_common></bind_material></instance_geometry></node>`).join('')}</node></library_nodes>
<library_geometries>${list.map((x,i)=>{const p=[];for(let k=0;k<x.data.length;k+=3)p.push(inch(x.data[k]),inch(-x.data[k+2]),inch(x.data[k+1]));const n=x.data.length/3;return `<geometry id="g${i}"><mesh><source id="s${i}"><float_array count="${p.length}">${p.join(' ')}</float_array><technique_common><accessor stride="3"/></technique_common></source><vertices id="v${i}"><input semantic="POSITION" source="#s${i}"/></vertices><lines count="1"><input offset="0" semantic="VERTEX" source="#v${i}"/><p>0 1</p></lines><triangles count="${n/3}" material="M"><input offset="0" semantic="VERTEX" source="#v${i}"/><p>${Array.from({length:n},(_,k)=>k).join(' ')}</p></triangles></mesh></geometry>`;}).join('')}</library_geometries>
<library_materials>${list.map((x,i)=>`<material id="m${i}" name="c${i}"><instance_effect url="#e${i}"/></material>`).join('')}</library_materials>
<library_effects>${list.map((x,i)=>{const c=x.color.clone().convertLinearToSRGB();return `<effect id="e${i}"><profile_COMMON><technique sid="C"><lambert><diffuse><color>${c.r} ${c.g} ${c.b} 1</color></diffuse></lambert></technique></profile_COMMON></effect>`;}).join('')}</library_effects><scene><instance_visual_scene url="#S"/></scene></COLLADA>`;
const d=convert(readDae(dae),{turn:90,length:L});
assert.deepEqual(d.report.roues,r.report.roues,'mêmes roues en Collada');assert.deepEqual(d.report.feux,r.report.feux,'mêmes feux en Collada');assert.deepEqual(d.report.taille,r.report.taille);
// Allègement : une grande tôle plane découpée en 800 triangles se réduit fortement, sans changer de contour.
const sheet=[];for(let x=0;x<20;x++)for(let y=0;y<20;y++){const a=[x/10,y/10,0],b=[(x+1)/10,y/10,0],c=[(x+1)/10,(y+1)/10,0],e=[x/10,(y+1)/10,0];sheet.push({p:[...a,...b,...c],uv:null,mat:0},{p:[...a,...c,...e],uv:null,mat:0});}
const light=simplify(sheet,.005),area=l=>l.reduce((s,{p})=>s+Math.abs((p[3]-p[0])*(p[7]-p[1])-(p[6]-p[0])*(p[4]-p[1]))/2,0);
assert(light.length<sheet.length/10&&Math.abs(area(light)-4)<1e-6,`tôle allégée : ${light.length} triangles, aire ${area(light)}`);
assert.equal(simplify(sheet,.005,()=>true).length,sheet.length,'une image n’est jamais déformée');
assert.throws(()=>readDae('<html></html>'),/pas un Collada/);
assert.throws(()=>readGlb(new Uint8Array(40)),/pas un GLB/);
console.log(`PASS import GLB et Collada : ${r.report.trianglesLus} → ${r.report.trianglesUtiles} triangles, 4 roues et ${r.lamps.length} feux bleus isolés`);
