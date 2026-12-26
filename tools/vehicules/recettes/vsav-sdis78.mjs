// VSAV cellule sur Renault Master · d'après « VSAV SDIS 78 » de Joachim (3D Warehouse).
// Le nom du service réel et la plaque d'origine ne sont pas repris.
import {center,slices} from '../decoupe.mjs';
const RED='#c71712',YELLOW='#ffbf00',CHEVRON='#ccd816';
export const DOOR={x:.967,y0:.275,y1:2.23,z:-2.79};
const paint={material_13:CHEVRON,material_4:CHEVRON,material_14:RED,material_7:RED,material_11:RED,pneu:'#1d1d1d',under2:'#17191a',__Color_D01_1:YELLOW,_0105_Navy:'#1a2a9c'};
const lettering=(t,m)=>m.name==='_0128_White'&&Math.abs(center(t,0))>1.03,bar={group_12:'Avant',group_32:'Arriere'},group=t=>t.node.split('/')[2]||'';
const erased=(t,m)=>lettering(t,m)&&center(t,0)<0&&center(t,1)>1.66&&center(t,1)<1.82;
export default {
 id:'vsav-sdis78',source:'vsav-sdis78/vsav-sdis78.zip',convert:{lamps:false},
 flat:true,color:m=>paint[m.name], // images réduites à leur couleur moyenne
 drop(t,m){
  const g=group(t),x=center(t,0),y=center(t,1),z=center(t,2);
  // Plaque d'origine, pictogrammes en image (redessinés dans le jeu) et verres transparents des feux.
  if(g==='group_4'||/^image_/.test(g)||m.image!==null&&m.name==='material')return true;
  if(bar[g]&&m.name==='Translucent_Glass_Gray'||m.name==='material_28')return true;
  // « des YVELINES » côté gauche : lettres posées sur la tôle.
  return lettering(t,m)&&x>0&&y>1.9&&z<-1.5;
 },
 limit:g=>['group_1','group_39'].includes(g)?.0025:bar[g]?.0025:g.length?.008:.005,
 locked:(t,m)=>lettering(t,m),
 // « SAPEURS-POMPIERS » est recentré côté gauche ; les lettres sont décollées de la tôle.
 shift:(t,m)=>lettering(t,m)&&group(t)?[Math.sign(center(t,0))*.004,0,center(t,0)>0&&center(t,1)>1.9?-.53:0]:null,
 cut(list){
  const rear=[],rest=[],leds={group_12:[],group_32:[]};
  for(const t of list){const g=group(t);if(bar[g]&&t.lamp)leds[g].push(t);else([2,5,8].every(i=>t.p[i]<DOOR.z)&&!g?rear:rest).push(t);}
  for(const [g,l]of Object.entries(leds)){const xs=l.flatMap(t=>[t.p[0],t.p[3],t.p[6]]),a=xs.reduce((n,v)=>Math.min(n,v),9),b=xs.reduce((n,v)=>Math.max(n,v),-9);slices(l,0,Array.from({length:7},(_,i)=>a+(b-a)*(i+1)/8)).forEach((part,i)=>rest.push(...part.map(t=>({...t,part:'feu'+bar[g]+i}))));}
  return [...rest,...slices(rear,0,[-DOOR.x,0,DOOR.x]).flatMap(l=>slices(l,1,[DOOR.y0,DOOR.y1]).flat())];
 },
 // Côté droit, « des YVELINES » est découpé dans la tôle : repeint en rouge.
 tag:(t,m)=>erased(t,m)?{...t,paint:RED}:bar[group(t)]&&m.name!=='_0136_Charcoal'?{...t,lamp:true}:t,
 part(t,m){
  if(t.part)return t.part;const g=group(t),x=center(t,0),y=center(t,1),z=center(t,2);
  if(bar[g])return 'socle'+bar[g];if(g==='group_1')return 'calandre1';if(g==='group_39')return 'calandre0';
  if(m.name==='_0131_Silver'&&!g&&z>2.3&&y>.8&&Math.abs(x)>.5)return x>0?'phareGauche':'phareDroit';
  const mark=!t.paint&&(lettering(t,m)&&!erased(t,m)||[paint.material_13,YELLOW].includes(paint[m.name]))&&!(y>1.75&&z>1.5&&Math.abs(x)<.7);
  if(!g&&z<DOOR.z&&Math.abs(x)<DOOR.x&&y>DOOR.y0&&y<DOOR.y1)return (x>0?'porteGauche':'porteDroite')+(mark?'Marquage':'');
  return mark?'marquage':'corps';
 },
 lamps:()=>[],
};
