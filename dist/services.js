// Services que le chef d'agrès peut rejoindre : mots, central radio et tenues propres à chacun.
const FIRE_OUTFITS={station:'Caserne',sport:'Sport',ceremony:'Cérémonie',sap:'Secours',road:'Secours routier',fire:'Feu',fireAri:'Feu + ARI',forest:'Forêt',water:'Eau',ropes:'Cordes',chemical:'Chimique',wasps:'Guêpes'};
export const SERVICES={
 pompiers:{label:'Pompiers',post:'Chef d’agrès',chief:'chef d’agrès',tablet:'TABLETTE CA · SDIS 41',central:'CODIS 41',ack:'CODIS : bien reçu',radioTo:'CODIS',base:'CIS',team:'sapeurs',wait:'Le CODIS déclenche votre engin : le bipeur sonne au départ.',outfits:FIRE_OUTFITS},
 samu:{label:'SAMU',post:'Médecin SMUR',chief:'médecin',tablet:'SMUR · SAMU 41',central:'CENTRE 15',ack:'Centre 15 : bien reçu',radioTo:'Centre 15',base:'CH',team:'soignants',wait:'Le Centre 15 vous engage : le bipeur sonne au départ.',outfits:{smur:'SMUR',ward:'Hôpital'}}
};
export const serviceOf=e=>e?.kind==='SAMU'?'samu':'pompiers';
export const serviceWords=e=>SERVICES[serviceOf(e)];
// Service d'après l'engin retenu d'une garde à l'autre.
export const serviceOfId=id=>/^SMUR/.test(id||'')?'samu':'pompiers';
