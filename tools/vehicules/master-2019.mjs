// node tools/vehicules/master-2019.mjs : écrit dist/vehicules/vsav-master-2019.js
// Carrosserie du Master déjà converti (vsav-master.js) ; face avant, pare-chocs, feux et marquages dessinés pour Valmont.
import fs from 'node:fs';import {fileURLToPath} from 'node:url';
import base from '../../dist/vehicules/vsav-master.js';
import {pack} from './exporter.mjs';import {center as mid,slices} from './decoupe.mjs';
const RED='#cf292d',YELLOW='#ffbf00',HOOD='#f2dc1e',BUMPER='#25282a',DARK='#0d0f10',CHROME='#dfe5e8',WHITE='#ffffff';
// Les cotes de ce fichier partent du sol du jeu, 10 cm sous l'origine du modèle.
const LIFT=.1;
const raw=(t,A)=>{const b=Buffer.from(t,'base64');return new A(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const pos=raw(base.position,Int16Array),col=raw(base.color,Uint8Array),idx=raw(base.index,Uint16Array);
const read=name=>{const [s,n]=base.parts[name],out=[];for(let i=s;i<s+n;i+=3){const p=[];for(let k=0;k<3;k++)for(let a=0;a<3;a++)p.push(pos[idx[i+k]*3+a]/base.scale+(a===1?LIFT:0));out.push({p,paint:base.palette[col[idx[i]]]});}return out;};
const tint=(list,paint)=>list.map(t=>({...t,paint}));
const light=t=>[1,3,5].every(i=>parseInt(t.paint.slice(i,i+2),16)>150);
// Coupe par un plan quelconque f(x,y,z)=0 : [côté positif, côté négatif].
function split(list,f){const a=[],b=[];for(const t of list){const v=[0,3,6].map(i=>t.p.slice(i,i+3)),d=v.map(f);if(d.every(x=>x>=0)){a.push(t);continue;}if(d.every(x=>x<=0)){b.push(t);continue;}
 const P=[],N=[];v.forEach((p,i)=>{const j=(i+1)%3;(d[i]>=0?P:N).push(p);if(d[i]*d[j]<0){const s=d[i]/(d[i]-d[j]),m=p.map((c,k)=>c+(v[j][k]-c)*s);P.push(m);N.push(m);}});
 for(const [q,o]of[[P,a],[N,b]])for(let i=1;i+1<q.length;i++)o.push({...t,p:[...q[0],...q[i],...q[i+1]]});}return [a,b];}

// 1. Carrosserie : aile rouge, pare-chocs noirs, toit rouge ; ancien losange et anciens chevrons retirés.
const logo=t=>Math.abs(mid(t,0))<.17&&mid(t,1)>.95&&mid(t,1)<1.25&&mid(t,2)>2.9;
const marks=read('marquage'),hoodMark=t=>mid(t,2)>1.9&&mid(t,1)>1.05&&Math.abs(mid(t,0))<.99&&Math.max(t.p[0],t.p[3],t.p[6])-Math.min(t.p[0],t.p[3],t.p[6])>.004;
const shell=[...read('corps'),...read('phareGauche'),...read('phareDroit'),...tint(marks.filter(hoodMark),WHITE)].filter(t=>!logo(t));
const nose=[],rest=[];for(const t of shell)(mid(t,2)>1.75&&(light(t)||mid(t,2)>2.55)&&mid(t,1)<1.42?nose:rest).push(t);
const [upper,lower]=split(nose,([,y,z])=>y-(.93-(2.75-z)*.24));
const front=[...upper.map(t=>mid(t,1)>1.3&&!light(t)&&parseInt(t.paint.slice(1,3),16)<60?t:{...t,paint:RED}),...tint(lower,BUMPER)];
const body=[...rest.map(t=>light(t)&&mid(t,1)>2.05&&mid(t,2)>.2?{...t,paint:RED}:light(t)&&t.paint!=='#aeb4b4'&&mid(t,1)<1&&mid(t,2)<-1.9?{...t,paint:BUMPER}:t)];

// 2. Relief de la face avant : profondeur z(x,y).
const NX=132,NY=80,X0=-1.03,X1=1.03,Y0=.36,Y1=1.46,id=(i,j)=>j*(NX+1)+i,gx=i=>X0+(X1-X0)*i/NX,gy=j=>Y0+(Y1-Y0)*j/NY;
function heights(list){const h=new Float32Array((NX+1)*(NY+1)).fill(-9);for(const {p}of list){const [ax,ay,az,bx,by,bz,cx,cy,cz]=p,det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(det)<1e-9)continue;
 for(let j=Math.max(0,Math.ceil((Math.min(ay,by,cy)-Y0)/(Y1-Y0)*NY));j<=NY&&gy(j)<=Math.max(ay,by,cy);j++)for(let i=Math.max(0,Math.ceil((Math.min(ax,bx,cx)-X0)/(X1-X0)*NX));i<=NX&&gx(i)<=Math.max(ax,bx,cx);i++){const x=gx(i),y=gy(j),u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det,w=1-u-v;if(u<-1e-4||v<-1e-4||w<-1e-4)continue;h[id(i,j)]=Math.max(h[id(i,j)],u*az+v*bz+w*cz);}}return h;}
const plate=t=>mid(t,1)<.65&&mid(t,1)>.38&&Math.abs(mid(t,0))<.32,h=heights(front.filter(t=>!plate(t)));
// Bord du capot, au-dessus du losange : l'ancien logement est effacé, la courbe voisine prolongée.
const inHood=(x,y)=>Math.abs(x)<.36&&y>1.09&&y<1.34;
for(let j=0;j<=NY;j++){const y=gy(j);if(y<=1.09||y>=1.34)continue;let n=0,sx=0,sz=0,sxx=0,sxz=0;for(let i=0;i<=NX;i++){const x=Math.abs(gx(i)),z=h[id(i,j)];if(x<.38||x>.62||z<0)continue;n++;sx+=x*x;sz+=z;sxx+=x**4;sxz+=x*x*z;}const b=(n*sxz-sx*sz)/(n*sxx-sx*sx),a=(sz-b*sx)/n;for(let i=0;i<=NX;i++)if(Math.abs(gx(i))<.38)h[id(i,j)]=a+b*gx(i)**2;}
for(let pass=0;pass<60;pass++)for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)if(h[id(i,j)]<0){let s=0,n=0;for(const [a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<=NX&&y<=NY&&h[id(x,y)]>0){s+=h[id(x,y)];n++;}}if(n)h[id(i,j)]=s/n;}
const solid=h.slice();for(let pass=0;pass<5;pass++){const o=h.slice();for(let j=1;j<NY;j++)for(let i=1;i<NX;i++)if(Math.abs(gx(i))<=.93)h[id(i,j)]=Math.max(solid[id(i,j)],(o[id(i-1,j)]+o[id(i+1,j)]+o[id(i,j-1)]+o[id(i,j+1)]+o[id(i,j)])/5);}
for(let pass=0;pass<6;pass++){const o=h.slice();for(let j=1;j<NY;j++)for(let i=1;i<NX;i++)if(gy(j)>1.1){const w=Math.max(0,Math.min(1,(.88-Math.abs(gx(i)))/.08,(1.305-gy(j))/.05));h[id(i,j)]=o[id(i,j)]*(1-w)+w*(o[id(i-1,j)]+o[id(i+1,j)]+o[id(i,j-1)]+o[id(i,j+1)]+4*o[id(i,j)])/8;}}
const z=(x,y)=>{const u=Math.min(NX-.001,Math.max(0,(x-X0)/(X1-X0)*NX)),v=Math.min(NY-.001,Math.max(0,(y-Y0)/(Y1-Y0)*NY)),i=u|0,j=v|0,a=u-i,b=v-j;return(h[id(i,j)]*(1-a)+h[id(i+1,j)]*a)*(1-b)+(h[id(i,j+1)]*(1-a)+h[id(i+1,j+1)]*a)*b;};
// Bande avant du capot : l'ancienne tôle, pleine de raccords, est retirée puis remplacée par une surface continue.
const BAND={x:.9,y0:1.1,y1:1.32};
{const [a,b]=split(front,([x])=>x+BAND.x),[c,d]=split(a,([x])=>BAND.x-x),[e,f]=split(c,([,y])=>y-BAND.y0),[g,k]=split(e,([,y])=>BAND.y1-y);front.splice(0,front.length,...b,...d,...f,...k,...g.filter(t=>mid(t,2)<z(mid(t,0),mid(t,1))-.07));}

