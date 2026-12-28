// Allège un modèle converti : retire tout ce qui ne se voit jamais du dehors (cabine avant, mécanique, tôles doublées).
// node tools/vehicules/alleger.mjs <modele.js> [sortie.js]
// Règle du convertisseur (28/12/2026) : les vitres sont opaques, aucun intérieur de cabine n'est modélisé.
// Seul reste visible ce qu'une porte ouvrante, une échelle ou un dévidoir découvre en se déplaçant.
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
// Pièces fixes et pleines : elles cachent ce qu'elles recouvrent. Les pièces mobiles ne cachent rien.
const SOLID=/^(corps|marquage|rideaux|vitres|cellule|socle|boitier|capot)/;
// Pièces où l'on retire des triangles.
const TRIM=/^(corps|marquage|rideaux|vitres|cellule|socle|boitier)/;
const STEP=.009,NEAR=.006,AZIMUTHS=40,HEIGHTS=[-3,2,8,16,27,40,58,76];
export function visible({position,index,scale,parts}){
 const tris=[];for(const [name,[start,count]]of Object.entries(parts))if(SOLID.test(name))for(let i=start;i<start+count;i+=3)tris.push(i);
 const P=Float32Array.from(position,v=>v/scale),hits=new Uint32Array(index.length/3),cover=new Uint32Array(index.length/3);
 const views=[[0,90]];for(const h of HEIGHTS)for(let a=0;a<AZIMUTHS;a++)views.push([(a+(h%2?.5:0))*360/AZIMUTHS,h]);
 for(const [az,el]of views){
  const a=az*Math.PI/180,e=el*Math.PI/180,d=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)],r=[Math.cos(a),0,-Math.sin(a)],u=[d[1]*r[2]-d[2]*r[1],d[2]*r[0]-d[0]*r[2],d[0]*r[1]-d[1]*r[0]];
  const n=P.length/3,X=new Float32Array(n),Y=new Float32Array(n),Z=new Float32Array(n);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];X[i]=(x*r[0]+z*r[2])/STEP;Y[i]=(x*u[0]+y*u[1]+z*u[2])/STEP;Z[i]=x*d[0]+y*d[1]+z*d[2];if(X[i]<x0)x0=X[i];if(X[i]>x1)x1=X[i];if(Y[i]<y0)y0=Y[i];if(Y[i]>y1)y1=Y[i];}
  const w=Math.ceil(x1-x0)+2,h=Math.ceil(y1-y0)+2,depth=new Float32Array(w*h).fill(-1e9);
  const raster=(t,put)=>{const A=index[t],B=index[t+1],C=index[t+2],ax=X[A]-x0,ay=Y[A]-y0,bx=X[B]-x0,by=Y[B]-y0,cx=X[C]-x0,cy=Y[C]-y0,area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);let any=false;
   if(Math.abs(area)>1e-4){const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),rr=Math.min(w-1,Math.floor(Math.max(ax,bx,cx))),b=Math.max(0,Math.ceil(Math.min(ay,by,cy))),tt=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
    for(let y=b;y<=tt;y++)for(let x=l;x<=rr;x++){const p=((bx-x)*(cy-y)-(cx-x)*(by-y))/area,q=((cx-x)*(ay-y)-(ax-x)*(cy-y))/area,s=1-p-q;if(p<0||q<0||s<0)continue;any=true;put(y*w+x,p*Z[A]+q*Z[B]+s*Z[C]);}}
   // Triangle plus petit qu'un point de la grille : on teste son centre.
   if(!any)put(Math.round((ay+by+cy)/3)*w+Math.round((ax+bx+cx)/3),(Z[A]+Z[B]+Z[C])/3);};
  for(const t of tris)raster(t,(k,z)=>{if(z>depth[k])depth[k]=z;});
  for(const t of tris)raster(t,(k,z)=>{cover[t/3]++;if(z>=depth[k]-NEAR)hits[t/3]++;});
 }
 return {hits,cover};
}
const bytes=(text,Type)=>{const b=Buffer.from(text,'base64');return new Type(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));},b64=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
export function alleger(data,{least=.004}={}){
 const position=bytes(data.position,Int16Array),normal=bytes(data.normal,Int8Array),color=bytes(data.color,Uint8Array),index=bytes(data.index,Uint16Array),uv=data.uv?bytes(data.uv,Uint16Array):null,{hits,cover}=visible({position,index,scale:data.scale,parts:data.parts});
 const map=new Map(),out={p:[],n:[],c:[],u:[],i:[]},parts={},report={};
 for(const [name,[start,count]]of Object.entries(data.parts)){
  const from=out.i.length;
  for(let t=start;t<start+count;t+=3){
   const k=t/3;if(TRIM.test(name)&&(hits[k]<2||hits[k]/cover[k]<least))continue;
   for(let j=0;j<3;j++){const v=index[t+j];if(!map.has(v)){map.set(v,map.size);for(let q=0;q<3;q++){out.p.push(position[v*3+q]);out.n.push(normal[v*3+q]);}out.c.push(color[v]);if(uv)out.u.push(uv[v*2],uv[v*2+1]);}out.i.push(map.get(v));}
  }
  // Une pièce entièrement cachée garde un triangle : le montage la cherche par son nom.
  if(out.i.length===from)for(let j=0;j<3;j++){const v=index[start+j];if(!map.has(v)){map.set(v,map.size);for(let q=0;q<3;q++){out.p.push(position[v*3+q]);out.n.push(normal[v*3+q]);}out.c.push(color[v]);if(uv)out.u.push(uv[v*2],uv[v*2+1]);}out.i.push(map.get(v));}
  parts[name]=[from,out.i.length-from];if(TRIM.test(name))report[name]=[count/3,parts[name][1]/3];
 }
 return {data:{...data,vertices:map.size,triangles:out.i.length/3,parts,position:b64(Int16Array.from(out.p)),normal:b64(Int8Array.from(out.n)),color:b64(Uint8Array.from(out.c)),...uv&&{uv:b64(Uint16Array.from(out.u))},index:b64(Uint16Array.from(out.i))},report};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const [,,file,to=file]=process.argv,head=fs.readFileSync(file,'utf8').split('\nexport default')[0],source=(await import(pathToFileURL(path.resolve(file)).href)).default,{data,report}=alleger(source);
 fs.writeFileSync(to,head+'\nexport default '+JSON.stringify(data)+';\n');
 console.log(data.id.padEnd(22),source.triangles,'→',data.triangles,'triangles,',Math.round(fs.statSync(to).size/1024),'Ko |',Object.entries(report).filter(([,[a,b]])=>a!==b).map(([k,[a,b]])=>`${k} ${a}→${b}`).join(', '));
}
