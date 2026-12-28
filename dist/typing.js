// Vrai seulement quand le joueur écrit du texte. Un menu, une case ou un curseur resté actif ne doit pas garder les flèches du personnage ni celles de la carte.
const KEYLESS=new Set(['checkbox','radio','range','button','submit','reset','color','file','image']);
export const isTyping=el=>!!el&&(!!el.isContentEditable||el.tagName==='TEXTAREA'||el.tagName==='INPUT'&&!KEYLESS.has(String(el.type||'text').toLowerCase()));
