// Coupe nette d'un triangle par un plan perpendiculaire à un axe : [côté inférieur, côté supérieur].
export function cut(t,axis,at){
 const v=[0,3,6].map(i=>t.p.slice(i,i+3)),low=[],high=[];
 for(let i=0;i<3;i++){const a=v[i],b=v[(i+1)%3],da=a[axis]-at,db=b[axis]-at;if(da<=0)low.push(a);if(da>=0)high.push(a);if(da*db<0){const k=da/(da-db),m=a.map((c,j)=>c+(b[j]-c)*k);m[axis]=at;low.push(m);high.push(m);}}
 const fan=l=>{const out=[];for(let i=1;i<l.length-1;i++){const p=[...l[0],...l[i],...l[i+1]],e=[0,1,2].map(j=>p[3+j]-p[j]),f=[0,1,2].map(j=>p[6+j]-p[j]),n=Math.hypot(e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]);if(n>1e-9)out.push({...t,p});}return out;};
 return [fan(low),fan(high)];
}
// Répartit une liste selon des plans successifs ; chaque triangle finit entier dans une seule tranche.
export function slices(list,axis,planes){const out=[];let rest=list;for(const at of planes){const next=[],here=[];for(const t of rest){const [a,b]=cut(t,axis,at);here.push(...a);next.push(...b);}out.push(here);rest=next;}return [...out,rest];}
export const center=(t,i)=>(t.p[i]+t.p[i+3]+t.p[i+6])/3;
