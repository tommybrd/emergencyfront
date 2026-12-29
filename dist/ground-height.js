import * as T from 'three';
// Hauteur du sol : les grandes dalles plates du décor (cours, garages, parvis, terrains) sont relevées une fois,
// puis rangées par carrés de 20 m. Sans cela, une personne placée à la hauteur zéro s'enfonce dedans.
const CELL=20,LOW=.05,HIGH=.45,SMALL=3;
export function createGroundHeight(world,roadHeight){
 const cells=new Map(),box=new T.Box3(),size=new T.Vector3(),matrix=new T.Matrix4(),scale=new T.Vector3(),turn=new T.Quaternion(),at=new T.Vector3(),up=new T.Vector3();
 const add=(geometry,m)=>{
  m.decompose(at,turn,scale);if(up.set(0,1,0).applyQuaternion(turn).y<.9999)return;
  const p=geometry.parameters,w=p.width*scale.x,d=p.depth*scale.z,top=at.y+p.height*scale.y/2;if(top<LOW||top>HIGH||w<SMALL||d<SMALL)return;
  const f=up.set(1,0,0).applyQuaternion(turn),slab={x:at.x,z:at.z,cos:f.x,sin:f.z,w:w/2,d:d/2,top};
  box.min.set(-w/2,0,-d/2);box.max.set(w/2,0,d/2);box.applyMatrix4(new T.Matrix4().compose(at,turn,size.set(1,1,1)));
  for(let i=Math.floor(box.min.x/CELL);i<=Math.floor(box.max.x/CELL);i++)for(let j=Math.floor(box.min.z/CELL);j<=Math.floor(box.max.z/CELL);j++){const key=i+','+j;if(!cells.has(key))cells.set(key,[]);cells.get(key).push(slab);}
 };
 world.updateMatrixWorld(true);
 world.traverseVisible(o=>{
  if(!o.isMesh||o.geometry?.type!=='BoxGeometry'||o.material.transparent)return;
  if(o.isInstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);add(o.geometry,matrix.premultiply(o.matrixWorld));}else add(o.geometry,o.matrixWorld);
 });
 return (x,z)=>{
  let height=roadHeight(x,z);
  for(const s of cells.get(Math.floor(x/CELL)+','+Math.floor(z/CELL))||[]){const dx=x-s.x,dz=z-s.z;if(s.top>height&&Math.abs(dx*s.cos+dz*s.sin)<=s.w&&Math.abs(dz*s.cos-dx*s.sin)<=s.d)height=s.top;}
  return height;
 };
}
