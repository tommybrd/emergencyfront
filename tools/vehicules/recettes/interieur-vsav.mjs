// Intérieur de cellule sanitaire · d'après « interieur vsav » de steve le skieur (3D Warehouse).
const paint={material_43:'#ced904',Translucent_Glass_Safety:'#cdebf5',Translucent_Glass_Gray:'#8a9494',alluminio_grezzo:'#a7a6ab',acciaio_infissi:'#525348',caja_guantes:'#6a4678',caja_guantes_3:'#c0b0cb',caja_guantes_4:'#eeedf2'};
export default {
 id:'interieur-vsav',source:'interieur-vsav/interieur-vsav.zip',convert:{lamps:false},
 flat:true,color:m=>paint[m.name], // images réduites à leur couleur moyenne
 // Marque du fabricant du brancard, en image, et plafond (refait dans le jeu avec son éclairage).
 drop:(t,m)=>[1,4,7].every(i=>t.p[i]>1.74)||m.image!==null&&m.name==='material',
 group:t=>t.node.split('/').slice(3).join('/')||'cellule',
 limit:g=>g==='cellule'?.002:/Instance_6/.test(g)?.016:.007,
 locked:()=>false,cut:l=>l,lamps:()=>[],
 part:t=>/SketchUp_Instance_6(\/|$)/.test(t.node)?'brancard':'cellule',
};
