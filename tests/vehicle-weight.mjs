import assert from 'node:assert/strict';import fs from 'node:fs';
import './game-environment.mjs';
import * as T from '../dist/vendor/three.module.js';
import {alleger} from '../tools/vehicules/alleger.mjs';
import {createLightBudget,stepFor,STEPS,HOLD} from '../dist/light-budget.js';
// Règle du convertisseur : aucun modèle publié ne garde d'intérieur caché.
for(const file of fs.readdirSync(new URL('../dist/vehicules/',import.meta.url)).filter(f=>f.endsWith('.js'))){const {default:d}=await import('../dist/vehicules/'+file);assert(d.triangles<=40000,`${d.id} : ${d.triangles} triangles`);}
const {default:ranger}=await import('../dist/vehicules/vlm-ranger-kadowxy.js'),again=alleger(ranger).data;
assert(again.triangles>ranger.triangles*.97,'un modèle déjà allégé ne perd plus rien de visible');assert.deepEqual(Object.keys(again.parts),Object.keys(ranger.parts));
// Cube fermé qui en contient un autre : seul celui du dedans disparaît.
const p=[],index=[];for(const s of[1,.3]){const g=new T.BoxGeometry(s,s,s),o=p.length/3;p.push(...g.attributes.position.array);index.push(...Array.from(g.index.array,i=>i+o));}
const b64=a=>Buffer.from(a.buffer).toString('base64'),n=p.length/3,cube=alleger({id:'cube',scale:1000,parts:{corps:[0,index.length]},position:b64(Int16Array.from(p,v=>Math.round(v*1000))),normal:b64(new Int8Array(n*3)),color:b64(new Uint8Array(n)),index:b64(Uint16Array.from(index))}).data;
assert(cube.triangles>=10&&cube.triangles<=12,`cube : ${cube.triangles} faces gardées`);
// Budget de lumières : le nombre de lampes actives ne prend que trois valeurs, quoi qu'il s'allume.
const world=new T.Group(),lights=[];for(let i=0;i<9;i++){const l=i%3?new T.SpotLight('#fff',5):new T.PointLight('#fff',5);l.position.x=i*10;l.visible=false;world.add(l);lights.push(l);}
const budget=createLightBudget(world,{},null),focus=new T.Vector3(),count=()=>{const c=[0,0];world.traverseVisible(l=>{if(l.isPointLight)c[0]++;if(l.isSpotLight)c[1]++;});return c.join();},steps=new Set(STEPS.map(s=>s.join()));
for(let i=0;i<=9;i++){if(i)lights[i-1].visible=true;budget.apply(focus,i*100);assert(steps.has(count()),`${i} lampes : ${count()}`);budget.release();assert.equal(lights.filter(l=>l.visible).length,i,'chaque lampe retrouve son état');}
lights[0].visible=lights[8].visible=true;for(const l of lights)l.visible=false;lights[1].intensity=0;lights[1].visible=true;
budget.apply(focus,1000);assert.equal(count(),STEPS[2].join(),'un clignotement ne fait pas redescendre le palier');budget.release();budget.apply(focus,1001+HOLD);assert.equal(count(),'0,0','sans lampe utile, rien ne reste allumé');
assert.equal(stepFor(0,1),1);assert.equal(stepFor(9,9),2);
console.log('PASS poids des véhicules et budget de lumières');
