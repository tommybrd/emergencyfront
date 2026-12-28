// Analyseur de performances : chiffres justes, conclusion lisible, rapport sans donnée personnelle ; et les deux économies de la v300.
import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from 'three';
const {summarize,verdict,sceneCensus,performanceText,percentile,PHASES,probe}=await import('../dist/performance-report.js');
const frame=(gap,...parts)=>({at:0,gap,parts:PHASES.map((_,i)=>parts[i]||0),calls:100,triangles:1000});
const steady=summarize(Array.from({length:100},()=>frame(16,1,1,0,0,3)));assert.equal(steady.frames,100);assert.equal(steady.fps,62.5);assert.equal(steady.over[0],0);assert.match(verdict(steady),/Fluide pendant/);
const slow=summarize([...Array.from({length:98},()=>frame(40,25,1,0,0,4)),frame(120,90),frame(60,30),frame(0,500)]);assert.equal(slow.frames,100,'une image sans suite ne compte pas');assert.deepEqual(slow.over,[100,2,1]);assert.equal(slow.worst,120);assert.equal(slow.worstFrames[0].phase,'Simulation');assert.match(verdict(slow),/Processeur.*Simulation/);
const waiting=summarize(Array.from({length:50},()=>frame(40,1,1,0,0,2)));assert.match(verdict(waiting,{full:30,noShadow:29,quarter:9}),/pixels/);assert.match(verdict(waiting,{full:30,noShadow:15,quarter:28}),/ombres/);assert.match(verdict(waiting,{full:5,noShadow:5,quarter:5}),/navigateur/);
assert.match(verdict(summarize([])),/Aucune image/);assert.equal(percentile([3,1,2],.5),2);
probe.begin(1);probe.mark(0);probe.drawn({});// éteint : sans effet
const world=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.1,100);camera.position.z=10;camera.updateMatrixWorld();const box=new T.BoxGeometry(1,1,1),mat=new T.MeshBasicMaterial();
const engine=new T.Group();engine.name='VSAV 12';engine.add(new T.Mesh(box,mat));const behind=new T.Mesh(box,mat);behind.position.z=50;const off=new T.Mesh(box,mat);off.visible=false;world.add(engine,behind,off);world.updateMatrixWorld(true);
const census=sceneCensus(world,camera);assert.deepEqual([census.meshes,census.visible,census.inView],[3,2,1]);assert.deepEqual(census.groups,[{name:'VSAV',draws:1,triangles:12}]);
const text=performanceText({s:slow,gpu:{full:20,noShadow:15,quarter:10},scene:census,info:{geometries:1,textures:2,programs:3,cleanings:0},seconds:10,game:{version:300,date:'x',lines:['Heure : 08:00']},device:['Carte graphique : essai']});
for(const part of['v300','FPS moyen','Objets : ','VSAV','Carte graphique : essai'])assert(text.includes(part),part);assert(!/undefined|NaN/.test(text),text);
// Une matière à double face transparente dessinée en deux passes change de programme à chaque image.
const S=await import('../dist/scene.js');let root=S.engines[0].model;while(root.parent)root=root.parent;const kinds={};let twice=0,mixed=0;const repeated=new Set();
root.traverse(o=>{if(o.isInstancedMesh)repeated.add(o.material);});root.traverseVisible(o=>{for(const m of[].concat(o.material||[]))if(m.transparent&&m.side===T.DoubleSide&&!m.forceSinglePass&&!m.isShaderMaterial){twice++;const k=o.geometry.type+' '+o.name+' < '+o.parent.name+' < '+(o.parent.parent?.name||'');kinds[k]=(kinds[k]||0)+1;}if(o.userData.fixedBatch&&!o.isInstancedMesh&&repeated.has(o.material))mixed++;});
assert(twice<6,'encore dessinées deux fois : '+JSON.stringify(kinds));assert(mixed<5);
// Le rectangle de chaque passage contient bien tout le passage, sinon un véhicule entrerait sans être inscrit.
const {createTrafficControl}=await import('../dist/traffic-control.js'),{roads,junctions}=await import('../dist/roads.js').then(async r=>({roads:r.roads,junctions:(await import('../dist/automatic-siren.js')).junctions}));const control=createTrafficControl(junctions(roads),roads);let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;let hits=0;
for(const z of control.zones){const [a,b,c,d]=z.box;for(let i=0;i<400;i++){const pad=rnd()*8,x=a-30+rnd()*(c-a+60),y=b-30+rnd()*(d-b+60);if(z.contains(x,y,pad)){hits++;assert(x>=a-pad&&x<=c+pad&&y>=b-pad&&y<=d+pad,z.id);}}}assert(hits>1000);
console.log('PASS analyseur de performances, matières en une passe et rectangles des passages');
process.exit(0);
