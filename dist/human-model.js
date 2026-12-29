// Personnages du jeu : corps, visages et tenues modélisés, animés à la hanche et à l'épaule.
// Chaque membre est cuit en un seul maillage (couleur et brillance portées par les sommets), partagé entre les
// personnes qui portent la même tenue, en trois niveaux de détail choisis selon la distance à la caméra.
import * as T from 'three';
let Q=1;const q_=(n,m)=>Q===1?n:Math.max(m,Math.round(n*Q));
const mats=new Map(),mat=(c,r=.82,m=0,side=T.FrontSide)=>{const k=[c,r,m,side].join();if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,side}));return mats.get(k);};
const cloth=(c,r=.88)=>{const k='tissu'+c+r;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:r,vertexColors:true}));return mats.get(k);};
const add=(p,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o;};
const ball=(p,rx,ry,rz,m,x,y,z,s=16)=>{s=q_(s,6);const o=add(p,new T.SphereGeometry(1,s,Math.round(s*.7)),m,x,y,z);o.scale.set(rx,ry,rz);return o;};
const bx=(p,w,h,d,m,x,y,z,r=.2)=>{const e=Math.min(w,h,d)*r,sh=new T.Shape(),a=w/2-e,b=h/2-e;sh.moveTo(-a,-h/2);sh.lineTo(a,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-b);sh.lineTo(w/2,b);sh.quadraticCurveTo(w/2,h/2,a,h/2);sh.lineTo(-a,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,b);sh.lineTo(-w/2,-b);sh.quadraticCurveTo(-w/2,-h/2,-a,-h/2);const g=new T.ExtrudeGeometry(sh,{depth:Math.max(.001,d-2*e*.6),bevelEnabled:true,bevelSize:e*.5,bevelThickness:e*.6,bevelSegments:1,curveSegments:2});g.translate(0,0,-(d-2*e*.6)/2);return add(p,g,m,x,y,z);};
const S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},G=(x,s)=>Math.exp(-x*x/(s*s));
// Interpolation douce des profils [y, demi-largeur, demi-profondeur, x, z].
const smooth=(R,y)=>{let i=1;while(i<R.length-1&&y>R[i][0])i++;const a=R[i-1],b=R[i],p=R[i-2]||a,n=R[i+1]||b,t=Math.min(1,Math.max(0,(y-a[0])/(b[0]-a[0])));const h=b[0]-a[0];return [y,...[1,2,3,4].map(k=>{const A=a[k]||0,B=b[k]||0,m0=((B-(p[k]||0))/((b[0]-p[0])||1))*h,m1=(((n[k]||0)-A)/((n[0]-a[0])||1))*h;return (2*t**3-3*t*t+1)*A+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*B+(t**3-t*t)*m1;})];};
const ring=(r,a,pow)=>{const c=Math.cos(a),s=Math.sin(a),e=2/pow;return [r[3]+Math.sign(c)*Math.abs(c)**e*r[1],r[0],r[4]+Math.sign(s)*Math.abs(s)**e*r[2]];};
// Tissu : tube galbé + plis en relief, creux légèrement assombris.
function sleeve(R,{seg=22,rows=26,pow=2.3,fold=null,cap=3,out=0,y0=R[0][0],y1=R.at(-1)[0]}={}){seg=q_(seg,8);rows=q_(rows,Math.min(rows,3));if(out&&Q<.5)out+=.0025;
 const P=[],C=[],I=[];for(let j=0;j<=rows;j++){const y=y0+(y1-y0)*j/rows,r=smooth(R,y);for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,f=fold?fold(y,a):0,q=[r[0],r[1]+f+out,r[2]+f+out,r[3],r[4]],p=ring(q,a,pow);P.push(...p);const s=Math.min(1.08,Math.max(.62,1+f*55));C.push(s,s,s);}}
 for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){const a=j*seg+i,b=j*seg+(i+1)%seg,c=a+seg,d=b+seg;I.push(a,c,b,b,c,d);}
 for(const [bit,j]of[[1,0],[2,rows]])if(cap&bit){const n=P.length/3,r=smooth(R,j?y1:y0);P.push(r[3],r[0],r[4]);C.push(.7,.7,.7);for(let i=0;i<seg;i++){const a=j*seg+i,b=j*seg+(i+1)%seg;j?I.push(a,n,b):I.push(a,b,n);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}
const band=(p,R,y,h,m,o={})=>add(p,sleeve(R,{seg:28,rows:3,cap:0,y0:y-h/2,y1:y+h/2,out:.004,...o}),typeof m==='string'?cloth(m,.6):m);
const canvas=(w,h,f,s=1)=>{const c=document.createElement('canvas');c.width=w*s;c.height=h*s;const x=c.getContext('2d');if(x?.createRadialGradient){x.scale(s,s);f(x,w,h);}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;};
const label=(p,t,w,h,x,y,z,back,fg='#fff')=>{const m=new T.MeshStandardMaterial({map:canvas(512,Math.round(512*h/w),(c,W,H)=>{c.fillStyle=fg;c.font=`bold ${H*.74}px Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,W/2,H/2+2,W-14);}),transparent:true,roughness:.7});
 // Texte légèrement bombé pour suivre le torse.
 const g=new T.PlaneGeometry(w,h,10,1),q=g.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,-1.6*q.getX(i)**2);g.computeVertexNormals();const o=add(p,g,m,x,y,z);o.castShadow=false;if(back)o.rotation.y=Math.PI;return o;};
// ---------- Tête ----------
const SKULL=[[.018,.012,.014,0,.058],[.03,.034,.04,0,.044],[.05,.054,.066,0,.024],[.08,.068,.086,0,.008],[.115,.0755,.095,0,.001],[.15,.079,.1005,0,-.003],[.185,.081,.104,0,-.005],[.215,.079,.102,0,-.008],[.245,.068,.089,0,-.011],[.266,.046,.062,0,-.013],[.279,.004,.006,0,-.014]];
const face=(x,y,f)=>{const X=Math.abs(x),w=.0075+.0065*S(.17,.128,y),n=f.nose||1;let z=0;
 z+=n*(.008*S(.186,.166,y)+.0135*S(.166,.13,y))*S(.113,.1235,y)*G(x,w);z+=.0065*G(X-.0105,.0055)*G(y-.1215,.0058);
 z-=.0125*G(X-.031,.0165)*G(y-.1625,.0105);z+=.0042*G(X-.027,.024)*G(y-.182,.0075);z+=.0045*G(X-.047,.017)*G(y-.138,.013);
 z-=.003*G(X-.044,.014)*G(y-.1,.018);z+=.0052*G(x,.027)*G(y-.094,.017);z+=.0036*G(x,.02)*G(y-.0995,.0042);z+=.0046*G(x,.0165)*G(y-.0885,.0046);z-=.0034*G(x,.021)*G(y-.0945,.0017);
 z-=.0035*G(x,.018)*G(y-.076,.006);z+=(f.chin||.007)*G(x,.018)*G(y-.054,.012);z-=.0012*G(x,.004)*G(y-.108,.005);return z;};
function headPoint(y,a,f){const r=smooth(SKULL,y),k=f.wide||1,p=ring([y,r[1]*k*(1+(f.jaw||0)*G(y-.06,.03)),r[2],0,r[4]],a,2.12);if(Math.sin(a)>0)p[2]+=face(p[0],y,f)*S(0,.45,Math.sin(a));return p;}
const ROWS=(n)=>{const o=[];for(let j=0;j<=n;j++){const t=j/n;o.push(.018+(.279-.018)*(t<.72?t/.72*.655:.655+(t-.72)/.28*.345));}return o;};
const ANG=(n)=>Array.from({length:n},(_,i)=>{const t=i/n*2-1;return Math.PI/2+Math.PI*(t*.62+.38*t*t*t);});
function headGeo(f,n=60,seg=60){n=q_(n,14);seg=q_(seg,16);const Y=ROWS(n),A=ANG(seg),P=[],U=[],I=[];for(const y of Y)for(const a of A){const p=headPoint(y,a,f);P.push(...p);U.push(.5+p[0]/.2,Math.max(0,(y-.01)/.28));}
 for(let j=0;j<n;j++)for(let i=0;i<seg;i++){const a=j*seg+i,b=j*seg+(i+1)%seg,c=a+seg,d=b+seg;I.push(a,c,b,b,c,d);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;}
const rgb=(h)=>{const c=new T.Color(h);return [c.r,c.g,c.b];},mix=(a,b,k)=>'#'+new T.Color(a).lerp(new T.Color(b),k).getHexString();
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const faceTex=(f)=>canvas(1024,1434,(c,W,H)=>{const X=x=>(.5+x/.2)*W,Yy=y=>H-(y-.01)/.28*H,k=W/.2,skin=f.skin,blob=(x,y,rx,ry,col,al)=>{const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.save();c.globalAlpha=al;c.translate(X(x),Yy(y));c.scale(rx*k,ry*k);c.fillStyle=g;c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore();};
 c.fillStyle=skin;c.fillRect(0,0,W,H);const warm=mix(skin,'#b8432e',.42),dark=mix(skin,'#3a1d14',.5);
 for(const s of[1,-1]){blob(s*.046,.128,.028,.024,warm,.55);blob(s*.031,.162,.024,.014,dark,.42);blob(s*.024,.15,.017,.007,dark,.3);blob(s*.0105,.1155,.0045,.0026,'#2a130d',.7);}
 blob(0,.126,.016,.014,warm,.5);blob(0,.076,.024,.006,dark,.28);blob(0,.03,.06,.014,dark,.45);
 if(f.beard)for(let i=0;i<15000*f.beard;i++){const x=(rnd()-.5)*.17,y=.02+rnd()*.115,t=S(.125-.03*(1-S(.03,.055,Math.abs(x))),.1-.03*(1-S(.03,.055,Math.abs(x))),y),m=G(x,.03)*G(y-.108,.006),l=G(x,.022)*G(y-.094,.009);if(rnd()<Math.max(t,m)*(1-l)){c.globalAlpha=.32;c.strokeStyle=f.hair;c.lineWidth=1.3;c.beginPath();c.moveTo(X(x),Yy(y));c.lineTo(X(x)+(rnd()-.5)*3,Yy(y)+5);c.stroke();}}
 // Sourcils poil à poil, lèvres, ligne des cils.
 c.globalAlpha=.8;c.strokeStyle=f.hair;c.lineWidth=2.2;for(const s of[1,-1])for(let i=0;i<150;i++){const t=rnd(),x=s*(.013+t*.034),y=.1795+.0045*Math.sin(t*2.3)-t*t*.004+(rnd()-.5)*.0052*(1-t*.65)*(f.brow||1);c.beginPath();c.moveTo(X(x),Yy(y));c.lineTo(X(x+s*.0042),Yy(y+.0018-t*.003));c.stroke();}
 c.globalAlpha=f.lips||.62;c.fillStyle=mix(skin,'#a03a38',.62);c.beginPath();c.moveTo(X(-.0245),Yy(.0947));c.quadraticCurveTo(X(-.012),Yy(.1028),X(-.0045),Yy(.1024));c.lineTo(X(0),Yy(.1008));c.lineTo(X(.0045),Yy(.1024));c.quadraticCurveTo(X(.012),Yy(.1028),X(.0245),Yy(.0947));c.quadraticCurveTo(X(0),Yy(.0775),X(-.0245),Yy(.0947));c.fill();
 c.globalAlpha=.75;c.strokeStyle=mix(skin,'#4a1512',.75);c.lineWidth=3;c.beginPath();c.moveTo(X(-.026),Yy(.0943));c.quadraticCurveTo(X(-.01),Yy(.0953),X(0),Yy(.0938));c.quadraticCurveTo(X(.01),Yy(.0953),X(.026),Yy(.0943));c.stroke();
 for(let i=0;i<5200;i++){c.globalAlpha=.05;c.fillStyle=rnd()<.5?warm:dark;c.fillRect(rnd()*W,rnd()*H,2.4,2.4);}},.5);
const eyeTex=iris=>canvas(256,128,(c)=>{c.fillStyle='#eee7df';c.fillRect(0,0,256,128);const g=c.createRadialGradient(64,64,4,64,64,21);g.addColorStop(0,'#0c0908');g.addColorStop(.4,'#0c0908');g.addColorStop(.46,iris);g.addColorStop(.85,mix(iris,'#000000',.25));g.addColorStop(1,'#1a1412');c.fillStyle=g;c.beginPath();c.arc(64,62,21,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(57,56,4,0,7);c.fill();});
const hairline=(d,f={})=>{const K=f.long?[[0,.243],[22,.24],[45,.214],[62,.172],[78,.118],[100,.075],[135,.05],[180,.045]]:[[0,.232],[28,.236],[48,.222],[66,.196],[80,.152],[88,.15],[97,.182],[112,.17],[130,.11],[150,.082],[180,.078]];d=Math.min(180,Math.abs(d));let i=1;while(d>K[i][0]&&i<K.length-1)i++;return K[i-1][1]+(K[i][1]-K[i-1][1])*S(K[i-1][0],K[i][0],d);};
function hairGeo(f,n=44,seg=64,o={}){n=q_(n,12);seg=q_(seg,16);const Y=ROWS(n).map(y=>y+.0),A=ANG(seg),P=[],C=[],I=[],top=f.volume??.014,side=f.side??.006;
 for(const y of Y)for(const a of A){const d=(a-Math.PI/2)*180/Math.PI,m=y-hairline(d>180?360-d:d,f),p=headPoint(Math.min(y,.279),a,{...f}),r=smooth(SKULL,y),t=S(.17,.255,y),fr=G(Math.max(0,90-Math.abs(d))-90,60);
  let q=m<0?-.006+m*.02:S(0,.02,m)*(side+(top-side)*t)+.0012*Math.sin(a*38+y*90+Math.sin(y*60)*2)*S(0,.01,m)*(o.streak??1);if(y>.2)q+=(f.quiff||0)*G(y-.255,.028)*S(.1,.8,Math.sin(a));
  const nx=Math.cos(a),nz=Math.sin(a),up=S(.2,.279,y);P.push(p[0]+nx*q*(1-up*.6),p[1]+q*up*1.1,p[2]+nz*q*(1-up*.55));const s=.8+.2*Math.sin(a*52+Math.sin(y*70)*3)+.12*up;C.push(s,s,s);}
 for(let j=0;j<n;j++)for(let i=0;i<seg;i++){const a=j*seg+i,b=j*seg+(i+1)%seg,c=a+seg,d=b+seg;I.push(a,c,b,b,c,d);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}
function head(g,f,hair=true){const H=new T.Group();H.position.y=1.452;H.scale.setScalar(1);g.add(H);const sk=mat(f.skin,.62);
 add(H,sleeve([[-.085,.068,.066,0,-.012],[-.03,.056,.058,0,-.01],[.03,.054,.058,0,-.008],[.075,.056,.064,0,-.012]],{seg:18,rows:8,pow:2,cap:0}),cloth(f.skin,.62));
 add(H,headGeo(f),faceMaterial(f));
 for(const s of[1,-1]){const e=add(H,new T.SphereGeometry(.0122,q_(20,8),q_(14,6)),eyeMaterial(f),s*.031,.1622,headPoint(.1622,Math.PI/2-s*.36,f)[2]-.0045);e.rotation.y=-s*.05;e.castShadow=false;
  const lid=(t0,t1,rx,c)=>{const l=add(H,new T.SphereGeometry(.0132,q_(18,6),q_(8,3),0,Math.PI*2,t0,t1),mat(c,.62,0,T.DoubleSide),e.position.x,e.position.y,e.position.z);l.rotation.x=rx;l.castShadow=false;return l;};
  lid(0,Math.PI*.365,.12,mix(f.skin,'#5a2c1e',.12));lid(Math.PI*.635,Math.PI*.365,0,mix(f.skin,'#5a2c1e',.1));
  const lash=add(H,new T.TorusGeometry(.0126,.0009,q_(5,3),q_(16,5),Math.PI*.62),mat('#1d1512'),e.position.x,e.position.y+.0036,e.position.z);lash.rotation.set(Math.PI/2+.1,0,Math.PI*.19);lash.castShadow=false;
  // Oreille : pavillon, conque et lobe.
  const E=new T.Group();E.position.set(s*.0805*(f.wide||1),.142,-.008);E.rotation.set(-.12,s*.42,0);H.add(E);const t=add(E,new T.TorusGeometry(.0165,.0044,q_(8,4),q_(20,8)),sk);t.scale.set(.72,1.32,1);t.rotation.y=Math.PI/2;ball(E,.0035,.0195,.011,mat(mix(f.skin,'#8a3a2a',.25),.7),-s*.0015,0,0,10);ball(E,.0042,.0068,.0062,sk,0,-.0215,.004,8);}
 if(hair)add(H,hairGeo(f),new T.MeshStandardMaterial({color:f.hair,roughness:.62,vertexColors:true}));
 if(hair&&f.tail){const c=new T.CatmullRomCurve3([[0,.215,-.108],[0,.2,-.15],[.004,.13,-.158],[.008,.05,-.14],[.01,0,-.132]].map(p=>new T.Vector3(...p))),t=new T.TubeGeometry(c,18,.022,12),q=t.attributes.position;for(let j=0;j<=18;j++){const k=j/18,w=(k<.12?.45+k*4.6:1)*(1-S(.6,1,k)*.75),o=c.getPoint(k);for(let i=0;i<=12;i++){const n=j*13+i;q.setXYZ(n,o.x+(q.getX(n)-o.x)*w,o.y+(q.getY(n)-o.y)*w,o.z+(q.getZ(n)-o.z)*w);}}t.computeVertexNormals();add(H,t,mat(f.hair,.6));const b=add(H,new T.TorusGeometry(.012,.005,6,14),mat('#1d2226'),0,.207,-.127);b.rotation.x=.4;}
 g.userData.head=H;return H;}
// ---------- Corps ----------
const TORSO=[[.83,.170,.115,0,-.004],[.90,.166,.111,0,-.002],[1.0,.158,.104,0,.002],[1.1,.166,.110,0,.004],[1.2,.184,.121,0,.004],[1.28,.196,.122,0,0],[1.335,.196,.108,0,-.008],[1.38,.166,.09,0,-.016],[1.42,.108,.074,0,-.018],[1.455,.068,.062,0,-.016]];
const WOMAN=[[.83,.172,.118,0,-.004],[.90,.166,.112,0,-.004],[1.0,.14,.096,0,0],[1.1,.146,.102,0,.004],[1.2,.166,.122,0,.012],[1.28,.170,.114,0,.002],[1.345,.162,.098,0,-.008],[1.395,.128,.08,0,-.016],[1.43,.086,.066,0,-.018],[1.455,.06,.057,0,-.016]];
const JACKET=[[.73,.200,.142,0,-.002],[.80,.196,.139],[.92,.190,.132,0,0],[1.04,.190,.131,0,.003],[1.16,.202,.139,0,.004],[1.27,.212,.140],[1.335,.210,.124,0,-.007],[1.385,.178,.106,0,-.015],[1.435,.115,.09,0,-.017],[1.465,.092,.084,0,-.016]];
const LEG=k=>[[.125,.0595*k,.07*k,0,-.013],[.21,.0605*k,.0715*k,0,-.016],[.32,.063*k,.074*k,0,-.02],[.46,.061*k,.067*k,0,0],[.6,.073*k,.083*k,-.002,.004],[.75,.086*k,.1*k,-.006,.002],[.86,.09*k,.108*k,-.012,-.002]];
const ARM=k=>[[.86,.031*k,.034*k,.03,.062],[.95,.038*k,.042*k,.028,.044],[1.04,.045*k,.049*k,.024,.022],[1.11,.045*k,.047*k,.018,.004],[1.2,.049*k,.056*k,.008,-.002],[1.28,.053*k,.065*k,-.002,-.006],[1.325,.051*k,.066*k,-.016,-.008],[1.36,.042*k,.056*k,-.034,-.012],[1.385,.02*k,.03*k,-.054,-.015]];
// Plis : accordéon au coude et au genou, tirants à l'entrejambe, bouillonné au bas des manches.
const hsh=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v);},noise=(x,y,w)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),k=q=>((q%w)+w)%w;return (hsh(k(i),j)*(1-a)+hsh(k(i+1),j)*a)*(1-b)+(hsh(k(i),j+1)*(1-a)+hsh(k(i+1),j+1)*a)*b;};
// Crêtes nettes et creux larges, comme un tissu qui se casse.
const crease=(y,a,fy,s)=>{const u=a/(Math.PI*2)*5,v=noise(u,y*fy+s*13.7+Math.sin(a+s)*1.1,5),w=noise(u*2,y*fy*2.1+s*5.1,10);return (1-Math.abs(v*2-1)*1.9)*.75+(w-.5)*.5;};
const tight=(f,ys)=>(y,a)=>f(y,a)*ys.reduce((m,v)=>m*(1-S(.075,.04,Math.abs(y-v))),1);
const foldArm=(k,s)=>(y,a)=>1.9*k*crease(y,a,24,s)*(.0011+.0042*G(y-1.1,.07)+.003*G(y-.93,.05)+.0016*G(y-1.27,.05));
const foldLeg=(k,s)=>(y,a)=>1.9*k*crease(y,a,19,s+4)*(.0012+.0046*G(y-.45,.08)+.0052*G(y-.2,.07)+.0036*G(y-.76,.07));
const foldTorso=(k,b)=>(y,a)=>1.9*k*crease(y,a,15,9)*(.0011+.0048*G(y-b,.085)+.0026*G(y-1.24,.06)*Math.abs(Math.cos(a)));
function hand(p,c,glove){const m=mat(c,glove?.85:.62),h=new T.Group();h.position.set(.031,.852,.066);h.rotation.set(-.32,0,.05);p.add(h);const k=glove?1.16:1;
 add(h,sleeve([[-.085,.0125*k,.037*k,0,.004],[-.06,.0145*k,.041*k,0,.004],[-.03,.0165*k,.036*k,0,.002],[0,.0185*k,.027*k,0,0],[.03,.021*k,.026*k,0,0]],{seg:14,rows:8,pow:2.4}),cloth(c,glove?.85:.62));
 for(let f=0;f<4;f++){const L=[.034,.039,.037,.029][f],z=.0315-f*.0185;let y=-.084,q=new T.Group();q.position.set(0,y,z*k);q.rotation.z=-.28-.05*f;h.add(q);add(q,new T.CapsuleGeometry(.0083*k,L*.7,q_(4,1),q_(8,4)),m,0,-L*.42,0);const r=new T.Group();r.position.y=-L*.86;r.rotation.z=-.55;q.add(r);add(r,new T.CapsuleGeometry(.0074*k,L*.6,q_(4,1),q_(8,4)),m,0,-L*.36,0);}
 const t=new T.Group();t.position.set(-.004,-.022,.03*k);t.rotation.set(-.62,0,-.3);h.add(t);add(t,new T.CapsuleGeometry(.0098*k,.03,q_(4,1),q_(8,4)),m,0,-.02,0);const u=new T.Group();u.position.y=-.043;u.rotation.x=.4;t.add(u);add(u,new T.CapsuleGeometry(.0086*k,.018,q_(4,1),q_(8,4)),m,0,-.012,0);
 if(glove)add(h,sleeve([[-.004,.024,.031],[.03,.031,.036],[.06,.035,.041]],{seg:14,rows:5,pow:2.2}),cloth(c));}
function boot(p,c,sole,k,high=true){const m=mat(c,.5);add(p,sleeve([[.022,.049,.128,0,.036],[.045,.05,.128,0,.036],[.066,.047,.112,0,.024],[.088,.045,.085,0,.004],[.115,.046,.066,0,-.01],[.17,.049*k,.06*k,0,-.014],[high?.25:.19,.054*k,.063*k,0,-.016]].slice(0,high?7:5),{seg:22,rows:16,pow:2.35,fold:(y,a)=>.0014*Math.sin(y*210)*G(y-.12,.03)}),cloth(c,.5));
 add(p,sleeve([[0,.051,.131,0,.036],[.012,.053,.134,0,.036],[.026,.052,.132,0,.036]],{seg:22,rows:3,pow:2.45}),cloth(sole,.9));for(let i=0;i<4;i++){const l=add(p,new T.CapsuleGeometry(.0024,.036,q_(3,1),q_(5,4)),mat(sole,.8),0,.083+i*.014,.083-i*.0125);l.rotation.z=Math.PI/2;}}
const surf=(R,x,y,back,pow=2.35)=>{const q=smooth(R,y),t=Math.min(.985,Math.abs((x-q[3])/q[1]));return q[4]+(back?-1:1)*q[2]*(1-t**pow)**(1/pow);};
function patch(g,R,x,y,w,h,m,{out=.003,back=false,pow=2.35,round=0}={}){const n=q_(10,4),k=Math.max(2,Math.round(h/.02*Q)),P=[],U=[],I=[];for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){let u=i/n*2-1,v=j/k*2-1;if(round){const a=u,b=v;u=a*Math.sqrt(1-b*b/2);v=b*Math.sqrt(1-a*a/2);}const X=x+u*w/2,Y=y+v*h/2;P.push(X,Y,surf(R,X,Y,back,pow)+(back?-1:1)*(out+(Q<.5?.003:0)));U.push(back?.5-u/2:.5+u/2,.5+v/2);}
 for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;back?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c);}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setIndex(I);q.computeVertexNormals();const o=add(g,q,m);o.castShadow=false;return o;}
const print=(g,R,t,w,h,x,y,back,fg='#fff',pow,out=.004)=>patch(g,R,x,y,w,h,new T.MeshStandardMaterial({map:canvas(512,Math.round(512*h/w),(c,W,H)=>{c.fillStyle=fg;c.font=`bold ${H*.78}px Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,W/2,H/2+2,W-10);}),transparent:true,roughness:.7}),{back,pow,out});
function human(o={}){const g=new T.Group(),{top='#394e66',pants='#273039',shoes='#1f2528',gloves,bulk=1,jacket=false,short=false,sole='#121517',tall=1,woman=false,face:f,arm=1,flat={}}=o,k=woman?.93:1;
 const R=jacket?JACKET:woman?WOMAN:TORSO;g.userData={rings:R,cut:jacket?'J':woman?'W':'T',legs:[],arms:[],L:LEG(bulk*k),A:ARM((jacket?1.2:1)*arm*k)};
 add(g,sleeve(R,{seg:56,rows:64,pow:2.35,fold:tight(foldTorso(jacket?1.5:1,jacket?.98:.97),flat.torso||[])}),cloth(top));
 if(!jacket)add(g,sleeve([[.745,.12,.07],[.79,.166,.1],[.83,.174,.117,0,-.004],[.885,.171,.116,0,-.003]],{seg:32,rows:8,pow:2.4}),cloth(pants));else add(g,sleeve([[.74,.13,.095],[.8,.165,.115],[.9,.16,.11]],{seg:24,rows:4}),cloth(pants));
 for(const s of[-1,1]){const l=new T.Group();l.position.set(s*.094*(woman?1.02:1),.86,0);l.rotation.z=s*.018;g.add(l);const li=new T.Group();li.position.y=-.86;li.scale.x=s;l.add(li);li.rotation.y=.12;if(o.shorts){add(li,sleeve(g.userData.L,{seg:28,rows:30}),cloth(f.skin,.62));add(li,sleeve(g.userData.L.map(r=>[r[0],r[1]+.012,r[2]+.012,r[3],r[4]]),{seg:28,rows:24,y0:.5,fold:foldLeg(1,s)}),cloth(pants));add(li,sleeve(g.userData.L,{seg:28,rows:6,cap:0,y0:.13,y1:.27,out:.004}),cloth('#eef0ea'));}else add(li,sleeve(g.userData.L,{seg:28,rows:56,fold:tight(foldLeg(jacket?1.35:1,s),flat.leg||[])}),cloth(pants));if(!o.barefoot)boot(li,shoes,sole,bulk*.97,!o.low);g.userData.legs.push(l);
  const a=new T.Group();a.position.set(s*(jacket?.206:woman?.168:.19),1.345,0);g.add(a);const ai=new T.Group();ai.position.y=-1.345;ai.scale.x=s;a.add(ai);const A=g.userData.A;
  if(short){add(ai,sleeve(A,{seg:20,rows:24,y1:1.2}),cloth(f.skin,.62));add(ai,sleeve(A.map((r,i)=>i>=3?[r[0],r[1]+.005,r[2]+.005,r[3],r[4]]:r),{seg:22,rows:18,y0:1.135,cap:2,fold:foldArm(1,s)}),cloth(top));add(ai,sleeve(A,{seg:22,rows:2,y0:1.133,y1:1.15,out:.0075}),cloth(top));}
  else add(ai,sleeve(A,{seg:28,rows:54,fold:tight(foldArm(jacket?1.4:1,s),flat.arm||[])}),cloth(top));
  hand(ai,gloves||f.skin,!!gloves);g.userData.arms.push(a);a.rotation.z=s*(jacket?.085:.06);}
 return g;}
