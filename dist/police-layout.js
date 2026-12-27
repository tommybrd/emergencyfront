// Commissariat, poste de Police municipale et brigade de gendarmerie : emplacements, places et allées.
// Repère local : façade et entrée vers +z (la rue), parking à droite du bâtiment.
export const POLICE_POSTS={
 PN:{label:'Commissariat',at:'Au commissariat',titre:'COMMISSARIAT · POLICE NATIONALE',toit:'POLICE',x:187,z:51,yaw:Math.PI,L:56,P:24,b:{l:24,p:9.5,n:3,x:-14,mur:'#e6e6df',bande:'#1f3f72',encre:'#f2f4f6'},autos:[['PN',4],['PN',8],['PN',12],['BAC',18.5],['BAC',22.5]],auvent:[20.5,9]},
 PM:{label:'Poste de Police municipale',at:'Au poste',titre:'POLICE MUNICIPALE',toit:'POLICE',x:-20,z:-56,yaw:Math.PI/2,L:28,P:26,b:{l:14,p:8.5,n:2,x:-5.5,mur:'#efe9dc',bande:'#1f4f9c',encre:'#ffffff',filet:'#e2c12d'},autos:[['PM',6],['PM',10]]},
 GN:{label:'Brigade de gendarmerie',at:'À la brigade',titre:'GENDARMERIE NATIONALE',toit:'GENDARMERIE',x:385,z:-178,yaw:-Math.PI/2,L:42,P:28,b:{l:20,p:9.5,n:2,x:-9.5,mur:'#e9e2d2',bande:'#23407a',encre:'#f2f4f6'},autos:[['GN',5],['GN',9],['GN',13]],auvent:[11,8.4]}
};
export const postOfForce=force=>force==='BAC'?'PN':force;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
for(const S of Object.values(POLICE_POSTS)){
 const {L,P,b}=S;S.px=b.x+b.l/2+1.2;S.pw=L/2-S.px-.4;S.gx=S.px+S.pw*.32;S.z0=P/2;S.zp=4.2-P/2;S.bz=b.p/2+2.2-P/2;S.f=S.bz+b.p/2;
}
export const toWorld=(S,x,z)=>[S.x+x*Math.cos(S.yaw)+z*Math.sin(S.yaw),S.z-x*Math.sin(S.yaw)+z*Math.cos(S.yaw)];
export const toLocal=(S,x,z)=>[(x-S.x)*Math.cos(S.yaw)-(z-S.z)*Math.sin(S.yaw),(x-S.x)*Math.sin(S.yaw)+(z-S.z)*Math.cos(S.yaw)];
export const baySlot=(S,x)=>S.px-2.6+x;
export const policeGate=post=>{const S=POLICE_POSTS[post];return toWorld(S,S.gx,S.z0+2.5);};
// Une place par véhicule : `front` dégage la place, `turn` prépare la marche arrière du retour.
export const POLICE_BAYS=Object.entries(POLICE_POSTS).flatMap(([post,S])=>S.autos.map(([force,slot])=>{
 const x=baySlot(S,slot),side=x<S.gx?-1:1,lane=S.zp+7.8;
 return {post,force,point:toWorld(S,x,S.zp),yaw:S.yaw,front:toWorld(S,x,S.zp+6.5),gateIn:toWorld(S,S.gx,S.z0-2.5),gate:policeGate(post),swing:toWorld(S,x,lane),line:toWorld(S,x,S.zp+3.6),
  back:[toWorld(S,S.gx,S.z0-2.5),toWorld(S,S.gx,lane+3.4),toWorld(S,clamp(x+side*4.5,S.px+2.2,S.L/2-2.2),lane)]};
}));
export function policeYard(x,z,margin=0){
 for(const [post,S]of Object.entries(POLICE_POSTS)){const [a,b]=toLocal(S,x,z);if(Math.abs(a)<S.L/2+margin&&Math.abs(b)<S.P/2+margin)return post;}
 return null;
}
// Terrain et bateau d'accès : ni arbre, ni jardinière.
export function policeGround(x,z,clear=0){
 if(policeYard(x,z,clear))return true;
 return Object.values(POLICE_POSTS).some(S=>{const [a,b]=toLocal(S,x,z);return Math.abs(a-S.gx)<4+clear&&b>0&&b<S.P/2+5;});
}
// Emprise du bâtiment, sur les axes de la ville : les trois terrains sont orientés par quarts de tour.
export function policeBuilding(post){
 const S=POLICE_POSTS[post],[x,z]=toWorld(S,S.b.x,S.bz),turned=Math.abs(Math.sin(S.yaw))>.5,w=turned?S.b.p:S.b.l,d=turned?S.b.l:S.b.p;
 return {x,z,w,d,levels:S.b.n,style:'police',post,points:[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2],[x-w/2,z-d/2]]};
}
export function policeView(post){const S=POLICE_POSTS[post],[x,z]=toWorld(S,3,0),[cx,cz]=toWorld(S,S.L*.3+3,S.P/2+S.L*.62);return [[x,0,z],[cx,12+S.L*.45,cz]];}
