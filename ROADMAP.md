# Suivi actuel — Valmont

Mise à jour : 19 octobre 2026. Cette liste remplace les anciennes listes historiques ; les versions précédentes restent consultables dans Git.

## Décisions à conserver

- VSAV cellule par défaut ; depuis la v265, modèles 3D convertis au choix par engin (« Composer les CIS »), à la demande du joueur.
- VSAV cellule, VLCG et famille CCF : références graphiques validées. Voir [les bases graphiques](VEHICLE-BASELINES.md).
- Personnaliser surtout la décoration, le thème, les gyrophares et les accessoires ; conserver les silhouettes validées.
- Une intervention bloquée doit pouvoir être abandonnée simplement, sans immobiliser la garde ni créer une fausse réussite.

## Livré

- CIS Centre : une façade de garages face à la grande cour de départ, véhicules visibles, pôles SAP et incendie/appui côte à côte ; dortoir intérieur et tour.
- Équipes SPV rappelables et libérables ; CIS Sud volontaire avec VSAV, FPTL et CCFM.
- PC avec bilan et secteurs ; VPCE avec dépose, longue alimentation, rangement et reprise de berce.
- Effectifs et binômes, pompes distinctes, noria, remplissage au CIS, maintenance et disponibilités.
- Police autonome sur accidents et incendies ; EPA animée, secours en étage, désincarcération et transports au CH.
- Propagation forestière arbre par arbre, consommation du combustible et influence simplifiée des conditions.
- Brief de journée, rythme adaptatif, vie de caserne, entraînement, sauvegarde/reprise locale et bilan.
- Configuration indépendante des feux avant/arrière, orange et un/deux rotatifs ; deux-tons nocturne à volume réduit.
- Galons sur les personnels, roues animées et chevrons plaqués aux carrosseries.
- VSAV cellule unique avec reprise des anciens réglages.
- Déblocage volontaire : « Intervention bloquée ? » puis « Abandonner et libérer les moyens ». Retour immédiat à la base, eau à compléter avant disponibilité, aucun succès ni secours fictif.

- Accès directs aux deux CIS en haut, moyens des deux centres à droite et diagnostic copiable via Debug.
- Secteurs de premier appel, distances routières avant engagement, temps adaptatif et mobilisation SPV avec vestiaires avant embarquement.

## Fonctionnalités retirées en attendant une nouvelle conception

Objectifs chronométrés arrivée/fin, départ conseillé, caméra thermique, relève, protection du voisin, vue en coupe, évacuation préventive et coupure gaz/électricité. Les soins et transports VSAV ainsi que le secours EPA restent disponibles.

## Derniers ajustements

- Message du bipeur v115 : une alerte d'effectif indique directement « Manque de personnel » avec le nombre d'équipiers disponibles, au lieu du titre générique « Anomalie opérationnelle ».

- Bipeur commandant v114 : aucun bip ni affichage pour un simple nouvel appel. Déclenchement uniquement pour l'engagement VLCG ou une alerte de caserne nécessitant l'attention du commandant. Un engagement de la VLCG seule ne joue plus simultanément le son SPV.

- Cache v113 : le service worker revalide les ressources sur le réseau et contourne le cache HTTP pendant le préchargement d'une nouvelle version. Cela évite qu'un HTML récent conserve un ancien module audio, sans vider les sauvegardes.

- Finitions v112 : bipeur alphanumérique fourni par le joueur réservé au commandant ; rappel SPV conservé. Acquitter le message arrête son bipeur. Marquage arrière SMUR orienté vers l'extérieur, croix médicales corrigées et séparation des inscriptions latérales pour éviter leur chevauchement.

- Sécurité des remises v111 : chaque baie du CIS Centre et du CIS Sud dispose d'un gyrophare orange qui clignote pendant l'ouverture, tant que la porte reste ouverte et jusqu'à sa fermeture complète.
- Bipeur commandant v111 : un boîtier visuel et sonore inspiré du Birdy s'affiche pour les nouvelles interventions, chaque déclenchement de la VLCG et les alertes de caserne (dont le passage à 2 équipiers disponibles, panne, maintenance, citerne vide ou blocage). Les alertes prioritaires s'affichent immédiatement ; le message peut ouvrir directement l'intervention ou être acquitté.
- Identité SMUR v111 : le SMUR 41 dispose de son deux-tons médical distinct, aussi bien en commande manuelle qu'en déclenchement automatique. Son pick-up jaune haute visibilité porte « SAMU 41 » en grand sur les portes et « SMUR 41 » sur la cellule, le capot, le toit et l'arrière, avec des emblèmes médicaux ; ses trois intervenants visibles sont en tenue blanche.
- Secours médical v110 : un SMUR d’intervention rapide basé sur le pick-up de la VLI est stationné au centre hospitalier. Son équipe autonome de trois personnes peut être engagée manuellement dès l’appel sur les SUAP et AVP, rejoint physiquement les lieux, médicalise les victimes graves puis revient au CH.
- Escorte sanitaire v110 : la VLI ralentit progressivement lorsqu’elle précède le VSAV, s’arrête pour l’attendre et reforme un convoi à moins de 13 m. Une VLI momentanément derrière continue au contraire de rattraper le VSAV.
- Gameplay v109 : les interventions encore sans secours sur place produisent un avertissement puis une conséquence concrète selon leur famille. Un feu gagne en propagation, un AVP étend son blocage routier, une victime peut s’aggraver et une opération diverse durer plus longtemps. Chaque évolution est annoncée une seule fois et cesse dès la première arrivée.
- Météo et événements v109 : pluie, vent, chaleur et affluence ont maintenant des coefficients communs sur le feu, les déplacements, les piétons, le trafic et l’aggravation sanitaire. Une garde à conditions marquées relie deux appels dans un même épisode, rapprochés dans le temps et identifiés dans les fiches.
- Circulation et quartiers v109 : l’affluence augmente réellement le nombre de véhicules visibles, la pluie le réduit et ralentit les déplacements. Un AVP longtemps non sécurisé élargit le périmètre fermé, avec déviation du trafic existante. Livraisons matinales, parc, marché et stade complètent l’école, les commerces, le chantier et les quais selon l’heure et la météo.
- Ville et performance v108 : quais aménagés sur les deux rives de la Valme, garde-corps, bancs, signalétique et promeneurs selon l’heure. Le découpage spatial des lots fixes passe à 100 m afin de réduire les appels de dessin dans la vue urbaine chargée, sans réduire la résolution ni retirer de décor.
- Finitions opérationnelles v108 : tuyau raccordé à la pompe arrière et rideau maintenu ouvert pendant l’alimentation, faisceaux bleus et orange réduits d’environ 45 %, dévidoirs CCF tournés comme ceux du FPT. Tous les engins, dont le VPCE, peuvent emprunter les pistes forestières à vitesse fortement réduite ; les secours engagés restent prioritaires au passage alterné.
- Feu de forêt v108 : propagation locale ralentie d’un tiers. Les routes pavées forment une coupure, avec un saut de brandon rare mais possible vers un arbre proche de l’autre côté ; le vent augmente cette probabilité et l’eau la réduit.
- Victimes et CIS Sud v108 : une ligne compacte avec un petit cœur coloré remplace la jauge horizontale de chaque victime. Les soins VSAV et VLI améliorent l’état sur place et le transport CH commence seulement à 80 / 100. Le rappel et le trajet à pied des SPV du CIS Sud sont légèrement raccourcis, en conservant domicile ou travail, vestiaire et embarquement.
- EPA et circulation v108 : flancs de l’EPA repris avec coffres dégagés des roues, ailes peintes plus fines et berceau d’échelle raccordé, sans modifier ses cinq sections articulées. Les convois de secours réservent plus tôt les carrefours ; une dépanneuse municipale immobilisée reprend son trajet sans bloquer durablement la circulation.
- Optimisation v107 : pièces fixes regroupées par matériau et zone, matériaux de panneaux partagés, sections EPA instanciées et transformations des équipes cachées suspendues. Résolution, ombres, modèles et animations conservés. Contrôles locaux : environ 7–8 % d’appels de dessin en moins ; mesures détaillées dans VERIFICATION-DEMANDES.md.

