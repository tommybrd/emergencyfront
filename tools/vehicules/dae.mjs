// Lecture d'un fichier Collada (.dae) tel qu'exporté par SketchUp / 3D Warehouse, sans dépendance.
const text=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
export function parseXml(source){
 const root={tag:'',attr:{},kids:[],text:''},stack=[root],re=/<!--[\s\S]*?-->|<!\[CDATA\[([\s\S]*?)\]\]>|<[?!][^>]*>|<\/([^\s>]+)\s*>|<([^\s/>]+)((?:\s+[^\s=>/]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
 for(let m;(m=re.exec(source));){const top=stack[stack.length-1];
  if(m[1]!==undefined)top.text+=m[1];
  else if(m[2]){if(top.tag!==m[2])throw Error(`Collada mal formé : </${m[2]}> inattendu`);stack.pop();}
  else if(m[3]){const attr={};for(const a of m[4].matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))attr[a[1]]=text(a[2]??a[3]);const n={tag:m[3],attr,kids:[],text:''};top.kids.push(n);if(!m[5])stack.push(n);}
  else if(m[6])top.text+=text(m[6]);
 }
 if(stack.length!==1)throw Error('Collada incomplet');return root;
}
const kids=(n,tag)=>n?.kids.filter(k=>k.tag===tag)||[],kid=(n,tag)=>n?.kids.find(k=>k.tag===tag),deep=(n,tag)=>{for(const k of n?.kids||[]){if(k.tag===tag)return k;const d=deep(k,tag);if(d)return d;}return null;};
const numbers=n=>(n?.text.trim()||'').split(/\s+/).filter(Boolean).map(Number),ref=s=>decodeURIComponent((s||'').replace(/^#/,''));
// Matrices en lignes, comme dans Collada.
const mul=(a,b)=>Array.from({length:16},(_,i)=>{let v=0;for(let k=0;k<4;k++)v+=a[(i>>2)*4+k]*b[k*4+i%4];return v;}),ID=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function local(node){let m=ID;for(const k of node.kids){const v=numbers(k);
 if(k.tag==='matrix')m=mul(m,v);else if(k.tag==='translate')m=mul(m,[1,0,0,v[0],0,1,0,v[1],0,0,1,v[2],0,0,0,1]);else if(k.tag==='scale')m=mul(m,[v[0],0,0,0,0,v[1],0,0,0,0,v[2],0,0,0,0,1]);
 else if(k.tag==='rotate'){const l=Math.hypot(v[0],v[1],v[2])||1,[x,y,z]=v.map(q=>q/l),a=v[3]*Math.PI/180,c=Math.cos(a),s=Math.sin(a),t=1-c;m=mul(m,[t*x*x+c,t*x*y-s*z,t*x*z+s*y,0,t*x*y+s*z,t*y*y+c,t*y*z-s*x,0,t*x*z-s*y,t*y*z+s*x,t*z*z+c,0,0,0,0,1]);}}return m;}
// Même forme que readGlb + triangles : {json:{materials,textures,images}, list, skipped}.
export function readDae(source){
 const doc=kid(parseXml(source.replace(/^\uFEFF/,'')),'COLLADA');if(!doc)throw Error('Ce fichier n’est pas un Collada');
 const lib=(name,tag)=>new Map(kids(doc,name).flatMap(l=>kids(l,tag)).map(n=>[n.attr.id,n]));
 const geos=lib('library_geometries','geometry'),nodes=new Map(),effects=lib('library_effects','effect'),materials=lib('library_materials','material'),pics=lib('library_images','image');
 const index=n=>{if(n.tag==='node'&&n.attr.id)nodes.set(n.attr.id,n);n.kids.forEach(index);};kids(doc,'library_nodes').forEach(index);kids(doc,'library_visual_scenes').forEach(index);
 const json={materials:[],textures:[],images:[]},matIndex=new Map(),picIndex=new Map();
 for(const [id,n]of pics){picIndex.set(id,json.images.length);json.textures.push({source:json.images.length});json.images.push({name:id,uri:(deep(n,'init_from')?.kids[0]?.text||deep(n,'init_from')?.text||'').trim()});}
 for(const [id,n]of materials){
  const fx=effects.get(ref(kid(n,'instance_effect')?.attr.url)),profile=deep(fx,'profile_COMMON'),shade=['lambert','phong','blinn','constant'].map(t=>deep(profile,t)).find(Boolean),diffuse=kid(shade,'diffuse')||kid(shade,'emission'),color=numbers(kid(diffuse,'color')),tex=kid(diffuse,'texture')?.attr.texture;
  let image=null;if(tex){const params=new Map(kids(profile,'newparam').map(p=>[p.attr.sid,p])),sampler=params.get(tex),surface=params.get(deep(sampler,'source')?.text.trim());image=picIndex.get(ref(deep(surface,'init_from')?.text.trim()||deep(sampler,'instance_image')?.attr.url||tex))??null;}
  const tr=kid(shade,'transparent'),amount=numbers(kid(kid(shade,'transparency'),'float'))[0]??1,rgba=numbers(kid(tr,'color'));let alpha=1;if(tr&&rgba.length)alpha=tr.attr.opaque==='RGB_ZERO'?1-rgba[0]*amount:(rgba[3]??1)*amount;
  matIndex.set(id,json.materials.length);json.materials.push({name:n.attr.name||id,srgb:true,pbrMetallicRoughness:{baseColorFactor:[...(color.length?color.slice(0,3):[1,1,1]),alpha],...(image===null?{}:{baseColorTexture:{index:image}})}});
 }
 const asset=kid(doc,'asset'),unit=+(kid(asset,'unit')?.attr.meter||1),axis=kid(asset,'up_axis')?.text.trim()||'Y_UP';
 const base=mul([unit,0,0,0,0,unit,0,0,0,0,unit,0,0,0,0,1],axis==='Z_UP'?[1,0,0,0,0,0,1,0,0,-1,0,0,0,0,0,1]:axis==='X_UP'?[0,-1,0,0,1,0,0,0,0,0,1,0,0,0,0,1]:ID);
 const cache=new Map(),skipped=[],list=[];
 const shape=id=>{
  if(cache.has(id))return cache.get(id);const mesh=kid(geos.get(id),'mesh'),out=[];cache.set(id,out);if(!mesh)return out;
  const sources=new Map(kids(mesh,'source').map(s=>[s.attr.id,{data:numbers(kid(s,'float_array')),stride:+(deep(s,'accessor')?.attr.stride||3)}])),vertices=kid(mesh,'vertices');
  for(const prim of mesh.kids){
   if(!['triangles','polylist','polygons'].includes(prim.tag)){if(['lines','linestrips','trifans','tristrips'].includes(prim.tag))skipped.push(prim.tag);continue;}
   const inputs=kids(prim,'input').map(i=>({kind:i.attr.semantic,at:+(i.attr.offset||0),set:+(i.attr.set||0),src:ref(i.attr.source)})),step=Math.max(...inputs.map(i=>i.at))+1,vertex=inputs.find(i=>i.kind==='VERTEX'),pos=sources.get(ref(kids(vertices,'input').find(i=>i.attr.semantic==='POSITION')?.attr.source)),uvIn=inputs.filter(i=>i.kind==='TEXCOORD').sort((a,b)=>a.set-b.set)[0],shared=kids(vertices,'input').find(i=>i.attr.semantic==='TEXCOORD'),uv=uvIn?sources.get(uvIn.src):shared?sources.get(ref(shared.attr.source)):null,uvAt=uvIn?uvIn.at:vertex.at;
   const loops=[];if(prim.tag==='polygons')for(const p of kids(prim,'p'))loops.push(numbers(p));else{const p=numbers(kid(prim,'p')),counts=prim.tag==='polylist'?numbers(kid(prim,'vcount')):Array(p.length/step/3|0).fill(3);let at=0;for(const n of counts){loops.push(p.slice(at,at+n*step));at+=n*step;}}
   for(const loop of loops)for(let k=1;k+1<loop.length/step;k++){const p=[],q=uv?[]:null;for(const c of[0,k,k+1]){const v=loop[c*step+vertex.at]*pos.stride;p.push(pos.data[v],pos.data[v+1],pos.data[v+2]);if(uv){const u=loop[c*step+uvAt]*uv.stride;q.push(uv.data[u],1-uv.data[u+1]);}}out.push({p,uv:q,symbol:prim.attr.material});}
  }
  return out;
 };
 const visit=(n,parent,path,depth)=>{
  if(depth>64)throw Error('Collada récursif');const m=mul(parent,local(n)),name=`${path}/${n.attr.name||n.attr.id||'groupe'}`;
  for(const g of kids(n,'instance_geometry')){const bind=new Map();const tech=deep(g,'technique_common');for(const i of kids(tech,'instance_material'))bind.set(i.attr.symbol,matIndex.get(ref(i.attr.target)));
   for(const t of shape(ref(g.attr.url))){const p=[];for(let i=0;i<9;i+=3){const [x,y,z]=t.p.slice(i,i+3);p.push(m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]);}list.push({p,uv:t.uv,mat:bind.get(t.symbol)??matIndex.get(t.symbol)??-1,node:name});}}
  for(const i of kids(n,'instance_node')){const target=nodes.get(ref(i.attr.url));if(target)visit(target,m,name,depth+1);else skipped.push(`lien ${i.attr.url}`);}
  for(const c of kids(n,'node'))visit(c,m,name,depth+1);
 };
 const scenes=lib('library_visual_scenes','visual_scene'),scene=scenes.get(ref(deep(kid(doc,'scene'),'instance_visual_scene')?.attr.url))||[...scenes.values()][0];
 for(const n of kids(scene,'node'))visit(n,base,'',0);
 if(!list.length)throw Error('Aucune face lue dans ce Collada');return {json,list,skipped};
}
