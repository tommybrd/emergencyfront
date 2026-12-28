// Mémoire : textures de texte partagées, véhicules partis effacés, plafonds qui libèrent l'inutile sans rien retirer de visible.
import assert from 'node:assert/strict';
import './game-environment.mjs';
import * as T from 'three';
const {textTexture,sign,textCount,TEXT_LIMIT,person}=await import('../dist/models.js'),{disposeObject}=await import('../dist/dispose.js');
const w=new T.Scene(),a=sign(w,'LA VALME',1,1,0,0,0),b=sign(w,'LA VALME',1,1,2,0,0),c=sign(w,'LA VALME',1,1,4,0,0,'#000000');
assert.equal(a.material.map,b.material.map);assert.notEqual(a.material.map,c.material.map);assert.notEqual(a.material,b.material);
let freed=0;b.material.map.addEventListener('dispose',()=>freed++);disposeObject(a);assert.equal(freed,0,'le panneau voisin garde son texte');
for(let i=0;i<TEXT_LIMIT+20;i++)textTexture('Texte '+i);assert(textCount()<=TEXT_LIMIT);disposeObject(b);assert.equal(freed,1,'texte sorti du plafond : libéré avec son dernier panneau');
// Personne effacée avec son groupe : elle quitte aussi la foule et la marche.
const {peopleCount,updateCrowd,trimBaked,bakedCount}=await import('../dist/human-model.js'),{walkerCount,updateWalkers}=await import('../dist/walk-animation.js');
const camera={position:new T.Vector3()},group=new T.Group();w.add(group);updateCrowd(camera,true);updateWalkers(.1);const people=peopleCount(),walkers=walkerCount();
for(let i=0;i<5;i++)person(group,i,0,'#12345'+i);assert.equal(peopleCount(),people+5);disposeObject(group);updateCrowd(camera,true);updateWalkers(.1);assert.equal(peopleCount(),people);assert.equal(walkerCount(),walkers);
const kept=person(w,0,0,'#abcdef'),shape=kept.children[0].geometry;let lost=false;shape.addEventListener('dispose',()=>{lost=true;});const before=bakedCount();assert(trimBaked(0)>0);assert(bakedCount()<before);assert(!lost,'le corps porté reste en mémoire');
// Garde-fou : seul ce qui est caché est libéré, avec un temps de repos.
const {createMemoryGuard,LIMITS}=await import('../dist/memory-guard.js');assert(LIMITS.objects>0);
const scene=new T.Scene(),mesh=visible=>{const m=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({map:new T.Texture()}));m.visible=visible;scene.add(m);m.n=0;m.geometry.addEventListener('dispose',()=>m.n++);m.material.map.addEventListener('dispose',()=>m.n++);return m;},on=mesh(true),off=mesh(false),info={memory:{geometries:5,textures:5}};let traces=0;
const guard=createMemoryGuard({world:scene,info,limits:{objects:2,geometries:10,textures:10,people:10},trimPeople:()=>0,trimTraces:()=>!!++traces,every:100,rest:1000});
guard.tick(0);assert.equal(off.n,0);assert.equal(traces,1);info.memory.textures=11;guard.tick(50);assert.equal(off.n,0);guard.tick(150);assert.deepEqual([on.n,off.n],[0,2]);guard.tick(300);assert.equal(off.n,2,'repos entre deux libérations');guard.tick(1300);assert.equal(off.n,4);
// Équipe spécialisée partie : véhicule et équipage effacés.
const {createSpecialists}=await import('../dist/specialists.js'),yard=new T.Scene(),teams=createSpecialists(yard,{advance:()=>false,actors:()=>[],release(){}}),size=yard.children.length;
teams.request({minute:0,calls:[]},{id:1,status:'active',specialty:{team:'SD',progress:0}});assert.equal(teams.units.length,1);assert(yard.children.length>size);const id=teams.units[0].id;teams.units[0].retired=true;teams.update({minute:1,calls:[]},.1);assert.equal(teams.units.length,0);assert.equal(yard.children.length,size);
teams.request({minute:0,calls:[]},{id:2,status:'active',specialty:{team:'SD',progress:0}});assert.notEqual(teams.units[0].id,id,'numéro jamais réutilisé');
console.log('PASS mémoire : textes partagés, départs effacés, plafonds et temps de repos');
