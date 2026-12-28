import * as T from 'three';
import {memoryStats} from './memory-guard.js';
// Analyseur de performances (Réglages › Affichage) : dix secondes de jeu mesurées, puis un rapport en texte à copier.
// Éteint, il ne coûte qu'un test par étape. Aucun nom de joueur, aucune sauvegarde ni clé dans le rapport.
export const SECONDS=10;
export const PHASES=['Simulation','Animations','Personnages et caméra','Lumières et ombres','Dessin 3D (processeur)','Interface'];
let run=null;
export const probe={
 begin(now){if(!run)return;const f=run.frame;if(f)f.gap=now-run.at;run.at=now;run.frame={at:now,gap:0,parts:PHASES.map(()=>0),calls:0,triangles:0};run.frames.push(run.frame);run.mark=performance.now();run.step?.(now);},
 mark(i){if(!run)return;const t=performance.now();run.frame.parts[i]+=t-run.mark;run.mark=t;},
 drawn(info){if(!run)return;run.frame.calls=info.render.calls;run.frame.triangles=info.render.triangles;}
};
const sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>a.length?sum(a)/a.length:0;
export const percentile=(values,p)=>{if(!values.length)return 0;const s=[...values].sort((a,b)=>a-b);return s[Math.min(s.length-1,Math.floor(p*s.length))];};
export function summarize(all){
 const frames=all.filter(f=>f.gap>0),gaps=frames.map(f=>f.gap),slow=[...gaps].sort((a,b)=>b-a).slice(0,Math.max(1,Math.ceil(gaps.length/100))),cpu=frames.map(f=>sum(f.parts));
 return {frames:frames.length,fps:gaps.length?1000/mean(gaps):0,median:gaps.length?1000/percentile(gaps,.5):0,low:gaps.length?1000/mean(slow):0,worst:Math.max(0,...gaps),over:[33.4,50,100].map(ms=>gaps.filter(g=>g>ms).length),
  phases:PHASES.map((name,i)=>{const v=frames.map(f=>f.parts[i]);return {name,mean:mean(v),p95:percentile(v,.95),max:Math.max(0,...v)};}),cpu:mean(cpu),cpu95:percentile(cpu,.95),
  calls:mean(frames.map(f=>f.calls)),maxCalls:Math.max(0,...frames.map(f=>f.calls)),triangles:mean(frames.map(f=>f.triangles)),maxTriangles:Math.max(0,...frames.map(f=>f.triangles)),
  worstFrames:[...frames].sort((a,b)=>b.gap-a.gap).slice(0,5).map(f=>{const i=f.parts.indexOf(Math.max(...f.parts));return {at:f.at-frames[0].at,gap:f.gap,cpu:sum(f.parts),phase:PHASES[i],ms:f.parts[i]};})};
}
// Où chercher d'abord : ce qui prend le plus de temps quand le jeu ne tient pas la cadence.
export function verdict(s,gpu){
 if(!s.frames)return 'Aucune image mesurée : gardez l’onglet du jeu devant vous pendant la mesure.';
 const top=[...s.phases].sort((a,b)=>b.mean-a.mean)[0];let text;
 if(s.fps>=55)text=s.worst>100||s.over[1]>3?'Fluide en moyenne, mais avec des à-coups : voir les images les plus longues.':'Fluide pendant la mesure.';
 else if(s.cpu>=14)text=`Processeur : l’étape la plus longue est « ${top.name} » (${top.mean.toFixed(1)} ms par image).`;
 else if(gpu&&gpu.full>=12)text=gpu.quarter<gpu.full*.6?'Carte graphique : trop de pixels à remplir (taille de la fenêtre).':gpu.noShadow<gpu.full*.75?'Carte graphique : les ombres pèsent lourd.':'Carte graphique : trop d’objets ou de triangles à dessiner.';
 else text='Ni le calcul du jeu ni le dessin n’expliquent la lenteur : navigateur, autre onglet ou économie d’énergie.';
 return text;
}
// Compte la scène vue par la caméra, regroupée par grande famille d'objets.
export function sceneCensus(world,camera){
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)),groups=new Map(),r={objects:0,meshes:0,visible:0,inView:0,people:0,lights:0,casters:0,materials:0},materials=new Set();
 (function walk(o,shown,label){
  r.objects++;shown&&=o.visible!==false;if(o!==world&&!label)label=(o.name||(o.userData.person?'Personnes':o.userData.kind)||'').replace(/\s*\d+/g,'').trim();if(o.userData.person&&shown)r.people++;
  if((o.isPointLight||o.isSpotLight)&&shown&&o.intensity>0)r.lights++;
  if(o.isMesh||o.isSprite||o.isLine||o.isPoints){r.meshes++;if(shown){r.visible++;if(o.castShadow)r.casters++;
   if(!o.frustumCulled||(o.isSprite?frustum.intersectsSprite(o):frustum.intersectsObject(o))){r.inView++;for(const m of[].concat(o.material||[]))materials.add(m);const g=o.geometry,n=((g?.index?g.index.count:g?.attributes?.position?.count)||0)/3*(o.isInstancedMesh?o.count:1),k=label||'Décor sans nom',e=groups.get(k)||{name:k,draws:0,triangles:0};e.draws+=Array.isArray(o.material)?o.material.length:1;e.triangles+=n;groups.set(k,e);}}}
  for(const c of o.children)walk(c,shown,o===world?'':label);
 })(world,true,'');
 r.materials=materials.size;r.groups=[...groups.values()].sort((a,b)=>b.draws-a.draws);return r;
}
// Temps réel de la carte graphique : la lecture d'un pixel l'oblige à terminer l'image.
export function gpuTimes({renderer,world,camera,lightBudget,focus,n=6}){
 const gl=renderer.getContext(),pixel=new Uint8Array(4),size=renderer.getSize(new T.Vector2()),draw=shadows=>{renderer.shadowMap.needsUpdate=shadows;renderer.render(world,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);},time=shadows=>{draw(shadows);const list=[];for(let i=0;i<n;i++){const t=performance.now();draw(shadows);list.push(performance.now()-t);}return percentile(list,.5);};
 lightBudget.apply(focus,performance.now());
 try{const full=time(true),noShadow=time(false);renderer.setViewport(0,0,size.x/2,size.y/2);const quarter=time(false);return {full,noShadow,quarter};}
 finally{renderer.setViewport(0,0,size.x,size.y);renderer.shadowMap.needsUpdate=true;renderer.render(world,camera);lightBudget.release();}
}
const n0=x=>Math.round(x).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g,' '),n1=x=>x.toFixed(1),mo=x=>n0(x/1048576)+' Mo';
export function performanceText({s,gpu,scene,info,game,device,seconds}){
 const pad=(t,n)=>String(t).padEnd(n),num=x=>n1(x).padStart(7),head=t=>`\n## ${t}`;
 return [`EmergencyFront v${game.version} — analyse de performances`,`${game.date} · ${n1(seconds)} s de jeu mesurées`,`Piste : ${verdict(s,gpu)}`,
  head('Fluidité'),`FPS moyen : ${n1(s.fps)} · médian : ${n1(s.median)} · 1 % les plus lentes : ${n1(s.low)}`,`Images : ${s.frames} · plus de 33 ms : ${s.over[0]} · plus de 50 ms : ${s.over[1]} · plus de 100 ms : ${s.over[2]} · la plus longue : ${n0(s.worst)} ms`,
  head('Processeur, en ms par image'),`${pad('Étape',26)}moyenne    95 %     max`,...s.phases.map(p=>`${pad(p.name,26)}${num(p.mean)} ${num(p.p95)} ${num(p.max)}`),`${pad('Total',26)}${num(s.cpu)} ${num(s.cpu95)}`,
  ...(gpu?[head('Image complète, carte graphique comprise, en ms'),`Avec ombres : ${n1(gpu.full)} · sans recalcul des ombres : ${n1(gpu.noShadow)} · quart de l’écran : ${n1(gpu.quarter)}`]:[]),
  head('Images les plus longues'),...s.worstFrames.map(f=>`à ${n1(f.at/1000)} s : ${n0(f.gap)} ms, dont calcul ${n0(f.cpu)} ms (surtout ${f.phase}, ${n0(f.ms)} ms)`),
  head('Objets 3D'),`Objets : ${n0(scene.objects)} · éléments affichables : ${n0(scene.meshes)} · visibles : ${n0(scene.visible)} · devant la caméra : ${n0(scene.inView)}`,`Appels de dessin : ${n0(s.calls)} en moyenne, ${n0(s.maxCalls)} au plus · triangles : ${n0(s.triangles)} en moyenne, ${n0(s.maxTriangles)} au plus`,`Matières à l’image : ${n0(scene.materials)} · ombres portées : ${n0(scene.casters)} · lampes allumées : ${scene.lights} · personnes visibles : ${scene.people}`,`Mémoire graphique : ${n0(info.geometries)} formes · ${n0(info.textures)} textures · ${n0(info.programs)} programmes · nettoyages : ${info.cleanings}`,
  head('Ce qui se dessine le plus (appels / triangles)'),...scene.groups.slice(0,12).map(g=>`${pad(g.name.slice(0,44),46)}${n0(g.draws).padStart(6)} / ${n0(g.triangles)}`),
  head('Partie'),game.lines.join('\n'),head('Appareil'),device.join('\n')].join('\n');
}
function deviceLines(renderer){
 const nav=navigator,gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info'),size=renderer.getDrawingBufferSize(new T.Vector2()),heap=performance.memory;
 return [`Carte graphique : ${gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)}`,`Fenêtre : ${innerWidth} × ${innerHeight} · écran : ${screen.width} × ${screen.height} · densité ${devicePixelRatio} · image dessinée : ${size.x} × ${size.y}`,`Cœurs : ${nav.hardwareConcurrency||'?'}${nav.deviceMemory?` · mémoire annoncée : ${nav.deviceMemory} Go ou plus`:''}${heap?` · mémoire du jeu : ${mo(heap.usedJSHeapSize)}`:''} · éléments de page : ${n0(document.getElementsByTagName('*').length)}`,`Navigateur : ${nav.userAgent}`];
}
export function installPerformance({renderer,world,camera,controls,lightBudget,version,gameLines,modal}){
 const $=id=>document.getElementById(id);
 function show(text){
  modal('<h2>Performances du jeu</h2><p>Copiez ce rapport et collez-le dans la conversation.</p><textarea id="perfReport" readonly aria-label="Rapport de performances" style="width:100%;height:50vh;font:12px/1.45 \'IBM Plex Mono\',monospace;white-space:pre"></textarea><p id="perfStatus" role="status"></p><div class="actions"><button id="copyPerf">Copier le rapport</button><button id="againPerf">Refaire la mesure</button><button data-close>Fermer</button></div>');
  const area=$('perfReport'),status=$('perfStatus');area.value=text;
  $('copyPerf').onclick=async()=>{try{await navigator.clipboard.writeText(text);status.textContent='Rapport copié.';}catch{area.focus();area.select();status.textContent='Rapport sélectionné : utilisez Ctrl+C ou ⌘C pour le copier.';}};
  $('againPerf').onclick=start;
 }
 function finish(frames,seconds){
  let gpu=null;try{gpu=gpuTimes({renderer,world,camera,lightBudget,focus:controls.target});}catch{}
  const info={...renderer.info.memory,programs:renderer.info.programs?.length||0,cleanings:memoryStats.cleanings};
  show(performanceText({s:summarize(frames),gpu,scene:sceneCensus(world,camera),info,seconds,game:{version,date:new Date().toLocaleString('fr-FR'),lines:gameLines()},device:deviceLines(renderer)}));
 }
 // La fenêtre se ferme pour que la partie tourne vraiment ; une pastille indique le temps restant.
 function start(){
  if(run)return;$('modal').close();const chip=document.createElement('div');chip.id='perfChip';chip.setAttribute('role','status');chip.textContent='Mesure des performances…';document.body.append(chip);
  let begun=0,shown=-1;const wait=performance.now()+700;
  const end=()=>{const {frames}=run,seconds=begun?(performance.now()-begun)/1000:0;run=null;clearTimeout(limit);chip.remove();finish(frames,seconds);};
  const limit=setTimeout(end,(SECONDS+15)*1000);
  run={frames:[],frame:null,at:0,mark:0,step(now){
   if(!begun){if(now<wait)return void(run.frames.length=1);begun=now;run.frames=[run.frame];}
   const left=Math.ceil(SECONDS-(now-begun)/1000);if(left!==shown){shown=left;chip.textContent=`Mesure des performances… ${Math.max(0,left)} s · jouez normalement`;}
   if(now-begun>=SECONDS*1000){run.frames.pop();const stop=end;run.step=null;setTimeout(stop,0);}
  }};
 }
 return start;
}
