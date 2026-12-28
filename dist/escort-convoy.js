const position=vehicle=>vehicle?.model?.position;

function routeDirection(vehicle){
 const at=position(vehicle),target=vehicle?.path?.[vehicle.segment||1];
 if(!at||!target)return null;
 const dx=target[0]-at.x,dz=target[1]-at.z,length=Math.hypot(dx,dz);
 return length>.01?[dx/length,dz/length]:null;
}

export function escortSpacing(vli,vsav){
 const a=position(vli),b=position(vsav);
 if(!a||!b)return{distance:Infinity,ahead:0};
 const dx=a.x-b.x,dz=a.z-b.z,distance=Math.hypot(dx,dz);
 const direction=routeDirection(vsav)||[Math.sin(vsav.model.rotation.y),Math.cos(vsav.model.rotation.y)];
 return{distance,ahead:dx*direction[0]+dz*direction[1]};
}

// The VLI leads the medical convoy by roughly one vehicle length. It slows
// before reaching the holding distance, then stops until the VSAV closes up.
export function escortPace(vli,vsav){
 const {distance,ahead}=escortSpacing(vli,vsav);
 if(vli.escortAssembling&&distance>=11.5)return 0;
 if(ahead<=1)return 1;
 if(distance>=11.5)return 0;
 if(distance>=9)return .45;
 if(distance>=7.5)return .72;
 return 1;
}

export function escortTravelAllowance(vli,vsav){
 const {distance,ahead}=escortSpacing(vli,vsav);
 return ahead>1?Math.max(0,11.5-distance):Infinity;
}

export function escortDepartureReady(vli,vsav){
 const {distance,ahead}=escortSpacing(vli,vsav);
 return distance>=6.75&&distance<13&&ahead>=5.5;
}

// VSAV en tête, SMUR derrière : le VSAV lève le pied quand son escorte est retenue à un carrefour.
// Il ne s'arrête jamais tout à fait, pour ne pas bloquer le carrefour qu'elle attend, et repart si elle est loin.
export function followedPace(vsav,vli){
 const {distance,ahead}=escortSpacing(vli,vsav);
 if(ahead>1||distance<9.8||distance>60)return 1;
 if(distance<10.8)return .5;
 return distance<25?.12:.6;
}

// La voiture d'escorte rejoint-elle la route du VSAV devant lui, dans le même sens et sans grand détour ?
export function joinsAhead(joining,point,next,reach){
 if(pathLength(joining)>reach+45)return false;
 for(let i=joining.length-2;i>=0;i--){const x=point[0]-joining[i][0],z=point[1]-joining[i][1],d=Math.hypot(x,z);if(d<1)continue;const dx=next[0]-point[0],dz=next[1]-point[1];return x*dx+z*dz>=.3*d*Math.hypot(dx,dz);}
 return true;
}

export const pathLength=path=>path.reduce((n,p,i)=>i?n+Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1]):0,0);
// Où une voiture garée en `from` rejoint-elle la route du VSAV derrière lui ? Une quinzaine de mètres après l'endroit où il passe près d'elle.
export function followPoint(path,segment,from,after=14,search=120){
 let near=-1,best=Infinity,length=0;
 for(let i=Math.max(1,segment);i<path.length&&length<search;i++){length+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);const d=Math.hypot(path[i][0]-from[0],path[i][1]-from[1]);if(d<best){best=d;near=i;}}
 if(near<0||best>30)return -1;
 length=0;for(let i=near+1;i<path.length;i++){length+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);if(length>=after)return i;}
 return -1;
}
