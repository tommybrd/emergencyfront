// Ouvre un modèle téléchargé : .glb, .dae, ou .zip contenant un .dae et ses images.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execFileSync} from 'node:child_process';
import {readGlb} from './glb.mjs';import {readDae} from './dae.mjs';
export function readModel(file){
 const kind=path.extname(file).toLowerCase();
 if(kind==='.glb')return {model:readGlb(fs.readFileSync(file)),folder:path.dirname(file)};
 if(kind==='.dae')return {model:readDae(fs.readFileSync(file,'utf8')),folder:path.dirname(file)};
 if(kind!=='.zip')throw Error(`Format ${kind||'inconnu'} non pris en charge : prends « Collada File » ou « GLB File »`);
 const names=execFileSync('unzip',['-Z1',file],{encoding:'utf8'}).split('\n').filter(Boolean);
 if(names.some(n=>n.startsWith('/')||n.split('/').includes('..')))throw Error('Archive refusée : chemin hors du dossier');
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'modele-'));execFileSync('unzip',['-qq','-o',file,'-d',folder]);
 const dae=names.find(n=>/\.dae$/i.test(n));if(!dae)throw Error('Pas de fichier .dae dans cette archive');
 return {model:readDae(fs.readFileSync(path.join(folder,dae),'utf8')),folder:path.dirname(path.join(folder,dae))};
}
