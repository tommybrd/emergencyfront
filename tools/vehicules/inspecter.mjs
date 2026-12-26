// node tools/vehicules/inspecter.mjs modele.glb|modele.dae|archive.zip [longueur réelle en m] [rotation 0|90|180|270]
import {readModel} from './fichier.mjs';import {convert} from './convert.mjs';
const [file,length,turn]=process.argv.slice(2);if(!file)throw Error('Indique le fichier du modèle');
const r=convert(readModel(file).model,{length:+length||undefined,turn:turn===undefined?undefined:+turn});
console.log(JSON.stringify(r.report,null,1));
const use=new Map();for(const t of [...r.body,...r.wheels.flatMap(w=>w.tris),...r.lamps.flatMap(l=>l.tris)])use.set(t.mat,(use.get(t.mat)||0)+1);
for(const [i,n] of [...use].sort((a,b)=>b[1]-a[1])){const m=r.mat(i);console.log(String(n).padStart(6),m.name,'#'+m.color.map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join(''),m.alpha<1?`opacité ${m.alpha.toFixed(2)}`:'',m.image!==null?`image ${m.image}`:'');}