// 3. Pièces posées sur ce relief. Un polygone convexe est découpé finement puis plaqué.
const parts=new Map(),put=(name,list)=>parts.set(name,[...(parts.get(name)||[]),...list]);
const cuts=(a,b,s)=>{const o=[];for(let v=Math.ceil(a/s)*s;v<b;v+=s)o.push(v);return o;};
function sheet(pts,paint,off,step=.05){
 let area=0;pts.forEach(([x,y],i)=>{const [u,v]=pts[(i+1)%pts.length];area+=x*v-u*y;});const q=area<0?[...pts].reverse():pts,list=[];
 for(let i=1;i+1<q.length;i++)list.push({p:[q[0],q[i],q[i+1]].flatMap(([x,y])=>[x,y,0]),paint});
 const xs=q.map(p=>p[0]),ys=q.map(p=>p[1]);
 return slices(list,0,cuts(Math.min(...xs),Math.max(...xs),step)).flatMap(l=>slices(l,1,cuts(Math.min(...ys),Math.max(...ys),step)).flat()).map(t=>({...t,p:t.p.map((v,i)=>i%3===2?z(t.p[i-2],t.p[i-1])+off:v)}));
}
const both=(pts,paint,off,step)=>[1,-1].flatMap(s=>sheet(pts.map(([x,y])=>[x*s,y]),paint,off,step));
const arc=x=>{const t=(x+.93)/1.86;return 1.215+2*t*(1-t)*.145;};
// Capot : bande de chevrons pleine largeur.
put('corps',sheet([[-.905,1.1],[.905,1.1],[.905,1.325],[-.905,1.325]],RED,.0005,.05));
for(const s of[1,-1])for(let i=0;i<5;i++){const a=.05+i*.17,at=(e,y)=>e+(1.36-y)/.24*.13,top=e=>{let y=1.3;for(let k=0;k<20;k++)y=arc(Math.min(.9,at(e,y)));return [Math.min(.9,at(e,y)),y];},above=x=>x<.8?1.10+(x-.585)*.233:1.15+(x-.8)*.167,foot=e=>{let y=1.13;for(let k=0;k<20;k++)y=Math.max(1.13,above(at(e,y))+.018);return [Math.min(.9,at(e,y)),y];},l=top(a),r=top(a+.085);
 put('marquage',tint(sheet([l,r,foot(a+.085),foot(a)].map(([x,y])=>[x*s,y]),HOOD,i<4?.004:.007,i<4?.05:.0125),HOOD));}
