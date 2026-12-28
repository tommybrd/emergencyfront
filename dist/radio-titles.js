// Titre court d'un message en attente sur la radio du chef d'agrès : on lit d'abord de quoi il s'agit.
// Le premier motif reconnu l'emporte ; l'état des moyens passe avant le détail du bilan.
const TITLES=[
 [/^Bilan SAMU/,'Bilan au SAMU'],[/Moyens suffisants|Secours suffisants/,'Secours suffisants'],[/Renfort nécessaire/,'Secours insuffisants'],[/Renfort engagé · arrivée/,'Renfort attendu'],[/Moyens à confirmer|^Reconnaissance en cours/,'Reconnaissance'],
 [/^Aucun (?:feu|incendie)|absence d’incendie/,'Aucun feu constaté'],[/^Feu confirmé/,'Feu confirmé'],[/^Foyer éteint/,'Feu éteint'],[/^Propagation enrayée/,'Feu en régression'],[/feu se propage/,'Feu en propagation'],[/^Reprise d’un foyer/,'Reprise de feu'],
 [/Demande de VSAV supplémentaires/,'Demande de VSAV'],[/SMUR conseillé/,'Demande de SMUR'],[/plongeurs nécessaires/,'Demande de plongeurs'],[/Renfort (?:VSR|FPTSR|VSR ou FPTSR) demandé/,'Demande de FPTSR'],[/Renfort EPA demandé/,'Demande d’EPA'],
 [/bloquée à l’étage/,'Personne bloquée'],[/^L’attente dans les fumées/,'Sauvetage urgent'],[/^Personne mise en sécurité/,'Personne sauvée'],
 [/^Victime dégagée/,'Victime dégagée'],[/^Désincarcération engagée/,'Désincarcération'],[/^Victime au sol/,'Victime descendue'],[/^Victime remise au CH/,'Victime au CH'],[/^Décès|décédée?/,'Victime décédée'],
 [/^Personne dégagée de l’ascenseur/,'Personne dégagée'],[/^Occupants libérés/,'Occupants libérés'],[/occupants regroupés/,'Occupants évacués'],[/^Mise en sécurité effectuée/,'Énergies coupées'],
 [/^Victime ramenée/,'Victime ramenée'],[/^Évacuation préventive/,'Évacuation préventive'],[/^Aucun moyen encore/,'Aucun moyen sur place'],[/^Lance sur nacelle coupée/,'Nacelle arrêtée'],[/nacelle/,'Nacelle'],[/ousse/,'Mousse engagée'],
];
const LENGTH=26;
export function radioTitle(message=''){
 const known=TITLES.find(([pattern])=>pattern.test(message));if(known)return known[1];
 const start=message.split(/[.:;,(]|\s[—·]\s/)[0].trim()||message.trim();if(start.length<=LENGTH)return start;
 const words=start.slice(0,LENGTH).split(' ');if(words.length>1)words.pop();
 return words.join(' ').replace(/(?:\s(?:de|du|des|la|le|les|l’|d’|à|au|et|en|un|une|par|pour|sur))+$/,'')+'…';
}
