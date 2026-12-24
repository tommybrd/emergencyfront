// Services que le chef d'agrès peut rejoindre : mots, central radio et tenues propres à chacun.
const FIRE_OUTFITS={station:'Caserne',sport:'Sport',ceremony:'Cérémonie',sap:'Secours',road:'Secours routier',fire:'Feu',fireAri:'Feu + ARI',forest:'Forêt',water:'Eau',ropes:'Cordes',chemical:'Chimique',wasps:'Guêpes'};
export const SERVICES={
 pompiers:{label:'Pompiers',post:'Chef d’agrès',chief:'chef d’agrès',tablet:'TABLETTE CA · SDIS 41',central:'CODIS 41',ack:'CODIS : bien reçu',radioTo:'CODIS',base:'CIS',back:'Votre engin rentre au CIS',team:'sapeurs',wait:'Le CODIS déclenche votre engin : le bipeur sonne au départ.',outfits:FIRE_OUTFITS},
 samu:{label:'SAMU',post:'Médecin SMUR',chief:'médecin',tablet:'SMUR · SAMU 41',central:'CENTRE 15',ack:'Centre 15 : bien reçu',radioTo:'Centre 15',base:'CH',back:'Votre engin rentre au CH',team:'soignants',wait:'Le Centre 15 vous engage : le bipeur sonne au départ.',outfits:{smur:'SMUR',ward:'Hôpital'}},
 police:{label:'Police',post:'Chef de bord',chief:'chef de bord',tablet:'POLICE · CENTRE 17',central:'CENTRE 17',ack:'17 : bien reçu',radioTo:'17',back:'Votre patrouille se replace',team:'policiers',waiting:'En patrouille',wait:'Vous patrouillez : le 17 vous envoie sur les appels.',outfits:{police:'Police',bac:'BAC',gendarme:'Gendarmerie'}}
};
export const serviceOf=e=>e?.kind==='SAMU'?'samu':e?.kind==='POLICE'?'police':'pompiers';
export const serviceWords=e=>SERVICES[serviceOf(e)];
// Service d'après l'engin retenu d'une garde à l'autre.
export const serviceOfId=id=>/^SMUR/.test(id||'')?'samu':/^(Police|BAC|GN) \d/.test(id||'')?'police':'pompiers';
// Patrouilles proposées : la force tenue se lit dans le nom de l'unité.
export const POLICE_POSTS=[{id:'Police 1',label:'Police 1 · Police nationale'},{id:'BAC 1',label:'BAC 1 · anti-criminalité'},{id:'GN 1',label:'GN 1 · Gendarmerie, hors de la ville'}];
export const forceOfId=id=>/^BAC/.test(id||'')?'BAC':/^GN/.test(id||'')?'GN':'PN';
