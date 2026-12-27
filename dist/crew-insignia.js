import * as T from 'three';
import {crewIdentity,isWoman} from './crew-identity.js';
import {recolorHat,setFace,setGear,setPatch,coverArmor} from './human-model.js';
let state;
const geometries=new Map(),material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85});material.userData.shared=true;
export function setInsigniaState(value){state=value;}
// Independently drawn chest patches, based on DGSCGC annex A.1 (2017).
function geometry(grade){
 if(geometries.has(grade))return geometries.get(grade);
 const positions=[],colors=[],silver='#e4e9eb',red='#d5443d',gold='#dec477';
 const polygon=(points,color,z=0)=>{const c=new T.Color(color);for(let i=1;i<points.length-1;i++)for(const [x,y]of[points[0],points[i],points[i+1]]){positions.push((x-.5)*.13,(y-.5)*.13,z);colors.push(c.r,c.g,c.b);}};
 const rect=(x,y,w,h,c,z=.001)=>polygon([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,z);
 rect(0,0,1,1,'#1f2b39',0);
 const diagonal=(n,c)=>{for(let i=0;i<n;i++){const x=.14+i*.21;polygon([[x,.15],[x+.12,.15],[x+.43,.85],[x+.31,.85]],c,.001);}};
 if(grade==='Sergent'){diagonal(1,red);polygon([[.165,.18],[.235,.18],[.515,.82],[.445,.82]],silver,.002);}
 else if(grade==='Caporal')diagonal(2,red);
 else if(grade==='Caporal-chef')diagonal(3,red);
 else if(grade==='Adjudant'){rect(.12,.39,.76,.22,gold);rect(.12,.485,.76,.035,red,.002);}
 else {const n={Infirmier:1,Lieutenant:2,Capitaine:3,Commandant:4,'Lieutenant-colonel':5,Colonel:5}[grade]||0;for(let i=0;i<n;i++)rect(.12,.5+(i-(n-1)/2)*.15-.04,.76,.08,grade==='Lieutenant-colonel'&&i%2?gold:silver);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();geometries.set(grade,g);return g;
}
export function applyPersonInsignia(model,person,profile=state?.playerProfile){
 if(!model||!person){if(model?.userData.rankPatch)model.userData.rankPatch.visible=false;return;}
 const identity=crewIdentity(person,profile),grade=identity.grade;let patch=model.userData.rankPatch;
 if(!patch){patch=new T.Mesh(geometry(grade).clone(),material);patch.userData.grade=grade;patch.name='Galon de poitrine';model.add(patch);model.userData.rankPatch=patch;setPatch(model);}
 if(patch.userData.grade!==grade){patch.geometry.dispose();patch.geometry=geometry(grade).clone();patch.userData.grade=grade;}
 patch.visible=true;if(model.userData.personId!==person.id&&person.role!=='captain')setFace(model,person.id,isWoman(identity.name));model.userData.personId=person.id;model.userData.personGrade=grade;
}
export function applyEngineInsignia(model,engine,index=0){
 const ids=engine?.crewIds||[],roster=engine?.localVolunteer?engine.localCrew:state?.roster;
 const command=engine?.firstAid||['FPT','CCF','EPA'].includes(engine?.kind);
 const hasChief=engine?.kind&&!['VLCG','VLI','VLCS'].includes(engine.kind);
 let ordered=ids;if(hasChief&&ids.length){const key=ids.join(':');if(engine.commandCrewKey!==key){const leader=ids.reduce((best,id)=>{const a=roster?.find(p=>p.id===best),b=roster?.find(p=>p.id===id);return b&&(!a||crewIdentity(b,state?.playerProfile).rank>crewIdentity(a,state?.playerProfile).rank)?id:best;},ids[0]);engine.commandCrewOrder=[leader,...ids.filter(id=>id!==leader)];engine.commandCrewKey=key;}ordered=engine.commandCrewOrder;}
 const id=ordered[index%Math.max(1,ordered.length)],person=roster?.find(p=>p.id===id);
 if(command&&index===0)markChief(model);if(model?.userData.breathingApparatus)model.userData.breathingApparatus.visible=!['VSR','VPL'].includes(engine?.kind)&&!(engine?.kind==='EPA'&&index===0);
 applyPersonInsignia(model,person);
 const color=person?.role==='captain'||engine?.kind==='VLCG'?'white':hasChief&&index===0?'yellow':'orange';
 // Gilet haute visibilité sur accident de la route seulement ; la chasuble blanche du commandement reste partout.
 setHighVisibility(model,state?.calls?.some(c=>c.id===engine?.call&&c.status!=='closed'&&(c.type==='AVP'||color==='white')),color);
}

const VEST={white:'#f0f1e9',yellow:'#dbe83d',orange:'#ef832a'};
export function setHighVisibility(model,enabled,color='yellow'){
 if(!model)return;if(model.userData.outfit==='command'){enabled=true;color='white';}
 let vest=model.userData.highVisibility;if(!vest&&!enabled)return;
 if(!vest||enabled&&vest.userData.color!==color){vest=setGear(model,'vest','Gilet haute visibilité',{color:VEST[color]||VEST.yellow});vest.userData.color=color;model.userData.highVisibility=vest;}
 if(vest.visible!==!!enabled||!vest.userData.placed){vest.visible=!!enabled;vest.userData.placed=true;coverArmor(model,!!enabled);if(model.userData.rankPatch)setPatch(model);}
}

// Convention du jeu : casque jaune, radio et pattes d'épaule pour le chef d'agrès, grade et EPI réels conservés.
function markChief(model){
 if(!model||model.userData.chiefMarked)return;model.userData.chiefMarked=true;model.userData.operationalRole='chef-agres';model.name='Chef d’agrès';
 if(model.userData.interventionHelmet)recolorHat(model,'#e6b830');
 setGear(model,'chief','Radio chef d’agrès');
}