// Calandre : fond noir, maille, barrettes et jonc chromés.
put('corps',both([[.5,1.13],[.66,1.125],[.70,.95],[.5,.93]],'#15181a',.006));
const grille=[[0,1.128],[.6,1.128],[.565,1.0],[.5,.78],[.43,.70],[0,.685]];put('corps',both(grille,DARK,.009));
const edge=y=>y>1?.565+(y-1)*.27:y>.78?.5+(y-.78)*.295:.43+(y-.7)*.875;
for(let y=.715;y<1.12;y+=.03){const w=edge(y)-.012;put('corps',both([[0,y],[w,y],[w,y+.004],[0,y+.004]],'#2d3234',.012,.1));}
for(let x=.045;x<.56;x+=.045){const low=x<.43?.70:x<.5?.70+(x-.43)*1.14:.78+(x-.5)*3.4;if(low<1.1)put('corps',both([[x-.002,low],[x+.002,low],[x+.002,1.125],[x-.002,1.125]],'#2d3234',.012,.1));}
const V=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
function tube(points,r,paint,off=.018,sides=5,step=.05){
 const path=[];points.forEach(([x,y,o=off],i)=>{if(!i){path.push([x,y,o]);return;}const [a,b,c=off]=points[i-1],n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/step));for(let k=1;k<=n;k++)path.push([a+(x-a)*k/n,b+(y-b)*k/n,c+(o-c)*k/n]);});
 const line=path.map(([x,y,o])=>[x,y,z(x,y)+o]),rings=line.map((p,i)=>{const d=unit(V(line[Math.min(i+1,line.length-1)],line[Math.max(i-1,0)],-1)),n=unit(cross(d,[0,0,1])),b=cross(d,n);return Array.from({length:sides},(_,k)=>{const a=k/sides*Math.PI*2;return V(V(p,n,Math.cos(a)*r),b,Math.sin(a)*r);});}),out=[],tri=(a,b,c)=>out.push({p:[...a,...b,...c],paint});
 for(let i=0;i+1<rings.length;i++)for(let k=0;k<sides;k++){const l=(k+1)%sides,A=rings[i],B=rings[i+1];tri(A[k],A[l],B[l]);tri(A[k],B[l],B[k]);}
 for(const [ring,flip]of[[rings[0],1],[rings.at(-1),0]])for(let k=1;k+1<sides;k++)flip?tri(ring[0],ring[k+1],ring[k]):tri(ring[0],ring[k],ring[k+1]);return out;}
