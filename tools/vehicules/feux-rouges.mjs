// Isole les feux arrière rouges d'un modèle converti : pièces « rougeGauche » et « rougeDroit », allumées avec les phares (dist/tail-lights.js).
// node tools/vehicules/feux-rouges.mjs <modele.js> [modele-avant-allegement.js]
// Ce sont les optiques du modèle : rien n'est ajouté. Le troisième feu, au milieu, reste sur la carrosserie : il ne s'allume qu'au freinage.
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
// Teintes des verres rouges de chaque modèle, et hauteur minimale quand un catadioptre du pare-chocs a la même teinte.
export const FEUX={
 'ar-smur-timlct':{colors:['#a50d10']},'ccfm-losol3d':{colors:['#8e1013'],back:.1},'epa-bspp-vmodding':{colors:['#8e1013'],back:.3},
 'fpt-midlum-francoisg':{colors:['#a50d10'],back:.6},'fptl-d12-alkis':{colors:['#8e1013','#a50d10'],back:.8},'police-5008-alkis':{colors:['#a50a10','#c40d12'],low:.7},
 'scenic-skotaz':{colors:['#a50d10'],low:.7},'vlcg-kangoo-ze45':{colors:['#8e1013','#8c120c'],low:.7},'vlm-ranger-kadowxy':{colors:['#840000']},
 'vpc-atego-ze45':{colors:['#a50d10'],back:.2},'vpl-sprinter-timlct':{colors:['#a50d10'],low:.7},'vsav-master-alkis':{colors:['#8f1114','#b01212']},
 'vsav-tib-itxz':{colors:['#a50d10']},'vsr-midlum-francoisg':{colors:['#a50d10'],back:1},'vtu-master-kwanon':{colors:['#a50d10','#b40000','#900000','#6c0000','#480000']}};
