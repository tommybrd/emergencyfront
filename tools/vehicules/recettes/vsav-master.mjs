// VSAV sur Renault Master · d'après « Nouveaux VSAV SDMIS 69 » de Kive365 (3D Warehouse).
// Les logos des services réels ne sont pas repris : les zones concernées sont repeintes.
import {center,slices} from '../decoupe.mjs';
const RED='#cf292d',YELLOW='#ffbf00';
export const DOOR={x:.885,y0:.585,y1:2.375};
const paint={phare_rouge:'#e8902c',Metal_Steel_Textured_White:'#aeb4b4',under2:'#17191a',pneu:'#212528',texture_led:'#9fb0b8',material_21:'#e6ea2c',material_22:RED,_1:'#8d9aa2',__0128_White_4:'#efefec',_Color_004_:'#b9c0c2',logo_sdis_2:RED,Color_A06:RED,material_24:'#a4141a',Color_E14:'#14191c',__Color_D03_1:'#efe9d0'};
const text=(t,m)=>m.name==='Color_000'&&Math.abs(center(t,0))>.9&&center(t,2)<.95&&center(t,2)>-2.6&&center(t,1)>1.13&&center(t,1)<2.25;
// Côté droit, le « D » de « DE » est plein dans le fichier d'origine : on reprend celui de « D'ASSISTANCE », sur un fond rouge.
const box=(t,a,b)=>center(t,0)<-1&&center(t,1)>1.18&&center(t,1)<1.275&&[2,5,8].every(i=>t.p[i]>a-.002&&t.p[i]<b+.002);
function mendLetter(list){
 const bad=list.filter(t=>t.white&&box(t,-1.913,-1.855)),good=list.filter(t=>t.white&&box(t,-1.101,-1.043)),tin=list.find(t=>t.tin);if(!bad.length||good.length<20)throw Error('Lettre à réparer introuvable');
 const a=[-1.0855,1.192,-1.914],b=[-1.0825,1.263,-1.914],c=[-1.0825,1.263,-1.854],d=[-1.0855,1.192,-1.854];
 return [...list.filter(t=>!bad.includes(t)),...good.map(t=>({...t,p:t.p.map((v,i)=>i%3===2?v-.812:v)})),{...tin,p:[...a,...c,...b]},{...tin,p:[...a,...d,...c]}];
}
export default {
 id:'vsav-master',source:'vsav-sdmis69/vsav69.zip',
 color:m=>paint[m.name],
 // group_6 : plaque « 6 » d'origine, remplacée par la nôtre ; material_29 : reliquat d'inscription.
 drop:(t,m)=>/\/group_6(\/|$)/.test(t.node)||m.name==='material_29',
 // Les éléments très détaillés mais minuscules supportent un allègement plus fort.
 limit:group=>group?.length?.012:.006,
 part(t,m){
  const g=t.node.split('/')[2]||'',x=center(t,0),y=center(t,1),z=center(t,2);
  if(['group_10','group_15'].includes(g))return 'socleAvant';
  if(g==='group_18')return 'socleArriere';
  if(m.name==='_0131_Silver'&&!g&&z>2.3&&y>.8&&Math.abs(x)>.55)return x>0?'phareGauche':'phareDroit';
  const inDoor=z<-2.62&&Math.abs(x)<DOOR.x&&y>DOOR.y0&&y<DOOR.y1;
  const mark=['material_21','Color_D01'].includes(m.name)||text(t,m);
  if(inDoor)return (x>0?'porteGauche':'porteDroite')+(mark?'Marquage':'');
  return mark?'marquage':'corps';
 },
 // Inscriptions : lettres fines, jamais allégées.
 locked:(t,m)=>text(t,m),
 // La face arrière est tranchée au contour des portes et sur leur joint central.
 tag:(t,m)=>({...t,white:['Color_000','material'].includes(m.name),tin:m.name==='Color_A06'}),
 cut(source){
  const list=mendLetter(source);
  const rear=[],rest=[];for(const t of list)([2,5,8].every(i=>t.p[i]<-2.55)&&!/group_/.test(t.node)?rear:rest).push(t);
  return [...rest,...slices(rear,0,[-DOOR.x,0,DOOR.x]).flatMap(l=>slices(l,1,[DOOR.y0,DOOR.y1]).flat())];
 },
 // Rampe arrière : huit modules bleus indépendants, comme les autres rampes du jeu.
 lamps(lamps){
  const front=lamps.filter(l=>l.zone==='avant').sort((a,b)=>a.mid[0]-b.mid[0]).map((l,i)=>['feuAvant'+i,l.tris]),rear=lamps.filter(l=>l.zone==='arrière').sort((a,b)=>a.mid[0]-b.mid[0]);
  const out=[...front];let n=0;for(const l of rear){const a=l.mid[0]-l.size[0]/2,s=l.size[0]/4;for(const part of slices(l.tris,0,[a+s,a+2*s,a+3*s]))out.push(['feuArriere'+n++,part]);}
  return out;
 },
};