for(const [y,w]of[[1.035,.555],[.945,.53],[.855,.50],[.77,.465]])for(const s of y>1?[1,-1]:[0])put('corps',tube(s?[[.17*s,y],[w*s,y]]:[[-w,y],[w,y]],.0095,CHROME));
const jonc=[[.655,.955],[.585,.94],[.545,.86],[.505,.755],[.43,.69]].map(q=>[...q,.03]);put('corps',tube([...jonc.map(([x,...q])=>[-x,...q]),[-.2,.68,.055],[0,.678,.06],[.2,.68,.055],...[...jonc].reverse()],.012,CHROME));
// Phares : bloc effilé, deux optiques, signature lumineuse.
const lamp=[[.585,1.10],[.80,1.15],[1.01,1.185],[1.02,1.07],[.985,.97],[.80,.925],[.675,.945]];
put('corps',both(lamp,'#15191b',.012,.04));put('corps',both([[.665,1.075],[.82,1.095],[.955,1.095],[.945,.985],[.80,.96],[.69,.985]],'#59636a',.016,.04));
for(const [s,name]of[[1,'phareGauche'],[-1,'phareDroit']]){
 for(const q of[[[.70,1.06],[.80,1.075],[.79,.975],[.715,.99]],[[.83,1.075],[.935,1.075],[.925,1.0],[.82,.985]]])put(name,sheet(q.map(([x,y])=>[x*s,y]),'#cfd8dd',.021,.04));
 put('corps',tube([[.97*s,1.15,.04],[.88*s,1.137,.035],[.80*s,1.122,.03],[.625*s,1.088],[.655*s,1.02],[.69*s,.965]],.0085,WHITE));put('corps',tube([[.985*s,.965,.03],[.80*s,.937],[.67*s,.962]],.006,CHROME));
}
// Bas de pare-chocs : prise d'air, logements latéraux, antibrouillards, nervure.
const disc=(x,y,r)=>Array.from({length:14},(_,i)=>[x+Math.cos(i/7*Math.PI)*r,y+Math.sin(i/7*Math.PI)*r]);
put('corps',both([[0,.545],[.50,.545],[.43,.42],[0,.415]],'#0b0d0e',.006));put('corps',both([[.62,.70],[.93,.74],[.95,.60],[.72,.585]],'#121415',.006));
put('corps',both(disc(.80,.50,.046),'#0b0d0e',.016));put('corps',both(disc(.80,.50,.032),'#d5dde0',.022));put('corps',both([[.5,.567],[.95,.567],[.95,.562],[.5,.562]],'#3a3f41',.006));