- Premier secours évacuation inspiré du PS 6e génération BSPP : disponible dans les places sanitaires de Composer au CIS Centre, six personnels, 880 L, pompe 2 000 L/min et lance diphasique 110 L/min. Extinction des petits feux extérieurs, puis rangement avant soins et transport d’une victime au CH. Les feux de bâtiment, de forêt et de batteries restent confiés aux engins adaptés.
- Modèle original PS : double cabine, cellule sanitaire, volet jaune, pompe et dévidoir arrière, portes sanitaires animées, plaques et livrées. Référence technique : [ALLO18, PS 6e génération](https://allo18.fr/ps-6e-generation-1-3-un-engin-de-rupture/).
- PC : un seul essieu arrière, conformément à la photo de référence ; le VPCE conserve son double essieu.

- VSR : panneau de signalisation commandé par une touche du boîtier des lumières, avec état actif visible et blocage en mouvement.
- Gilets d’intervention selon la fonction : commandant blanc, chef d’agrès jaune, équipiers orange. Le chef est choisi dans l’équipage réel, y compris sur les véhicules de secours routier et sanitaires.

- Santé des victimes visible directement sur les cartes d’intervention et dans la fiche : petit cœur coloré, valeur et état par victime. Bilan masqué avant reconnaissance ; DCD conservé comme issue distincte.

- Deux quartiers séparés par la Valme : CIS Centre rive ouest, CIS Sud rive est. Ponts routiers connectés, traversées piétonnes par les ponts et stationnement des secours sur la rive du sinistre. Les secteurs suivent désormais la rivière.
- Deux CIS : volets de garage animés au départ et au retour, libération de la voie seulement après ouverture, nom du véhicule sur le volet et sur le linteau. Actualisation après modification dans Composer.
- Habitants quittant les bâtiments en feu, témoin qui accueille les secours et victime à la fenêtre lors d'un sauvetage existant. Les habitants décoratifs ne créent pas de victimes supplémentaires.
- Coffres à rideaux mobiles sur FPT, CCF, EPA et VSR, matériel visible à l'intérieur et équipier qui prend puis porte son matériel pendant la préparation. L'effectif opérationnel et les durées des actions restent ceux du jeu.
- École, commerces, terrasse et chantier de rénovation avec activité selon l'heure ; circulation plus dense aux heures de pointe. Population limitée et volets rendus par instanciation pour contenir le coût graphique.
- VSAV Sud revenu disponible au CIS : vert, avec le libellé « Disponible CIS », même pendant le retour des SPV chez eux. Retour du véhicule vert clair ; transport CH bleu.
- Le changement de fenêtre laisse la simulation tourner. L'option de pause aux appels/renforts ne suspend plus une partie en arrière-plan ; la pause volontaire reste conservée.


- Livrées Service et Rouge uni par véhicule dans Composer pour les deux CIS, sauvegarde indépendante et application différée au retour. VLCG personnalisable dans le menu VLCG / Police. Marquages CIS Sud adaptés.

- Cour du CIS Centre clôturée, portail coulissant automatique et gyrophare orange ; passages piétons conservés.

- Bouton retour au CIS : message radio du Centre « Concours inutile, vous pouvez rejoindre le centre », uniquement après un ordre manuel accepté.

- Sac de secours rouge porté dans le dos ; dévidoirs dans l’axe de l’engin.
- Santé individuelle des victimes : cœur et valeur compacts, amélioration par les soins sur place jusqu’au seuil de transport, aggravation sans soins et décès séparé des évacuations et de la réussite de mission.
- Sauvetage intérieur transférable vers une EPA déjà en position ; refus expliqué dans la fiche.
- Placement manuel sur la carte, trajet réel et mission conservée ; matériel à ranger avant mouvement.
- Manœuvres d’échelle et établissements/rangement des tuyaux accélérés d’environ 30 % ; binôme d’alimentation disponible après raccordement.

- Composer distingue CIS Centre et CIS Sud avec sauvegardes indépendantes et remplacement des engins à leur retour.
- écusson sur la manche de la tenue de repos, suppression du faux trait de poitrine ; raccord de cour et passage piéton devant le CIS.

- Carte complétée par des quartiers à l’ouest, à l’est et au sud ; forêt étendue avec pistes reliées, raccordement courbe à la rocade.
- CIS Sud remobilisable pendant le retour du véhicule comme pendant le trajet des SPV vers leur domicile.
- Supports arrière PC corrigés et toit VSR dégagé autour de la rampe.

- VLI sur la base pick-up VLCG ; fonction infirmier conservée.
- Gilets haute visibilité sur accidents, galons liés aux grades et dégagés de la tenue.
- PC : bilan permanent avec besoins, présents, mobilisés et manques.
- Pas de déplacement automatique de caméra au déclenchement ; équipages détaillés seulement dans les véhicules.
- Engagement rouge, transport/remise au CH bleu ; feux de pénétration lourds au niveau de la calandre.

## Suppression confirmée

- Voiture de service supprimée : seul le pick-up VLCG est conservé, sans seconde voiture au parking ni choix dans le profil. Les anciens profils sont convertis.

## Ce qui reste à faire

1. **Autres véhicules** : recueillir les retours du joueur puis ajuster leur finition. Aucun nouveau remodelage défini pour l’instant.
2. **Ville** : recueillir les retours sur les deux rives, les ponts et les animations horaires ; ajuster ensuite la finition des quartiers.
3. **Personnalisation des bases validées** : définir avec le joueur les livrées, thèmes et accessoires souhaités. Les livrées Service et Rouge uni et les choix de gyrophares sont disponibles ; les thèmes supplémentaires et un éditeur libre restent à définir.
4. **Performance** : continuer les mesures sur les scènes chargées et les parties longues selon les ralentissements observés. Les optimisations mesurées sont consignées dans VERIFICATION-DEMANDES.md.
5. **Bugs particuliers** : corriger les cas reproductibles signalés. La commande d’abandon permet de poursuivre une garde même si une situation imprévue bloque.

## Propositions PC à décider

- Carte tactique de l'intervention : position des engins, lances et alimentations, secteurs assignés et victimes.
- Objectifs d'équipe : confier un secteur et une priorité à chaque moyen depuis le PC, puis voir l'avancement.
- Journal de commandement : chronologie des bilans, décisions et renforts, avec les besoins encore non couverts.

Ces propositions ne sont pas encore engagées. Le bilan des besoins et les affectations de secteurs existants restent disponibles.

## Plan d’évolution · retours joueur (2 novembre 2026)

Plan proposé, à valider lot par lot. Chaque lot part de l’existant et suit le cycle habituel (version, tests, vérification réelle). Taille indicative : S = une session, M = deux à trois, L = plus.

### Lot 1 · Dispatch plus riche, sur la base existante (S–M) — livré en v161

- **Départ type par motif** (S) : le bouton « Proposer » s’appuie déjà sur `recommendDeparture` (moyens par type d’intervention, SPV joignables, distance). À faire : un tableau de départs types par motif (ex. feu d’appartement = FPT + EPA + VSAV + VLCG), présélectionné dans la fenêtre d’engagement, modifiable par le joueur et enregistré dans son profil.
- **Gestion des engins depuis la fenêtre d’intervention** (M) : regrouper sur la fiche d’intervention les actions aujourd’hui dispersées entre panneau d’engin et console : renfort, désengagement, retour, changement de secteur ou de mission, statut de chaque engin.
- **Indice de propagation des feux** (S) : `fireLevel` calcule déjà un niveau (localisé, en développement, fort embrasement) à partir de la propagation. À faire : un indice lisible (vitesse, direction du vent, menace sur les voisins, tendance montante ou descendante) sur la fiche et la carte, avec une alerte au changement de niveau.

### Lot 2 · Fenêtre CTA-CODIS (L) — prise d’appel et tableau CODIS livrés en v162

- **Prise d’appel CTA** : décrocher, questionnaire de qualification (motif, adresse, victimes, risques), choix du motif ; le jeu compare au motif réel et révèle les écarts à la reconnaissance.
- **Tableau CODIS** : interventions en cours, moyens engagés avec statuts radio (parti, sur les lieux, disponible, etc.), main courante filtrable, demandes de renfort en attente.
- **Option « Prendre en charge le dispatch »** : mode réglable entre dispatch assisté (actuel) et dispatch complet par le joueur, pour garder le jeu accessible.

### Lot 3 · Nouvelles familles de missions (M–L) — visites de prévention livrées en v163

- **Dispositifs de surveillance** (M) : feu d’artifice, concert, tournoi sportif. Programmés dans la journée, ils immobilisent des moyens prépositionnés, peuvent générer des incidents sur place (malaises, départs de feu) et réduisent la couverture du secteur. Le stade et la plage existants servent de lieux.
- **Prévention et opérationnel hors urgence** (S–M) : visite de sécurité d’entreprise, tests et entretien des points d’eau incendie (les poteaux sont déjà réels et réservables), sortie de prévention. Missions de journée sans gyrophares, interruptibles par un départ.

### Lot 4 · Forces de l’ordre (M–L) — PM, PN et BAC distinctes livrées en v163

Aujourd’hui : des patrouilles de Police nationale automatiques viennent sécuriser les accidents et les feux (hors forêt). À faire :
- **Trois forces distinctes** : Police municipale (circulation, stationnement, périmètre simple), Police nationale (sécurisation, réquisitions), BAC (violences urbaines, protection des secours), chacune avec son véhicule et sa livrée.
- **Demande de concours** depuis la fiche d’intervention, avec délais selon la disponibilité.
- **Missions force de l’ordre** : rixe, véhicule incendié en zone sensible, personne agressive ; les secours attendent la sécurisation avant d’intervenir.

### Points d’information

- **Sites cités** : hotcops.fr est une boutique d’articles police et gendarmerie, sans jeu ni mécanique à reprendre ; k1811.fr ne répond pas (domaine introuvable). À confirmer avec le joueur s’il s’agit d’autres adresses.
- **Transcription de vidéos YouTube** : possible si la vidéo a des sous-titres. Le plus simple est le menu « Afficher la transcription » de YouTube, puis copier-coller le texte. Un téléchargement automatique des sous-titres est faisable avec un outil dédié, mais demande l’accord préalable du joueur. Les transcriptions servent d’inspiration, sans reprise des contenus.

### Ordre conseillé

1. Lot 1 (gains rapides, prépare le reste).
2. Lot 3 · prévention puis surveillance (variété de journée, peu de dépendances).
3. Lot 2 · CTA-CODIS (le plus structurant).
4. Lot 4 · forces de l’ordre (s’appuie sur la demande de concours du lot 2).

## Limites assumées

Simulation de jeu : météo, hydraulique et manœuvres restent simplifiées. La sauvegarde est locale au navigateur. Le rejeu reproduit les conditions et tirages, pas un film identique de tous les déplacements.

Références visuelles : https://urgencesmods.fr/mods/page/2/?service=SP — inspiration, sans import des créations dans les modèles du jeu.

## Interface v116 — 19 octobre 2026

Barre supérieure recentrée sur les actions fréquentes : suivi du capitaine, horloge, vues Centre/Sud, pause, vitesse et sourdine. Les réglages regroupent garde/sauvegarde/entraînement, brief, composition et densité, profil, sons/radio, secteurs, aide et diagnostic. Les fonctions existantes restent disponibles ; aucune commande reportée ne revient.

## Déplacement clavier v117 — 19 octobre 2026

La caméra accepte les quatre flèches en plus de Q/Z/S/D, avec les mêmes directions, le même rythme et les diagonales. A/E conservent la rotation. Les champs de saisie, sélecteurs, dialogues et raccourcis système gardent leurs touches.

## Avertisseurs de garage v118 — 19 octobre 2026

Les portes des CIS Centre et Sud reçoivent des feux orange muraux à LED avec deux éclats brefs, sans réflecteur tournant. La cadence visuelle reste indépendante de la vitesse de garde. L’activation suit la demande d’ouverture et reste présente jusqu’à la fermeture complète.

## Fiche et SMUR v141 — 25 octobre 2026

Fiche simplifiée : numéro et motif sur la même ligne, adresse seule avec son libellé, secteur conservé et nombre de victimes signalées dès l’appel. Pas de santé révélée avant bilan. Retrait des informations vides ou répétées et des catégories de moyens dans cette fiche.

Le SMUR relève d’une régulation autonome : indication à l’appel ou au bilan, notification facultative, décision différée, attente si occupé, réévaluation et retour physique au CH après prise en charge. Le joueur conserve seulement le suivi de ce moyen extérieur.

## Gyrophares à la caserne v142 — 25 octobre 2026

Commande bleue utilisable à l’arrêt et pendant la préparation d’un départ. L’allumage ne mobilise aucun équipage et ne déplace pas le véhicule ; l’engagement conserve un allumage manuel déjà choisi. Le SMUR reste autonome.

L’alerte de manque de personnel attend 15 secondes réelles après le dernier engagement et disparaît si l’effectif remonte. Les personnels quittent le vestiaire en tenue d’intervention. L’EPA reçoit un rotatif arrière au coin et son chef d’agrès ne porte pas d’ARI. Deux places sont tracées près de la clôture ; la VLCG alterne au calme entre parking et remise, avec conducteur, trajet, sauvegarde et départ prioritaire si appelée. L’éclairage du bord de cour est déplacé hors de la place utilisée.

La régression sanitaire révélée par les essais est corrigée : le VLI rejoint le trajet du VSAV avant de mener l’escorte, y compris lorsque leurs places débouchent sur deux rues différentes.

## Choix des moyens allégé v143 — 25 octobre 2026

Dans « Moyens à engager », retrait de la dernière ligne sur l’équipage et affichage de la distance seule, sans « par la route ».

## Retrait de l’alerte générique v144 — 25 octobre 2026

Suppression de « Situation non stabilisée » et de son rappel radio avant arrivée. Nettoyage du libellé dans les anciennes gardes sauvegardées. Les évolutions concrètes conservent leurs effets et leur délai.

## Affichage des épisodes et cabine VSR v145 — 26 octobre 2026

Retrait des badges « Épisode 1/2 » et « 2/2 », de la mention dans la fiche et de l’annonce radio dédiée. Les liens internes entre appels et leur programmation sont conservés.

VSR remanié en cabine simple courte pour trois personnels, avec une porte et une vitre latérale par côté. Les coffres sont prolongés derrière la cabine ; le châssis et les équipements de secours routier sont conservés.

## Ambulance SMUR 2 v146 — 26 octobre 2026

Seconde équipe médicale autonome du CH, dans une ambulance jaune et bleue marquée SAMU 41 / SMUR 2. SMUR 1 conserve son pick-up. La régulation engage une équipe sur indication vitale à l’appel ou au bilan, utilise SMUR 2 si SMUR 1 est occupé, et peut engager les deux sur plusieurs victimes graves. Une file commune attend les retours physiques, sans détourner une équipe en soins ou en transport.

SMUR 2 soigne puis transporte sa victime aux urgences, avec chargement, trajet routier, remise au CH et retour à sa place. Une victime déjà affectée à un VSAV reste à ce VSAV. Le personnel du CH n’est pas déduit de la garde des CIS. Les contrôles du joueur restent limités à la notification et au suivi.

## VSR sans ARI et concours d’ouverture v147 — 26 octobre 2026

Retrait de l’ARI sur tout l’équipage du VSR, y compris les intervenants de désincarcération. Tenue d’intervention, casque, galons et gilets conservés. La règle est réappliquée à l’affectation du personnel pour couvrir également la reprise d’une garde et les acteurs réutilisés.

Accès fermé : concours VTU, FPT ou VSR nécessaire, avec deux personnels sur place. Le bouton attend leur arrivée et identifie le moyen chargé de l’ouverture. Les soins restent bloqués jusqu’à la fin de l’action ; le départ de l’équipe interrompt le travail. Les anciens ordres attribués à un VSAV sont invalidés, y compris dans une garde reprise hors mode campagne.

## Brancardage tête/pieds v148 — 28 octobre 2026

Deux porteurs dans l’axe du brancard, un devant et un derrière, mains sur les poignées. Orientation suivant le déplacement puis alignement avec l’ambulance. Le porteur de tête se dégage pour guider le chargement ; au CH, l’équipe extrait le brancard et les deux soignants prennent la relève aux extrémités pour rejoindre l’entrée. Le troisième SMUR accompagne sans prendre une place latérale de porteur. Durées et prise en charge des patients conservées.

## Réalisme opérationnel v149 — 28 octobre 2026

- PC : implantation progressive en cinq minutes, auvent et pieds, table/laptops, tableau SITAC, chaises, groupe électrogène avec câble au sol, mât radio et cônes. Opérateurs issus de l’équipage, assis au poste après installation ; repli pendant le reconditionnement. Le PC reste sélectionnable via Composer ; pas de nouveau véhicule imposé dans la flotte par défaut.
- VLCG : Dacia Duster III alternatif dans le profil, proportions 4,343 m / empattement 2,66 m, cinq portes, vitres séparées, protections noires, barres de toit, rampe LED et habillage rouge/jaune. Le Hilux est conservé. Un seul véhicule actif : changement immédiat au CIS ou différé au retour ; sauvegarde de la variante active, sans ancienne voiture de service ni véhicule doublon.
- Boîtier embarqué : touches rétroéclairées, état lisible, bleus/sirène/appel chef d’agrès et balisage séparés. Sirène et pédale activent les bleus ; couper les bleus coupe la sirène. Suivre/retour près de la destination, déblocage dans l’en-tête à droite, retrait de Fiche intervention et du compte d’effectif redondant dans l’équipage. Bandeau de pause mobile déplacé hors de la fermeture du panneau.
- VSAV : trois acteurs sur intervention, dont un accompagnant pendant le brancardage tête/pieds ; accompagnement à pied conservant l’équipage. Garnitures intérieures des portes blanches, extérieur et cellule validée conservés. Accès fermé révélé à la reconnaissance : bandeau orange dans la liste de gauche jusqu’à ouverture.
- Ville : chaque emprise bâtie contrôlée contre les segments de voirie et leurs accotements ; déplacement ou réduction locale sur une parcelle libre, sans déplacer les routes. 38 voitures possibles au lieu de 20 ; densité de jour 85 % et pointes 100 %, nuit 14–20 %. Priorités secours et prévention des collisions conservées.
- Caserne : course, échauffement et renforcement, déplacements au stade et passes du ballon ; ateliers de lance en binôme, portage coordonné d’un brancard et secourisme. Les départs reprennent depuis la position réelle de l’exercice et restent prioritaires.
- VPL : combinaison, masque, bouteille de plongée et gilet de flottabilité, sans casque incendie ni ARI. Attelage articulé avec essieu qui suit la boule, déport intérieur en virage et articulation en recul. Hors-bord avec hélice, léger roulis/tangage, sillage animé uniquement en déplacement sur l’eau ; aucun sillage sur la remorque. Effets visuels procéduraux, sans nouveau son moteur.

Références primaires consultées pour les proportions et l’inspiration du boîtier : [Dacia — dimensions Duster](https://fr.dacia.be/foire-aux-questions-vehicules/duster/dimensions.html), [Mercura — utilisation BC12](https://standbygroup.com/app/uploads/sites/5/2022/09/mu-0915-ram-indice-a-utilisation-rampe-w3-sirene-avec-bc12-t.pdf). La livrée est une adaptation procédurale des photos du joueur, sans intégrer ces photos au dépôt ; le boîtier est une interprétation de jeu.

Le VPL dégage désormais toute la remorque de la remise et du portail avant le virage. Limite EPA corrigée : la fenêtre doit aussi être au-delà de la longueur minimale de l’échelle repliée (6,85 m), sinon repositionnement nécessaire ; alignement réel de la nacelle revérifié.

## Reprise du VLCG v150 — 29 octobre 2026

La reconstruction d’une garde conserve le véhicule physique actif enregistré. Un choix Hilux/Duster différé pendant l’engagement reste en attente jusqu’au retour au CIS, y compris après rechargement de la page ; la préférence du profil est conservée. La correction est testée dans des processus neufs pour les deux sens du changement, avec identité du conducteur et absence de véhicule doublon. La v149 (brancardage, PC, Duster, boîtier, ville, sport et VPL) est conservée.

## Accès piétons du CIS Centre v151 — 30 octobre 2026

Entrée personnel latérale sur le chemin du parking, portillon ouvert, porte des vestiaires et ouvertures du bâtiment de vie. Galerie pavée derrière les remises, avec une vraie porte de service par baie et une allée vers la cabine. La clôture intérieure qui coupait cette liaison est retirée ; le périmètre extérieur reste fermé hors accès. Les déplacements entre activités contournent murs/clôtures/volets et partent de la position effectivement affichée. Rappel SPV et retour au parking suivent le même passage, y compris après annulation en cours de marche. Les anciens parcours d’embarquement sauvegardés sont repris par les accès actuels. Les exercices qui empiétaient sur les remises sont placés sur l’aire libre de la cour.

### Eau et écume v151 — 30 octobre 2026

Le lac reçoit de petites vagues croisées animées, avec normales et reflets qui évoluent. Les anneaux fixes du sillage sont retirés. L’écume apparaît au moteur, reste sur le trajet effectivement parcouru, s’élargit et se dissipe après l’arrêt ; elle ne s’affiche ni sur la berge ni sur la remorque. Coque et écume suivent la même hauteur d’eau. Effet visuel de jeu, sans changement du sauvetage ou des soins et sans nouveau son. Les ressources graphiques sont allouées une fois, avec un maximum de 192 fragments d’écume par bateau.

## Duster : passages de roue et rampe intégrée v152 — 31 octobre 2026

Passages de roue du Duster retravaillés : découpe de la carrosserie autour des roues, fond de passage sombre et élargisseurs noirs affleurants jusqu’au bas de caisse, roues alignées sur les élargisseurs. Nouvelle option « LED · intégrés à la rampe bleue » pour l’orange arrière de la VLCG (Hilux ou Duster) : un module orange tourné vers l’arrière derrière chaque module bleu, une seule rampe au lieu de deux, sens de défilement conservés. Avec des bleus rotatifs, l’option retombe sur la rampe orange large. Silhouette validée et réglages existants inchangés.

## Rideaux encastrés et pénalité OD silencieuse v153 — 31 octobre 2026

Rideaux des coffres du FPT (latéraux et arrière), du VSR, du CCF et de l’EPA encastrés au ras de la caisse : cadre couleur carrosserie avec montants, linteau masquant l’enrouleur et seuil ; intérieur rentré, ouverture inchangée. Le PS conserve son coffre pour garder son marquage ; la plaque SECOURS ROUTIER du VSR est avancée devant le cadre. Opération diverse sans secours sur place après 21 minutes : 8 minutes de plus sur les lieux, sans badge ni message (comme la propagation du feu) ; l’ancien badge « Opération étendue » est retiré à la reprise des sauvegardes.

## Rétroviseur du Duster v154 — 31 octobre 2026

Bras de rétroviseur du Duster raccourci : il relie le boîtier au bas de la vitre, au-dessus de la bande jaune, et ne descend plus jusqu’à l’élargisseur avant. Silhouette validée et autres réglages inchangés.

## Intervention au choix v155 — 1er novembre 2026

Réglages › Partie › Nouvelle journée ou entraînement : nouveau bouton « Déclencher maintenant, en plus des appels ». L’intervention choisie dans la liste arrive tout de suite par le 18 / 112 dans la garde en cours, sans la remplacer ni attendre le rythme adaptatif ; les appels prévus de la journée continuent normalement. Elle est conservée dans la sauvegarde mais n’entre pas dans « Rejouer cette journée ». L’entraînement seul reste disponible. Les listes de cette fenêtre ne débordent plus à droite.

## Fluidité du trafic et orange au départ v156 — 1er novembre 2026

Carrefours : la zone réservée se limite au croisement (14 m au lieu de 20 m), un véhicule ne garde plus le carrefour longtemps après l’avoir franchi. Les véhicules qui se suivent sur la même voie vers la même sortie traversent ensemble, en convoi, la distance de sécurité restant physique ; le trafic transversal attend toujours. Rampe orange en flash simultané pendant un départ prioritaire (départ et trajet), motif choisi conservé sur les lieux, choix manuel toujours prioritaire. Banc de mesure `scripts/traffic-bench.mjs` ajouté.

## Arrière du Duster v157 — 1er novembre 2026

Arrière du Duster refait : feux d’angle en Y (boîtier fumé, signature rouge vif) avec retour sur les flancs, lunette encadrée de noir et becquet, logo DUSTER entre les feux, chevrons limités au bas du hayon, pare-chocs avec plaque, catadioptres et sabot alu. Silhouette validée et réglages inchangés.

## Disponibilité des SPV et VSAV sur recherche v158 — 1er novembre 2026

CIS Sud : le nombre de SPV joignables suit la journée (9 à 11 la nuit, 3 à 5 aux heures de travail, 4 à 6 à midi, 8 à 10 en soirée), avec une variation d’une unité par heure tirée de la graine de la garde. Les équipages déjà engagés sont décomptés : en journée, le CIS Sud arme en général un seul engin ; un second départ simultané est refusé avec le motif « effectif SPV insuffisant ». Carte de l’engin et panneau des renforts indiquent l’effectif joignable. Recherche de personne : le VSAV peut partir dès l’appel et attend sur zone ; seuls VTU, FPT ou CCF lancent la recherche (bouton grisé sinon), puis le VSAV enchaîne bilan et transport.

## Arrière du Duster d’après photo v159 — 1er novembre 2026

D’après la photo de référence du joueur : hayon droit jusqu’à une grande lunette inclinée (plus de marche de coffre), becquet, vitre de custode, chevrons sur tout le hayon avec plaque posée dessus et logo DACIA, feux hauts aux angles, pare-chocs noir à catadioptres. Livrée latérale : custode jaune derrière la roue arrière, ceinture jaune prolongée jusqu’à l’arrière, liseré jaune en haut des vitres et sur le montant arrière. D’après les captures de référence fournies (inspiration seulement, aucun import) : chevrons sur les montants de lunette et en bord de capot, bandeau noir DUSTER au-dessus de la plaque, pare-chocs arrière plus haut, LED bleues de pénétration descendues dans la calandre au lieu de recouvrir les phares.

## Correction relève et SPV v160 — 1er novembre 2026

Garde commencée sur une relève : la recommandation des moyens tient compte des SPV joignables du CIS Sud, et seuls les engins réellement engagés sont posés sur les lieux. Avant, un engin du CIS Sud refusé faute de SPV pouvait être placé sans intervention puis repartir aussitôt (échec intermittent de la publication v159).

## Lot 1 · départs types, gestion depuis la fiche et propagation v161 — 2 novembre 2026

Fiche d’intervention : bloc « Départ type » par motif (ex. feu d’appartement : FPT · EPA · VSAV · VLCG), moyens proposés pré-marqués dans la liste, bouton « Engager le départ type » puis « Engager les manquants » une fois une partie engagée. Victimes connues et bâtiment haut ajoutent VSAV et EPA. Bouton « Modifier » : composition par motif réglable par le joueur, enregistrée sur l’appareil, retour au départ d’origine possible. Chaque engin engagé (départ, trajet, sur place) peut être désengagé depuis la fiche (↩). Sous la jauge du feu : indice de propagation 0–100 avec tendance (hausse, stable, baisse) et menace sur les voisins ou front actif en forêt ; le message radio existant au changement de niveau est conservé.

## Lot 2 · prise d’appel CTA et tableau CODIS v162 — 2 novembre 2026

Idées validées sur la page roadmap. Prise d’appel : chaque appel entrant propose « Décrocher ». La garde est en pause pendant l’échange : l’appelant décrit la scène, des questions de relance par famille (que s’est-il passé, lieu, blessés, conscience et respiration, incarcération, flammes ou fumée, bâtiment et étage) précisent la situation, chacune ajoutant 30 s avant la création de l’intervention. La nuit, un passant en sait parfois peu. Le joueur choisit entre le vrai motif, trois motifs voisins de la même famille et « Pas de départ ». Un motif erroné pilote le départ type et le nom affiché jusqu’à la reconnaissance, qui révèle l’écart par radio. « Pas de départ » sur un vrai besoin entraîne un rappel du requérant 3 min plus tard. Un appel laissé à l’opérateur est qualifié comme avant. Tableau CODIS (bouton à côté de la main courante) : compteurs par statut radio (1 disponible au centre … 7 indisponible), interventions en cours avec durée et engins colorés selon leur statut, renforts en attente, tableau des moyens et main courante filtrable (urgents, radio, par intervention), rafraîchis chaque seconde ; un clic sur une intervention l’ouvre.

## Lot 3 et 4 · prévention et forces de l’ordre v163 — 2 novembre 2026

Idées validées sur la page roadmap. Prévention : deux visites de sécurité par journée (9 h 30 et 14 h, immeuble de bureaux, centre commercial ou atelier) apparaissent dans la liste des interventions, sans appel. VTU ou FPT (départ type VTU), trajet et présence sur place sans gyrophares, sirène ni feux orange, aucune charge de dispatch, et elles ne bloquent pas l’avance au prochain appel. Un engin en visite peut être engagé sur une urgence : il repart avec ses feux bleus et la visite est close comme interrompue. Une visite non commencée à 17 h est reportée. Forces de l’ordre : Police municipale (livrée blanche, bandes bleue et jaune), Police nationale (patrouilles automatiques inchangées sur accidents et feux) et BAC (véhicule banalisé sombre, gyrophare magnétique). Le bloc « Forces de l’ordre » de la fiche permet de demander le concours de chacune, avec un délai annoncé : PM 4 min en journée et indisponible la nuit (21 h – 7 h), PN 6 min, BAC 9 min le jour et 5 min la nuit, plus 3 min par unité de la même force déjà engagée. L’unité demandée part d’un point de patrouille à l’échéance, son statut s’affiche sur la fiche, et elle se retire à la fin de l’intervention.

## Coefficient de propagation R et bip non urgent v164 — 2 novembre 2026

Retour joueur : les niveaux N1/N2/N3 et l’indice sur 100 cèdent la place à un coefficient de propagation R, comme un taux de reproduction. R rapporte l’intensité du feu (extension × part non maîtrisée) à celle d’il y a 20 min, lissée sur environ 3 min. À R = 1, le feu est stable ; au-dessus, il se propage ; en dessous, il régresse et tend vers 0 à l’approche de l’extinction. Affichage : « Combat · R 1,24 » dans la liste, « Coefficient de propagation R = 1,24 · le feu se propage » sous la jauge de la fiche, avec la menace sur les voisins, et « Coefficient de propagation R = 0,72 » dans le bilan de situation. La radio annonce le franchissement de 1, avec une marge de 0,1 contre les annonces en rafale : « Le feu se propage — R = 1,30. Renfort incendie conseillé. » ou « Propagation enrayée — R = 0,80, le feu régresse. ». Les seuils internes de moyens restent inchangés. Lance sur nacelle EPA, retour joueur : elle n’exige plus un fourgon raccordé à un poteau. Un fourgon proche, à moins de 60 m, l’alimente depuis sa citerne, et le message d’établissement précise « citerne » ou « poteau ». Si la tonne se vide sans poteau, la lance se coupe avec « citerne du fourgon vide », puis reprend dès qu’un poteau est raccordé. Départs vers une visite de prévention : carillon doux à trois notes au lieu du bip du sélectif, et main courante « Sélectif non urgent · mission de prévention ».

## Premier bilan avant le SMUR v165 — 2 novembre 2026

Idée validée sur la roadmap (vidéo SDIS 59) : la régulation n’engage plus le SMUR d’office sur un simple « Personne inconsciente ». Le départ réflexe est réservé à la noyade, à l’arrêt cardiaque, à la détresse vitale annoncée, et à l’inconscience confirmée au décroché : si l’opérateur demande « La personne parle-t-elle ? Respire-t-elle ? » et que le requérant répond qu’elle ne répond plus. Sinon, le SMUR attend le premier bilan des sapeurs-pompiers. Au bilan, la radio annonce « Premier bilan : N victime(s) en détresse vitale · médicalisation demandée » (ou « SMUR maintenu » s’il roule déjà), et l’équipe part une minute plus tard. Un départ réflexe que le bilan rend inutile est annulé en route (« Engagement annulé après actualisation du bilan »). « Notifier SMUR » reste disponible avant le bilan, sans forcer de départ.

## Missions des forces de l’ordre et commissariat v166 — 2 novembre 2026

Idée passée en NOW sur la roadmap, avec un commissariat. L’hôtel de police occupe un immeuble existant du centre (façade sur l’avenue de la République : plaque, bandeau bleu, lanterne, drapeau). Les unités demandées depuis la fiche partent de son trottoir, la fiche annonce « départ du commissariat dans N min », puis l’équipage y revient à la fin de l’intervention au lieu de disparaître. Quatre missions par garde (matin, après-midi, soirée, nuit), tirées de façon reproductible pour chaque garde sans toucher au hasard des appels :
- Secours sous protection : « Blessé lors d’une rixe » (PN, escalade vers la BAC) et « Personne blessée par arme blanche » (BAC d’emblée). Le VSAV sur place attend la sécurisation : aucun soin ni brancardage avant. Faute de demande de concours, le CIC engage lui-même la force au bout de 8 min.
- Missions police seule : « Individu suspect devant l’école » (PM, puis PN), « Rassemblement tendu en centre-ville » (PN, puis BAC), « Personne agressive dans un commerce » (PN avec OPJ). Aucun engin pompier ne peut y être engagé, et elles ne bloquent ni l’accélération ni l’appel suivant.
- Escalade : sans force adaptée engagée à temps, « La situation dégénère : BAC nécessaire ». La BAC couvre tout, la PN couvre la PM, mais la PM ne peut pas tenir une mission de niveau PN. Une fois une mission escaladée prise, le CIC envoie le renfort d’office si le joueur ne le fait pas.
- Sécurisation en 2 min sur place, puis OPJ demandé automatiquement pour les constatations (10 min) quand le motif l’exige. Une mission police seule se clôt après la présence requise ou les constatations. Sans aucune unité au bout de 25 min, elle est close en échec (« non traitée »).
La fiche affiche l’état sous « Forces de l’ordre » : en attente de sécurisation et force requise, puis zone sécurisée et constatations. Correctif : une patrouille PN autonome ne s’engage plus sur un feu de forêt, comme prévu ; elle pouvait bloquer la piste unique et immobiliser un CCF de noria au passage alterné.

## Commissariat et base SAMU repérables v167 — 3 novembre 2026

Retour joueur : on voit les deux CIS, mais pas le commissariat ni le SAMU. Le commissariat porte désormais une grande enseigne « COMMISSARIAT · POLICE NATIONALE » sur sa façade de l’avenue de la République, et un marquage « POLICE » couché sur le versant est de son toit, lisible depuis la vue aérienne comme les enseignes des CIS. Au centre hospitalier, la base du SAMU 41 apparaît : enseigne « SAMU 41 · SMUR » sur la façade sud, au-dessus des deux places des véhicules SMUR, marquage « SAMU 41 · CENTRE 15 » sur le toit, et « SMUR » peint au sol de chaque place. En haut de l’écran, deux boutons rejoignent « Centre » et « Sud » : « Police » cadre la façade et le toit du commissariat, « SAMU » cadre la base SMUR. Ils tiennent dans l’en-tête sur téléphone.

Départ type lisible sans cliquer, retour joueur : la fiche détaille la composition rôle par rôle (« FPT → FPTL Sud ≈ 390 m », « EPA → EPA ≈ 530 m », etc., et « Indisponible » en rouge quand aucun engin ne peut tenir le rôle). Chaque engin proposé porte un badge « Départ type · rôle » sur sa tuile dans « Moyens à engager ».

## Lot NOW : matériel, accidents, dispositifs, poteaux, spécialités v168 — 4 novembre 2026

Le centre peut grouper deux victimes légères dans un même VSAV, avec une remise au CH allongée de 5 minutes. Chaque VSAV emporte trois lots de matériel : un lot par victime, recomplété en remise, et départ refusé à zéro. Sur les accidents, la police met les curieux à distance, ce qui rend aux secours leur rythme normal, fait un dépistage d’alcoolémie et lève le doute sur les appels imprécis, parfois sans aucun départ. Le maire demande des dispositifs de surveillance deux heures à l’avance, avec des incidents sur place et un taux de présence en fin de manifestation. Les poteaux défaillants ne se voient plus : ils se révèlent au raccordement ou lors d’une tournée, puis sont réparés. Une mission spécialisée par garde demande CMIC, CMIR, SDE ou GRIMP, équipes venues de loin.

## Sirène : gain invalide v169 — 5 novembre 2026

- Un gain de sirène non fini (NaN ou Infinity) est traité comme un silence au lieu de lever une erreur sur `Audio.volume` et d'interrompre la fin de l'image.
- `tests/smur-audio.mjs` vérifie qu'aucun gain non fini n'atteint les clips, puis que le son revient au gain valide suivant.
- Cause de l'erreur non confirmée : observée une seule fois, au tout premier chargement d'un onglet, et jamais reproduite.

## Lot 5 : choix du poste, chef de salle, chef de caserne, chef d'agrès v170 — 5 novembre 2026

- Le brief de prise de garde propose trois postes, mémorisés d'une garde à l'autre : chef de salle, chef de caserne, chef d'agrès. « Tout gérer moi-même » conserve le jeu complet, comme les gardes déjà sauvegardées.
- `dist/player-role.js` fixe le périmètre de chaque poste ; les commandes hors périmètre sont retirées et refusées au clic. `dist/role-ai.js` tient les postes restants : engagement, renforts, SMUR, police, rappel et conduite des interventions.
- Chef de salle : qualification, engagement de tous les centres, police et SMUR ; les interventions sont menées par les chefs d'agrès IA.
- Chef de caserne : engins du CIS Centre et rappel ; la salle complète avec les autres centres après 25 s réelles et engage d'office après 60 s sans réponse.
- Chef d'agrès : engin choisi ou « tous ». Personnage à pied, montée, route, puis reconnaissance, bilan, binômes et placement. Sans réaction pendant 30 s réelles, l'équipage lance la reconnaissance et la salle envoie les renforts sans attendre le bilan.
- Vérifié à l'écran : choix du poste, commandes des trois postes, personnage et caméra du chef d'agrès. Une garde complète n'a pas été jouée à l'écran.

## Chef d'agrès incarné v171 — 5 novembre 2026

- En poste de chef d'agrès, le bandeau du haut affiche le chef d'agrès de l'engin (grade et nom de l'équipage) au lieu du capitaine, avec l'état de l'engin ; un clic ouvre cet engin et non le VLCG.
- Sans engin déclenché, le bandeau indique « Chef d'agrès » et « En attente de déclenchement ».
- Le personnage à pied porte la tenue de feu et le galon du chef d'agrès de l'engin.
- Vérifié à l'écran : bandeau en attente puis après déclenchement. Le galon du personnage n'a pas été vu à l'écran.

## Colonne des moyens par base v171 — 5 novembre 2026

- Les boutons Centre, Sud, Police et SAMU changent aussi la colonne de droite : titre de la base et véhicules de cette base seulement. Les effectifs du CIS Centre y sont masqués sur les autres bases.
- Police liste ses unités avec leur état ; un clic centre la carte sur l'unité. SAMU liste SMUR 1 et SMUR 2.
- Choisir un véhicule dans la colonne garde la base affichée et le bouton allumé ; sans bouton allumé, la colonne reste la liste complète.
- En chef d'agrès, la colonne reste masquée et n'apparaît que lorsqu'un de ces boutons est allumé, sans les commandes d'effectif.

## Version au chargement v172 — 5 novembre 2026

- L'écran « Prise de garde » affiche le numéro de version et reste visible au moins 2 secondes ; le brief s'ouvre ensuite.
- `scripts/check.mjs` refuse une version de chargement différente de celle de `dist/debug-report.js` : les deux se relèvent ensemble.

## BAC dans la colonne Police v173 — 5 novembre 2026

- La colonne Police affiche en permanence la BAC avec son délai de départ : un clic la mobilise sur l'intervention sélectionnée, comme le bouton de la fiche.
- Sans intervention sélectionnée, ou si la BAC y est déjà engagée, la carte est inactive et l'indique. Les postes qui ne gèrent pas la police voient « Mobilisée par la salle ».
- La BAC n'a toujours pas de véhicule sur la carte avant d'être mobilisée : elle part du commissariat après le délai annoncé.

## Gendarmerie v174 — 7 novembre 2026

- Nouvelle force GN : mobilisable depuis la colonne Police et la fiche d'intervention, délai de 12 minutes, voiture bleue marquée GENDARMERIE.
- Toutes les forces de l'ordre (PM, PN, BAC, GN) font entendre la sirène de gendarmerie quand elles roulent vers une intervention, en attendant un son propre à la police.
- SMUR et véhicules de police : pupitre BLEUS, SIRÈNE et APPEL, comme les engins. Une unité de police s'ouvre depuis la colonne ou sur la carte ; le réglage repart à zéro à la mission suivante.
- Pas encore de brigade sur la carte ni de secteur : la voiture entre depuis un point de route et rentre par le commissariat.

## Départ en tenue et allure v175 — 7 novembre 2026

- VSAV, VLI et VLCG : un équipage déjà en tenue de service ne passe plus par le vestiaire. Depuis la cour, il entre par le rideau de son engin, levé dès l'alerte, et monte en 20 à 35 secondes de préparation.
- Le vestiaire reste obligatoire au saut du lit et en tenue de sport. Les engins incendie y passent toujours pour la tenue de feu.
- Tous les piétons marchent 20 % plus vite : caserne, volontaires, intervention (balisage, évacuation, déblaiement). Le footing de 10 h garde ses horaires.
- Balisage arrière : les six boutons tiennent sur une seule ligne.
- Police : allure d'urgence (8,5 au lieu de 5,5) quand elle part en intervention gyrophares allumés ; la patrouille garde son allure calme.
- Nouvelle livrée police : carrosserie blanche, bandeau bleu sur toute la longueur avec POLICE, liseré rouge, bas de caisse noir, marquage capot, toit et hayon. Police municipale (liseré jaune) et gendarmerie (bandeau blanc) suivent le même dessin.
- Équipes spécialisées (SDE, CMIC, CMIR, GRIMP) : gyrophares et allure d'urgence en route, éteints au retour. Elles entrent en ville à quelques minutes des lieux : avant, le SDE pouvait rouler plus de 100 minutes après ses 18 minutes de délai et arriver trop tard.
- Mission réservée à la police (personne agressive, individu suspect, rassemblement tendu) : la fiche indique qu'aucun engin pompier n'est à engager, au lieu de proposer un VTU refusé ensuite.
- Retour de sécurité au CIS d'un engin bloqué : l'équipage reste pour le plein de la citerne, comme après un retour par la route.

## Dispositifs et départ type du chef de caserne v176 — 8 novembre 2026

- Dispositifs de surveillance du maire : le départ type propose un VSAV, et non plus un VTU seul. La liste « Moyens à engager » permet toujours le VTU ou le FPT.
- Chef de caserne : le départ type affiché ne propose plus que les engins de votre centre, comme le bouton qui l'engage. Avant, la fiche pouvait annoncer le VSAV Sud et envoyer un autre engin, ou ne rien faire.
- Si aucun engin ne peut partir, le bouton le dit dans la main courante au lieu de rester sans effet.

## Berces et orientation des victimes v177 — 8 novembre 2026

- Berces en remise : le VPCE porte une berce alimentation ou une berce émulseur. Au départ, l'équipage charge celle dont l'intervention a besoin (3 min si elle change). Au CIS, la fiche de l'engin permet d'imposer une berce au prochain départ.
- Berce émulseur : sur un feu de véhicule ou une fuite de carburant, elle ravitaille en émulseur les engins sur les lieux (1 000 L, refaits au retour au CIS). La longue alimentation demande la berce alimentation.
- Hôpital adapté : un polytraumatisé ou un enfant grave est orienté vers le CHU régional (traumatologie, pédiatrie). Le VSAV sort de la ville par la rocade Nord, pour environ 24 min de trajet en plus. La fiche permet de garder la victime au CH de Valmont : la remise annonce alors un transfert secondaire.

## Postes de jeu : le CODIS déclenche le chef de caserne v178 — 14 novembre 2026

- Chef de caserne : le CODIS déclenche ses engins (y compris le CIS Sud) après environ 4 s ; le joueur ne décide plus des départs. Engager, départ type, édition du départ, abandon et départ du commandant sont refusés et masqués. Il garde le rappel et la libération des volontaires et la vie de la caserne. Fin de l'attente de 25 s puis 60 s avant engagement d'office.
- Chef d'agrès : le brief précise que l'engin se choisit en début de garde ; la liste des engins précède l'option « Tous » (prochain engin déclenché, toujours par défaut).
- Chef de salle inchangé : appels, départs de tous les centres, police et SMUR.

## Police nationale en SUV et chef de salle qui déclenche tout v179 — 15 novembre 2026

- Véhicule de police : carrosserie SUV (pavillon long, hayon incliné, custode, barres de toit) pour toutes les forces. Police nationale en caisse grise, flamme bleue à l'arrière, flamme rouge à l'avant, « POLICE NATIONALE » sur les portes, drapeau tricolore, rampe bleue basse à l'avant du toit. PM et gendarmerie gardent leur bandeau.
- Chef de salle : aucune patrouille de police ne part seule sur un accident ou un incendie, chaque force se demande depuis la fiche. La régulation SMUR n'étudie un départ qu'après la notification du joueur ; la décision médicale lui reste.
- Les autres postes et « Tout gérer moi-même » gardent la police et le SMUR automatiques.

## VSAV : signalisation affinée v180 — 15 novembre 2026

- Arrière du VSAV (et du SMUR 2, même cellule) : bandeau blanc en haut de la cellule, un gyrophare bleu rond bas à chaque angle, rangée orange fine entre les deux, feux rouges aux extrémités. Remplace la rampe bleue arrière et le boîtier orange.
- Avant : rampe bleue fine (7 cm au lieu de 12) et moins profonde.
- Les réglages de signalisation du joueur restent disponibles, en gabarit fin sur le VSAV.

## Retours de partie : colonne, flotte fixe, fiche et chef de salle v181 — 15 novembre 2026

- Colonne des moyens : plus de barre d'eau ; « Disponible » sans « CIS » ni « au CH » ; par défaut le CIS Centre seul (SMUR dans SAMU, Sud dans Sud).
- Flotte fixe du Centre : 3 VSAV, VLI, FPTL, FPTSR, CCFM, CCFS, EPA, VTU, VPL, PC 41 et VPCE (VSAV 4 et CCFM 3 retirés). Les compositions enregistrées avant la v181 ne s'appliquent plus. FPT et VSR séparés non retenus : la remise n'a que 14 places.
- Fiche : le départ type liste les types d'engins, pas un engin précis ; indication « victime signalée / suspicion / pas de victime » ; chaque moyen engagé porte son centre ; les forces de police engagées apparaissent dans les moyens engagés.
- Chef de salle : « Engager le SMUR » direct (une équipe libre part, le bilan peut l'annuler) ; case « Je mène aussi les interventions » au brief, sinon chefs d'agrès IA ; le poste s'affiche dans le cadre en haut à gauche.
- Prise d'appel : plus d'interview, le requérant donne ses informations une à une, sans retarder le départ.
- CCF : l'IA ne les alimente plus d'office au poteau. FPTSR : cabine arrière raccourcie de 65 cm.

## Gyrophares ronds et effectif en tournée de contrôle v182 — 15 novembre 2026

- Gyrophares ronds : socle noir évasé à nervures verticales, dôme bleu plus dense, bandeau de LED au milieu, d'après la photo fournie. S'applique à tous les engins à gyrophares ronds ; le socle suit la reconfiguration et le déplacement des gyrophares arrière du PC et du VPCE.
- Tournées de prévention et de surveillance : l'équipage d'un engin en tournée compte dans l'effectif disponible (compteur, alertes « effectif réduit/critique », message de rappel). L'engin reste mobilisable et garde son équipage.
- Non traité : le reflet bleu du pare-brise de la police (à confirmer par le joueur).

## SAMU engageable sur toute intervention v183 — 15 novembre 2026

- Chef de salle : le SAMU s'engage sur n'importe quelle intervention en cours (feu d'appartement compris), victimes connues ou non, depuis la colonne SAMU ou le bouton « Engager le SMUR ». Avant, il était refusé sur un incendie tant qu'aucune victime grave n'était connue.
- Le bilan sur place peut toujours rappeler l'équipe si aucune détresse vitale n'est retenue. Les autres postes gardent la régulation médicale automatique.

## Halo bleu du pare-brise de la police v184 — 16 novembre 2026

- Police (PN, PM, BAC, gendarmerie) : la lumière bleue d'ambiance passe au-dessus du toit, en retrait du pare-brise. Elle éclaire toujours le sol mais ne laisse plus de point lumineux sur la vitre.

## Police garée au commissariat v185 — 16 novembre 2026

- Chef de salle : les deux unités de la Police nationale restent garées sur le parvis du commissariat au lieu de rouler dans la ville ; la colonne Police indique « Au commissariat ». Quand le joueur demande la Police nationale, une unité part du commissariat et la place se libère le temps de l'intervention.
- Les autres modes gardent les patrouilles. Sans rôle (« tout gérer »), la régulation médicale du SAMU garde la main ; seul le chef de salle engage le SAMU lui-même.

## Missions non urgentes v186 — 16 novembre 2026

- Un engin parti en visite de sécurité ou en surveillance affiche « Mission en cours » (fiche, liste d'appels, colonne des moyens) au lieu d'« Intervention en cours », et « Moyen en route pour la mission » pendant le trajet.
- Équipiers disponibles : les équipiers partis en mission non urgente restent comptés, sur place comme au retour ; les surveillances étaient jusqu'ici décomptées. Ces engins restent mobilisables en cas de départ urgent.

## SAMU en mode « tout gérer » v187 — 20 novembre 2026

- Le mode « Tout gérer moi-même » engage le SAMU directement (bouton « Engager le SMUR » et colonne SAMU), comme le chef de salle. Chef de caserne et chef d'agrès ne commandent toujours pas le SAMU. L'aide décrit les deux comportements.

## Retours de partie v188 — 21 novembre 2026

- Choix du poste : « Tout gérer moi-même » devient une vraie carte expliquée (sans poste, rien n'est délégué à l'IA, SAMU compris) ; la case « Je mène aussi les interventions » est précisée comme propre au chef de salle.
- Bouton téléphone « Prochain appel » : seul l'appel attendu arrive ; les visites de prévention, surveillances, rondes et missions de routine échues pendant le saut sont abandonnées au lieu de se lancer.
- Liste d'appels : la ligne de victimes (signalée, suspectée, confirmée) s'affiche sous l'adresse.
- SAMU : le chef de salle choisit l'équipe qui part, un bouton « Engager SMUR 1 / SMUR 2 » par équipe libre.
- Départs uniformes : forces de l'ordre et boutons SAMU en vert quand disponibles, en rouge une fois demandés, comme les engins ; les libellés des moyens engagés ne se collent plus.
- Colonne de droite : vue « Tous les moyens » par défaut, avec les moyens engagés en tête, puis les disponibles par site (CIS Centre, CIS Sud, SAMU, renfort, police) et les engins en retour ou indisponibles. Les vues Sud, Police et SAMU restent accessibles par leurs boutons.

## SAMU durable, salle opérationnelle et postes v189 — 21 novembre 2026

- SAMU : l'équipe arrivée sur place reste jusqu'à la fin de l'intervention. Seul le désengagement du joueur la libère avant : bouton « Désengager le SMUR » sur la fiche du véhicule, ou « Retour » ; une équipe qui transporte une victime rentre après la remise au CH. Un départ encore en route peut toujours être annulé par le bilan, sauf s'il a été engagé à la main.
- Chef de salle : sa carte en haut à gauche n'est plus liée au VLCG. Elle indique « En salle » et un clic ouvre le bâtiment de la salle opérationnelle (CTA-CODIS 41), modélisé en centre-ville avec enseignes sur chaque façade, marquage de toit et mât d'antenne.
- Postes : textes reformulés. Chef de salle : tous les moyens de tous les centres, police et SAMU, renforts de casernes automatiques, possibilité de se rendre sur une intervention. Chef de caserne : VLCG, renforts et caserne. Chef d'agrès : uniquement son véhicule, précis ou premier engin déclenché.
- À venir : véhicule propre au chef de salle pour s'engager sur place sans passer par le VLCG.

## Sirènes et gyrophares du SAMU et de la police v190 — 21 novembre 2026

- SAMU et police disposent du même pupitre de signalisation que les pompiers : gyrophares bleus, sirène permanente, appel maintenu, et réglage du volume Auto / Jour / Nuit.
- La touche H maintient désormais l'avertisseur du SAMU et de la patrouille police sélectionnés, comme pour un engin de pompiers.

## Bipeur du chef d'agrès v191 — 21 novembre 2026

- Chef d'agrès : le bipeur de commandement sonne et affiche « DÉPART <engin> » quand son engin est déclenché (son véhicule, ou le premier engin déclenché en mode « tous »). Le bipeur « Départ VLCG » ne le concerne plus.
- Chef d'agrès : plus d'alerte d'effectif insuffisant ; le rappel des personnels est géré automatiquement par la caserne.

## Retours de jeu v192 — 21 novembre 2026

- Désincarcération : VSR et FPTSR ont un bouton « Lancer la désincarcération » ; avec un poste choisi, l'opération attend l'ordre du joueur sur ses propres engins (automatique sinon, et pour les engins gérés par l'IA).
- Chef de salle et chef d'agrès : plus d'alerte « manque de personnel ».
- Chef d'agrès : bouton « prochain déclenchement » (avance jusqu'au départ de son engin) et bip sélectif quand un autre engin de la caserne est déclenché.
- Départ non urgent (prévention, surveillance) : les gyrophares et la sirène peuvent être activés par le joueur.
- Intérieur de la cellule sanitaire du VSAV en blanc ; abribus de l'avenue de la République déplacé sur le trottoir (il était sur la chaussée).

## Bouton du chef d'agrès v193 — 22 novembre 2026

- Chef d'agrès : le bouton « Prochain départ » est de nouveau visible en haut à gauche (il était caché avec la liste des interventions, qui reste masquée).

## Deux-tons du chef d'agrès v194 — 22 novembre 2026

- Chef d'agrès : le deux-tons de son engin ne se déclenche plus automatiquement ; il le gère seul (sirène permanente ou appel maintenu, touche H).

## Poste de chef d'agrès : actions v195 — 22 novembre 2026

- Renforts à volonté : bouton « R · Demander des renforts » (en route et sur les lieux), choix de l'engin (VSAV, FPT, EPA, VSR, CCF, VTU) ; un « R » rouge s'affiche sur la fiche de l'intervention à gauche, qui redevient visible pour l'intervention du chef d'agrès.
- Personnage déplaçable : bouton « Déplacer mon personnage » puis clic sur la carte.
- Binômes : chaque binôme est listé dans le panneau du poste ; un clic ouvre ses réglages (débit, jet, position, ouverture de la lance).
- Accès fermé : bouton « Ouvrir la porte » pour le chef d'agrès.
- Le bip sélectif des autres départs ne retentit plus quand l'engin du chef d'agrès est déjà en intervention.

## Affichage du poste de chef d'agrès v196 — 22 novembre 2026

- Le panneau du poste et le bouton « Prochain départ » ne se superposent plus : le bouton passe à droite du panneau, et le panneau descend sous le bandeau radio quand il est affiché.

## Direction de l'intervention et bipeur v197 — 22 novembre 2026

- Chef d'agrès : si le VLCG est engagé sur l'intervention, il la dirige et vous exécutez ses ordres (plus de reconnaissance ni de bilan à lancer) ; sinon, le premier engin arrivé est référent, et s'il s'agit du vôtre vous prenez la direction.
- Bipeur du chef d'agrès : l'engin déclenché s'affiche en grand, l'intervention et l'adresse dessous.

## Commandes de l'engin pour le chef d'agrès v198 — 22 novembre 2026

- Chef d'agrès : bouton « Commandes de l'engin » dans le panneau du poste pour ouvrir le pupitre de son engin (EPA, FPT, VSR…) sur les lieux ; le panneau du poste passe à droite quand un pupitre ou une fiche est ouvert.

## Optimisation du rendu v199 — 22 novembre 2026

- Quatre secondes après l'affichage, les pièces fixes immobiles (carrosseries, décor, mobilier) sont fusionnées par parent et par matériau : environ 6 000 objets regroupés en 1 400 blocs. Les pièces animées, nommées, référencées par le jeu (roues, gyrophares, portes, échelles) et les personnages restent séparés.
- Les pièces plates ou minuscules (marquages, bordures) ne projettent plus d'ombre : environ 4 700 objets en moins dans le calcul d'ombre.
- Mesure locale : temps de rendu d'une image divisé par environ 1,7 à 2 (28 ms → 14 à 16 ms sur la vue de départ et la vue d'ensemble, 9 → 5 ms sur une vue de rue).
- `?nobatch` dans l'adresse désactive l'optimisation pour comparer.

## Interface du chef d'agrès refaite v200 — 22 novembre 2026

- Un seul panneau à gauche, de haut en bas : en-tête (poste, phase en couleur, engin), fiche compacte de l'intervention (numéro, motif, victimes, « R » de renfort, engins engagés, lien vers la fiche complète), rôle de direction, étapes numérotées avec l'action attendue mise en avant, puis barre d'outils (commandes de l'engin, renforts, déplacement du personnage).
- En attente : bouton « Prochain départ » intégré au panneau ; l'ancien panneau des interventions reste masqué pour ce poste.
- Bipeur et fiche sans adresse : engin, numéro et motif, piquet de l'engin.
- Dans la cabine (route, transport, retour), la caméra suit toujours l'engin du joueur.

## Tablette du chef d'agrès et renforts médicaux v201 — 22 novembre 2026

- Le panneau du chef d'agrès devient une tablette durcie (coque noire, barre bleue, heure, engin) avec quatre onglets : Intervention (étapes et actions), Ticket de départ (numéro, motif, heures d'appel, de départ et d'arrivée, piquet, victimes), Fiche bilan (état de chaque victime, transmission du bilan, demande de SMUR) et Moyens (engins engagés, demande de renforts).
- Renforts : le chef d'agrès peut demander une VLI (déclenchée par le CODIS) ou le SMUR (demande à la régulation médicale, qui décide).

## Sons du chef d'agrès v202 — 23 novembre 2026

- Chef d'agrès : plus de bip sélectif pour le départ des autres engins, ni de sonnerie d'appel ou d'imprimante du CTA. Seul le bipeur de son propre engin sonne.
- Chef d'agrès : le bipeur « Alerte caserne · anomalie » (panne, maintenance, citerne vide…) ne sonne que pour son propre engin.

## Statuts radio et avance rapide du chef d'agrès v203 — 23 novembre 2026

- Chef d'agrès : les messages de statut de son engin ne partent plus seuls. La tablette affiche « Statut à transmettre » avec un bouton : Départ, Sur les lieux (SLL), Transport CH, Arrivé au CH, Disponible retour CIS, Rentré au CIS.
- Chef d'agrès : le CODIS envoie en priorité son engin quand il est disponible et du bon type, plutôt qu'un engin équivalent (avant, VSAV 2 pouvait partir à la place de VSAV 1 toute la garde).
- « Prochain départ » : l'avance rapide est silencieuse (pas de messages radio ni de sons pour le temps sauté, le journal les garde) et s'arrête au départ de votre engin.

## Tenue du chef d'agrès v204 — 23 novembre 2026

- Chef d'agrès d'un VSAV ou d'une VLI : tenue de secours à personne des équipiers VSAV, sans casque F1. Tenue de feu et casque conservés pour les engins incendie, le VSR, l'EPA et le PS.

## Pas de bilan sur les missions non urgentes v205 — 23 novembre 2026

- Visites de prévention, surveillances et tournées d'hydrants : plus de bilan radio à la fin de la reconnaissance, ni d'étape « Bilan à la salle » ou de bouton « Transmettre le bilan » sur la tablette du chef d'agrès.

## Radio du chef d'agrès, coefficient feu et VLCG v206 — 23 novembre 2026

- Chef d'agrès : tous les messages radio de son engin (bilan, moyens, mise en sécurité, mousse, placement…) sont retenus ; la tablette affiche « Message radio : … » avec un bouton Transmettre, le plus ancien d'abord.
- Feux : le coefficient de propagation R s'affiche dans la fiche d'intervention et sur la fiche de la tablette.
- Renforts du chef d'agrès : le VLCG peut être demandé.

## Voiture du chef de salle v207 — 25 novembre 2026

- Nouveau véhicule VL CODIS : berline blanche à bandes rouge et bleue, garée sur une place marquée « CODIS » devant la salle opérationnelle. Distinct du VLCG (autre véhicule, autre personnage).
- Chef de salle : bouton « Me rendre sur place · VL CODIS » dans la fiche d'une intervention de secours (pas sur les missions non urgentes). En route, les chefs d'agrès IA gardent la main ; une fois arrivé, le chef de salle mène lui-même cette intervention (fiche et pupitres déverrouillés), les autres restent aux chefs d'agrès IA.
- Retour : bouton ↩ de la fiche ; la voiture rentre se garer devant la salle et la carte du joueur repasse à « En salle ». Pendant le trajet ou sur place, la carte du joueur suit le VL CODIS.
- Le VL CODIS n'apparaît que pour le chef de salle (colonne « Disponibles · CODIS ») et n'est jamais engagé par l'IA ni par les autres postes.

## Renforts en attente du chef d'agrès v208 — 25 novembre 2026

- Une demande de renfort sans engin armé n'est plus perdue : le CODIS la garde en attente, rappelle des personnels et engage l'engin dès qu'il est armé (« Renfort VSAV 3 engagé »). L'onglet Moyens de la tablette affiche le renfort en attente.

## Ordre de départ v209 — 29 novembre 2026

- Deux engins du même centre, à leur remise, partent dans l'ordre de leur numéro : VSAV 1, puis VSAV 2, puis VSAV 3 (avant, le plus proche de la sortie partait en premier, souvent VSAV 3). Un engin déjà sur la route reste choisi s'il est le plus proche. S'applique au CODIS, au départ type et aux renforts.

## Radio de reconnaissance et tablette fixe v210 — 29 novembre 2026

- Plus de message radio « reconnaissance engagée » : le bouton du chef d'agrès lance la reconnaissance sans radio, et l'arrivée des engins s'annonce par « Sur les lieux. » (statut SLL compris).
- Chef d'agrès : la tablette reste toujours à gauche ; la fiche d'intervention et le pupitre de l'engin s'ouvrent à sa droite.

## VSAV à la main et prototype de vue conducteur v211 — 29 novembre 2026

- Chef d'agrès d'un VSAV : après les soins, trois étapes attendent sa décision sur la tablette : « Prendre le brancard et installer la victime », « Charger la victime dans le VSAV », « Partir vers le CH ». Sans réaction pendant 30 s, l'équipage poursuit seul (comme pour la reconnaissance).
- Prototype : vue conducteur. En route ou au retour, bouton « Vue conducteur (V) » sur la tablette ou touche V : la caméra se place au siège du conducteur, avec pare-brise, volant et tableau de bord (engin, statut, vitesse). La conduite reste automatique. Quitter par le bouton ou V.

## Cellule du VSAV blanche v212 — 29 novembre 2026

- L'intérieur de la cellule du VSAV (là où se trouve le brancard) apparaissait rouge : les arêtes arrondies de la coque rouge passaient devant les parois blanches. L'intérieur est placé en léger retrait : parois, sol et plafond visibles portes ouvertes.

## Vue chef d'agrès et retour avec l'engin v213 — 29 novembre 2026

- Chef d'agrès sur « prochain engin déclenché » : il rentre avec son engin au lieu de réapparaître à la caserne dès le départ du retour ; il n'est libéré qu'une fois l'engin en remise. « Prochain départ » n'est plus bloqué par un autre engin : seul son propre engin en intervention le bloque, et pendant le retour il reste possible.
- Vue cabine : la touche V et le bouton de la tablette ouvrent le siège du chef d'agrès (à droite), avec écran de mission (engin, statut, destination, vitesse, distance restante), GPS cap en haut (rues, itinéraire, destination) et commandes (gyrophares, deux-tons, appel maintenu). « Passer au volant » bascule sur le siège conducteur. Vitres et équipage de la cabine masqués le temps de la vue.

## Gabarits réels des engins v214 — 13 décembre 2026

- Dimensions hors tout recalées sur les fiches constructeur, mesurées au banc véhicules (export glTF vers Unity) : FPT 9,88 → 8,21 m (FPT D16 réel 8,00 m), EPA 9,10 → 10,21 m et 4,25 → 3,49 m de haut (Magirus M32L-AS : 10,16 × 2,50 × 3,28 m), VSAV 7,03 → 6,56 m.
- Rétroviseurs des poids lourds rentrés : 3,57 → 3,09 m de large hors tout. Dévidoirs arrière du FPT poignées vers la caisse : dépassement 1,13 → 0,75 m.
- EPA : cabine basse, échelle couchée à 3,0 m sur son berceau, nacelle au-dessus de la cabine ; stabilisateurs repliés dans le gabarit.
- VSAV : cellule sanitaire de 2,85 m de profondeur (1,12 m avant), brancard de 2 m sur ses pieds, siège accompagnant côté cabine.

## Version Unity en ligne v215 — 13 décembre 2026

- Migration vers Unity : la version en cours est publiée sous /unity/ (ville réelle du jeu web, réseau routier, VSAV du jeu, circulation). Construite dans le projet valmont-unity, copiée dans unity/ et ajoutée au site par la publication.
- Le service worker du jeu ignore /unity/ : les 28 Mo de la version Unity ne remplissent pas le cache du jeu.

## Test de rendu réaliste Unity v216 — 13 décembre 2026

- Version Unity (/unity/) : moteur de rendu URP, matières réalistes posées d'après la couleur d'origine de chaque pièce (asphalte, pavés, herbe, crépi, tuiles, briques — textures CC0 ambientCG), ciel photographique CC0 (Poly Haven), ombres douces, occlusion ambiante, tonemapping ACES, halo des lumières, brume.
- Mode nuit (touche N ou bouton) : lampadaires proches, gyrophares et phares du VSAV éclairent la rue. Touche R ou bouton : retour au rendu du jeu web pour comparer.
- Affichage plein écran du navigateur.

## Migration Unity, lot 1 : garde jouable v217 — 13 décembre 2026

- Migration complète vers Unity validée. Plan par lots : valmont-unity/MIGRATION.md.
- Version Unity (/unity/) : garde de 24 h avec les appels du jeu web (même planning pour une même graine, ?graine=N), horloge automatique, trois VSAV en remise.
- Boucle VSAV complète : engagement, départ, trajet, bilan et soins, transport au CH ou victime laissée sur place, retour en remise. Les autres missions sont reçues mais traitées automatiquement en attendant les lots suivants.

## Migration Unity, lot 2 : interface de garde v218 — 14 décembre 2026

- Version Unity (/unity/) : interface reprise du jeu web (bandeau et horloge, messages radio, interventions, bilan de garde, tous les moyens, main courante, tableau CODIS).
- Prise de garde, prise d'appel avec questions et qualification du motif (identique au jeu web), fiche d'intervention avec départ type et moyens à engager, bilan de fin de garde.

## Migration Unity, lot 3 : incendie v219 — 14 décembre 2026

- Version Unity (/unity/) : FPT, CCF et EPA jouables sur les incendies, avec départ type, reconnaissance et levée de doute, raccordement au poteau, deux lances, ravitaillement, mousse sur les feux de véhicule, lance sur nacelle de l'EPA, ventilation et remise en condition.
- Effets : flammes et fumée, tuyaux, binômes, jets d'eau, échelle de l'EPA qui se déploie. Fiche incendie avec jauge de maîtrise et coefficient R.

## Migration Unity, lot 4 : circulation v220 — 14 décembre 2026

- Version Unity (/unity/) : voitures de ville sur les routes, qui roulent, s'arrêtent aux carrefours et se rangent devant les engins en urgence.
- Engins sur le vrai réseau de rues : itinéraires, priorité aux carrefours, passage de caserne, distance de sécurité, stationnement sur les lieux (gabarit, façade, poteau), retour en remise.
- Dépannage des épaves sur les accidents (dépanneuse, chargement, réouverture de la voie), feux orange des engins (automatique, motifs ou éteints), motif d'attente affiché sur chaque engin.

## Migration Unity, lot 5 : personnel v221 — 15 décembre 2026

- Version Unity (/unity/) : effectif de garde réel (4 à 30 personnels) ; un engin ne part que s'il peut être armé ; délais de départ du jeu web (réveil la nuit, vestiaire ou tenue de service, marche jusqu'à la remise).
- Renforts SPV : équipe d'astreinte et rappel général selon la disponibilité de chacun (travail, obligations), voitures des SPV jusqu'au parking du personnel, vestiaire, équipes à libérer, retour au domicile.
- Rôles : chef de salle, chef de caserne, chef d'agrès ou tout gérer ; le CODIS et la caserne IA prennent le relais des postes non tenus. Nom et grade du joueur.

## Migration Unity, lot 6 : autres services v222 — 15 décembre 2026

- Version Unity (/unity/) : opérations diverses jouables (VTU, reconnaissance, travaux), ascenseur bloqué avec malaise révélé à la reconnaissance, noyade avec VPL 1 (bateau, plongeurs, retour sur la berge), désincarcération avec le FPTSR.
- Police : patrouilles dans les rues, garées au commissariat pour le chef de salle, concours Police nationale, municipale, BAC et gendarmerie depuis la fiche, missions de police planifiées, secours sous protection, curieux et dépistage sur les accidents.
- SMUR 1 et 2 partant du CH (régulation, médicalisation, transport médicalisé), équipes spécialisées départementales (CMIC, CMIR, sauvetage-déblaiement, GRIMP) qui entrent dans la ville.

## Migration Unity, lot 7 : immersion v223 — 17 décembre 2026

- Version Unity (/unity/) : vue cabine (touche V ou bouton « Cabine ») à la place du conducteur ou du chef d'agrès, avec écran de mission, GPS orienté vers l'avant, volant, gyrophares et deux-tons.
- Vie de caserne : locaux de vie du jeu web (dortoir, réfectoire, vestiaires, tour de manœuvre), bouton « Intérieur » qui ouvre le toit, personnels visibles selon l'heure (tour des engins, sport, repas, manœuvres, dortoir la nuit) et qui montent dans l'engin au départ ; essai des feux des engins à 8 h 45.
- Sons : deux-tons des pompiers, du SMUR et des forces de l'ordre (automatique aux carrefours, atténué hors écran et la nuit), bipeur au départ, sonnerie d'appel, bruit de fond près des feux, voix radio en français ; bouton « Son ».

## Retour au rendu du jeu web, prise d'appel confiée aux opérateurs, panneau du CIS masquable v224 — 21 décembre 2026

- Choix du poste en début de garde : textes raccourcis à une phrase par poste ; la fenêtre tient sur un écran.
- Bipeur : plus de bouton « Voir l'intervention », un bouton « ✓ Acquitter » bien visible pour chaque message.
- Placement de l'engin regroupé dans son panneau de commande : deux icônes sur la ligne Destination (P · emplacements proposés, épingle · placer sur la carte) ; les emplacements s'affichent sous la destination. Retirés de la fiche d'intervention, de la tablette du chef d'agrès et du grand bouton du pupitre de signalisation.
- Marche des personnages : jambes et bras balancés depuis la hanche et l'épaule pour toutes les personnes qui se déplacent (passants, équipiers, avatar), au rythme de la distance parcourue ; retour au repos à l'arrêt, poses existantes (lance, brancard) conservées.
- Chef d'agrès joué : son personnage remplace un équipier sur les lieux (3 personnes au VSAV, plus 4).
- Panneau du CIS (véhicules et personnel) masquable : bouton › en haut du panneau, onglet « ‹ CIS » au bord droit pour le rouvrir ; la carte prend la place libérée et le choix est gardé d'une partie à l'autre.
- Prise d'appel retirée : plus de bouton « Décrocher » ni de fenêtre « Prise d'appel » ; les opérateurs de la salle qualifient seuls chaque appel entrant.
- Migration Unity arrêtée : le jeu web reste la seule version de Valmont et reçoit de nouveau les évolutions.
- Version Unity retirée du site (/unity/ n'est plus publié) ; le déploiement ne copie plus le dossier unity/ et le service worker n'a plus d'exception pour lui.

## Essuie-glaces du VSAV, escorte systématique par le SMUR v225 — 21 décembre 2026

- SMUR : dès qu'il est sur les lieux, il escorte le VSAV qui part avec une victime, dans tous les cas (victime légère ou grave, CH ou CHU), puis rentre à sa base du CH. Il ne reste sur place que s'il soigne encore une autre victime. L'infirmier (VLI) n'escorte plus que lorsqu'aucun SMUR n'est là.
- VSAV : les deux essuie-glaces sont couchés à plat au bas du pare-brise, en position de repos, au lieu de sortir de la vitre en biais.

## Police en Renault Scénic, CCF en forêt v226 — 22 décembre 2026

- Police : les patrouilles roulent désormais en Renault Scénic IV, d'après les photos fournies. Le monospace a un pare-brise très incliné, des passages de roue noirs, des jantes de 20 pouces bi-ton, des barres de toit, une rampe bleue extra-plate avec module central et des feux bleus dans la calandre.
- Police nationale : caisse gris argent, pointe bleue et flamme rouge autour des passages de roue (le bleu toujours à gauche de l'observateur, comme le drapeau), damier bleu et blanc en ceinture de caisse, POLICE NATIONALE avec drapeau sur la porte, marquage du capot, chevrons et carrés bleus sur le hayon.
- Police municipale et gendarmerie gardent leur bandeau de portes sur la nouvelle caisse ; la BAC reste banalisée, en Scénic sombre avec un seul gyrophare magnétique.
- CCF en forêt : sur les pistes, le CCF tout-terrain roule nettement plus vite (78 % de sa vitesse au lieu de 32 %, les autres engins restent au pas). Le choix du placement propose désormais trois positions lues selon le vent : 1 Amont · arrière du feu, 2 Flanc du feu, 3 Aval · tête du feu, cherchées plus loin le long des pistes.
- Dépanneuse : un accident sans épave sur la chaussée ne fait plus planter la partie ; aucune dépanneuse n'est demandée dans ce cas.

## Tournée des poteaux sans giro, moyens par le VLCG v227 — 22 décembre 2026

- Tournée de contrôle des poteaux et autres missions non urgentes (prévention, dispositif de surveillance) : l’engin part et roule sans gyrophares ni 2 tons jusqu’au secteur. Un engin rappelé sur un départ urgent rallume toujours ses bleus.
- Point de situation : dès qu’un VLCG (ou le PC, le VLCS) est sur les lieux, c’est le chef de groupe qui annonce « Moyens suffisants » ou « Renfort nécessaire », plus le FPTSR. Seul sur place, le chef d’agrès du premier engin garde la parole.

## Police en ville, gendarmerie hors ville v228 — 23 décembre 2026

- Forces de l’ordre selon la zone : en ville, la fiche ne propose que la police (PM, PN, BAC) ; en forêt, au lac et sur la voie rapide, seule la gendarmerie (GN) est proposée, avec la mention « Zone gendarmerie · hors ville ».
- Hors ville, la patrouille PN ne part plus d’elle-même : la brigade de gendarmerie est engagée à la place. La réserve du commissariat suit la même règle.

## Chef d’agrès aux commandes de son personnage v229 — 23 décembre 2026

- Personnage : le chef d’agrès se déplace librement à tout moment (bouton « Déplacer mon personnage », clics successifs sur la carte, Échap pour arrêter), à la caserne, sur les lieux ou à l’hôpital.
- Montée et descente à la main : « Monter dans l’engin » fait rejoindre la portière puis monter ; « Descendre de l’engin » dès que l’engin est arrêté. L’engin attend son chef d’agrès pour partir, quitter les lieux, transporter ou rentrer.
- Messages : statuts et messages radio de l’engin se transmettent depuis le panneau de commande de l’engin ; l’onglet Intervention de la tablette garde les actions et signale seulement les messages en attente.
- Bilan sans doublon : quand le chef d’agrès dirige, le premier bilan n’est plus envoyé automatiquement ; il part une seule fois avec « Transmettre le bilan ».

## VTU Renault Master et panneau de commande discret v230 — 23 décembre 2026

- VTU redessiné d’après la photo : Renault Master restylé rouge, chevrons jaunes et rouges sur le capot, bande jaune de ceinture, galerie de toit avec deux échelles aluminium, feux bleus aux coins du pavillon et dans la calandre, calandre noire au losange, feux de jour en C, jantes tôle blanches, baguette noire, inscription SAPEURS-POMPIERS et écusson du CIS sur la portière.
- Panneau de commande de l’engin en chef d’agrès : version compacte en bas à droite, pour laisser la scène dégagée.
- Escorte SMUR : sur les lieux, le SMUR contourne son propre VSAV pour prendre la tête du convoi (plus d’attente mutuelle quand les deux engins se font face).

## Marche aux flèches et cabine compacte v231 — 23 décembre 2026

- Chef d’agrès : les flèches du clavier font marcher le personnage (relatif à la caméra, qui le suit) ; ZQSD reste réservé au déplacement de la carte. Le clic sur la carte fonctionne toujours.
- Vue cabine : le tableau de bord (écran de mission, GPS, commandes) devient un bloc compact en bas à droite, la route reste dégagée.

## Boîtier de commande embarqué v232 — 23 décembre 2026

- Pupitre de signalisation redessiné comme un boîtier de commande de véhicule, design choisi par le joueur : tout noir, gros boutons ronds rétroéclairés (couronne bleue pour les bleus, orange pour la sirène, rouge pour l’appel), bandeau LED rouge pour l’état.
- Destination intégrée au boîtier : écran en haut de la façade avec la distance et les icônes de suivi, de placement et de retour, à la place du grand encadré.
- Vue cabine : les commandes reprennent la même façade.
- VSAV et VTU : vrais rétroviseurs de fourgon (coque arrondie, pied sur la portière, clignotant, glace et miroir grand angle vers l’arrière).
- Équipage : en chef d’agrès, le personnage du joueur compte dans l’équipage. Plus de quatrième équipier au VSAV à l’embarquement, au brancardage ou à l’hôpital, ni de second chef dehors sur incendie.

## Mon personnage v233 — 23 décembre 2026

- Chef d’agrès : une petite barre de trois onglets (Tenue, Bip, Radio) à gauche du panneau de commande, design validé par le joueur. Fermée par défaut, un clic ouvre l’onglet, un second le referme. Visible aussi en vue cabine.
- Tenue : Secours, Feu, Forêt ou Caserne, et gilet haute visibilité à mettre ou enlever, partout et tout de suite. Tenue de caserne en attente ; au départ, la tenue de l’engin se met seule.
- Bip : dernier déclenchement de l’engin et le précédent.
- Radio : statuts et messages à transmettre en un clic, avec une pastille du nombre en attente. Ils quittent le panneau de commande et la tablette, sans doublon.
- Panneau de commande : liste de l’équipage retirée, pour tous les postes.
- Boîtier allégé : icône « Suivre l’engin » et réglage Deux-tons Auto / Jour / Nuit retirés. Le volume du deux-tons reste automatique (réduit de 21 h à 7 h) ; recliquer sur l’engin reprend le suivi.

## Tablette allégée v234 — 23 décembre 2026

- Chef d’agrès : bouton « Déplacer mon personnage » et aide clavier retirés de la tablette ; les flèches suffisent. Sur écran tactile seulement, « Marcher au doigt » reste proposé.
- Panneau de commande : déblocage, fermeture, placement et retour ont le même format de bouton (police et SMUR compris).

## Renforts par radio et LED v235 — 23 décembre 2026

- Chef d’agrès : la demande de renforts se fait dans l’onglet Radio, et seulement là (retirée de la tablette, de l’onglet Moyens, de la fiche bilan et de la fiche d’intervention).
- La police peut être demandée en renfort ; hors de la ville, c’est la gendarmerie.
- Boîtier : Bleus, Sirène et Appel allumés deviennent des touches pleines, comme de grosses LED. Même rendu en vue cabine.
- Bouton « Commandes de l’engin » retiré de la tablette : le panneau de commande s’ouvre à la montée dans l’engin, et depuis la fiche du joueur en haut de l’écran.
- Onglet Action : monter dans l’engin et en descendre, à la place du bandeau de la tablette. Un « ! » signale que l’engin attend son chef d’agrès, ou qu’il est arrivé sur les lieux.

## FPTSR sur accident v236 — 23 décembre 2026

- Tablette du chef d’agrès, accident de la route : étapes « Protection incendie » (une lance établie, fermée, près des véhicules) et « Désincarcération » quand une victime est coincée.
- Mât d’éclairage du FPT : noir, placé à l’arrière de l’engin, avec un gyrophare bleu au sommet, allumé avec les bleus de l’engin.
- Boîtier de commande : écran de destination et distance retirés ; restent les touches de placement et de retour.
- Marchepied de cabine des camions : il ne rentre plus dans la roue avant ni dans son garde-boue.
- « Prochain départ » ne fige plus le jeu : l’appel suivant qui convient à l’engin du joueur est avancé et arrive tout de suite, au lieu de calculer des heures de garde d’un bloc.
- Ouverture de porte : plus de message radio (« Ouverture engagée », « Accès ouvert ») ; l’information reste dans la main courante.

## Boîtier sans bandeau v237 — 23 décembre 2026

- Bandeau « SIGNALISATION · BLEUS ACTIFS » retiré : les touches allumées donnent déjà l’état.

## Bip v238 — 23 décembre 2026

- Onglet Bip : seul le dernier déclenchement est affiché, comme sur un vrai bip.
- Gilet haute visibilité : mis d’office seulement sur accident de la route, pour le joueur comme pour les équipages ; il reste disponible à la main dans l’onglet Tenue. La chasuble blanche du commandement ne change pas.
- Onglet Radio : tous les messages en attente sont empilés, chacun avec son bouton « Transmettre ».
- Renfort « FPT ou FPTL » : accepté sur toute intervention, y compris un secours à personne ; il était refusé avant.
- Radio du chef d’agrès : les gestes courants (établissement de lance, nacelle, placement, mousse, ventilation, escorte) vont dans la main courante ; restent à transmettre les bilans, victimes, renforts et fins d’intervention.

## Tablette v239 — 23 décembre 2026

- Onglets de la tablette (Intervention, Ticket, Bilan, Moyens) placés en haut, sous la barre bleue.

## EPA et tenues v240 — 23 décembre 2026

- Arrière de l’EPA refait d’après les photos (maquette validée) : panneau central à chevrons, coffres à marches, plateau en tôle larmée, tourelle avec contrepoids et poste de commande, deux gyrophares arrière, rideaux jaunes.
- Douze tenues dans l’onglet Tenue (maquette validée) : caserne, sport, cérémonie, secours, secours routier, feu, feu + ARI, forêt, eau, cordes, chimique, guêpes. Le gilet reste un bouton à part ; il vient avec la tenue de secours routier.
- Panneau de commande : stationnement, emplacement et retour au CIS remontés sur la ligne de la croix.

## Commandement v241 — 23 décembre 2026

- Le VLCG prend le commandement à son arrivée sur les lieux, plus dès son engagement ; le premier engin arrivé reste référent en attendant.

## Tenue de secours v242 — 23 décembre 2026

- Tenue « Secours » du chef d’agrès : plus de valise rouge à la main.

## Ordres centralisés v243 — 24 décembre 2026

- Chef d’agrès : tous les ordres sur les lieux (reconnaissance, bilan, porte, lances, poteau, désincarcération, étapes du VSAV) sont dans l’onglet Action, avec une pastille quand un ordre attend. La tablette ne montre plus que l’avancement.
- Panneau de commande : le titre « Balisage arrière » disparaît ; la touche « Appel » devient « Coup bref », de la même couleur que la sirène, aussi en vue cabine.

## Prise de garde allégée v244 — 24 décembre 2026

- Choix du poste (maquette validée) : quatre icônes sur une ligne, une seule phrase et une seule option pour le poste choisi, niveau de la garde en petit.
- Panneau de commande : touche « Placer l’engin sur la carte » retirée ; les emplacements proposés (P) restent.

## Radio portative v245 — 24 décembre 2026

- Onglet Radio du chef d’agrès (maquette validée) : écran à cristaux liquides avec les messages empilés, touche « Parler » qui transmet le message choisi, voix animée, bips d’émission et accusé de réception du CODIS.

## Ticket de départ v246 — 24 décembre 2026

- Chef d’agrès : au déclenchement, un ticket s’imprime en haut de l’écran (maquette validée) à la place du bipeur commandant ; « J’y vais » coupe le bip et envoie le personnage à son engin, puis le ticket se range dans l’onglet Bip.
- Vue cabine supprimée : bouton, touche V et tableau de bord.
- Radio du chef d’agrès : une croix sur chaque message permet de l’écarter sans le transmettre.

## Bip au déclenchement v247 — 24 décembre 2026

- Chef d’agrès : le ticket de départ de la v246 est retiré ; au déclenchement, l’onglet Bip s’ouvre tout seul en bas à droite avec le message et « J’y vais ».
- Chef d’agrès : « Établir une lance » et « Replier une lance » passent du panneau de l’engin à l’onglet Action, à la place du compteur − / +.

## Radio et conducteur v248 — 24 décembre 2026

- Radio du chef d’agrès : chaque message en attente porte un titre court (« Départ », « Sur les lieux », « Secours suffisants »…) ; le texte complet s’affiche au survol et pendant l’émission.
- FPT et CCF en action : le conducteur descend et se tient au tableau de la pompe arrière tant qu’une lance ou une alimentation est en place.
- Bip du chef d’agrès : quand l’engin redevient disponible, le départ terminé disparaît et l’écran affiche « Aucun message ».
- Engin bloqué deux fois par un véhicule garé dans la rue de l’intervention : il s’arrête au plus près au lieu de repartir sans fin de la caserne.
- VTU : rampes bleues reposées sur le toit (l’avant flottait devant le pare-brise), chevrons du capot complets, galerie dégagée de la rampe arrière.

## Tournée, phares et casernes v249 — 24 décembre 2026

- Tournée des poteaux : seuls « Départ pour tournée poteaux » et « Retour caserne » sont annoncés, sans bip ni alerte. Le chef d’agrès part avec son équipage et peut être engagé sur une urgence à tout moment.
- Panneau de commande : touches PHARES et WARNING ; les quatre clignotants orange battent sur l’engin.
- Casernes : Centre, Sud, Police, SAMU et Tous deviennent des onglets au bord droit, retirés du bandeau du haut.
- Panneau de commande : lignes « Pompe · L/min max » et « lance(s) demandée(s) » retirées.

## Citerne, ondes et bruits de camion v250 — 24 décembre 2026

- Engin incendie sur le retour avec une citerne entamée : « Remplir la citerne » dans l’onglet Action (et touche poteau du panneau) l’envoie au poteau libre le plus proche. Il reste engageable en route, pendant le plein et ensuite.
- Radio : « Parler » et « Transmettre le bilan » attendent que personne ne parle ; l’écran affiche « Ondes occupées ». Une courte pause entre deux messages laisse passer le joueur.
- Sons fournis par le joueur (LaSonotheque.fr, 1443, 1298 et 1449) : moteur des camions selon la distance, bip de recul pendant les marches arrière, manœuvre pendant l’attaque d’un feu, accélération au départ de la caserne.

## Vitesses du jeu v251 — 24 décembre 2026

- Trois vitesses seulement : Normal (par défaut), ×2 et ×5. Elles accélèrent l’horloge, les engins et les actions du même pas ; la vitesse choisie s’affiche sur le bouton.

## Équipes spécialisées hors des carrefours v252 — 24 décembre 2026

- Chimique, radiologique, déblaiement et GRIMP entrent en ville en milieu de rue, sur leur voie. Leur véhicule pouvait apparaître au centre d’un carrefour et y bloquer définitivement les engins, surtout à l’entrée de la piste forestière.

## Sortie de stationnement v253 — 24 décembre 2026

- Une place n’est attribuée que si l’engin peut aussi en ressortir en roulant réellement : il restait parfois coincé contre un véhicule voisin, puis était replacé d’office au CIS.
- Un nouvel ordre (plein au poteau, nouvel engagement) donné avant d’avoir quitté sa place conserve la manœuvre de sortie.

## Ellipse « Prochain départ » v254 — 24 décembre 2026

- « Prochain départ » : les panneaux s’effacent, l’heure défile en grand pendant environ trois secondes et la garde avance réellement jusqu’au prochain appel de l’engin (trois heures au plus), puis le bip sonne. Le calcul est réparti sur chaque image, l’écran ne se fige pas.
- Pendant l’ellipse, les messages des autres interventions vont à la main courante sans être lus ni affichés ; les missions de routine échues sont abandonnées.

## Ellipse « Prochain appel » à tous les postes v255 — 24 décembre 2026

- « Prochain appel » : la même animation que « Prochain départ » pour le commandant, le chef de garde et le chef de salle. L’heure défile jusqu’à la sonnerie du téléphone ; le calcul est réparti sur chaque image, l’écran ne se fige plus. Une partie en pause le reste à l’arrivée.

## Équipage visible au départ v256 — 24 décembre 2026

- Chef d’agrès : au déclenchement, le toit de la remise et des locaux s’efface jusqu’à la sortie de l’engin ; on voit les équipiers rejoindre l’ambulance, même si le joueur est déjà monté. L’alerte remettait auparavant le toit en place.
- Les équipiers se suivent à deux mètres environ au lieu de marcher l’un sur l’autre ; la caméra du départ est un peu plus haute.

## Poste SAMU v257 — 24 décembre 2026

- Prise de poste, « Agrès » : choix du service (Pompiers ou SAMU), puis du véhicule (SMUR 1, voiture médicale ; SMUR 2, ambulance).
- Médecin SMUR : il attend à l’hôpital en tenue blanche, le Centre 15 l’engage. Sur place : examiner, commencer les soins, transmettre le bilan, puis escorter le VSAV, lui laisser la victime ou la transporter avec le SMUR 2. Sans ordre, l’équipe poursuit seule après trente secondes ; les pompiers gardent le commandement.
- Appel annulé avant le départ : le SMUR encore à l’hôpital redevient disponible aussitôt.

## Médecin à pied au retour v258 — 24 décembre 2026

- Poste SAMU : descendu de sa voiture, le médecin peut remonter à bord au moment du retour ou de l’escorte. Le bouton restait grisé et la voiture l’attendait sans fin.

## Poste Police v259 — 24 décembre 2026

- Prise de poste, « Agrès » : service Police ajouté (Police nationale, BAC, Gendarmerie). Le chef de bord patrouille à bord, le 17 l’envoie sur les appels de sa zone.
- Sur les lieux : sécuriser la zone, écarter les curieux, dépister le conducteur, demander la BAC ou un OPJ, transmettre le compte rendu, reprendre la patrouille. Sur une rixe ou une agression, les secours attendent la sécurisation. Sans ordre, l’équipage poursuit seul après trente secondes.
- SAMU : plus de choix de véhicule, le médecin tient les deux SMUR et part avec celui que la régulation engage, à tour de rôle.
- Casernes à droite : dérouler une liste ne déplace plus la vue ; une icône à côté du nom la centre.

## Stationnement serré et souche Scénic v260 — 24 décembre 2026

- Sur les lieux, plus d’écart fixe de 20 m entre véhicules : chacun se gare aussi près que son entrée et sa sortie réelles le permettent, sans enfermer son voisin (écart moyen mesuré : 29 m avant, 15 m après).
- Renault Scénic IV remodelé d’après les photos : nez arrondi, vitrage en pointe vers l’arrière, optiques effilées, feux en équerre, jantes bi-ton, rampe extra-plate.
- Une seule carrosserie, une livrée par service : Police nationale et Gendarmerie d’après les photos, police municipale, BAC banalisée. Livrées CODIS, chef de groupe et SAMU prêtes, pas encore affectées.

## Sirène, stationnement aux flèches et radio v261 — 24 décembre 2026

- Sirène : le bouton du panneau de commande la coupe vraiment, y compris sur une patrouille en route ; elle reste coupée jusqu'au départ suivant.
- Action « Déplacer l'engin » une fois sur les lieux et à bord : flèches pour avancer, reculer et tourner, « Se garer ici » pour garder la place. Bâtiments, véhicules, jardinières et eau arrêtent l'engin ; il repart de sa nouvelle place. Impossible lance établie, alimentation branchée ou victime prise en charge.
- Une patrouille garée à la main qui gêne un engin est signalée avant d'être déplacée.
- Action, tenue, bip et radio sont posés juste au-dessus du panneau de commande ; les casernes se rangent à côté sur une fenêtre basse.

## Convoi SMUR devant la caserne v262 — 24 décembre 2026

- Un engin qui en suit un autre ne réserve plus le passage devant la caserne à sa place : le SMUR et le VSAV qu'il escorte ne se bloquent plus l'un l'autre avant le CHU.

## Circulation et stationnement v263 — 24 décembre 2026

- Plage : personne ne se gare sur la mise à l'eau pendant un sauvetage nautique, le bateau des plongeurs reste accessible.
- Police : une patrouille appelée est prioritaire aux carrefours, comme les secours.
- Caserne : deux engins qui se suivent passent ensemble, la VLI ou le SMUR en escorte ne reste plus coincé.
- Calcul des places de stationnement environ dix fois plus rapide au départ.
- Fausse alerte levée par la police : aucune victime décédée comptée à tort.

## Mes piquets et Scénic CODIS, chef de groupe, SAMU v264 — 25 décembre 2026
- Poste Agrès : on coche tous les engins voulus, en mélangeant pompiers, SAMU et police ; « Tous / Aucun » par service, au moins un engin.
- Le premier engin déclenché bipe le joueur ; tenue, tablette et radio suivent son service, les autres piquets partent avec leur équipage.
- « Prochain départ » fait tourner les services ; avec un piquet pompiers, la police ne prend ni les feux ni deux accidents de suite.
- Renault Scénic en service : SMUR 1 (SAMU), VL CODIS du chef de salle, et VL chef de groupe au choix dans « Mon profil ».
- Bandeau : délai de mobilisation arrondi à la minute.
- Escorte SMUR ou VLI : le convoi franchit ensemble carrefours et passage caserne ; voiture de tête coincée plus de 12 s, l’ambulance passe devant. Plus de téléportation à l’hôpital (défaut présent en v263).
- Tablette SMUR : « Victime pas encore accessible » quand les pompiers doivent d’abord la dégager.
- Tests : agres-posts (nouveau), player-roles, smur-post, police-post, nursing-integration, smur-ambulance, player-profile.

## Modèle 3D au choix par véhicule, VSAV Renault Master v265 — 26 décembre 2026

- « Composer les CIS » propose un champ « Modèle du véhicule » pour chaque engin qui a plusieurs modèles. Le VSAV en a deux : la cellule Valmont (par défaut) et le Renault Master fourgon tôlé.
- Le choix est propre à chaque place, enregistré avec la composition et dans la sauvegarde de garde ; un engin sorti change à son retour en remise.
- Master : portes arrière articulées, intérieur et brancard, plaques, rampe orange, livrée et gyrophares réglables.
- Fabrication : `tools/vehicules/exporter.mjs` et une recette par véhicule. Le fichier d'origine n'est jamais publié ; aucun logo de service réel n'est repris.
- Reste : étendre aux autres engins (FPT, CCF, EPA, VSR) après l'essai du joueur.

## Mode hors ligne v266 — 26 décembre 2026

- La liste du mode hors ligne ne contient plus `.nojekyll`, absent du site publié : ce seul fichier faisait échouer toute la mise en cache.

## Master sans feux de calandre v267 — 26 décembre 2026

- Feux bleus de calandre et rampe orange arrière retirés : un modèle converti garde les gyrophares de son original (deux à l'avant, rampe arrière). La rampe orange reste possible par le réglage « Signalisation orange arrière ». Règle à suivre pour les prochains engins.

## VSAV Renault Master cellule et intérieur détaillé v268 — 26 décembre 2026

- Troisième choix de « Modèle du véhicule » pour le VSAV : Renault Master cellule. Rampes avant et arrière et feux de calandre du modèle d'origine ; portes arrière articulées, warnings sur les feux réels, livrée « Rouge uni » et choix des gyrophares.
- Intérieur sanitaire détaillé (brancard, siège, tiroirs, sacs) : dessiné seulement portes ouvertes ; le brancard de la cellule disparaît quand l'équipage l'a sorti.
- Le nom et la plaque du service d'origine ne sont pas repris ; pictogramme 18 / 112 redessiné.
- Fiches de montage par modèle dans `dist/vehicle-models.js` (`SPECS`) pour ajouter les prochains engins.

## VSAV Renault Master 2019 v269 — 26 décembre 2026

- Quatrième choix de « Modèle du véhicule » pour le VSAV, d'après la maquette validée : calandre et phares 2019, chevrons de capot, pare-chocs noirs, « URGENCE » en miroir, « SAPEURS-POMPIERS » sur les flancs. Quatre gyroleds, feux de calandre et rampe orange arrière animés ; portes, intérieur et brancard du fourgon.
- Fabriqué par `tools/vehicules/master-2019.mjs` à partir de `vsav-master.js` ; à relancer après toute modification du fourgon.
- Fourgon tôlé : le « D » bouché de « VÉHICULE DE SECOURS », côté droit, est réparé.

## Sirène de police v270 — 26 décembre 2026

- La police (PM, PN, BAC) a son propre deux-tons, celui de Théo (CC BY 4.0) ; la gendarmerie garde le sien. Les deux peuvent sonner ensemble.

## Sirènes de police et de gendarmerie v271 — 26 décembre 2026

- Police (PM, PN, BAC) et gendarmerie : deux-tons de Guncharted78 (CC BY-NC-ND 4.0), choisis à l'écoute par le joueur. Fichiers inchangés, boucle et volume gérés par le jeu.
- Si le jeu devenait payant ou financé par la publicité, ces deux sons et l'alarme incendie seraient à remplacer.
- Alarme d'évacuation dans les bâtiments publics (centre commercial, bureaux) : elle sonne dès l'appel, selon la distance, et s'arrête à la fin de la reconnaissance (`dist/building-alarm.js`).

## VSAV Renault Master d'Alkis v272 — 26 décembre 2026

- Nouveau modèle par défaut des VSAV (CIS Centre et CIS Sud) : `dist/vehicules/vsav-master-alkis.js`, livrée en image, cellule et brancard du modèle, rampe arrière bleue avec trois feux orange. Pas de feux de calandre : le modèle n'en a pas.
- Les autres modèles restent au choix dans « Composer les CIS » ; le modèle dessiné par le jeu sert de secours si le fichier ne se charge pas.
- Licence CC BY-NC : à remplacer si le jeu devenait payant ou financé par la publicité.

## Feux dans les optiques, un seul modèle de VSAV v273 — 26 décembre 2026

- Feux de détresse (`dist/hazard-lamps.js`) : les clignotants dessinés sur le véhicule s'allument (`userData.indicator`). Sans clignotant dessiné, c'est le bout du phare, ou le module extrême du balisage orange à l'arrière. Plus aucun bloc ajouté à côté.
- Gyrophares et rampes : couleur franche hors du rendu cinéma, halo en fondu normal. Ils ne virent plus au blanc.
- VSAV d'Alkis : LED d'origine du modèle sous le capot bleu translucide, clignotants d'origine jusqu'aux rétroviseurs.
- Un seul modèle pour tous les VSAV ; les trois autres et leur intérieur sont retirés. Une ancienne sauvegarde revient au modèle d'Alkis. La cellule dessinée par le jeu reste le secours de chargement et sert au SMUR.

## Peugeot 5008 de la Police nationale v274 — 26 décembre 2026

- Les voitures de la Police nationale sont des Peugeot 5008 (`dist/vehicules/police-5008-alkis.js`, d'après Alkis) : rampe à huit modules bleus et cinq orange, deux feux bleus dans la calandre, clignotants d'origine.
- Police municipale, BAC et gendarmerie gardent le Scénic, qui sert aussi de secours si le fichier ne se charge pas.
- Le balisage orange s'allume quand la patrouille est sur les lieux.
- Licence CC BY-NC : à remplacer si le jeu devenait payant ou financé par la publicité.

## EPA, CCFM, VSR et VLCG réalistes v275 — 26 décembre 2026

- Quatre modèles importés (`dist/vehicules/`) : EPA Renault D (VModding x ITXZ), CCFM Renault Midlum (Losol3D), VSR Renault Midlum (François.G), Renault Kangoo du chef de groupe (ZE45_GaminG).
- EPA : tourelle, plans, nacelle et stabilisateurs du modèle, reliés aux manœuvres. Le gyrophare arrière tourne avec la tourelle.
- Feux fidèles aux modèles : seul le VSR a un balisage orange.
- Le CCF léger et le 8 000 L gardent leur silhouette. Les modèles dessinés restent au choix (EPA, CCF, VSR) et servent de secours si un fichier ne se charge pas ; le pick-up Hilux reste au choix pour le VLCG.
- Accord des auteurs géré par l'éditeur du site.

## Petits feux de calandre v276 — 27 décembre 2026

- VSAV et VLCG Kangoo : deux petits blocs bleus dans la calandre, car leurs modèles n'en ont pas. Les autres véhicules gardent leurs feux d'origine.
- Panneau de commande : la touche s'appelle « Bref ».
- Teinte des gyrophares : trois variantes proposées, choix en attente.

## Gyrophares « cœur clair » v277 — 27 décembre 2026

- Rendu choisi par le demandeur parmi trois variantes : LED claire au centre, halo bleu autour (`dist/rotary-beacons.js`). Il vaut pour les rampes, les feux de calandre et les gyrophares ronds.
- Rampe du VSAV : halo recentré sur les LED, il flottait au-dessus.
- Feux de pénétration des engins dessinés : même halo.

## Gyrophares avant alignés sur l’arrière v278 — 27 décembre 2026

- Quand le capot bleu couvre entièrement les LED (avant du VSAV, Kangoo, 5008, VSR, CCFM, EPA), la LED allumée passe devant la teinte et garde l’éclat de la rampe arrière. Éteinte, elle reste sous le bleu.

## Fourgon pompe-tonne Midlum v279 — 27 décembre 2026

- FPT et FPTSR prennent le Renault Midlum 300 de François.G : double cabine, rideaux jaunes, échelles de toit, deux dévidoirs arrière, plaques et écusson du centre. Le modèle dessiné reste au choix dans « Composer les CIS ».
- Feux du modèle seulement : deux gyrophares avant, un arrière, deux feux de calandre, six LED orange à l’arrière.
- Le mât d’éclairage noir et son gyrophare sortent du toit à l’arrière quand on éclaire la zone, et disparaissent une fois rentrés.
- Le FPTL garde sa silhouette de fourgon léger.

## Piste barrée v280 — 27 décembre 2026

- Sur une piste forestière, un engin arrêté derrière un véhicule en stationnement attendait sans fin son tour de passage. Il fait maintenant un retour de sécurité, puis s’arrête au plus près. L’attente derrière un véhicule qui circule ne change pas (`dist/traffic-control.js`, `dist/scene.js`).

## FPTL, ambulance du SMUR et parc du CIS Centre v281 — 27 décembre 2026

- Le FPTL des deux casernes prend le Renault D12 d’Alkis : deux dévidoirs arrière, rampe, gyrophare arrière et feux de calandre du modèle. Le fourgon dessiné reste au choix.
- SMUR 2 prend l’ambulance de réanimation de timlct, avec sa cellule aménagée visible portes ouvertes.
- CIS Centre : deux CCFM. Le CCFS quitte le parc mais reste au choix dans « Composer les CIS ». Le VLI est supprimé ; l’infirmier de garde devient un équipier.
- Une victime grave appelle maintenant un renfort SMUR. Les gardes et compositions enregistrées sont converties.
- VPL : plus de remorque ni de bateau. Deux plongeurs rejoignent la victime à la nage et la remorquent jusqu’à la berge.
- La patrouille de police du joueur s’arrête au plus près quand un engin garé lui barre les derniers mètres.

## Touche orange unique, VPC et fin du VPCE v282 — 27 décembre 2026

- Boîtier de commande : une seule touche ORANGE, du même modèle que les gyrophares bleus, allume ou coupe le balisage. Le choix du sens reste proposé sous les touches, rampe allumée, pour les engins qui ont une rampe complète.
- Le PC 41 s’appelle VPC partout : parc, garages, radio, « Composer les CIS ».
- Le VPCE et sa berce quittent le CIS Centre et ne se choisissent plus. Les gardes et compositions enregistrées sont reprises : son personnel est libéré.

## Personnages plus réalistes v283 — 27 décembre 2026

- Tous les personnages du jeu sont refaits : corps et visage modelés, mains, tissus, bandes réfléchissantes, casque F1, ARI, sacs et radios. Pompiers, SAMU, police, gendarmerie, hôpital, plongeurs, ouvriers, passants et victimes.
- Huit visages, hommes et femmes. Chaque membre du personnel garde le sien d’une garde à l’autre, accordé à son prénom.
- Trois niveaux de détail selon la distance : complet de près, allégé dans la rue, simple au loin.
- Les gestes suivent : lance tenue à deux mains, binôme derrière le porte-lance, brancard porté par les poignées, victimes allongées sur le dos, pieds posés sur la chaussée et le trottoir.

## Gilets jaunes de la police v284 — 27 décembre 2026

- Police nationale, BAC, police municipale et gendarmerie : le gilet haute visibilité se porte par-dessus le gilet pare-balles sans s’y mélanger, avec le nom du service devant et dans le dos.
- Les cheveux ne traversent plus la casquette.

## Bilans et demandes à la radio v285 — 27 décembre 2026

- Le bilan ne se transmet plus depuis l’onglet Action : il attend sur l’écran de la radio, après le statut, et part avec « Parler ».
- Même règle pour le bilan médical du SMUR au Centre 15, le compte rendu au 17, la demande d’un OPJ et celle de la BAC. L’onglet Action ne garde que les gestes.
- Ces messages n’ont pas de croix : ils restent à passer. Une demande de BAC facultative ne compte pas dans la pastille.
- Bilans accordés : « 1 victime, aucune grave ».

## Cinq nouveaux véhicules v286 — 27 décembre 2026

- VPC Mercedes Atego (ZE45_GaminG), VTU Renault Master (Kwanon et NuZartZ), VPL Mercedes Sprinter (timlct et Exodan13), Ford Ranger du SMUR 1 (kadowxy) et VSAV 1 du Centre à cellule carrée (ITXZ), d’après Urgences Mods.
- La cellule carrée est réservée au VSAV 1 du CIS Centre ; les autres VSAV gardent le fourgon.
- VPC : escalier sorti et mât levé sur les lieux, rangés dès qu’il roule. Le VPL ne porte plus de bateau.
- Deux petits feux bleus de calandre ajoutés au VTU et au VPC, qui n’en avaient pas de visibles.
- Page d’accueil et crédits à jour.

## Trois postes de police et de gendarmerie v287 — 27 décembre 2026

- Commissariat (Police nationale et BAC), poste de Police municipale et brigade de gendarmerie : un bâtiment, un parking clos et un portail chacun (`police-layout.js`, `police-posts.js`).
- Dix voitures à leur place : 3 Police nationale, 2 BAC, 2 Police municipale, 3 gendarmerie. Une seule patrouille roule ; les autres partent de leur poste et reviennent s’y garer en marche arrière.
- Onglet Police : une section par poste, avec une icône pour y centrer la vue.
- Les petites pièces des voitures de police ne sont dessinées qu’à moins de 70 m.
- Page d’accueil : section « Police et gendarmerie » et nouveautés à jour.

## Sport au stade avec les engins v288 — 27 décembre 2026

- À 10 h, un fourgon et une ambulance (deux si l’effectif le permet) emmènent leurs équipages au stade ; au moins trois équipiers restent au CIS (`sport-outing.js`).
- Départ d’un engin du stade : l’équipage court à son véhicule et part de là-bas.
- Départ d’un autre engin sans équipage au CIS : l’engin du stade rentre gyrophares allumés et son équipage prend l’autre.
- L’engin du joueur chef d’agrès ne part pas au sport.

## Camions sur la chaussée et ordre des VSAV v289 — 27 décembre 2026

- En urgence, les camions s’arrêtent sur la chaussée, au plus près ; sport, visites, poteaux et pleins d’eau restent hors chaussée (`parking.js`).
- Les autres véhicules doublent un camion arrêté par le milieu de la rue, chacun son tour (`overtaking.js`).
- Départs dans l’ordre des numéros : VSAV 1, 2, puis 3, aussi pour « Prochain départ » (`earlierUnits`, `role-ai.js`).
- Engins du CIS Sud en gris quand l’effectif SPV ne suffit pas.
- VSAV 1 : phares avant dégagés de leur glace teintée.

## Gyrophares tournants v290 — 27 décembre 2026

- FPTSR, EPA, CCFM, VTU, gyrophare arrière du FPTL et du VPC : l’ampoule reste allumée et le faisceau tourne, avec un balayage bleu au sol la nuit (`rotatifs` dans `vehicle-models.js`, `rotatingDome` dans `rotary-beacons.js`). Les rampes à LED clignotent comme avant.
- Le gyrophare arrière de l’EPA suit toujours la tourelle.
- Escorte médicale : au carrefour, le SMUR qui suit le VSAV passe avec lui, et le VSAV ralentit s’il est distancé (`traffic-control.js`, `followedPace`).
- Police : serrée contre un camion arrêté sur la chaussée, la patrouille recule ou avance de quelques mètres puis repart (`makeRoom` dans `police.js`).

## Nouveau Renault Scénic v291 — 28 décembre 2026

- Scénic converti d’après Skotaz et VTR (`scenic-skotaz`), accord des auteurs confirmé par l’éditeur du site. Une seule carrosserie, peinte par service (`scenic-livery.js`) : Police municipale, gendarmerie, CODIS, chef de groupe et SAMU ; BAC en voiture unie avec gyrophare aimanté.
- La Police nationale garde le Peugeot 5008. L’ancien Scénic dessiné ne sert plus que si le fichier du modèle ne se charge pas.
- Balisage orange monté dans une rampe de toit : la lueur part de l’arrière de la voiture, elle n’éclaire plus le pavillon (`installAmberEffects`).
- Page d’accueil : photos des trois voitures et des trois postes refaites, nouveauté v291.

## Camions bloqués dans la rue v292 — 28 décembre 2026

- Deux véhicules face à face à côté d’un engin garé ne s’attendent plus l’un l’autre : celui qui attend pour doubler libère le carrefour, ne tient plus compte d’un véhicule déjà à sa hauteur, et passe à côté d’un véhicule lui-même bloqué si la place suffit (`overtaking.js`, `traffic-control.js`).
- Un camion trop près pour doubler peut reculer jusqu’à trois fois, et revoit sa trajectoire si un autre se gare devant lui pendant la manœuvre.
- Barré à moins de 40 m de l’intervention par un engin déjà sur les lieux, il s’arrête là et l’équipage finit à pied, sans retour au CIS (`lastMetres` dans `scene.js`).

## Véhicules allégés, gyrophares et gels d’image v293 — 28 décembre 2026

- Plus d’intérieur de cabine : `tools/vehicules/alleger.mjs` retire de chaque modèle ce qui ne se voit jamais du dehors ; vitres opaques. FPT : 31 102 → 24 969 triangles. Les quinze modèles perdent de 12 à 45 % de leurs triangles. Cellules arrière des VSAV et de l’ambulance du SMUR conservées.
- Règle inscrite dans `tools/vehicules/README.md` et appliquée d’office par le convertisseur ; poids contrôlé par `tests/vehicle-weight.mjs`.
- Budget de lumières (`light-budget.js`) : allumer un gyrophare, une rampe orange ou le mât du FPT ne fige plus l’image.
- Gyrophares ronds : un tour par seconde environ, lueur continue, balayage au sol visible aussi de jour.

## Patrouille du joueur replacée v294 — 28 décembre 2026

- Coincée plus de 45 s à un carrefour, la patrouille du joueur est replacée plus loin et garde désormais sa mission, quelle qu’elle soit ; avant, elle ne la gardait que sur accident ou incendie (`police.js`).

## Bouton « 💡 Idée » v295 — 28 décembre 2026

- Dans la barre du haut, entre le son et les réglages : une idée, un bug ou un réglage devient une issue GitHub, avec un récap de la garde lisible avant l’envoi (`ideas.js`, `ideas-ui.js`, `ideas.css`, repris de MarketFront).
- Sans clé, GitHub s’ouvre pré-rempli ; avec une clé limitée aux issues, l’envoi est direct. Réseau coupé ou clé refusée : le message est gardé.
- Le nom du joueur et la clé ne sortent jamais. Stockage propre au jeu (`emergencyfront-ideas-*`), car MarketFront partage la même adresse.
- Traitement : seules les issues écrites par `tommybrd` sont prises en compte ; maquette avant tout nouvel écran.

## Premières issues du jeu v296 — 28 décembre 2026

- Feux arrière rouges sur les quinze modèles importés, allumés avec les phares (`tail-lights.js`, pièces isolées par `tools/vehicules/feux-rouges.mjs`). Aucune lampe ajoutée à la scène.
- Phares, clignotants et feux du Scénic, 5008, VTU, SMUR 1, SMUR 2, Kangoo et FPTL dégagés : depuis la v293, leur verre était devenu opaque comme les vitres.
- BAC : le gyrophare aimanté tourne au lieu de clignoter. Les gyrophares ronds de la police réagissent à la position de la caméra.
- Orange éteint au départ et en route ; il s’allume sur les lieux et pendant le transport, ou à la main.
- Bip : un seul bouton « Acquitter » remplace « J’y vais » et « Reçu ».

## Issues 17 à 26 v297 — 28 décembre 2026

- Blocages : un engin arrêté dans la rue garde une sortie possible depuis sa vraie place ; un SMUR ou un VSAV coincé près du but se range sur le côté ; l’escorte ne rejoint plus le VSAV à contresens ; deux carrefours voisins ne s’attendent plus l’un l’autre ; un court recalage automatique précède le retour forcé au CIS.
- « Débloquer » existe aussi pour le SMUR et la police.
- Chef d’agrès VSAV : bilan avec constantes au SAMU, puis au CODIS les moyens et le transport (`vsav-bilan.js`).
- VSR : mât d’éclairage ; le panneau orange se déploie sans message radio.
- Police : reste sur l’accident jusqu’au départ de la dernière épave (deux heures au plus), tête nue, et sa ligne passe du rouge au vert à l’arrivée dans la fiche intervention.
- Vitesses : Normal, ×3, ×5 et ×10.

## Flèches, convoi et recalages v298 — 28 décembre 2026

- Issue 27 : un menu resté actif (« Vitesse du jeu ») ne garde plus les flèches du personnage (`typing.js`).
- Voiture du SMUR garée à contresens : elle laisse passer le VSAV, puis prend la même route derrière lui.
- Deux recalages automatiques au plus au même endroit ; ensuite le retour de sécurité au CIS reprend la main.

## Protection de la mémoire v299 — 28 décembre 2026

- Textes des panneaux et des véhicules partagés : 553 textures en ville deviennent 162, soit 372 Mo au plus ramenés à 241 Mo, sans changement à l’image.
- Patrouilles et équipes spécialisées parties pour de bon effacées ; personnes supprimées avec leur groupe retirées de la foule.
- Plafonds vérifiés toutes les 20 s (`memory-guard.js`) : 16 000 objets, 6 500 formes, 360 textures, 500 modèles de personnes, 300 textes. Au-delà, seul ce qui est caché ou ancien est libéré.
- Carte graphique à court de mémoire : pause, puis reprise automatique. Le diagnostic du jeu indique objets, formes et textures.

## Analyseur de performances v300 — 28 décembre 2026

- Réglages › Affichage › Performances : dix secondes de jeu mesurées, puis un rapport à copier (images par seconde, temps par étape, carte graphique, objets, triangles, ce qui se dessine le plus, partie, appareil). Aucun nom ni clé.
- Circulation : la route de chaque véhicule est lue une fois par passe au lieu d’une fois par carrefour. Même comportement, deux à cinq fois moins de calcul.
- Dessin : plaques, inscriptions, feux et capots de rampe dessinés en une passe ; blocs de décor et objets répétés ne se renvoient plus leurs réglages.

## Flèches du chef d’agrès à bord v301 — 28 décembre 2026

- À bord d’un engin arrêté (sur les lieux, à l’hôpital, rentré), une flèche fait descendre le personnage, qui marche aussitôt.
- Engin en route ou sur le départ : un message explique pourquoi il ne bouge pas, au lieu de ne rien faire.

## Ordre des VSAV pendant le sport v302 — 28 décembre 2026

- Un engin au stade, ou garé dans la cour, garde son tour : VSAV 1, puis 2, puis 3. Avant, le VSAV resté en remise partait devant lui dès qu’il était plus près de l’appel.
- « Prochain départ » : les VSAV 1 et 2 au sport reçoivent leur appel avant le VSAV 3 du joueur ; un appel prévu pour l’un ne peut plus être pris par un autre piquet du joueur.

## Flèches du personnage v303 — 29 décembre 2026

- Le panneau 💡 Idée ne garde plus le clavier : un de ses boutons, ou sa zone de texte vide, laisse passer les flèches. Pendant l’écriture, elles déplacent toujours le curseur du texte.
- À bord, une flèche fait descendre le personnage dès que l’engin est arrêté, quel que soit son état (départ, plein, remise en condition).
- Engin qui roule : l’explication s’affiche tout de suite, devant les messages radio en attente.

## Prise de garde du personnage v304 — 29 décembre 2026

- Fermer la prise de garde par la croix ou Échap prend le poste affiché : le personnage apparaît dans la cour au lieu de laisser la carte sans personnage.
- Chef d’agrès pompier : la vue démarre près du personnage, plus sur toute la caserne.
- Il avance à l’écran sur quatre mètres avant que la caméra ne le suive ; jambes et bras bougent quand il marche.
- La touche Entrée valide la prise de garde.

## Appuis brefs sur les flèches v305 — 29 décembre 2026

- Un appui bref sur une flèche fait un vrai pas (environ 1,5 m), même si la touche est relâchée avant l’image suivante ; des appuis enchaînés donnent une marche continue. Touche maintenue : inchangé.
- Même règle pour déplacer un engin aux flèches.

## Marche simple et fluide v306 — 29 décembre 2026

- Déplacement du personnage réécrit dans `dist/walk.js` : les touches donnent une direction, la vitesse la rejoint en douceur. Les correctifs des v304 et v305 (marge de caméra, pas forcés) sont retirés.
- La caméra accompagne le personnage au lieu d’attendre quatre mètres ; il tourne et s’arrête sans à-coup ; son ombre suit quand il marche.
- Un bandeau qui s’ouvre ou se ferme recentre la vue en douceur, au lieu d’un saut d’image.

## Plus de gel après l’arrivée en jeu v307 — 29 décembre 2026

- Un gel d’un quart de seconde survenait quatre secondes après l’affichage, souvent en pleine marche. Les éclairages se préparent maintenant derrière l’écran de chargement, et le regroupement du décor avance par tranches de 3 ms.

## Départ fluide, compteur FPS discret v308 — 29 décembre 2026

- Le décor est regroupé entièrement derrière l’écran de chargement : plus rien de lourd pendant les premiers pas.
- Mode photo retiré. « Performances » devient un interrupteur : un petit compteur (FPS, image la plus longue, objets dessinés) remplace l’analyse et son rapport.

## Titre de la ville masqué sur écran peu haut v309 — 29 décembre 2026

- En chef d’agrès, le titre décoratif « Valmont » passait sous les onglets des casernes : il est masqué dans ce cas.

## Pieds posés au sol v310 — 29 décembre 2026

- Le personnage s’enfonçait de 33 cm dans la cour. Le jeu relève maintenant ses grandes dalles au chargement (`dist/ground-height.js`) et pose dessus toutes les personnes à pied.

## Courir avec Espace, caméra solidaire v311 — 29 décembre 2026

- Barre Espace maintenue : le personnage court (9 m/s au lieu de 5), avec accélération et ralentissement doux.
- À pied, la caméra avance exactement avec le personnage. De loin, l’ombre d’une personne se limite au torse et aux jambes.

## Moins de déchets en mémoire v312 — 29 décembre 2026

- Circulation calculée sans fabriquer de tableaux à chaque image : 129 → 59 Mo jetés par seconde en marchant. Mêmes priorités, mêmes passages.

## Piquet remplacé au dernier moment v313 — 29 décembre 2026

- Appel réservé à un piquet qui ne peut plus être armé : le premier autre piquet du joueur qui part l’emmène. Les réservations du SMUR et de la police tiennent.
- Rapport de débogage : poste du joueur, piquets et engin réservé par appel.

## Tenue gardée, bip de l’échelle, gyrophares ronds v314 — 29 décembre 2026

- Tenue : un départ ne change plus la tenue du personnage. Le gilet reste mis d’office sur accident ; SAMU et police gardent leur uniforme.
- VLCG sur les lieux : il demande les renforts, le bouton disparaît pour le chef d’agrès. En route, rien ne change.
- EPA : bip de manœuvre pendant que l’échelle ou les stabilisateurs bougent ; ampoules rondes dans les gyrophares.
- Courir : touche Majuscule en plus de la barre Espace.

## Diagonale en marchant v315 — 29 décembre 2026

- Deux flèches perpendiculaires tapotées l’une après l’autre se combinent en diagonale, en marchant comme en courant.

## Dispositifs, brancard et vue en virage v316 — 30 décembre 2026

- Dispositif prévisionnel : le chef d'agrès peut le quitter et rentrer au CIS ; heure de fin sur la tablette et le ticket ; un VSAV déjà sur place prend la victime sans reprendre la route ; un seul malaise à la fois ; pas de visite de sécurité au même endroit.
- VSAV : les porteurs vont d'abord chercher le brancard, vide, dans l'engin ; le chargement de la victime est automatique ; trois pompiers affichés, joueur compris, quand la victime marche.
- Vue suivie : la caméra pivote avec le véhicule dans les virages et garde l'angle choisi.
- Vitesses ×1, ×3, ×5, ×10 directement dans la barre du haut ; touche Moteur sur le pupitre des engins, à l'arrêt.
- Gyrophares arrière du VSR rotatifs. Noms de rues retirés des trottoirs. Bandeau radio du haut retiré : il ne répond plus qu'aux gestes refusés ou à confirmer. Annonce « La file s'étend » supprimée. Idée envoyée : un OK, puis le panneau se ferme.

## Porte fermée v317 — 30 décembre 2026

- Porte fermée : le chef d'agrès d'un VSAV peut la faire ouvrir par le VTU, le FPT ou le VSR arrivé sur place ; sans engin équipé, le bouton l'indique et renvoie vers la radio.

## Démarreur de camion v318 — 30 décembre 2026

- Démarreur de camion : il s'entend quand le conducteur monte au départ, au bouton « Allumer le moteur » et quand un engin repart après un vrai arrêt.
- Le moteur ne tourne plus avant que l'équipage soit à bord ; le choix fait au bouton Moteur ne vaut que jusqu'au trajet suivant.

## Signaux et bip du chef de salle v319 — 30 décembre 2026

- Chef de salle : le mât d’éclairage et le panneau triangle du toit se commandent depuis la fiche de l’engin, comme les feux orange (tickets 52 et 53). Les autres manœuvres restent aux chefs d’agrès.
- Chef de salle : le bip ne sonne plus que pour le départ de la VL CODIS ; le départ du VLCG et les alertes de la caserne restent dans la main courante (ticket 55).