const YEL='#d9dc34',SIL='#e2e7e5';
const tri=(p,R,y,o)=>{band(p,R,y,.058,YEL,o);band(p,R,y,.022,SIL,{...o,out:(o.out||.004)+.0015});};
const limbs=(g,f)=>{g.userData.arms.forEach((a,i)=>f(a.children[0],'arm',i?-1:1));g.userData.legs.forEach((l,i)=>f(l.children[0],'leg',i?-1:1));};
const tube=(p,pts,r,m,n=26)=>add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),q_(n,8),r,q_(7,4)),m);
const strap=(p,pts,w,m)=>{const c=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),P=[],I=[],n=26;for(let i=0;i<=n;i++){const q=c.getPoint(i/n);for(const [x,o]of[[-w/2,0],[-w/2,1],[w/2,1],[w/2,0]]){const d=new T.Vector3(q.x*.3,0,q.z).normalize().multiplyScalar(o*.008);if(q.y>1.4)d.set(0,o*.008,0);P.push(q.x+x+d.x,q.y+d.y,q.z+d.z);}}for(let i=0;i<n;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4,e=a+4,d=b+4;I.push(a,b,e,b,d,e);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return add(p,g,mat(m,.8,0,T.DoubleSide));};
// Coque de casque : bord inférieur variable selon l'angle, d vaut 0 devant et 180 derrière.
function dome({edge,rx,rz,top,cz=-.012,pow=2.1,n=22,seg=56,bump=null,a0=-180,a1=180}){n=q_(n,6);seg=q_(seg,10);const P=[],I=[],full=a1-a0>=360;for(let j=0;j<=n;j++)for(let i=0;i<=seg;i++){const d=a0+(a1-a0)*i/seg,a=Math.PI/2+d*Math.PI/180,e=edge(Math.abs(d)),t=j/n,y=e+(top-e)*Math.sin(t*Math.PI/2),base=.15,u=y>base?Math.sqrt(Math.max(0,1-((y-base)/(top-base))**2.35)):1-.12*((base-y)/.1)**2,b=bump?bump(d,y,t):0,p=ring([y,(rx+b)*u,(rz+b)*u,0,cz],a,pow);P.push(p[0],y+(bump&&u<.8?b*(1-u):0),p[2]);}
 for(let j=0;j<n;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+1,c=a+seg+1,d=c+1;I.push(a,c,b,b,c,d);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 if(full){const N=g.attributes.normal;for(let j=0;j<=n;j++){const a=j*(seg+1),b=a+seg,v=new T.Vector3(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z);}}return g;}
const rim=(p,o,r,m)=>{const pts=[];for(let i=0;i<48;i++){const d=-180+i*7.5,a=Math.PI/2+d*Math.PI/180,y=o.edge(Math.abs(d)),u=y>.15?Math.sqrt(1-((y-.15)/(o.top-.15))**2.35):1-.12*((.15-y)/.1)**2,q=ring([y,o.rx*u,o.rz*u,0,o.cz??-.012],a,o.pow||2.1);pts.push(new T.Vector3(...q));}return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),q_(72,24),r,q_(6,4),true),m);};
const curve=K=>d=>{let i=1;while(d>K[i][0]&&i<K.length-1)i++;return K[i-1][1]+(K[i][1]-K[i-1][1])*S(K[i-1][0],K[i][0],d);};
// ---------- Visages ----------
const F={homme:{skin:'#d9a684',hair:'#4a3020',beard:.35,iris:'#5b7a8c',jaw:.1},femme:{skin:'#e3b497',hair:'#7a4a28',beard:0,iris:'#5c7248',jaw:-.07,chin:.0045,nose:.8,brow:.65,lips:.8,tail:true,long:true,volume:.013,side:.012},brun:{skin:'#c98f6b',hair:'#1f1815',beard:.8,iris:'#4a3220',jaw:.12,nose:1.12},brune:{skin:'#b97f5c',hair:'#1c1412',beard:0,iris:'#3a2618',jaw:-.06,chin:.0048,nose:.85,brow:.7,lips:.8,tail:true,long:true,volume:.013,side:.011},noir:{skin:'#7d4c33',hair:'#15100e',beard:.4,iris:'#2f1d14',nose:.9,wide:1.02,volume:.008,side:.003,lips:.5},blonde:{skin:'#e8bfa2',hair:'#c29a5c',beard:0,iris:'#5a86a5',jaw:-.07,chin:.0045,nose:.8,brow:.6,lips:.8,tail:true,long:true,volume:.012,side:.011},blond:{skin:'#e0ae8e',hair:'#a5793f',beard:.15,iris:'#5a86a5',volume:.006,side:.004},gris:{skin:'#d6a88b',hair:'#8d8880',beard:.25,iris:'#6b7f86',jaw:.08,nose:1.05,volume:.007,side:.004}};
const MEN=['homme','brun','noir','blond','gris'],WOMEN=['femme','brune','blonde'],FACES=['homme','femme','brun','brune','noir','blond','blonde','gris'];
const faceMats=new Map(),kept=(k,make)=>{if(!faceMats.has(k))faceMats.set(k,make());return faceMats.get(k);};
// De loin, le visage n'a plus d'image : sourcils, lèvres et barbe sont portés par les sommets.
const faceMaterial=f=>{const key='visage'+f.skin+f.hair;if(Q===LEVELS[0].q)return kept(key,()=>new T.MeshStandardMaterial({map:faceTex(f),roughness:.6}));return kept(key+'-loin',()=>{const m=new T.MeshStandardMaterial({color:'#fff',roughness:.62}),skin=new T.Color(f.skin),hair=new T.Color(f.hair),lip=new T.Color(mix(f.skin,'#a03a38',.5)),c=new T.Color();m.userData.tint=(x,y,z)=>{c.copy(skin);if(z<.03)return c;const a=Math.abs(x);c.lerp(hair,.55*G(y-.181,.008)*S(.052,.044,a)*S(.004,.012,a));if(f.beard)c.lerp(hair,f.beard*.45*S(.1,.07,y));return c.lerp(lip,.7*G(y-.093,.008)*S(.028,.02,a));};return m;});};
const eyeMaterial=f=>Q===LEVELS[0].q?kept('oeil'+f.iris,()=>new T.MeshStandardMaterial({map:eyeTex(f.iris),roughness:.18})):mat('#4a3b33',.4);
const helmetSpace=f=>{const g=new T.Group(),H=new T.Group();g.add(H);g.userData.head=H;f(H,g);return g;};
// ---------- Coiffes (repère de la tête) ----------
const strapsUnder=(H,c='#1d2124')=>{for(const s of[1,-1])tube(H,[[s*.1,.165,.02],[s*.082,.09,.03],[s*.045,.018,.058],[0,.004,.074]],.0045,mat(c));};
const HAT={
 f1:(H,color)=>{const c=mat(color,color==='#dfe4e6'?.24:.32,color==='#dfe4e6'?.5:.12,T.DoubleSide),o={edge:curve([[0,.2],[50,.196],[72,.15],[88,.085],[110,.075],[180,.062]]),rx:.112,rz:.14,top:.322,bump:(d,y)=>{const x=Math.min(Math.abs(d),180-Math.abs(d));return .011*G(x,8)*S(.19,.24,y)+.0035*G(y-.205,.012)*S(120,70,Math.abs(d));}};
  add(H,dome(o),c);rim(H,o,.0036,mat('#23282b',.6));
  const v=dome({edge:curve([[0,.128],[40,.134],[76,.158]]),rx:.121,rz:.153,top:.36,a0:-76,a1:76,n:12,seg:30}),q=v.attributes.position;for(let i=0;i<q.count;i++)if(q.getY(i)>.222)q.setY(i,.222);v.computeVertexNormals();add(H,v,kept('ecran',()=>new T.MeshStandardMaterial({color:'#d7a13a',roughness:.08,metalness:.75,side:T.DoubleSide,transparent:true,opacity:.72}))).castShadow=false;
  for(const s of[1,-1]){const d=add(H,new T.CylinderGeometry(.021,.023,.014,q_(18,6)),mat('#2b3134',.5),s*.115,.166,.004);d.rotation.z=Math.PI/2;const e=add(H,new T.CylinderGeometry(.009,.009,.018,12),mat('#8f979a',.3,.7),s*.117,.166,.004);e.rotation.z=Math.PI/2;tube(H,[[s*.092,.095,.0],[s*.078,.05,.03],[s*.045,.014,.06],[0,.002,.075]],.0055,mat('#1d2124'));}
  ball(H,.018,.01,.01,mat('#1d2124',.8),0,.006,.076,10);const b=add(H,new T.CylinderGeometry(.021,.021,.006,6),mat('#b3262a',.45),0,.262,.122);b.rotation.x=Math.PI/2-.55;b.scale.set(1,1,1.2);
  add(H,dome({edge:()=>-.03,rx:.106,rz:.126,top:.2,a0:75,a1:285,n:6,seg:30}),mat('#20252b',.9,0,T.DoubleSide)).scale.set(1,.62,1);},
 f2:(H,color,{goggles=true,neck=null}={})=>{const h={edge:curve([[0,.206],[60,.2],[90,.168],[180,.15]]),rx:.108,rz:.134,top:.312,bump:(d,y)=>.006*G(Math.min(Math.abs(d),180-Math.abs(d)),7)*S(.21,.25,y)},c=mat(color,.35,0,T.DoubleSide);add(H,dome(h),c);rim(H,h,.0045,c);
  if(goggles){const gg=dome({edge:()=>.218,rx:.114,rz:.142,top:.33,a0:-60,a1:60,n:6,seg:24}),q=gg.attributes.position;for(let i=0;i<q.count;i++)if(q.getY(i)>.262)q.setY(i,.262);gg.computeVertexNormals();add(H,gg,mat('#c98a35',.1,.4,T.DoubleSide));rim(H,{edge:()=>.238,rx:.111,rz:.1385,top:.312},.005,mat('#1f2426'));}
  if(neck)add(H,dome({edge:()=>-.02,rx:.1,rz:.122,top:.24,a0:80,a1:280,n:6,seg:26}),mat(neck,.92,0,T.DoubleSide)).scale.set(1,.72,1);strapsUnder(H);},
 cap:(H,color,{text='POLICE'}={})=>{const o={edge:curve([[0,.212],[90,.2],[180,.17]]),rx:.1085,rz:.133,top:.309,pow:2.3};add(H,dome(o),mat(color,.9,0,T.DoubleSide));add(H,new T.SphereGeometry(1,q_(24,8),q_(8,4),Math.PI*.1,Math.PI*.8,Math.PI*.36,Math.PI*.13),mat(mix(color,'#000000',.25),.8,0,T.DoubleSide),0,.198,.062).scale.set(.09,.05,.137);if(text)label(H,text,.06,.018,0,.246,.118,false).rotation.x=-.2;},
 kepi:H=>{const c=(r1,r2,h,y,m)=>add(H,new T.CylinderGeometry(r1,r2,h,q_(40,12)),m,0,y,-.012).scale.set(.92,1,1.16);c(.1,.112,.085,.262,mat('#1d2636',.85));c(.114,.114,.022,.222,mat('#c32a27',.8));c(.1135,.1135,.008,.236,mat('#e0c13b',.35,.5));c(.101,.101,.007,.303,mat('#c32a27',.8));add(H,new T.SphereGeometry(1,q_(24,8),q_(8,4),Math.PI*.1,Math.PI*.8,Math.PI*.36,Math.PI*.13),mat('#101416',.25,.1,T.DoubleSide),0,.2,.062).scale.set(.094,.055,.137);add(H,new T.CylinderGeometry(.012,.012,.006,12),mat('#e0c13b',.3,.6),0,.268,.105).rotation.x=Math.PI/2;},
 worker:(H,color)=>{const o={edge:()=>.2,rx:.112,rz:.137,top:.315,bump:(d,y)=>.006*G(Math.min(Math.abs(d),180-Math.abs(d)),9)*S(.22,.26,y)},c=mat(color,.4,0,T.DoubleSide);add(H,dome(o),c);rim(H,o,.006,c);add(H,new T.SphereGeometry(1,q_(24,8),q_(8,4),Math.PI*.1,Math.PI*.8,Math.PI*.4,Math.PI*.1),c,0,.197,.06).scale.set(.09,.04,.125);},
 // Cagoule de plongée, masque et détendeur.
 dive:H=>{const o={edge:curve([[0,.212],[34,.2],[56,.12],[78,.03],[180,-.03]]),rx:.0985,rz:.124,top:.305};add(H,dome(o),mat('#171e22',.75,0,T.DoubleSide));const v=dome({edge:()=>.128,rx:.107,rz:.132,top:.33,a0:-46,a1:46,n:6,seg:22}),q=v.attributes.position;for(let i=0;i<q.count;i++)if(q.getY(i)>.192)q.setY(i,.192);v.computeVertexNormals();add(H,v,mat('#7fa6b1',.08,.35,T.DoubleSide));for(const y of[.128,.192])rim2(H,y,46,.0055);const r=add(H,new T.CylinderGeometry(.024,.026,.03,q_(16,8)),mat('#1b2024',.45),0,.092,.112);r.rotation.x=Math.PI/2;tube(H,[[.02,.092,.118],[.1,.07,.09],[.125,-.02,-.02],[.05,-.12,-.17]],.008,mat('#14181a'));},
 hood:H=>{ball(H,.125,.175,.15,mat('#dbe83d',.55),0,.15,0,30);const v=new T.SphereGeometry(1,24,8,Math.PI/2-.95,1.9,1.1,.72);v.scale(.131,.182,.157);v.translate(0,.15,0);add(H,v,mat('#2b434c',.12,.45));},
 veil:H=>{const c=mat('#f0f1e9',.85,0,T.DoubleSide),e=q_(36,12);add(H,new T.CylinderGeometry(.215,.215,.012,e),c,0,.222,0);add(H,new T.CylinderGeometry(.098,.112,.09,e),c,0,.268,0);add(H,new T.CylinderGeometry(.165,.185,.27,e,1,true),kept('voile',()=>{const m=new T.MeshStandardMaterial({color:'#2b3134',transparent:true,opacity:.45,side:T.DoubleSide,roughness:.9,depthWrite:false});m.userData.keep=true;return m;}),0,.085,0).castShadow=false;add(H,new T.CylinderGeometry(.186,.2,.04,e),c,0,-.06,0);}
};
const rim2=(H,y,span,r)=>{const pts=[];for(let d=-span;d<=span;d+=span/6){const a=Math.PI/2+d*Math.PI/180;pts.push([Math.cos(a)*.107,y,Math.sin(a)*.132-.012]);}tube(H,pts,r,mat('#14181a'));};
// ---------- Pièces de tenue ----------
// Par-dessus un gilet pare-balles, le gilet jaune prend la forme des plaques.
const ARMOR=[[.90,.178,.128,0,.002],[.955,.181,.134,0,.003],[1.05,.184,.138,0,.005],[1.16,.197,.147,0,.006],[1.26,.202,.149,0,.003],[1.335,.198,.137,0,-.003],[1.39,.158,.124,0,-.012],[1.42,.118,.1,0,-.016]];
const RING={J:JACKET,T:TORSO,W:WOMAN,P:ARMOR},FORCE_TEXT={police:'POLICE',bac:'POLICE',municipal:'POLICE MUNICIPALE',gendarme:'GENDARMERIE'};
const collar=(g,c,o=0)=>add(g,sleeve([[1.415,.092+o,.078+o,0,-.017],[1.45,.078+o,.074+o,0,-.014],[1.475,.074+o,.074+o,0,-.01]],{seg:26,rows:4,cap:0}),mat(c,.8,0,T.DoubleSide));
const jacketCollar=(g,c)=>add(g,sleeve([[1.425,.108,.096,0,-.016],[1.46,.092,.086,0,-.015],[1.5,.083,.081,0,-.012]],{seg:26,rows:5,cap:0}),mat(c,.9,0,T.DoubleSide));
const O={seg:56,pow:2.35,rows:4};
const belt=(g,c='#111517',y=.895)=>{band(g,g.userData.rings,y,.04,c,{...O,out:.009});bx(g,.05,.04,.014,mat('#a9b0b3',.3,.75),0,y,g.userData.cut==='J'?.146:.125);};
const reflective=(g,color=null)=>{const J=g.userData.rings,o={...O,out:.0055};tri(g,J,.80,o);tri(g,J,1.09,o);limbs(g,(p,k)=>k==='arm'?tri(p,g.userData.A,.985,{out:.005}):tri(p,g.userData.L,.37,{out:.005}));};
const FLAT={torso:[.8,.965,1.09],arm:[.985],leg:[.37]};
const suitJacket=(o,extra={})=>human({jacket:true,shoes:'#1b1f21',bulk:1.13,flat:FLAT,...o,...extra});
const teeShirt=(o,c,p,extra={})=>human({top:c,pants:p,shoes:'#15191b',short:true,bulk:1.05,flat:{torso:[.895,1.18],leg:[.34]},...o,...extra});
const radio=g=>{bx(g,.052,.1,.032,'#17191b',.165,.89,.082);add(g,new T.CylinderGeometry(.0055,.0055,.085,8),'#17191b',.178,.98,.082);tube(g,[[.165,.935,.095],[.16,1.08,.125],[.12,1.25,.125],[.1,1.33,.1]],.004,mat('#17191b'));bx(g,.034,.045,.02,'#17191b',.105,1.335,.103);};
const redShield=g=>{const R=g.userData.rings;print(g,R,'SAPEURS-POMPIERS',.25,.036,0,1.285,true);print(g,R,'POMPIERS',.088,.02,.082,1.262,false);patch(g,R,-.082,1.262,.044,.05,'#bf2d2a',{round:1});patch(g,R,-.082,1.262,.026,.03,mat('#e2c14a',.4,.3),{round:1,out:.0042});};
const cargo=g=>limbs(g,(p,k)=>{if(k==='leg'){bx(p,.02,.13,.1,mix(g.userData.pants,'#000000',.18),.082,.63,.004);bx(p,.022,.035,.104,mix(g.userData.pants,'#ffffff',.06),.083,.69,.004);}});
const tacticalVest=(g,text,c='#12171d',bare=false)=>{const R=g.userData.rings,V=[[.955,.172,.124,0,.002],[1.05,.174,.127,0,.004],[1.16,.188,.137,0,.005],[1.26,.19,.138,0,.002],[1.33,.15,.126,0,-.004],[1.39,.112,.112,0,-.012]];
 add(g,sleeve(V,{seg:40,rows:24,pow:2.7,fold:(y,a)=>.0018*Math.sin(y*160)*G(y-1.02,.08)}),cloth(c,.92));if(bare)return;const long=text.length>8;print(g,V,text,long?.27:.24,long?.04:.058,0,1.225,true,'#fff',2.7);print(g,V,text,.115,long?.018:.03,.07,1.268,false,'#fff',2.7);for(let i=0;i<4;i++)patch(g,V,-.07,1.18+i*.028,.13,.011,'#232b34',{pow:2.7});
 for(const x of[-.1,-.025,.05]){bx(g,.064,.09,.03,'#1a2129',x,1.045,.142);bx(g,.066,.03,.034,'#222a33',x,1.08,.143);}bx(g,.045,.09,.028,'#0f1214',.13,1.17,.128);add(g,new T.CylinderGeometry(.005,.005,.07,8),'#0f1214',.142,1.25,.128);};