// 4. Volumes simples : prismes et cylindres.
function prism(shape,z0,z1,paint,hole){const out=[],tri=(a,b,c)=>out.push({p:[...a,...b,...c],paint}),n=shape.length,at=(p,d)=>[p[0],p[1],d];
 for(let i=0;i<n;i++){const j=(i+1)%n;tri(at(shape[i],z0),at(shape[j],z0),at(shape[j],z1));tri(at(shape[i],z0),at(shape[j],z1),at(shape[i],z1));if(hole){tri(at(shape[i],z1),at(shape[j],z1),at(hole[j],z1));tri(at(shape[i],z1),at(hole[j],z1),at(hole[i],z1));tri(at(hole[j],z0),at(hole[i],z0),at(hole[i],z1));tri(at(hole[j],z0),at(hole[i],z1),at(hole[j],z1));}}
 if(!hole)for(let i=1;i+1<n;i++){tri(at(shape[0],z1),at(shape[i],z1),at(shape[i+1],z1));tri(at(shape[0],z0),at(shape[i+1],z0),at(shape[i],z0));}return out;}
const rect=(x,y,w,ht)=>[[x-w/2,y-ht/2],[x+w/2,y-ht/2],[x+w/2,y+ht/2],[x-w/2,y+ht/2]],box=(x,y,d,w,ht,l,paint)=>prism(rect(x,y,w,ht),d-l/2,d+l/2,paint);
const drum=(x,y,d,r0,r1,ht,paint,n=16)=>{const out=[],tri=(a,b,c)=>out.push({p:[...a,...b,...c],paint}),ring=(r,v)=>Array.from({length:n},(_,i)=>[x+Math.sin(i/n*Math.PI*2)*r,v,d+Math.cos(i/n*Math.PI*2)*r]),A=ring(r0,y-ht/2),B=ring(r1,y+ht/2);for(let i=0;i<n;i++){const j=(i+1)%n;tri(A[i],A[j],B[j]);tri(A[i],B[j],B[i]);tri([x,y+ht/2,d],B[i],B[j]);}return out;};
const dia=(w,ht)=>[[0,1.09-ht],[w,1.09],[0,1.09+ht],[-w,1.09]],zl=z(0,1.09);
put('corps',prism(dia(.16,.16),zl-.03,zl+.03,'#15181a'));put('corps',prism(dia(.09,.12),zl+.03,zl+.055,CHROME,dia(.043,.06)));
// Feux de calandre, orientés comme la face avant.
for(const [i,s]of[-1,1].entries()){const x=.33*s,y=1.083,turn=t=>({...t,p:t.p.map((v,k)=>k%3===2?v-(t.p[k-2]-x)*s*.12:v)}),zc=z(x,y)+.022;put('corps',box(x,y,zc,.15,.034,.03,'#11161a').map(turn));for(let k=0;k<6;k++)put('calandre'+i,box(x-.055+k*.022,y,zc+.017,.018,.02,.012,'#dbe9ff').map(turn));}
// Toit : deux gyroleds bas à l'avant ; à l'arrière, rampe orange et un gyroled à chaque bout.
for(const [i,s]of[-1,1].entries()){put('socleAvant',drum(.62*s,2.565,.72,.095,.085,.05,'#17191b'));put('feuAvant'+i,drum(.62*s,2.64,.72,.078,.068,.10,'#1856bd'));
 put('socleArriere',drum(.76*s,2.57,-2.43,.1,.1,.03,'#17191b'));put('socleArriere',box(.76*s,2.52,-2.43,.12,.09,.12,'#17191b'));put('feuArriere'+i,drum(.76*s,2.63,-2.43,.1,.085,.10,'#1856bd'));put('socleOrange',box(.5*s,2.52,-2.43,.1,.1,.12,'#17191b'));}
