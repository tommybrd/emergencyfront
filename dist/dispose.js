// Une texture partagée sert encore à d'autres objets : elle n'est jamais libérée avec l'un d'eux.
export const freeMap=m=>{if(m?.map&&!m.map.userData?.shared)m.map.dispose();};
// Materials from the palette are shared by vehicles, crew and buildings.
export function disposeObject(root){
 if(!root)return;
 const geometries=new Set(),materials=new Set();
 root.traverse(o=>{if(o.userData?.person)o.userData.removed=true;for(const p of o.userData?.liveryParts||[])if(p.material&&!p.material.userData?.shared)materials.add(p.material);if(o.geometry&&!o.geometry.userData?.shared)geometries.add(o.geometry);for(const m of(Array.isArray(o.material)?o.material:[o.material]))if(m&&!m.userData?.shared)materials.add(m);});
 root.removeFromParent();
 for(const g of geometries)g.dispose();
 for(const m of materials){freeMap(m);m.dispose();}
}