const dutyBelt=g=>{band(g,g.userData.rings,.89,.046,'#0c0f11',{...O,out:.01});bx(g,.045,.04,.016,mat('#2b3134',.4,.4),0,.89,.13);bx(g,.05,.15,.05,'#0c0f11',-.198,.84,.005);bx(g,.026,.05,.032,'#1f2426',-.2,.93,.012);bx(g,.03,.055,.03,'#0c0f11',.1,.885,.125);bx(g,.045,.07,.036,'#0c0f11',.183,.88,.02);};
const sideBadge=(g,c)=>limbs(g,(p,k)=>{if(k==='arm'){const e=add(p,new T.CircleGeometry(.022,18),mat(c,.6),.0605,1.262,-.004);e.rotation.y=Math.PI/2;}});
const patrol=(top,pants,text,badge)=>o=>{const g=human({...o,top,pants,shoes:'#121517',bulk:1.03,flat:{torso:[.89]}});tacticalVest(g,text,undefined,o.cover);dutyBelt(g);sideBadge(g,badge);return g;};
// Gilet ou chasuble enfilé par-dessus : il épouse la coupe de la tenue portée.
const overVest=(g,R,c,y0=.86,out=.013)=>add(g,sleeve(R,{seg:56,rows:18,pow:2.35,cap:0,y0,y1:1.4,out,fold:(y,a)=>.0012*crease(y,a,13,3)}),cloth(c));
const smock=(o,c,trim,text)=>{const g=human({...o,top:c,pants:c,shoes:'#eef0ea',sole:'#ffffff',low:true,short:true,bulk:1.06,flat:{torso:[.85]}}),R=g.userData.rings;patch(g,R,-.082,1.2,.075,.08,mix(c,'#000000',.08),{out:.0045});print(g,R,text,.085,.018,.08,1.25,false,trim);tube(g,[[-.05,1.2,.132],[-.068,1.32,.115],[-.078,1.41,.055],[-.05,1.452,-.055],[.05,1.452,-.055],[.078,1.41,.055],[.068,1.3,.118],[.045,1.17,.134]],.0052,mat('#262c30',.5),50);return g;};
// ---------- Tenues ----------
const LOOKS={
 fire:o=>{const g=suitJacket(o,{top:'#262d3d',pants:'#262d3d',gloves:'#2a2622'}),J=g.userData.rings;reflective(g);add(g,sleeve(J,{seg:40,rows:2,cap:0,y0:.728,y1:.738,out:.004,pow:2.35}),cloth('#1b2130'));patch(g,J,0,1.07,.034,.64,'#1b2130',{out:.0062});for(const s of[1,-1]){bx(g,.11,.1,.016,'#232a39',s*.1,.905,.13);bx(g,.115,.03,.022,'#2c3548',s*.1,.95,.132);}jacketCollar(g,'#1f2635');print(g,J,'SAPEURS-POMPIERS',.3,.045,0,1.2,true,'#e9edeb',2.35,.007);return g;},
 forest:o=>{const g=suitJacket(o,{top:'#c4662a',pants:'#22324f',gloves:'#8a6a42',bulk:1.08}),J=g.userData.rings;reflective(g);patch(g,J,0,1.07,.034,.64,'#a5521f',{out:.0062});for(const s of[1,-1]){patch(g,J,s*.1,1.205,.1,.095,'#b85d24',{out:.007});patch(g,J,s*.1,1.242,.106,.03,'#cf7435',{out:.011});}jacketCollar(g,'#b3591f');print(g,J,'SAPEURS-POMPIERS',.28,.042,0,1.2,true,'#1d2733');return g;},
 station:o=>{const g=teeShirt(o,'#1c2c4c','#1a2742'),R=g.userData.rings;band(g,R,1.195,.036,'#bf2d2a',{...O,out:.003});belt(g);redShield(g);collar(g,'#bf2d2a');g.userData.pants='#1a2742';cargo(g);limbs(g,(p,k)=>{if(k==='leg')band(p,g.userData.L,.34,.03,SIL,{out:.004});});return g;},
 ssuap:o=>{const g=teeShirt(o,'#1c2c4c','#1a2742',{gloves:'#3f78c2'}),R=g.userData.rings;band(g,R,1.195,.048,'#bf2d2a',{...O,out:.003});band(g,R,1.158,.014,SIL,{...O,out:.0035});belt(g);redShield(g);collar(g,'#bf2d2a');g.userData.pants='#1a2742';cargo(g);radio(g);limbs(g,(p,k)=>{if(k==='leg')band(p,g.userData.L,.34,.03,SIL,{out:.004});});return g;},
 smur:o=>{const g=human({...o,top:'#eef0ec',pants:'#e9ebe7',shoes:'#20262a',bulk:1.02,flat:{torso:[1.0,1.19],arm:[1.1],leg:[.36]}}),R=g.userData.rings;band(g,R,1.0,.042,'#1f78b0',{...O,out:.004});band(g,R,1.0,.014,SIL,{...O,out:.0055});band(g,R,1.19,.026,'#1f78b0',{...O,out:.004});
  print(g,R,'SAMU 41',.23,.05,0,1.28,true,'#1d5f8c');print(g,R,'SMUR',.07,.022,.08,1.258,false,'#1d5f8c');collar(g,'#1f78b0',.002);patch(g,R,0,1.13,.01,.54,'#b4bcbd',{out:.0065});limbs(g,(p,k)=>k==='leg'?band(p,g.userData.L,.36,.03,'#1f78b0',{out:.004}):band(p,g.userData.A,1.1,.028,'#1f78b0',{out:.006}));
  bx(g,.075,.075,.012,'#e3e6e2',-.08,1.09,.121);for(const [x,c]of[[-.1,'#1d5f8c'],[-.088,'#b3262a']])add(g,new T.CylinderGeometry(.0032,.0032,.05,8),c,x,1.125,.13);tube(g,[[-.05,1.2,.132],[-.068,1.32,.115],[-.078,1.41,.055],[-.05,1.452,-.055],[.05,1.452,-.055],[.078,1.41,.055],[.068,1.3,.118],[.045,1.17,.134]],.0052,mat('#262c30',.5),50);add(g,new T.CylinderGeometry(.017,.017,.011,18),mat('#c5cbcd',.25,.85),.045,1.152,.137).rotation.x=Math.PI/2;return g;},
 police:patrol('#1b2740','#162036','POLICE','#2a5ea8'),
 municipal:patrol('#2c4f86','#18233a','POLICE MUNICIPALE','#e2c12d'),
 gendarme:patrol('#5b86b5','#22304a','GENDARMERIE','#1d2f55'),
 bac:o=>{const g=human({...o,top:'#33383c',pants:'#3a4a63',shoes:'#1f2528',bulk:1.02,flat:{torso:[.89]}});tacticalVest(g,'POLICE','#1a1e21',o.cover);dutyBelt(g);limbs(g,(p,k,s)=>{if(k==='arm'&&s<0){band(p,g.userData.A,1.2,.07,'#e8742c',{out:.006});}});return g;},
 ward:o=>smock(o,'#3f8f8a','#e9f2ee','URGENCES'),
 nurse:o=>smock(o,'#dbe9e4','#2f7f82','URGENCES'),
 sport:o=>{const g=teeShirt(o,'#c32a27','#26364d',{shorts:true,shoes:'#e9ebe4',sole:'#ffffff',low:true,flat:{}}),R=g.userData.rings;band(g,R,1.1,.02,'#f0f1e9',{...O,out:.003});print(g,R,'SAPEURS-POMPIERS',.25,.036,0,1.27,true);print(g,R,'POMPIERS',.088,.02,.08,1.26,false);return g;},
 ceremony:o=>{const g=human({...o,top:'#1d2636',pants:'#1d2636',shoes:'#0f1214',gloves:'#f0f1e9',low:true,bulk:1.03,flat:{torso:[.93],arm:[.9]}}),R=g.userData.rings,gold=mat('#e0c13b',.3,.6);add(g,sleeve(R,{seg:56,rows:8,cap:0,pow:2.35,y0:.76,y1:.9,out:.006}),cloth('#1d2636'));band(g,R,.93,.045,'#101416',{...O,out:.009});bx(g,.05,.045,.014,gold,0,.93,.124);patch(g,R,0,1.14,.012,.4,'#121925',{out:.004});
  for(const y of[1.02,1.1,1.18,1.26])add(g,new T.SphereGeometry(.0085,q_(12,6),q_(8,4)),gold,0,y,surf(R,0,y)+.006);patch(g,R,.085,1.265,.07,.014,'#c32a27',{out:.004});patch(g,R,.07,1.245,.014,.03,'#2a4f95',{out:.004});patch(g,R,.1,1.245,.014,.03,'#c32a27',{out:.004});for(const x of[.07,.1])add(g,new T.CylinderGeometry(.008,.008,.004,10),gold,x,1.224,surf(R,x,1.224)+.006).rotation.x=Math.PI/2;
  collar(g,'#1d2636');for(const s of[1,-1]){const e=bx(g,.075,.01,.05,gold,s*.135,1.392,-.012);e.rotation.z=-s*.42;}limbs(g,(p,k)=>{if(k==='arm')for(const y of[.905,.925,.945])band(p,g.userData.A,y,.007,'#e0c13b',{out:.004});});return g;},
 road:o=>{const g=suitJacket(o,{top:'#262d3d',pants:'#262d3d',gloves:'#d8b832'}),J=g.userData.rings;reflective(g);patch(g,J,0,1.07,.034,.64,'#1b2130',{out:.0062});jacketCollar(g,'#1f2635');print(g,J,'SAPEURS-POMPIERS',.3,.045,0,1.2,true,'#e9edeb');return g;},
 water:o=>{const g=human({...o,top:'#1b2a30',pants:'#1b2a30',gloves:'#101a1e',shoes:'#101a1e',bulk:.98,flat:{}}),R=g.userData.rings;overVest(g,R,'#e23b32',.97,.032);band(g,R,1.12,.045,'#dbe83d',{...O,out:.036});patch(g,R,0,1.17,.02,.38,'#1f2528',{out:.036});for(const y of[1.05,1.2])band(g,R,y,.018,'#1f2528',{...O,out:.036});print(g,R,'SAPEURS-POMPIERS',.26,.038,0,1.24,true,'#fff',2.35,.038);limbs(g,(p,k)=>{if(k==='leg')band(p,g.userData.L,.62,.012,'#e23b32',{out:.003});});return g;},
 ropes:o=>{const g=human({...o,top:'#b92c28',pants:'#26292c',gloves:'#8a6a42',shoes:'#1f2528',bulk:1.04,flat:{torso:[.89],leg:[.76]}}),R=g.userData.rings,y='#e0c13b';band(g,R,.89,.05,y,{...O,out:.01});band(g,R,1.17,.034,y,{...O,out:.006});for(const s of[1,-1]){strap(g,[[s*.07,1.17,-.125],[s*.1,1.33,-.11],[s*.1,1.405,-.02],[s*.085,1.32,.1],[s*.06,1.17,.128],[s*.03,.98,.112],[s*.02,.9,.118]],.034,y);}
  limbs(g,(p,k)=>{if(k==='leg')band(p,g.userData.L,.76,.045,y,{out:.006});});for(const [x,yy]of[[0,1.12],[0,.9]]){const c=add(g,new T.TorusGeometry(.02,.004,q_(8,4),q_(18,8)),mat('#c8ced0',.25,.8),x,yy,.142);c.scale.y=1.4;}for(const [r,x]of[[.1,.235],[.09,.26]]){const c=add(g,new T.TorusGeometry(r,.012,q_(8,4),q_(28,10)),mat('#3d8fc4',.8),x,.76,-.03);c.rotation.y=Math.PI/2;c.scale.y=1.35;}print(g,R,'SAPEURS-POMPIERS',.25,.036,0,1.285,true);collar(g,'#9f2522');return g;},
 chemical:o=>{const g=suitJacket(o,{top:'#d5e03a',pants:'#d5e03a',gloves:'#2f7a4a',shoes:'#2f7a4a',sole:'#1d4d30',bulk:1.3,arm:1.15}),J=g.userData.rings;add(g,sleeve([[.95,.16,.07,0,-.17],[1.1,.18,.1,0,-.18],[1.3,.17,.1,0,-.17],[1.42,.1,.07,0,-.12]],{seg:30,rows:12}),cloth('#cbd635'));patch(g,J,.06,1.08,.018,.62,'#8f9b22',{out:.006});jacketCollar(g,'#cbd635');return g;},
 wasps:o=>{const g=suitJacket(o,{top:'#f0f1e9',pants:'#f0f1e9',gloves:'#e0c13b',shoes:'#dfe3da',sole:'#aeb4aa',bulk:1.16,flat:{torso:[.94]}}),J=g.userData.rings;patch(g,J,0,1.08,.014,.62,'#b9beb6',{out:.006});band(g,J,.94,.03,'#e2e5dc',{...O,out:.006});jacketCollar(g,'#e5e9df');for(const s of[1,-1])patch(g,J,s*.1,1.19,.09,.1,'#e4e7de',{out:.006});return g;},
 diver:o=>{const g=human({...o,top:'#1b2328',pants:'#1b2328',gloves:'#12181b',shoes:'#12181b',bulk:.98,flat:{}}),R=g.userData.rings;overVest(g,R,'#e08632',.98,.026);band(g,R,1.02,.04,'#1c2428',{...O,out:.031});for(const s of[1,-1])strap(g,[[s*.085,1.2,-.14],[s*.1,1.36,-.11],[s*.105,1.41,-.02],[s*.1,1.33,.115],[s*.095,1.16,.155],[s*.1,1.03,.15]],.04,'#1c2428');add(g,new T.CapsuleGeometry(.078,.4,q_(8,1),q_(22,6)),mat('#cfd8d9',.3,.35),0,1.13,-.235);add(g,new T.CylinderGeometry(.079,.079,.04,q_(22,6)),mat('#1f2528'),0,1.22,-.235);add(g,new T.CylinderGeometry(.018,.024,.06,12),mat('#8f979a',.3,.7),0,1.43,-.235);tube(g,[[.12,1.38,-.17],[.17,1.24,.05],[.13,1.08,.17]],.008,mat('#14181a'));
  // Palmes.
  limbs(g,(p,k)=>{if(k!=='leg')return;bx(p,.15,.018,.3,'#0f1417',0,.024,.23);for(const s of[1,-1])bx(p,.012,.03,.3,'#22292d',s*.07,.03,.23);});return g;},
 worker:o=>{const g=human({...o,top:o.top||'#6c8585',pants:'#46505a',shoes:'#6b4a2e',bulk:1.08,flat:{torso:[1.02],leg:[.37]}}),R=g.userData.rings;overVest(g,R,o.vest||'#e8a030',.9);for(const y of[.96,1.1])band(g,R,y,.045,SIL,{...O,out:.018});patch(g,R,0,1.14,.008,.46,'#6d4a16',{out:.018});limbs(g,(p,k)=>{if(k==='leg')band(p,g.userData.L,.37,.04,SIL,{out:.004});});return g;},
 specialist:o=>{const g=suitJacket(o,{top:o.top,pants:o.top,gloves:'#2a2622',bulk:1.13}),J=g.userData.rings;reflective(g);patch(g,J,0,1.07,.03,.64,mix(o.top,'#000000',.3),{out:.0062});jacketCollar(g,mix(o.top,'#000000',.2));print(g,J,'SAPEURS-POMPIERS',.3,.045,0,1.2,true,'#f2f4ee');return g;},
 // Habits de ville : pull, chemise ouverte ou tee-shirt, coupe et couleurs variées.
 civil:o=>{const top=o.top||'#394e66',trim=mix(top,'#000000',.16),style=o.style||0,g=human({...o,top,pants:o.pants||'#3f5877',shoes:o.shoes||'#e2ded4',sole:'#f1eee6',low:true,short:style===2,flat:{torso:[.85],arm:[.885]}}),R=g.userData.rings;add(g,sleeve(R,{seg:40,rows:4,cap:0,pow:2.35,y0:.828,y1:.878,out:.0135}),cloth(trim));add(g,sleeve([[1.41,.082,.072,0,-.018],[1.44,.07,.066,0,-.015],[1.452,.066,.064,0,-.013]],{seg:26,rows:3,cap:0}),mat(trim,.9,0,T.DoubleSide));
  if(style!==2)limbs(g,(p,k)=>{if(k==='arm')band(p,g.userData.A,.885,.03,trim,{out:.005});});if(style===1){patch(g,R,0,1.14,.07,.5,'#e9e6dc',{out:.003});for(const s of[1,-1])patch(g,R,s*.043,1.14,.016,.5,trim,{out:.0055});}return g;}
};
// ---------- Équipements enfilés ----------
const GEAR={
 // ARI : bouteille jaune, dosseret, sangles, masque pendu ou porté.
 ari:({mask})=>{const g=new T.Group();g.userData.rings=JACKET;add(g,new T.CapsuleGeometry(.074,.36,q_(8,1),q_(22,6)),mat('#dfc23a',.35),0,1.13,-.245);add(g,new T.CylinderGeometry(.0752,.0752,.05,q_(22,6)),mat('#1f2528'),0,1.22,-.245);add(g,new T.CylinderGeometry(.0752,.0752,.02,q_(22,6)),mat('#e9ecea'),0,1.0,-.245);add(g,new T.CylinderGeometry(.017,.024,.07,12),mat('#8f979a',.35,.7),0,.86,-.245);add(g,new T.CylinderGeometry(.02,.02,.03,10),mat('#1a1e20'),.035,.85,-.245).rotation.z=Math.PI/2;bx(g,.24,.52,.03,'#171b1d',0,1.12,-.166);
  for(const s of[1,-1])strap(g,[[s*.095,1.3,-.172],[s*.1,1.405,-.1],[s*.105,1.432,-.02],[s*.11,1.37,.1],[s*.112,1.25,.152],[s*.12,1.12,.151],[s*.15,1.0,.132]],.042,'#15191b');band(g,JACKET,.965,.042,'#15191b',{...O,out:.018});bx(g,.06,.05,.022,mat('#a9b0b3',.3,.75),0,.965,.156);
  const m=new T.Group();if(mask)m.position.set(0,1.452+.112,.115);else{m.position.set(-.035,1.235,.19);m.rotation.x=-.12;}g.add(m);ball(m,mask?.07:.052,mask?.083:.066,mask?.05:.034,mat('#191d1f',.6),0,0,mask?-.012:0,18);ball(m,mask?.062:.044,mask?.05:.042,mask?.05:.032,mat('#8fb3c0',.08,.3),0,mask?.026:.014,mask?-.004:.009,18);add(m,new T.CylinderGeometry(.019,.022,.03,14),mat('#2b3134',.5),0,mask?-.05:-.042,mask?.04:.03).rotation.x=1.2;
  tube(g,mask?[[0,1.5,.16],[-.1,1.42,.16],[-.2,1.32,.06],[-.13,1.3,-.15]]:[[-.035,1.185,.22],[-.075,1.1,.215],[-.165,1.12,.145],[-.215,1.24,.0],[-.13,1.3,-.15]],.0085,mat('#17191b'));tube(g,[[.112,1.3,.155],[.13,1.15,.18],[.12,1.04,.175]],.007,mat('#17191b'));add(g,new T.CylinderGeometry(.024,.024,.016,18),mat('#d8dcda',.3),.12,1.025,.183).rotation.x=Math.PI/2;return g;},
 vest:({cut,color,text})=>{const g=new T.Group(),R=RING[cut];g.userData.rings=R;
  if(cut==='P'){const pow=2.7,o={...O,pow,out:.0055},long=text.length>8;add(g,sleeve(R,{seg:56,rows:20,pow,cap:0,y0:.925,y1:1.4,out:.001,fold:(y,a)=>.0012*crease(y,a,13,3)}),cloth(color));for(const y of[.985,1.1])band(g,R,y,.05,SIL,o);print(g,R,text,long?.28:.23,long?.036:.055,0,1.235,true,'#1b2430',pow,.007);print(g,R,text,.12,long?.017:.03,.08,1.235,false,'#1b2430',pow,.007);patch(g,R,0,1.16,.008,.43,'#59606a',{out:.007,pow});return g;}
  overVest(g,R,color,cut==='J'?.79:.925);const o={...O,out:.0175};for(const y of cut==='J'?[.92,1.08]:[.985,1.1])band(g,R,y,.05,SIL,o);for(const s of[1,-1]){patch(g,R,s*.1,1.235,.042,.27,SIL,{out:.0175});patch(g,R,s*.1,1.235,.042,.27,SIL,{out:.0175,back:true});}patch(g,R,0,1.1,.008,.5,'#59606a',{out:.019});return g;},
 // Repères du chef d'agrès : radio sur le torse et pattes d'épaule jaunes.
 chief:({cut})=>{const g=new T.Group(),R=RING[cut],z=surf(R,-.095,1.24)+.03;g.userData.rings=R;bx(g,.052,.105,.034,'#1c2125',-.1,1.23,z);add(g,new T.CylinderGeometry(.005,.005,.09,8),'#15181a',-.116,1.32,z);for(const s of[1,-1]){const e=bx(g,.09,.012,.075,'#e6b830',s*(cut==='J'?.15:.135),cut==='J'?1.424:1.402,-.012);e.rotation.z=-s*.4;}return g;},
 // Matériel porté dans le dos ou à la main.
 rucksack:({color})=>{const g=new T.Group();g.userData.rings=TORSO;const c=mat(color,.85),d=mat(mix(color,'#000000',.22),.85);bx(g,.31,.42,.17,c,0,1.14,-.225,.35);bx(g,.23,.17,.06,d,0,1.05,-.325,.35);bx(g,.29,.026,.012,SIL,0,1.2,-.311);bx(g,.27,.03,.15,d,0,1.33,-.225,.4);for(const s of[1,-1])strap(g,[[s*.09,1.32,-.15],[s*.1,1.415,-.08],[s*.105,1.42,-.01],[s*.105,1.33,.105],[s*.11,1.2,.128],[s*.15,1.06,.08],[s*.15,1.02,-.12]],.04,'#22292d');return g;}
};
// ---------- Cuisson : un membre = un maillage ----------
const LEVELS=[{q:.75,min:0},{q:.34,min:.011},{q:.11,min:.04}],baked=new Map();
const skin=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,shadowSide:T.BackSide,roughness:1,metalness:1});skin.userData.shared=true;skin.name='Personnage';
skin.onBeforeCompile=s=>{s.vertexShader='attribute vec2 finish;varying vec2 vFinish;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFinish=finish;');s.fragmentShader='varying vec2 vFinish;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vFinish.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vFinish.y;');};
skin.customProgramCacheKey=()=>'personnage';
export const BODY_MATERIAL=skin;
function cook(root,level){
 const parts=[],extras=[],inv=new T.Matrix4(),rel=new T.Matrix4(),v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3(),c=new T.Color(),t=new T.Color();let count=0,total=0;
 root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();
 root.traverse(o=>{if(!o.isMesh||!o.visible)return;const m=o.material,g=o.geometry;rel.multiplyMatrices(inv,o.matrixWorld);
  if(level&&LEVELS[level].min){if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere.radius*rel.getMaxScaleOnAxis()<LEVELS[level].min)return;}
  if(m.map||m.userData.keep||m.transparent&&!level){if(level&&!m.userData.keep)return;m.userData.shared=true;const e=g.clone();e.applyMatrix4(rel);if(rel.determinant()<0)flip(e);e.userData.shared=true;extras.push({geometry:e,material:m});return;}
  parts.push({g,m,rel:rel.clone()});count+=g.attributes.position.count;total+=g.index?g.index.count:g.attributes.position.count;});
 const P=new Float32Array(count*3),N=new Float32Array(count*3),C=new Float32Array(count*3),R=new Uint8Array(count*2),I=count>65535?new Uint32Array(total):new Uint16Array(total);let at=0,io=0;
 for(const {g,m,rel}of parts){const p=g.attributes.position,q=g.attributes.normal,k=m.vertexColors&&g.attributes.color,neg=rel.determinant()<0;nm.getNormalMatrix(rel);c.copy(m.color);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);t.copy(c);if(m.userData.tint)t.copy(m.userData.tint(v.x,v.y,v.z));v.applyMatrix4(rel);n.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();const a=(at+i)*3;P[a]=v.x;P[a+1]=v.y;P[a+2]=v.z;N[a]=n.x;N[a+1]=n.y;N[a+2]=n.z;C[a]=t.r*(k?k.getX(i):1);C[a+1]=t.g*(k?k.getY(i):1);C[a+2]=t.b*(k?k.getZ(i):1);R[(at+i)*2]=m.roughness*255;R[(at+i)*2+1]=m.metalness*255;}
  const M=g.index?g.index.count:p.count,ix=j=>(g.index?g.index.getX(j):j)+at;for(let j=0;j<M;j+=3){I[io++]=ix(j);I[io++]=ix(neg?j+2:j+1);I[io++]=ix(neg?j+1:j+2);}at+=p.count;g.dispose();}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(P,3));geometry.setAttribute('normal',new T.BufferAttribute(N,3));geometry.setAttribute('color',new T.BufferAttribute(C,3));geometry.setAttribute('finish',new T.BufferAttribute(R,2,true));geometry.setIndex(new T.BufferAttribute(I,1));geometry.computeBoundingBox();geometry.computeBoundingSphere();geometry.userData.shared=true;
 return {geometry,extras};
}
const flip=g=>{const x=g.index;if(x)for(let i=0;i<x.count;i+=3){const a=x.getX(i+1);x.setX(i+1,x.getX(i+2));x.setX(i+2,a);}};
const make=(key,level,build)=>{const k=key+'|'+level;if(!baked.has(k)){Q=LEVELS[level].q;try{baked.set(k,build(level));}finally{Q=1;}}return baked.get(k);};
const known=(key,level)=>baked.has(key+'|'+level);
// Corps d'une tenue : torse, jambes et bras, chacun ramené à son articulation.
const HIP=.86,SHOULDER=1.345,NECK=1.452;
const bodyParts=(look,o,level)=>{const g=LOOKS[look]({...o,face:F[o.face]}),{legs,arms}=g.userData,limb=[...legs,...arms];for(const l of limb)g.remove(l);const torso=cook(g,level);return [torso,...limb.map(l=>{const w=new T.Group();l.position.x=0;l.position.y=0;w.add(l);return cook(w,level);})];};
const limbX=(look,o)=>{const j=['fire','forest','road','chemical','wasps','specialist'].includes(look),w=o.woman;return [.094*(w?1.02:1),j?.206:w?.168:.19];};
const bakeHead=(face,hair,level)=>cook(helmetSpace((H,g)=>{head(g,F[face],hair);const h=g.userData.head;h.position.set(0,0,0);}),level);
const bakeHat=(style,color,opt,level)=>cook(helmetSpace(H=>HAT[style](H,color,opt)),level);
// ---------- Personne ----------
const SIZE=1.06,PANTS=['#3f5877','#2c3036','#6b5d4a','#4a4f57','#2f3f57'],SHOES=['#e2ded4','#2a2c2e','#6b4a2e','#3b3f45'],HAIRLESS=new Set(['f1','f2','dive','hood']);
const CUT={fire:'J',forest:'J',road:'J',chemical:'J',wasps:'J',specialist:'J'};
let serial=0;const people=new Set();
export const peopleCount=()=>people.size;
const mesh=()=>{const m=new T.Mesh(new T.BufferGeometry(),skin);m.castShadow=m.receiveShadow=true;return m;};
function show(m,part){if(m.geometry===part.geometry)return;m.geometry=part.geometry;for(const e of m.userData.extras||[])e.removeFromParent();m.userData.extras=part.extras.map(({geometry,material})=>{const e=new T.Mesh(geometry,material);e.name='Détail';e.receiveShadow=true;e.raycast=()=>{};m.add(e);return e;});}
function refresh(g,level=g.userData.human.level){
 const h=g.userData.human,parts=make(h.bodyKey,level,l=>bodyParts(h.look,h.o,l));h.level=level;
 parts.forEach((p,i)=>show(g.children[i],p));
 // De loin (plus de 42 m), l'ombre du torse et des jambes suffit.
 for(const i of[3,4,5])g.children[i].castShadow=level<2;
 const hat=h.hat,on=hat&&hat.node.visible,hair=!(on&&HAIRLESS.has(hat.style)),key=`tete|${h.o.face}|${hair}`;h.hair=hair;
 show(h.head,make(key,level,l=>bakeHead(h.o.face,hair,l)));
 if(hat)show(hat.mesh,make(hat.key,level,l=>bakeHat(hat.style,hat.color,hat.opt,l)));
 for(const s of Object.values(h.gear))show(s,make(s.userData.key,level,l=>cook(GEAR[s.userData.kind](s.userData.args),l)));
}
const place=g=>{const h=g.userData.human,k=h.k,lift=h.lift||0,[lx,ax]=limbX(h.look,h.o);[[0,0],[-lx,HIP],[lx,HIP],[-ax,SHOULDER],[ax,SHOULDER]].forEach(([x,y],i)=>{const m=g.children[i];m.position.set(x*k,y*k+lift,0);m.scale.setScalar(k);});h.head.position.set(0,NECK*k+lift,0);h.head.scale.setScalar(k);if(h.hat){h.hat.node.position.copy(h.head.position);h.hat.node.scale.setScalar(k);}for(const s of Object.values(h.gear)){s.position.y=lift;s.scale.setScalar(k);}};
// Pieds posés sur la chaussée ou le trottoir : le jeu place les personnes à la hauteur zéro.
function stand(g,height){const h=g.userData.human,d=height-(h.lift||0);if(Math.abs(d)<.002)return;for(const c of g.children)c.position.y+=d;h.lift=height;}
let ground=null;export const setGround=f=>{ground=f;};
// Ordre des enfants conservé dans tout le jeu : [0] torse, [1][2] jambes, [3][4] bras, [5] tête.
export function createHuman(parent,x,z,look='civil',o={}){
 const g=new T.Group(),n=serial++;g.position.set(x,0,z);parent.add(g);g.userData.person=true;
 const face=o.face||FACES[n%FACES.length];g.userData.human={n,level:2,gear:{},o:{face},k:SIZE};
 for(let i=0;i<5;i++)g.add(mesh());const head=mesh();g.add(head);g.userData.human.head=head;people.add(g);wear(g,look,o);return g;
}
// Change la tenue sans recréer la personne : visage, équipements et animation sont gardés.
export function wear(g,look,o={}){
 const h=g.userData.human,face=o.face||h.o.face,woman=look==='civil'&&WOMEN.includes(face),n=h.n,d=look==='civil'?{face,woman,tall:woman?.96:1,top:o.top||'#394e66',pants:o.pants||PANTS[n%5],shoes:SHOES[(n*3)%4],style:o.style??(n*5+1)%3}:{face,...(o.top?{top:o.top}:{}),...(o.vest?{vest:o.vest}:{}),...(o.cover?{cover:true}:{})};
 const key=['corps',look,F[face].skin,d.woman?1:0,d.top||'',d.pants||'',d.shoes||'',d.style??'',d.vest||'',d.cover?1:0].join('|');if(h.bodyKey===key&&h.o.face===face)return g;
 h.look=look;h.o=d;h.bodyKey=key;h.k=SIZE*(d.tall||1);const cut=CUT[look]||(FORCE_TEXT[look]?'P':d.woman?'W':'T');h.cut=cut;
 for(const s of Object.values(h.gear)){if(s.userData.args.cut&&(s.userData.args.cut!==cut||s.userData.kind==='vest'&&cut==='P'))regear(s,{...s.userData.args,cut,...(cut==='P'?{text:FORCE_TEXT[look]}:{})});}
 refresh(g);place(g);if(g.userData.rankPatch)setPatch(g);return g;
}
// Même visage pour la même personne, homme ou femme selon son prénom.
export function setFace(g,id,woman=false){const list=woman?WOMEN:MEN,h=g.userData.human;if(h)wear(g,h.look,{...h.o,face:list[Math.abs(id*7+3)%list.length]});}
export function setHat(g,style,color,name,opt={}){
 const h=g.userData.human;let hat=h.hat;if(!hat){const node=new T.Group(),m=mesh();node.add(m);g.add(node);hat=h.hat={node,mesh:m};}
 const key=`coiffe|${style}|${color}|${JSON.stringify(opt)}`;if(hat.key===key)return hat.node;
 Object.assign(hat,{style,color,opt,key});hat.node.name=name;hat.node.userData.color=color;refresh(g);place(g);return hat.node;
}
export const recolorHat=(g,color)=>{const hat=g.userData.human?.hat;if(hat&&hat.color!==color)setHat(g,hat.style,color,hat.node.name,hat.opt);};
const regear=(s,args)=>{s.userData.args=args;s.userData.key=s.userData.kind+JSON.stringify(args);};
export function setGear(g,kind,name,args={}){
 const h=g.userData.human;let s=h.gear[kind];if(!s){s=mesh();s.userData.kind=kind;h.gear[kind]=s;g.add(s);}
 s.name=name;const before=s.userData.key;regear(s,{...args,...(kind==='vest'||kind==='chief'?{cut:h.cut}:{}),...(kind==='vest'&&h.cut==='P'?{text:FORCE_TEXT[h.look]}:{})});if(s.userData.key!==before){refresh(g);place(g);}return s;
}
// Sous le gilet jaune, les poches et inscriptions du gilet pare-balles ne se voient plus.
export function coverArmor(g,on){const h=g.userData.human;if(h?.cut==='P'&&!!h.o.cover!==on)wear(g,h.look,{...h.o,cover:on});}
export const gear=(g,kind)=>g.userData.human?.gear[kind]||null;
// Point du torse où poser un galon ou un badge, dans le repère de la personne.
export function chestPoint(g,x,y,out=.006){const h=g.userData.human,R=RING[h.cut],z=surf(R,x,y),e=.01;return {x:x*h.k,y:y*h.k,z:(z+out)*h.k,yaw:-Math.atan2(surf(R,x+e,y)-surf(R,x-e,y),2*e),pitch:Math.atan2(surf(R,x,y+e)-surf(R,x,y-e),2*e)};}
export function setPatch(g){if(!g.userData.human)return;const p=g.userData.rankPatch,vest=gear(g,'vest'),at=chestPoint(g,.09,1.19,vest?.visible?.023:.0125);p.position.set(at.x,at.y+(g.userData.human.lift||0),at.z);p.rotation.set(-at.pitch,at.yaw,0);p.scale.setScalar(.5);}
// Main fermée, dans le repère du bras : pour accrocher un outil.
export const HAND=[0,-.575,.085];
// Bras tendus vers l'avant et ramenés au centre pour tenir une lance ou un outil à deux mains.
export function holdForward(g,on=true,lift=0){const [l,r]=[g.children[3],g.children[4]];l.rotation.x=on?-.95-lift:0;r.rotation.x=on?-1.2-lift:0;l.rotation.z=on?.3:0;r.rotation.z=on?-.3:0;}
// ---------- Niveau de détail ----------
const NEAR=11,MID=42,MAX_NEAR=8;let turn=0;const seen=new T.Vector3(),list=[];
export const crowdStats={near:0,mid:0,far:0};
export function updateCrowd(camera,force=false){
 const now=performance.now();if(!force&&now-turn<90)return;turn=now;list.length=0;
 for(const g of people){if(!g.parent||g.userData.removed){people.delete(g);continue;}let shown=true;for(let o=g;o;o=o.parent)if(!o.visible){shown=false;break;}if(!shown)continue;const h=g.userData.human;h.d=seen.setFromMatrixPosition(g.matrixWorld).distanceTo(camera.position);list.push(g);if(ground&&h.d<MID)stand(g,Math.abs(seen.y)<.02&&Math.abs(g.rotation.x)<.3&&Math.abs(g.rotation.z)<.3?ground(seen.x,seen.z):0);}
 list.sort((a,b)=>a.userData.human.d-b.userData.human.d);crowdStats.near=crowdStats.mid=crowdStats.far=0;let work=2;
 list.forEach((g,i)=>{const h=g.userData.human,near=NEAR*(h.level===0?1.12:1),mid=MID*(h.level<=1?1.1:1),want=h.d<near&&i<MAX_NEAR?0:h.d<mid?1:2,hat=h.hat,hair=!(hat?.node.visible&&HAIRLESS.has(hat.style));
  if(want!==h.level||hair!==h.hair){const ready=known(h.bodyKey,want)&&known(`tete|${h.o.face}|${hair}`,want);if(ready||work>0||force){if(!ready)work--;refresh(g,want);}}
  crowdStats[['near','mid','far'][h.level]]++;});
}

// Modèles de personnes gardés en mémoire (tenue × visage × distance) : au-delà du plafond, ceux que personne ne porte sont libérés et seront refaits au besoin.
export const bakedCount=()=>baked.size;
export function trimBaked(limit){
 if(baked.size<=limit)return 0;const used=new Set();let freed=0;for(const g of people)if(g.parent&&!g.userData.removed)g.traverse(o=>{if(o.geometry)used.add(o.geometry);});
 for(const [key,value]of baked){if(baked.size<=limit)break;const parts=[value].flat();if(parts.some(p=>used.has(p.geometry)))continue;for(const p of parts){p.geometry.dispose();for(const e of p.extras||[])e.geometry.dispose();}baked.delete(key);freed++;}
 return freed;
}
