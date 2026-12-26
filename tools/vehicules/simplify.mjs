// Allègement par fusion d'arêtes (erreur quadrique) : les bords, les changements de matière et les images sont préservés.
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=a=>{const l=Math.hypot(...a);return l>1e-14?a.map(v=>v/l):null;};
const plane=(q,n,p,w)=>{const d=-dot(n,p),v=[...n,d];let i=0;for(let a=0;a<4;a++)for(let b=a;b<4;b++)q[i++]+=w*v[a]*v[b];};
const error=(q,[x,y,z])=>q[0]*x*x+2*q[1]*x*y+2*q[2]*x*z+2*q[3]*x+q[4]*y*y+2*q[5]*y*z+2*q[6]*y+q[7]*z*z+2*q[8]*z+q[9];
// limit : écart maximal toléré, en mètres.
export function simplify(tris,limit,locked=()=>false){
 const verts=[],ids=new Map(),key=p=>p.map(v=>Math.round(v*1e4)).join();
 const id=p=>{const k=key(p);if(!ids.has(k)){ids.set(k,verts.length);verts.push({p,q:Array(10).fill(0),t:new Set(),lock:false});}return ids.get(k);};
 const faces=tris.map(t=>({v:[id(t.p.slice(0,3)),id(t.p.slice(3,6)),id(t.p.slice(6,9))],src:t,dead:false})).filter(f=>new Set(f.v).size===3);
 const normal=f=>unit(cross(sub(verts[f.v[1]].p,verts[f.v[0]].p),sub(verts[f.v[2]].p,verts[f.v[0]].p))),edges=new Map();
 faces.forEach((f,i)=>{const n=normal(f),fixed=locked(f.src);for(let k=0;k<3;k++){const v=verts[f.v[k]];v.t.add(i);if(n)plane(v.q,n,v.p,1);if(fixed)v.lock=true;const a=f.v[k],b=f.v[(k+1)%3],e=a<b?`${a},${b}`:`${b},${a}`;if(!edges.has(e))edges.set(e,[]);edges.get(e).push(i);}});
 for(const [e,l]of edges)if(l.length!==2||faces[l[0]].src.mat!==faces[l[1]].src.mat){const [a,b]=e.split(',').map(Number),d=unit(sub(verts[b].p,verts[a].p));for(const i of l){const n=normal(faces[i]),m=n&&d&&unit(cross(n,d));if(m)for(const v of[a,b])plane(verts[v].q,m,verts[v].p,4);}}
 const max=limit*limit;let changed=true;
 for(let pass=0;changed&&pass<40;pass++){changed=false;
  const candidates=[];for(const f of faces)if(!f.dead)for(let k=0;k<3;k++)for(const [a,b]of[[f.v[k],f.v[(k+1)%3]],[f.v[(k+1)%3],f.v[k]]]){if(verts[a].lock)continue;const c=error(verts[a].q,verts[b].p);if(c<=max)candidates.push([c+1e-9*Math.hypot(...sub(verts[a].p,verts[b].p)),a,b]);}
  candidates.sort((x,y)=>x[0]-y[0]);const used=new Set();
  for(const [,a,b]of candidates){
   if(used.has(a)||used.has(b))continue;let ok=true;const around=[...verts[a].t].filter(i=>!faces[i].dead);
   for(const i of around){const f=faces[i];if(f.v.includes(b))continue;const n=normal(f),was=f.v;f.v=was.map(v=>v===a?b:v);const m=normal(f);f.v=was;if(!m||n&&dot(n,m)<.6){ok=false;break;}}
   if(!ok)continue;
   for(const i of around){const f=faces[i];for(const v of f.v)used.add(v);if(f.v.includes(b)){f.dead=true;continue;}f.v=f.v.map(v=>v===a?b:v);verts[b].t.add(i);}
   for(let i=0;i<10;i++)verts[b].q[i]+=verts[a].q[i];verts[a].t.clear();changed=true;
  }
 }
 return faces.filter(f=>!f.dead).map(f=>({...f.src,p:f.v.flatMap(v=>verts[v].p)}));
}
