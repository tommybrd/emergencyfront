// Compteur de performances : discret, éteint par défaut, juste ; et les deux économies de la v300.
import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from 'three';
const kept=new Map(),store=globalThis.localStorage;globalThis.localStorage={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,v)};
const {createPerformanceOverlay,overlayText}=await import('../dist/performance-overlay.js');
const added=[],real=document.createElement,page=document.body,body=document.body={append:el=>added.push(el)};document.createElement=()=>({remove(){added.length=0;}});
const overlay=createPerformanceOverlay(),run=(from,n,gap)=>{for(let i=0;i<n;i++)overlay.frame(from+i*gap,{render:{calls:800}});};
run(1000,100,16);assert.equal(overlay.visible(),false);assert.equal(added.length,0,'éteint : rien à l’écran');
overlay.toggle();run(5000,60,20);assert.equal(added.length,1);assert.equal(added[0].textContent,'50 FPS · 20 ms · 800 objets');
assert.equal(createPerformanceOverlay().visible(),true,'le choix est retenu');overlay.toggle();assert.equal(added.length,0);assert.equal(createPerformanceOverlay().visible(),false);
assert.equal(overlayText(59.6,33.4,1234.5),'60 FPS · 33 ms · 1235 objets');
document.createElement=real;document.body=page;globalThis.localStorage=store;
// Une matière à double face transparente dessinée en deux passes change de programme à chaque image.
const S=await import('../dist/scene.js');let root=S.engines[0].model;while(root.parent)root=root.parent;const kinds={};let twice=0,mixed=0;const repeated=new Set();
root.traverse(o=>{if(o.isInstancedMesh)repeated.add(o.material);});root.traverseVisible(o=>{for(const m of[].concat(o.material||[]))if(m.transparent&&m.side===T.DoubleSide&&!m.forceSinglePass&&!m.isShaderMaterial){twice++;const k=o.geometry.type+' '+o.name+' < '+o.parent.name+' < '+(o.parent.parent?.name||'');kinds[k]=(kinds[k]||0)+1;}if(o.userData.fixedBatch&&!o.isInstancedMesh&&repeated.has(o.material))mixed++;});
assert(twice<6,'encore dessinées deux fois : '+JSON.stringify(kinds));assert(mixed<5);
// Le rectangle de chaque passage contient bien tout le passage, sinon un véhicule entrerait sans être inscrit.
const {createTrafficControl}=await import('../dist/traffic-control.js'),{roads,junctions}=await import('../dist/roads.js').then(async r=>({roads:r.roads,junctions:(await import('../dist/automatic-siren.js')).junctions}));const control=createTrafficControl(junctions(roads),roads);let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;let hits=0;
for(const z of control.zones){const [a,b,c,d]=z.box;for(let i=0;i<400;i++){const pad=rnd()*8,x=a-30+rnd()*(c-a+60),y=b-30+rnd()*(d-b+60);if(z.contains(x,y,pad)){hits++;assert(x>=a-pad&&x<=c+pad&&y>=b-pad&&y<=d+pad,z.id);}}}assert(hits>1000);
console.log('PASS compteur de performances, matières en une passe et rectangles des passages');
process.exit(0);