const bytes=(text,Type)=>{const b=Buffer.from(text,'base64');return new Type(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));},b64=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
const open=data=>({data,position:bytes(data.position,Int16Array),normal:bytes(data.normal,Int8Array),color:bytes(data.color,Uint8Array),index:bytes(data.index,Uint16Array),uv:data.uv?bytes(data.uv,Uint16Array):null});
function lens(m,rule,i){
 const {data,position:P,index:I}=m,c=[0,1,2].map(k=>(P[I[i]*3+k]+P[I[i+1]*3+k]+P[I[i+2]*3+k])/3/data.scale);
 if(!rule.colors.includes(data.palette[m.color[I[i]]])||Math.abs(c[0])<.3||c[1]<(rule.low||0)||c[2]>-data.size[2]/2+(rule.back||.7))return null;
 return c[0]>0?'rougeGauche':'rougeDroit';
}
const centre=({data,position:P,index:I},i)=>[0,1,2].map(k=>(P[I[i]*3+k]+P[I[i+1]*3+k]+P[I[i+2]*3+k])/3/data.scale);
// Verres d'optique : morceaux de vitre détachés qui recouvrent un phare, un clignotant ou un feu arrière.
const LAMPS=/^(phare|cligno|signature)/;
function glasses(m,rule){
 const {data,position:P,index:I}=m,at=v=>[0,1,2].map(k=>P[v*3+k]/data.scale),box=list=>{const lo=[9,9,9],hi=[-9,-9,-9];for(const v of list)at(v).forEach((q,k)=>{lo[k]=Math.min(lo[k],q);hi[k]=Math.max(hi[k],q);});return[lo,hi];};
 const lamps=Object.entries(data.parts).filter(([n])=>LAMPS.test(n)).map(([,[s,n]])=>box(I.subarray(s,s+n)));
 const [cs,cn]=data.parts.corps;for(const side of['rougeGauche','rougeDroit']){const list=[];for(let i=cs;i<cs+cn;i+=3)if(lens(m,rule,i)===side)list.push(I[i],I[i+1],I[i+2]);if(list.length)lamps.push(box(list));}
 const [start,count]=data.parts.vitres,up=new Map(),key=v=>P.subarray(v*3,v*3+3).join(),find=a=>{while(up.get(a)!==a)a=up.get(a);return a;},found=new Set(),groups=new Map();
 for(let i=start;i<start+count;i+=3){const k=[0,1,2].map(j=>key(I[i+j]));for(const a of k)if(!up.has(a))up.set(a,a);for(const a of k)up.set(find(a),find(k[0]));}
 for(let i=start;i<start+count;i+=3){const r=find(key(I[i]));if(!groups.has(r))groups.set(r,[]);groups.get(r).push(i);}
 for(const list of groups.values()){
  const [lo,hi]=box(list.flatMap(i=>[I[i],I[i+1],I[i+2]])),oneSide=lo[0]>.25||hi[0]<-.25,end=hi[2]<-data.size[2]/2+1||lo[2]>data.size[2]/2-1.3;
  if(oneSide&&end&&hi[1]-lo[1]<.6&&lamps.some(([a,b])=>a.every((v,k)=>v<hi[k]+.02&&b[k]>lo[k]-.02)))for(const i of list)found.add(i);
 }
 return found;
}
function zonesOf(m,list){
 const zones=[];for(const side of[1,-1])for(const end of[1,-1]){const lo=[9,9,9],hi=[-9,-9,-9];for(const i of list){const c=centre(m,i);if(c[0]*side<0||c[2]*end<0)continue;for(let j=0;j<3;j++)for(let k=0;k<3;k++){const v=m.position[m.index[i+j]*3+k]/m.data.scale;lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);}}if(lo[0]<9)zones.push([lo.map(v=>v-.02),hi.map(v=>v+.02)]);}
 return zones;
}
const within=(zones,c)=>zones.some(([lo,hi])=>c.every((v,k)=>v>=lo[k]&&v<=hi[k]));
export function isoler(data,before=null){
 const rule=FEUX[data.id];if(!rule||data.parts.rougeGauche)return data;
 const m=open(data),lamps={rougeGauche:[],rougeDroit:[]},index=[],parts={};
 // Verre d'optique : opaque comme les vitres, il cachait le feu et l'allègement avait vidé l'intérieur.
 // Il est retiré, et l'intérieur de l'optique est repris du modèle d'avant l'allègement.
 const extra={p:[],n:[],c:[],u:[]},hidden=glasses(m,rule),zones=zonesOf(m,hidden),inner=[];
 if(hidden.size&&!before)throw Error(data.id+' : donner le modèle d’avant l’allègement, un verre cache une optique');
 if(hidden.size){
  const old=open(before),[s,n]=before.parts.corps,ids=new Map();
  for(let i=s;i<s+n;i+=3){
   if(!within(zones,centre(old,i)))continue;const side=lens(old,rule,i),out=side?lamps[side]:inner;
   for(let j=0;j<3;j++){const v=old.index[i+j];if(!ids.has(v)){const hue=before.palette[old.color[v]];let k=data.palette.indexOf(hue);if(k<0)k=data.palette.push(hue)-1;extra.p.push(...old.position.subarray(v*3,v*3+3));extra.n.push(...old.normal.subarray(v*3,v*3+3));extra.c.push(k);if(old.uv)extra.u.push(...old.uv.subarray(v*2,v*2+2));ids.set(v,data.vertices+extra.c.length-1);}out.push(ids.get(v));}
  }
 }
 for(const [name,[start,count]]of Object.entries(data.parts)){
  const from=index.length;
  for(let i=start;i<start+count;i+=3){
   if(hidden.has(i)||name==='corps'&&within(zones,centre(m,i)))continue;
   const side=name==='corps'?lens(m,rule,i):null;(side?lamps[side]:index).push(m.index[i],m.index[i+1],m.index[i+2]);
  }
  if(name==='corps')index.push(...inner);
  parts[name]=[from,index.length-from];
 }
 for(const [name,list]of Object.entries(lamps)){if(!list.length)throw Error(data.id+' : feu introuvable '+name);parts[name]=[index.length,list.length];index.push(...list);}
 if(data.vertices+extra.c.length>65535)throw Error('Trop de sommets');
 const join=(a,b,Type)=>b64(Type.from([...a,...b]));
 return {...data,vertices:data.vertices+extra.c.length,triangles:index.length/3,parts,position:join(m.position,extra.p,Int16Array),normal:join(m.normal,extra.n,Int8Array),color:join(m.color,extra.c,Uint8Array),...m.uv&&{uv:join(m.uv,extra.u,Uint16Array)},index:b64(Uint16Array.from(index))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const load=async f=>(await import(pathToFileURL(path.resolve(f)).href)).default,[,,file,old]=process.argv,head=fs.readFileSync(file,'utf8').split('\nexport default')[0],source=await load(file),had=source.triangles,data=isoler(source,old?await load(old):null);
 fs.writeFileSync(file,head+'\nexport default '+JSON.stringify(data)+';\n');
 console.log(data.id.padEnd(22),'vitres',source.parts.vitres[1]/3,'→',data.parts.vitres[1]/3,'gauche',data.parts.rougeGauche[1]/3,'droite',data.parts.rougeDroit[1]/3,'triangles',had,'→',data.triangles);
}