put('socleOrange',box(0,2.575,-2.43,1.28,.03,.2,'#17191b'));put('socleOrange',box(0,2.615,-2.43,1.24,.055,.14,'#17191b'));
for(let i=0;i<8;i++)put('orange'+i,box(-.5325+i*.152,2.615,-2.505,.142,.05,.03,'#e8850c'));

// 5. Inscriptions : supports plaqués sur la tôle, le texte est dessiné par le jeu.
const skin=[...body,...front];
function hit(o,d){let best=1/0;for(const {p}of skin){const a=p.slice(0,3),e=V(p.slice(3,6),a,-1),f=V(p.slice(6,9),a,-1),q=cross(d,f),k=e[0]*q[0]+e[1]*q[1]+e[2]*q[2];if(Math.abs(k)<1e-10)continue;const s=V(o,a,-1),u=(s[0]*q[0]+s[1]*q[1]+s[2]*q[2])/k;if(u<-1e-6||u>1+1e-6)continue;const r=cross(s,e),v=(d[0]*r[0]+d[1]*r[1]+d[2]*r[2])/k;if(v<-1e-6||u+v>1+1e-6)continue;const t=(f[0]*r[0]+f[1]*r[1]+f[2]*r[2])/k;if(t>0&&t<best)best=t;}return best;}
function panel(name,w,ht,at,dir,right,nx,ny){const pt=(i,j)=>{const o=V(V(V(at,right,(i/nx-.5)*w),[0,1,0],(j/ny-.5)*ht),dir,-3),t=hit(o,dir);if(t>5)throw Error('Inscription hors de la tôle : '+name);return V(o,dir,t-.008);};
 const P=[];for(let j=0;j<=ny;j++)P.push(Array.from({length:nx+1},(_,i)=>pt(i,j)));const out=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=P[j][i],b=P[j][i+1],c=P[j+1][i+1],d=P[j+1][i];out.push({p:[...a,...b,...c],paint:WHITE},{p:[...a,...c,...d],paint:WHITE});}put(name,out);}
panel('urgence',.95,.13,[0,2.33,0],[0,0,-1],[1,0,0],16,3);for(const [s,n]of[[1,'pompiersGauche'],[-1,'pompiersDroit']])panel(n,1.75,.12,[0,2.2,-1.05],[-s,0,0],[0,0,-s],12,2);

put('corps',[...body,...front]);put('marquage',marks.filter(t=>!hoodMark(t)));
for(const n of['porteGauche','porteGaucheMarquage','porteDroite','porteDroiteMarquage','roue0','roue1','roue2','roue3'])put(n,read(n));
for(const list of parts.values())for(const t of list)t.p=t.p.map((v,i)=>i%3===1?v-LIFT:v);
const data=pack(parts,t=>t.paint),out={id:'vsav-master-2019',size:base.size,wheels:base.wheels,...data},target=fileURLToPath(new URL('../../dist/vehicules/vsav-master-2019.js',import.meta.url));
fs.writeFileSync(target,`// Fichier généré par tools/vehicules/master-2019.mjs · auteur du modèle et licence : credits.html\nexport default ${JSON.stringify(out)};\n`);
console.log(`${out.id} : ${data.triangles} triangles, ${data.vertices} sommets, ${(fs.statSync(target).size/1024).toFixed(0)} Ko`);
