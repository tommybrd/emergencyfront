// Lecture et écriture minimales de fichiers GLB (glTF 2.0), sans dépendance.
const TYPES={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
const SIZE={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};
export function readGlb(file){
 const buf=new Uint8Array(file),view=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);
 if(buf.length<20||view.getUint32(0,true)!==0x46546c67)throw Error('Ce fichier n’est pas un GLB');
 if(view.getUint32(4,true)!==2)throw Error('Seul glTF 2.0 est pris en charge');
 let json=null,bin=null;
 for(let at=12;at+8<=buf.length;){const len=view.getUint32(at,true),kind=view.getUint32(at+4,true),data=buf.subarray(at+8,at+8+len);if(kind===0x4e4f534a)json=JSON.parse(new TextDecoder().decode(data));else if(kind===0x004e4942)bin??=data;at+=8+len;}
 if(!json)throw Error('GLB sans description');
 const needed=(json.extensionsRequired||[]).filter(x=>!['KHR_texture_transform','KHR_materials_unlit','KHR_materials_specular','KHR_materials_pbrSpecularGlossiness'].includes(x));
 if(needed.length)throw Error(`Extension GLB non prise en charge : ${needed.join(', ')}`);
 return {json,bin};
}
export function accessor({json,bin},index){
 const a=json.accessors[index],n=SIZE[a.type],Type=TYPES[a.componentType],out=new Float64Array(a.count*n);
 if(a.sparse)throw Error('Accesseur creux non pris en charge');
 if(a.bufferView===undefined)return {data:out,n,count:a.count};
 const v=json.bufferViews[a.bufferView];if(v.buffer)throw Error('Un seul bloc de données est pris en charge');
 const bytes=Type.BYTES_PER_ELEMENT,stride=v.byteStride||bytes*n,start=(v.byteOffset||0)+(a.byteOffset||0),dv=new DataView(bin.buffer,bin.byteOffset,bin.byteLength);
 const get={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5125:'getUint32',5126:'getFloat32'}[a.componentType],max={5120:127,5121:255,5122:32767,5123:65535}[a.componentType];
 for(let i=0;i<a.count;i++)for(let k=0;k<n;k++){const x=dv[get](start+i*stride+k*bytes,true);out[i*n+k]=a.normalized&&max?Math.max(-1,x/max):x;}
 return {data:out,n,count:a.count};
}
export function imageBytes({json,bin},index){const im=json.images[index];if(im.bufferView===undefined)return null;const v=json.bufferViews[im.bufferView];return {bytes:bin.slice(v.byteOffset||0,(v.byteOffset||0)+v.byteLength),mime:im.mimeType||'image/png',name:im.name||`image-${index}`};}
const mul=(a,b)=>{const r=Array(16).fill(0);for(let c=0;c<4;c++)for(let l=0;l<4;l++)for(let k=0;k<4;k++)r[c*4+l]+=a[k*4+l]*b[c*4+k];return r;};
const IDENTITY=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function local(n){
 if(n.matrix)return n.matrix;
 const [x,y,z,w]=n.rotation||[0,0,0,1],[a,b,c]=n.scale||[1,1,1],t=n.translation||[0,0,0];
 return [(1-2*(y*y+z*z))*a,2*(x*y+z*w)*a,2*(x*z-y*w)*a,0,2*(x*y-z*w)*b,(1-2*(x*x+z*z))*b,2*(y*z+x*w)*b,0,2*(x*z+y*w)*c,2*(y*z-x*w)*c,(1-2*(x*x+y*y))*c,0,...t,1];
}
// Tous les triangles de la scène, en repère monde : {p:[9], uv:[6]|null, mat, node}.
export function triangles(glb){
 const {json}=glb,out=[],skipped=[];
 const visit=(i,parent,path)=>{
  const n=json.nodes[i],m=mul(parent,local(n)),name=path+'/'+(n.name||i);
  if(n.mesh!==undefined)for(const prim of json.meshes[n.mesh].primitives){
   if((prim.mode??4)!==4){skipped.push(`${name} (mode ${prim.mode})`);continue;}
   const pos=accessor(glb,prim.attributes.POSITION),uv=prim.attributes.TEXCOORD_0===undefined?null:accessor(glb,prim.attributes.TEXCOORD_0),idx=prim.indices===undefined?null:accessor(glb,prim.indices).data,count=idx?idx.length:pos.count;
   for(let t=0;t+2<count;t+=3){const p=[],q=uv?[]:null;for(let k=0;k<3;k++){const v=idx?idx[t+k]:t+k,x=pos.data[v*3],y=pos.data[v*3+1],z=pos.data[v*3+2];p.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]);if(uv)q.push(uv.data[v*2],uv.data[v*2+1]);}out.push({p,uv:q,mat:prim.material??-1,node:name});}
  }
  for(const c of n.children||[])visit(c,m,name);
 };
 const scene=json.scenes?.[json.scene||0];for(const r of scene?.nodes||json.nodes.map((_,i)=>i))visit(r,IDENTITY,'');
 return {list:out,skipped};
}
export function writeGlb(meshes,materials){
 const chunks=[],views=[],accessors=[];let at=0;
 const push=(data,type)=>{const b=new Uint8Array(data.buffer,data.byteOffset,data.byteLength);chunks.push(b);views.push({buffer:0,byteOffset:at,byteLength:b.length});at+=b.length;accessors.push({bufferView:views.length-1,componentType:5126,count:data.length/3,type});return accessors.length-1;};
 const json={asset:{version:'2.0'},scene:0,scenes:[{nodes:meshes.map((_,i)=>i)}],nodes:meshes.map((m,i)=>({mesh:i,name:m.name})),meshes:meshes.map(m=>({primitives:[{attributes:{POSITION:push(m.positions,'VEC3')},material:m.mat}]})),materials,accessors,bufferViews:views,buffers:[{byteLength:at}]};
 let text=new TextEncoder().encode(JSON.stringify(json));const pad=(4-text.length%4)%4;const j=new Uint8Array(text.length+pad).fill(32);j.set(text);
 const out=new Uint8Array(12+8+j.length+8+at),dv=new DataView(out.buffer);dv.setUint32(0,0x46546c67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.length,true);dv.setUint32(12,j.length,true);dv.setUint32(16,0x4e4f534a,true);out.set(j,20);dv.setUint32(20+j.length,at,true);dv.setUint32(24+j.length,0x004e4942,true);let o=28+j.length;for(const c of chunks){out.set(c,o);o+=c.length;}return out;
}
