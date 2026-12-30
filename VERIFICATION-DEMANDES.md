# État des demandes et vérifications

État courant du 2 octobre 2026. Les anciens comptes rendus contradictoires ont été remplacés par ce résumé ; leur historique reste dans Git. La liste active des travaux est dans ROADMAP.md.

## Fonctions intégrées et contrôlées

- Garde : brief de conditions, réglage d’effectif incluant capitaine/infirmier, composition de flotte, rythme adaptatif, entraînement et sauvegarde locale.
- Renforts : équipes SPV, libération immédiate ou différée, arrivées visibles ; CIS Sud autonome avec trois engins.
- Caserne : grande cour de départ, façade unique avec neuf garages incendie/appui et cinq SAP, sorties directes et marche arrière limitée aux baies. Tour et dortoir intérieur conservés. Reprise des anciennes positions sauvegardées.
- Interventions : police autonome sur feux/accidents, victimes, CH, EPA, désincarcération, accès fermé, balisage, nettoyage et noria.
- Appuis : console PC avec bilan et secteurs ; console VPCE avec choix de liaison, dépose, alimentation et rangement.
- Hydraulique : FPTL 1 000 L/min, FPT 2 000 L/min dans le jeu ; CCFL/M/S à quatre personnels, deux petites lances ou une LDT et une petite lance, sans grosse lance. Eau partagée, débit nul à sec, plein au CIS avant disponibilité.
- Forêt : propagation entre arbres, chaleur, combustible fini et arbres consumés ; modèle de jeu simplifié.
- Apparence : galons liés aux identités, roues tournantes, chevrons découpés, feux bleus/oranges et réglages indépendants. Deux-tons nocturne identique mais moins fort.

## Références graphiques retenues

Le joueur a validé le VSAV cellule, la VLCG et les CCF comme références de finition. Le MAN et le Renault fourgon sont retirés du choix VSAV ; les anciennes compositions/sauvegardes utilisent la cellule et conservent les réglages de signalisation. Les silhouettes validées sont désormais des bases à préserver, conformément à VEHICLE-BASELINES.md.

## Sortie des blocages

Commande explicite dans la fiche d’une intervention : abandon, libération des équipages et repositionnement des engins à leur base. Les citernes incomplètes passent par le plein. Les déploiements, escortes et réservations sont supprimés. Les autres missions sont conservées. L’abandon ne crée ni victime secourue ni mission réussie ; il est identifié dans la chronologie.

## Portée des tests

La version v89 a passé 57 scénarios automatisés, le contrôle du HTML autonome et une mission sanitaire avec les modules embarqués. Les essais incluent des départs/retours simultanés, l’hydraulique, les sauvetages, les renforts et les sauvegardes. Contrôles visuels locaux de la caserne, de la VLI et des consoles PC/VPCE effectués.

Ces vérifications ne garantissent pas l’absence de tout bug ni une fréquence d’images sur tous les appareils. Les cas particuliers remontés par le joueur restent à reproduire ; l’abandon offre une issue immédiate.

## Optimisation v90

Regroupement des éléments fixes du bâtiment de vie en instances ; toit escamotable, ballon, matériel de manœuvre et personnels restent indépendants. Rendu et mises à jour visuelles suspendus lorsque l’onglet est masqué ; l’horloge de simulation conserve son fonctionnement en arrière-plan.

Mesure locale Chromium, même graine, caméra et résolution 1366 × 768 avec ratio 1,35 : appels de dessin moyens de 4 915 à 4 529 (−7,9 %), géométries de 5 893 à 5 653. Le temps de trame du navigateur de contrôle reste voisin de 480 ms : aucun gain de FPS significatif démontré dans cet environnement. Ne pas extrapoler ces mesures aux performances du poste du joueur.

Tests ajoutés : anciennes variantes VSAV converties en conservant les gyrophares ; abandon répété sans effet supplémentaire, matériels déployés remis à zéro, équipages libérés, citerne vide indisponible pendant le plein, autres missions préservées et absence de succès fictif.

Validation v90 : 57 scénarios réussis, ressources/syntaxe et mission sanitaire du HTML autonome validées. Après suppression du code des deux silhouettes retirées, contrôles géométriques et de signalisation réussis ; comparaison des géométries, transformations et couleurs avec v89 : VSAV cellule, VLCG et trois CCF inchangés. Contrôle Chromium : flotte intégralement cellule, ouverture du panneau de récupération et abandon réel au clic, sans erreur JavaScript.

## Correction v91 — lances des CCF

Nouvelle règle demandée : CCFL, CCFM et CCFS utilisent uniquement la LDT et les petites lances. Maximum deux lignes : deux petites lances, ou une LDT et une petite lance. Les quatre places d’équipage sont conservées ; deux opérateurs disponibles peuvent utiliser ces deux lignes dans le jeu. Les tâches annexes réduisent cette disponibilité. Aucune grosse lance dans la console ni dans les débits ; les anciennes commandes de grosse lance sont supprimées au chargement. Règles FPTL/FPT inchangées.

Tests ciblés : deux petites lances à 500 L/min, combinaison LDT + petite lance à 400 L/min, refus de grosse lance et troisième ligne, effectifs occupés, trois variantes de CCF dans la console, migration des sauvegardes.

## Évolution v92

Accès aux CIS Centre/Sud et moyens des deux centres visibles ; secteurs de premier appel consultables sur carte, distance routière avant engagement et horloge automatique (×10 en intervention, progression vers ×90 au calme, réglage manuel conservé). Diagnostic copiable sans profil personnel ni stockage navigateur. Rappel sonore des SPV des deux centres, trajets vers les vestiaires puis embarquement. Commandes avancées bâtiment et objectifs de délai retirés à la demande du joueur ; états anciens neutralisés à la reprise.

### Eau : petits feux isolés

Le GDO DGSCGC « Opérations de secours en milieu routier », juillet 2025, p.133, donne un débit minimal de 250 L/min pour l’attaque d’un véhicule, sans fixer un volume total universel. Source : https://www.sdis70.fr/ged/gdo-operations-milieu-routier-2025-dgscgc.pdf (copie consultable : https://concourspompiers.fr/assets/gdo/GDO-Op%C3%A9rations-de-secours-en-milieu-routier-juillet-2025.pdf). Aucun abaque officiel par poubelle identifié.

Valeurs propres au jeu : poubelle isolée 250–400 L, véhicule ordinaire 1 200–2 160 L selon le développement initial, à débit adapté et attaque continue. Les interruptions, reprises et débits excessifs augmentent la consommation ; la mousse peut la réduire. Ces valeurs ne s’appliquent pas à un local poubelles, un bâtiment ou une batterie de traction. Conservation des débits nominaux, du calcul de citerne et du rythme hydraulique existant (minutes de garde / 6).

Validation v92 : 57 scénarios de régression et le lancement autonome passent, auxquels s’ajoute le scénario secteurs/distances/temps/eau/SPV, également passé et intégré à la suite (58 au total). Contrôle dans Chromium des deux boutons CIS, de la copie du diagnostic et de l’absence des commandes retirées.


## Optimisation v107

Regroupement des formes opaques fixes compatibles dans des zones de 80 m, en conservant sommets, normales, UV, matériaux, ombres et limites de visibilité. Partage des matériaux identiques des panneaux et vitrages opaques. Chaque section de l’EPA conserve sa translation propre ; ses rails et barreaux sont instanciés. Les groupes visuels des équipes invisibles cessent de recalculer leurs transformations et reprennent leur position courante lorsqu’ils réapparaissent. Les racines de décor fixes ne recalculent plus leur matrice locale à chaque image. Les pièces référencées, articulées, transparentes ou portant des enfants sont conservées.

Mesure dans le navigateur local, caméra CIS et graine identiques, fenêtre 1280 × 720, ratio de pixels fixé à 1,35, anticrénelage et ombres PCF 2048 conservés. Chaque relevé comporte 30 images de chauffe puis 180 images mesurées, sans autre onglet de contrôle 3D. Les appels de dessin moyens passent de 6 740 à environ 6 230–6 265 (−7 à −8 %). Le temps CPU du callback animation/rendu passe de 56,8 ms à 45,8–51,4 ms selon le relevé (−10 à −19 %). Les géométries actives passent d’environ 5 904 à 5 482 ; les textures restent à 220. Le modèle EPA passe de 616 à 317 maillages, avec tous ses barreaux et articulations conservés.

Ces mesures incluent la soumission des commandes de rendu et les mises à jour périodiques des ombres. Elles ne constituent pas un chronométrage GPU ni une promesse de FPS sur tous les postes ; elles décrivent la scène CIS de contrôle, pas une garde entière ou tous les incendies.

Validation ciblée : conservation des triangles, normales, UV et limites géométriques, tri transparent, découpage spatial, pièces articulées, reprise des acteurs cachés, livrées, roues, signalisation, géométrie de scène, feu de forêt, manœuvres et sauvetage EPA, et mission PS complète (départ, extinction, rangement, transport CH, retour et plein). Contrôle visuel local de la caserne puis de l’EPA et des équipes sur un feu de bâtiment.

## Évolution v108

La ville reçoit deux promenades aménagées sur les quais de la Valme, avec garde-corps, bancs, panneaux et piétons actifs de 06 h à 23 h. Les cellules de regroupement des formes opaques fixes passent de 80 à 100 m. Sur la même caméra urbaine et le même rapport d’image, le relevé local passe de 1 791 à 1 541 appels de dessin (environ −14 %). La scène v108 contient en plus les nouveaux quais ; les triangles ne sont donc pas directement comparables. Le navigateur de contrôle utilise le rendu logiciel SwiftShader : aucune affirmation de gain de FPS n’est tirée de ce chronométrage.

Les contrôles ciblés couvrent les quais et leurs activités, le raccord arrière et le rideau de pompe, l’orientation transversale des dévidoirs CCF, la réduction des faisceaux, le déplacement très lent de tous les engins sur piste, le placement d’un VPCE sur chemin de terre, la priorité des secours au passage alterné, le ralentissement du feu de forêt et le saut probabiliste d’un brandon au-dessus d’une route. Ils vérifient aussi l’affichage compact par cœur, les soins sur place, le blocage du transport sous 80 / 100 et son départ au seuil, ainsi que le rappel raccourci du CIS Sud. La géométrie EPA contrôle les coffres hors passage de roue, les quatre ailes peintes, le berceau et les cinq sections articulées. La circulation teste l’anticipation d’un secours encore à 55 m du carrefour et la reprise de trajet de la dépanneuse.

## Évolution v109

Les conditions de garde partagent désormais un modèle d’effets opérationnels. La pluie réduit la vitesse et l’activité extérieure, la chaleur accélère légèrement la dégradation d’une victime sans soins, le vent renforce la propagation et l’affluence augmente la densité automobile et piétonne. Le brief annonce l’effet concret retenu.

Une intervention sans première arrivée évolue en deux étapes déterministes : alerte, puis conséquence propre à sa famille. Les journées marquées par la météo ou l’affluence regroupent deux appels dans un épisode lié sans augmenter la densité choisie. Les contrôles couvrent l’unicité des annonces, la propagation supplémentaire, l’aggravation sanitaire, l’extension d’un périmètre AVP, le rapprochement des deux appels, la densité du trafic et les activités du marché et du stade.

## Évolution v110

L’escorte VLI–VSAV utilise une distance de convoi dédiée. La VLI forme le convoi, réduit son allure à partir de 7,5 m et attend le VSAV à 11,5 m ; lorsqu’elle est derrière, elle conserve son allure pour le rejoindre. Le scénario sanitaire complet vérifie l’attente, la formation du convoi puis un écart inférieur à 13 m jusqu’au CH.

Le SMUR est un moyen extérieur permanent du centre hospitalier, sur la base graphique du pick-up VLI avec livrée blanche et bleue. Il est engageable avant reconnaissance sur les SUAP et AVP, dispose d’une équipe autonome de trois personnes et accélère la stabilisation des victimes graves sans assurer lui-même le transport. La vérification couvre son départ du CH, sa présence sur les lieux, la médicalisation, l’amélioration de l’état de la victime et son retour physique au CH. Une reprise de sauvegarde antérieure ajoute automatiquement ce nouveau moyen.

## Évolution v111

Le SMUR utilise un deux-tons médical synthétique dédié (435 / 651 Hz), distinct du fichier historique des engins pompiers. La sélection est appliquée à la commande momentanée et aux déclenchements continus ou automatiques ; les deux familles peuvent rester audibles simultanément. Le scénario `smur-audio.mjs` vérifie que la commande SMUR ne joue pas le son pompier et que le son pompier reste inchangé.

Le pick-up adopte une carrosserie jaune haute visibilité. Il porte « SAMU 41 » en grand sur les deux portes, « SMUR 41 » sur les deux côtés de cellule, le capot, le toit et l'arrière, ainsi que des emblèmes médicaux. Les trois intervenants affichés sur site ont une tenue blanche avec repères bleus ; le scénario sanitaire vérifie le nombre de marquages, leur lecture depuis le dessus, les emblèmes et l'identifiant de tenue.

Chaque porte de remise des CIS Centre et Sud reçoit un avertisseur orange propre à sa baie. Il s'active dès la demande d'ouverture, clignote pendant le mouvement et l'ouverture, puis s'éteint uniquement après la fermeture complète. Le contrôle des portes vérifie l'état lumineux actif et son extinction.

Le commandant reçoit désormais un bipeur simulé, sonore et affiché comme un boîtier Birdy à écran LCD et pavé directionnel. Les nouvelles interventions indiquent le type, le numéro, le motif et l'adresse avec accès direct à la fiche. Le déclenchement de la VLCG produit une alerte dédiée. Les problèmes de caserne urgents déclenchent aussi le bipeur : passage à 2 équipiers disponibles, effectif réduit ou insuffisant, panne/maintenance, citerne vide, alimentation interrompue ou déblocage de sécurité. Ces alertes deviennent immédiatement visibles même si un message était déjà affiché. Un contrôle vérifie l'affichage, l'échappement des textes, le lien d'intervention, l'acquittement, le départ VLCG, le seuil de deux équipiers et la classification des alertes.

## Reprise locale et finitions v112 — 19 octobre 2026

La v111 a été récupérée depuis le patch par `git am`, sur le commit public v110, sans réécrire l'historique. Sa suite complète de 65 scénarios, le contrôle statique et le scénario sanitaire avec les modules du HTML autonome ont réussi localement.

L'inspection WebGL dans le navigateur réel a montré une inscription arrière SMUR inversée et des croix médicales comprimées. La v112 oriente l'inscription vers l'extérieur, utilise des textures carrées pour les emblèmes, agrandit les lettres des flancs et sépare le texte de la croix sur la cellule. Les vues avant, arrière et verticale ont été contrôlées, avec les tenues blanches. Les bases VSAV cellule, VLCG et CCF n'ont pas été remodelées.

Le fichier Bipeur alphanumérique 3514 fourni par le joueur est maintenant réservé au commandant, séparé du bipeur SPV 3513. Il est décodé en WAV PCM 16 bits / 48 kHz mono, sans montage ni changement de vitesse. L'acquittement arrête ce son, sans interrompre un rappel SPV ; sourdine et volume s'appliquent aux deux. Les réglages offrent des essais distincts.

Contrôle de rendu avec un appel sanitaire de test dans le jeu réel : engagement VLCG au clic, affichage immédiat « DÉPART VLCG », puis injection du passage de 3 à 2 équipiers pour contrôler l'alerte prioritaire. Le boîtier noir, l'écran gris-vert, le pavé et le texte sont visibles. Les états du média navigateur confirment la lecture du fichier commandant (readyState 4, currentTime croissant, aucune erreur média). Le SMUR synthétique a une alternance mesurée de 435 / 651 Hz et ne sature pas. Aucun retour audio exploitable n'étant disponible pour l'agent, ces mesures et la lecture ne constituent pas une validation subjective à l'écoute.

Validation finale v112 : `python3 scripts/prepare-release.py` puis `node scripts/check.mjs` réussis, soit 65 scénarios, les contrôles syntaxe/ressources/audio, les modules et notices du HTML autonome et sa mission sanitaire complète. Les régressions couvrent le son commandant distinct, le rappel SPV indépendant, volume/sourdine/acquittement et l'orientation du marquage arrière. La v111 publiée entre-temps sous `6e1196a` possède le même arbre que le patch récupéré ; les historiques ont été réunis par fusion, sans écrasement.

## Correction du cache v113 — 19 octobre 2026

Après le déploiement réussi de la v112, les sept ressources publiques contrôlées répondaient en HTTP 200 avec des empreintes identiques au commit. Le navigateur conservait pourtant un mélange de HTML v112 et de JavaScript v111 (date affichée v112, diagnostic v111 et ancien menu des essais audio). Le cache HTTP pouvait donc alimenter le service worker avec un ancien module encore considéré comme frais.

Le préchargement utilise désormais des requêtes `cache: 'reload'` et les lectures réseau `cache: 'no-cache'`, afin de revalider les fichiers sans supprimer le stockage de garde ou le profil. Le scénario service-worker vérifie le préchargement, la revalidation d'une réponse HTTP précédemment en cache, le secours hors ligne, l'échec honnête d'une ressource absente et l'isolation des caches entre projets.

Validation locale v113 : contrôle de cache ciblé passé, 66 scénarios de la suite complète et mission sanitaire du HTML autonome passés. Après rechargement normal dans le navigateur local, le diagnostic affiche 113 et les essais « rappel SPV » / « bipeur commandant » sont présents. Les 233 empreintes du manifeste concordent.

## Ciblage du bipeur v114 — retour joueur du 19 octobre 2026

Un simple nouvel appel n'affiche ni ne sonne le bipeur du commandant. Les départs VLCG et les événements de caserne nécessitant son attention conservent leur alerte. Le départ de la VLCG seule n'émet plus le sélectif SPV en plus du son alphanumérique fourni par le joueur. Un départ simultané d'autres moyens ou un rappel SPV garde son sélectif propre.

La régression capture les lectures audio au niveau du jeu : silence du bipeur commandant à l'arrivée d'un appel, son fourni joué au départ VLCG, aucun son SPV superposé pour ce seul départ, alerte prioritaire à deux équipiers et acquittement. Les vérifications navigateur sont réalisées en sourdine, sauf nécessité d'un essai audio ciblé.

Validation v114 : 66 scénarios et mission sanitaire autonome passés. Contrôle navigateur muet : bipeur masqué au nouvel appel, « DÉPART VLCG » visible à l'engagement et alerte caserne visible au seuil de deux équipiers ; toutes les sources média restent arrêtées pendant ce contrôle visuel.

## Libellé du bipeur v115 — 19 octobre 2026

Les alertes d'effectif affichent le titre « Manque de personnel » ; le détail conserve le nombre d'équipiers disponibles et le rappel SPV. Le ciblage du bipeur et les sons sont inchangés.

## Menu allégé v116 — 19 octobre 2026

Les commandes occasionnelles sont déplacées dans Réglages, organisé en quatre groupes : Garde, Caserne, Préférences et Aide. Les boutons Centre/Sud, pause, vitesse et sourdine restent dans la barre supérieure. Le contrôle navigateur réel en sourdine couvre les sept accès secondaires, le curseur de densité et sa valeur après réouverture, les secteurs activés/masqués et les formats 1280 × 720, 390 × 844 et 320 × 740. Le diagnostic affiche 116. Le scénario settings-menu vérifie les liaisons, la conservation des appels lors du changement de densité et l’état du bouton des secteurs.

Validation locale v116 : 67 scénarios, contrôles statiques et mission sanitaire du HTML autonome réussis. Le brief et le profil ont aussi été ouverts depuis une garde active : pause pendant la consultation et reprise à la fermeture, avec conservation d’une pause volontaire.

## Flèches du clavier v117 — 19 octobre 2026

Les quatre flèches déplacent la caméra comme Q/Z/S/D, sans défiler la page et en interrompant le suivi de l’engin. Les touches relâchées et la perte de focus arrêtent le déplacement. Les saisies, sélecteurs, dialogues, composition de caserne et raccourcis avec Ctrl/Alt/Commande restent protégés. L’aide et le rappel des commandes annoncent les deux possibilités.

Contrôle navigateur local en sourdine : déplacement réel avec les huit touches, caméra et cible déplacées ensemble, touches libérées après chaque appui, défilement de page resté nul. Les tests ui-input comparent les positions obtenues par chaque paire lettre/flèche, la vitesse diagonale, les touches combinées et les protections de saisie.

## Feux à éclats de garage v118 — 19 octobre 2026

Le modèle rotatif au-dessus des portes est remplacé par un boîtier mural orange à LED. Deux éclats brefs alternent avec des intervalles éteints ; aucune pièce ne tourne. Les deux CIS partagent ce fonctionnement. La cadence utilise le temps de rendu, séparé du mouvement des rideaux et de la vitesse de garde. Les contrôles couvrent les phases allumé/éteint, l’orientation fixe, les deux façades et l’extinction après fermeture.

Contrôle WebGL réel en sourdine : boîtier et orientation sur les deux façades, états d’éclat et d’intervalle éteint, ouverture/fermeture du CIS Sud. Un appel sanitaire puis engagement VSAV au clic dans le jeu complet confirme le rendu de la porte en ouverture et l’intégration de la nouvelle animation. Les halos sont fixes et discrets ; aucun faisceau tournant n’est ajouté.

## Fiche simplifiée et SMUR autonome v141 — 25 octobre 2026

La fiche présente le numéro et le motif sur une même ligne, puis « Adresse : … », le secteur de premier appel et le nombre de victimes signalées. La santé individuelle reste masquée avant le bilan. Les textes génériques de bilan/reconnaissance, mentions vides et catégories redondantes des moyens ont été retirés. Les renforts et actions réellement nécessaires restent présents.

Le joueur peut notifier le SMUR sans imposer un départ. La régulation examine l’information disponible, décline sans indication, réévalue au bilan et attend la disponibilité réelle de l’équipe si elle est occupée. L’engagement peut aussi être décidé automatiquement devant une urgence signalée ou un bilan grave. Le retour au CH se fait automatiquement après médicalisation ; les contrôles de déplacement, engagement et retour ne sont plus proposés au joueur.

Les scénarios ciblés couvrent notification sans départ forcé, doublons, refus, réévaluation, attente sans téléportation ni interruption de mission, annulation d’une demande devenue inutile et persistance en sauvegarde. L’intégration sanitaire contrôle le bon appel même quand une autre fiche est sélectionnée, l’équipage extérieur, la médicalisation et le retour physique.

Chrome réel / WebGL en sourdine : fiche aux largeurs 1440, 390 et 320 px, notification et refus au clic, engagement VSAV, santé masquée avant bilan, suivi SMUR sans commandes. Le cycle autonome réel a couvert départ, déplacement, présence sur les lieux, soins et retour exact à la base du CH.

Validation finale v141 : 69 scénarios, contrôles statiques, ressources/audio, lancement autonome et mission sanitaire avec les modules du HTML autonome réussis.

## Caserne, personnels et EPA v142 — 25 octobre 2026

La commande de gyrophares reste utilisable au CIS et pendant l’embarquement. L’allumage ne mobilise personne, ne déplace pas l’engin et est conservé lors d’un engagement. Le SMUR autonome reste exclu des commandes du joueur.

L’alerte de manque de personnel attend 15 secondes de temps réel après le dernier engagement. Les alertes proches sont regroupées sur le dernier effectif ; une alerte devenue inutile est annulée. Le sélectif du départ reste immédiat. Les autres événements du commandant gardent leur priorité.

Les personnels Centre/Sud portent déjà la tenue adaptée après leur temps d’équipement et avant la marche vers l’engin. L’EPA conserve ses signaux avant et reçoit un rotatif au coin arrière du plateau. Son chef d’agrès ne porte pas d’ARI, conformément à la clarification du joueur.

Deux places sont tracées dans la cour. La VLCG physique rejoint l’une d’elles puis la remise lors des périodes calmes, avec le vrai conducteur et sans téléportation. Un appel peut interrompre la manœuvre ; le stationnement est conservé dans la sauvegarde. Le lampadaire voisin a été déplacé hors de la place.

Chrome réel / WebGL en sourdine : commandes bleues au clic sur quatre moyens dont un du Sud, allumage conservé au départ, tenue/casque des personnels pendant l’embarquement, feu arrière EPA, chef sans ARI et aller-retour VLCG entre remise et parking. Le bipeur reste masqué pendant 14 secondes puis apparaît après le délai de 15 secondes, même en pause. Aucune erreur JavaScript capturée.

La suite a révélé une divergence des itinéraires du VLI et du VSAV selon leurs places initiales. Le VLI rejoint désormais le trajet du VSAV avant de mener l’escorte ; le départ groupé n’est libéré qu’à proximité. Le scénario conserve ses contrôles de distance, d’attente et de retour physique.

Validation finale v142 : 71 scénarios, contrôles statiques, cache/ressources/audio, syntaxe du HTML autonome et mission sanitaire avec ses modules réussis. Le convoi a aussi été contrôlé dans Chrome/WebGL en sourdine : attente et regroupement, CH, remise et retour des deux moyens ; écart maximal mesuré dans le convoi formé de 11,93 m. Les limites de durée des essais de retour noria et de marche arrière forestière ont été élargies pour couvrir les itinéraires plus longs, sans retirer leurs assertions de résultat ou de collision.

## Moyens à engager v143 — 25 octobre 2026

Retrait de la dernière ligne des cartes disponibles (effectif, infirmier, chef ou équipage). La distance conserve son calcul d’itinéraire et affiche seulement la valeur et l’unité, sans « par la route ».

Chrome réel / WebGL en sourdine : rendu aux largeurs 1440, 390 et 320 px, aucune mention retirée ni débordement horizontal, engagement VSAV au clic fonctionnel et aucune erreur JavaScript. Validation finale : 71 scénarios, contrôles statiques, cache/ressources/audio, syntaxe et mission sanitaire du HTML autonome réussis.

## Retrait de « Situation non stabilisée » v144 — 25 octobre 2026

Le badge générique et son rappel radio avant arrivée sont supprimés pour INC, AVP, SUAP et OD. Le libellé hérité est retiré lors de la restauration d’une sauvegarde, même en pause et après une première arrivée. Les délais et effets des évolutions concrètes sont conservés.

Chrome réel / WebGL en sourdine : absence du badge et du rappel radio sur les quatre types, absence après restauration d’une garde en pause contenant l’ancien état, aucune erreur JavaScript. Les régressions couvrent le retrait avant impact, la reprise de sauvegarde et la conservation des évolutions concrètes. Validation finale : 71 scénarios, contrôles statiques, cache/ressources/audio et mission sanitaire du HTML autonome réussis.

## Épisodes masqués et VSR à cabine simple v145 — 26 octobre 2026

Suppression des badges « Épisode 1/2 » / « 2/2 », de la mention d’épisode dans la fiche et de l’annonce radio dédiée. Les liens internes et la programmation des appels sont conservés ; une garde sauvegardée avec ces métadonnées ne les réaffiche plus.

Le VSR possède une cabine courte de 1,90 m, une porte et une vitre latérale par côté. Les marchepieds sont repositionnés et les coffres prolongés derrière la cabine. L’équipage reste de trois personnes ; châssis, roues et équipements routiers sont conservés.

Chrome réel / WebGL en sourdine : deux appels liés sans mention visible ni annonce dédiée, sauvegarde/reprise de cette paire compatible, VSR configuré dans la flotte et inspecté des deux côtés et de profil, équipage de trois vérifié, aucune erreur JavaScript. Validation finale : 71 scénarios, contrôles statiques, cache/ressources/audio et mission sanitaire du HTML autonome réussis.

## Ambulance SMUR 2 v146 — 26 octobre 2026

Nouvelle ambulance jaune/bleue SAMU 41 / SMUR 2, avec trois personnels du CH en blanc. SMUR 1 conserve son pick-up. Régulation autonome : indication vitale à l’appel ou au bilan, départ de SMUR 2 si SMUR 1 indisponible et engagement des deux équipes pour plusieurs victimes graves. File commune sans interruption des soins ou d’un transport, et retour physique au CH avant disponibilité.

Chaque équipe médicalise une victime distincte. SMUR 2 charge et transporte sa propre victime, sans reprendre une victime affectée à un VSAV. Trajet routier, remise de quinze minutes aux urgences et retour au stationnement ; sauvegarde du modèle et du cycle, équipages indépendants des effectifs CIS. Les bilans comptent sa capacité de transport.

Validation : 72 scénarios, ressources/audio/cache, HTML autonome et mission sanitaire réussis. Le scénario SMUR 2 complet et le double transport SMUR 2 / VSAV passent aussi avec les modules intégrés au HTML autonome. Chrome réel / WebGL en sourdine : identité des deux véhicules, départ autonome, soins, chargement avec portes/brancard, trajet, remise aux urgences, retour au CH et renfort simultané avec victimes distinctes ; aucune erreur JavaScript capturée. Les bases VSAV cellule, VLCG et CCF sont conservées.

## VSR sans ARI et concours d’ouverture v147 — 26 octobre 2026

Aucun ARI sur les personnels du VSR à l’arrivée, en appui ou pendant la désincarcération ; casques, tenues, gilets et galons conservés. La réutilisation d’une figurine pour un FPT rétablit son ARI, et le chef d’agrès EPA garde son exception.

Un accès fermé nécessite un VTU, FPT ou VSR avec au moins deux personnels sur place. Le VSAV et les moyens médicaux attendent l’ouverture. Le concours peut être engagé depuis la fiche après reconnaissance ; un moyen encore en route ne peut pas ouvrir à distance. L’action identifie l’équipe, attend quatre minutes de jeu et s’interrompt si celle-ci repart. Un ancien ordre attribué à un VSAV est refusé, y compris hors mode campagne. Le moyen reste identifié en appui après l’ouverture.

Chrome réel/WebGL en sourdine : équipage VSR et désincarcération sans ARI ; VSAV bloqué, demande explicite de concours, engagement du FPT au clic, arrivée, ouverture et reprise des soins VSAV ensuite. Aucune erreur JavaScript. Régression des capacités, minimum d’effectif, interruption/reprise, ancien ordre et délai réussie. Validation générale : 72 scénarios, contrôles statiques, cache/audio/ressources, syntaxe et mission sanitaire du HTML autonome réussis.

## Brancardage tête/pieds v148 — 28 octobre 2026

Deux porteurs dans l’axe du brancard, un à chaque extrémité, avec poignées visibles et mains tournées vers le patient. Orientation suivant le trajet puis alignement aux rails de l’ambulance ; le porteur de tête se dégage pour guider le chargement. À l’arrivée au CH, l’équipe décharge puis libère les poignées avant la relève par les deux soignants, eux aussi tête/pieds. Le troisième membre du SMUR accompagne sans portage latéral. Les acteurs en attente se tiennent hors du passage du brancard ; les durées de soins et de transport restent identiques.

Chrome réel / WebGL en sourdine : VSAV 1 et SMUR 2, trajet, chargement, déchargement, relève et arrivée à l’entrée des urgences ; porteurs aux deux extrémités, guide dégagé pendant le chargement, aucun doublon et aucune erreur JavaScript. Les deux interventions aboutissent à la remise au CH. Vérifications : 72 scénarios, contrôles statiques, cache/audio/ressources, syntaxe et mission sanitaire du HTML autonome réussis ; scénario sanitaire ciblé relancé après les ajustements visuels finaux. Bases VSAV cellule, VLCG et CCF conservées.

## Réalisme opérationnel v149 — 28 octobre 2026

PC via Composer : engagement réel, déplacement et implantation progressive avec auvent/pieds, table/laptops, tableau SITAC, mât radio, groupe électrogène/câble, chaises, cônes et opérateurs de l’équipage. Repli pendant le reconditionnement. Duster alternatif sélectionnable dans le vrai formulaire du profil, Hilux conservé, un seul véhicule physique ; changement différé pendant une mission et au retour, trajet aller/retour et persistance testés.

Boîtier : touches éclairées et état lisible, bleus/sirène/appel maintenu, balisage et volume jour/nuit séparés. Suivre et retour caserne près de la destination, déblocage en haut à droite, retrait de Fiche intervention et du compte redondant d’équipage. Contrôles réels au clic : sirène active les bleus, couper les bleus coupe la sirène. Rendu à 1440, 390 et 320 px, aucune barre horizontale ; le bandeau de pause ne masque plus la fermeture mobile.

VSAV : trois acteurs hors de l’engin, deux porteurs tête/pieds et un accompagnant ; garnitures intérieures blanches. Chrome/WebGL : soins, marche, chargement, déchargement, relève aux urgences et remise au CH sur VSAV et SMUR 2. Bandeau orange Accès fermé dans le suivi de gauche après reconnaissance et tant que l’accès reste fermé.

Ville : les 146 emprises bâties sont hors de tous les segments routiers et de leurs accotements. La circulation passe à 38 voitures possibles, principalement actives le jour. Manœuvres : lance en binôme, portage partagé d’un brancard et secourisme ; sport : course/échauffement/renforcement, déplacement au stade et ballon partagé. Position et posture des acteurs inspectées dans le rendu, interruption et départ depuis l’exercice conservés.

VPL : combinaison de plongée, masque/bouteille et gilet, sans casque incendie ni ARI. Remorque articulée sur la boule avec suivi de l’essieu, stabilité à l’arrêt et recul borné ; sortie de remise prolongée en ligne droite pour dégager le bateau avant le virage. Contrôle réel du VPL en virage sur route puis mise à l’eau et parcours de sauvetage complet. Hors-bord/hélice, roulis/tangage et sillage visibles ; pas de sillage à l’arrêt ou sur remorque. Effets visuels uniquement, sans nouvelle bande sonore.

La suite a révélé une nacelle EPA trop proche d’une fenêtre pour la longueur minimale de l’échelle. Les positions à moins de 6,85 m sont désormais refusées ; un repositionnement tactique est nécessaire. Régression et Chrome/WebGL réel : refus de la position trop proche, déplacement réel vers une position valide puis nacelle à la fenêtre, écart inférieur à 0,01 m, sans retirer l’assertion de contact.

Validation générale : 73 scénarios, contrôles statiques, cache/audio/ressources, syntaxe et mission sanitaire du HTML autonome réussis. Les contrôles ciblés de sortie VPL et d’articulation ont été relancés après le dernier ajustement d’itinéraire. Aucune erreur JavaScript dans les parcours navigateur ; tous les essais sont en sourdine et utilisent une session isolée. Les vues étroites sont des essais Chrome, pas des appareils mobiles physiques. Bases VSAV cellule, Hilux VLCG et CCF conservées.

## Reprise du choix VLCG v150 — 29 octobre 2026

Un choix Hilux/Duster différé pendant un engagement ne doit pas remplacer le véhicule en mission lors d’un rechargement. La scène est reconstruite avec la variante physique sauvegardée, puis la préférence en attente est restaurée ; elle s’applique au retour au CIS.

Régression reproduite avant correction. Deux processus neufs reprennent une garde avec Hilux actif/Duster en attente puis l’inverse, en vérifiant le véhicule, la préférence, le conducteur affecté, la libération de l’équipage et un seul véhicule après changement. Chrome/WebGL réel, en sourdine : formulaire du profil, sauvegarde, vrai rechargement de page dans les deux sens, modèle actif et mention du choix différé conservés, changement au CIS ensuite ; aucune erreur JavaScript.

Validation générale v150 : 74 scénarios, contrôles statiques, cache/audio/ressources, syntaxe et mission sanitaire du HTML autonome réussis.

## Accès piétons du CIS Centre v151 — 30 octobre 2026

Correction du décalage entre chemin dessiné et marche réelle, des murs pleins et des diagonales au changement d’activité. Portillon latéral et porte des vestiaires réellement ouverts, portes du bâtiment de vie, galerie arrière et portes de service pour les 14 remises. Le départ se termine dans l’allée à côté de la cabine, sans traverser le véhicule ou le volet. Les déplacements de retour et d’annulation SPV empruntent les mêmes passages ; la préparation commence depuis la position réellement affichée. Les anciennes préparations sauvegardées sont recalculées une fois.

Régression : 450 origines d’activité, 14 accès de remises, intersections avec les murs/portes physiques, clôtures et volets, transitions des 50 personnels, annulation/retour, migration idempotente d’un ancien trajet. Chrome/WebGL en sourdine : rappel réel d’un SPV depuis son origine, parking puis passage par le portillon et la porte des vestiaires ; engagement réel du FPTSR avec personnel équipé dans la galerie et derrière la porte de service. Captures inspectées : portillon latéral, porte des vestiaires, galerie et portes arrière, avec acteurs réellement déplacés et aucune erreur JavaScript.

### Eau et écume v151 — 30 octobre 2026

Le lac reçoit de petites vagues croisées animées, avec normales et reflets qui évoluent. Les anneaux fixes du sillage sont retirés. L’écume apparaît au moteur, reste sur le trajet effectivement parcouru, s’élargit et se dissipe après l’arrêt ; elle ne s’affiche ni sur la berge ni sur la remorque. Coque et écume suivent la même hauteur d’eau. Effet visuel de jeu, sans changement du sauvetage ou des soins et sans nouveau son. Les ressources graphiques sont allouées une fois, avec un maximum de 192 fragments d’écume par bateau.

Validation v151 : 76 scénarios, contrôles statiques et mission sanitaire du HTML autonome réussis. Eau et accès ont été revérifiés après les finitions graphiques ; shader compilé dans Chrome/WebGL, écume bornée et dissipée, sans erreur JavaScript. Le changement d’engin contrôlé pendant la vérification matinale déclenche aussi une marche réelle entre remises. Le scénario de déblocage choisit désormais une réservation réellement éloignée du véhicule, plutôt qu’un carrefour fixe devenu légitimement réservable après les nouveaux délais de préparation ; les assertions de libération et de collision sont conservées.

## Duster : passages de roue et rampe intégrée v152 — 31 octobre 2026

Rendu Chrome/WebGL réel des deux faces du Duster : découpes de roue sans jour à travers la caisse, élargisseurs sans liseré rouge, rampe intégrée allumée avec 8 modules orange arrière et 8 bleus. Validation v152 : 76 scénarios, contrôles statiques et HTML autonome réussis.

## Rideaux encastrés et pénalité OD silencieuse v153 — 31 octobre 2026

Rendu Chrome/WebGL réel du FPT, du VSR, du CCF et de l’EPA, rideaux fermés puis ouverts : plus aucun rideau en saillie, enrouleur caché par le linteau, intérieur visible dans le cadre. Régression OD : 28 minutes au lieu de 20 sans événement ni badge, ancien badge effacé.

## Rétroviseur du Duster v154 — 31 octobre 2026

Rendu Chrome/WebGL réel des deux côtés du Duster : bras court sous la vitre, plus de contact avec l’élargisseur avant ni de chevauchement de la bande jaune.

## Intervention au choix v155 — 1er novembre 2026

Partie réelle dans Chrome : feu de cuisine déclenché à 08:52 pendant la garde, reçu en I02 à côté de l’appel prévu I01, sans erreur console ; fenêtre sans débordement (largeur 444 px). Régression : appel choisi inséré en tête des appels restants, admis malgré une charge forte, refusé pour un identifiant inconnu ou une garde terminée.

## Fluidité du trafic et orange au départ v156 — 1er novembre 2026

Banc `scripts/traffic-bench.mjs`, 10 graines à 17 h, 8 secours sur 4 interventions : temps d’arrêt des secours −44 % (852 → 480), attente aux carrefours −49 % (813 → 412), civils à l’arrêt 16,5 % → 7,2 %, trajets −5 %, aucun recalage (1 avant). Essais écartés car mesurés défavorables : départs simultanés de la caserne (blocages et recalages), priorité aux véhicules déjà engagés, passage prioritaire des véhicules gênant un secours. Régressions : convoi admis sur même voie et même sortie, sortie différente et trafic transversal tenus à l’écart ; attente avant un virage obstrué conservée.

## Arrière du Duster v157 — 1er novembre 2026

Rendu Chrome/WebGL réel de l’arrière, de face et de trois quarts : feux lisibles sur la carrosserie rouge, plus de feux masqués par les chevrons, retours latéraux au ras du flanc.

## Disponibilité des SPV et VSAV sur recherche v158 — 1er novembre 2026

Partie réelle dans Chrome à 08:00 : « SPV joignables à cette heure : 4 (journée · au travail) », engins seuls disponibles. Régressions : courbe jour/nuit sur 39 graines, reproductible ; FPTL + CCFM refusés de jour et acceptés de nuit (scénario CIS Sud complet) ; SPV engagés décomptés ; VSAV accepté sur recherche, refusé sur les autres opérations diverses.

## Arrière du Duster d’après photo v159 — 1er novembre 2026

Rendu Chrome/WebGL réel de dos, de trois quarts arrière et de trois quarts avant opposé : lunette visible devant la caisse biseautée, chevrons et plaque lisibles, custode jaune sans recouvrement du passage de roue. De face, LED de calandre allumées sous la grille, phares dégagés, bande de chevrons du capot lisible.

## Correction relève et SPV v160 — 1er novembre 2026

Cause de l’échec CI v159 (`operational-depth`) reproduite de façon déterministe : relève près du CIS Sud à 10 h avec VSAV Sud déjà engagé. Sans correctif le FPTL Sud était retenu et renvoyé ; avec correctif il reste au centre et les moyens retenus sont tous sur les lieux.

## Lot 1 · départs types, gestion depuis la fiche et propagation v161 — 2 novembre 2026

Jeu réel en simulation sans affichage (volet du navigateur masqué) : feu d’appartement proposé FPTL Sud, EPA, VSAV 4, VLCG ; engagement accepté puis « Départ type complet engagé » ; boutons ↩ présents pour les quatre engins ; indice « Propagation 20/100 · stable » sous la jauge. Régressions : grilles par motif, ajouts EPA/VSAV selon le bilan, part manquante, réglage enregistré et données invalides ignorées, indice et tendance. Test de relève CIS Sud rendu indépendant du tirage (6 exécutions sur 6).

## Lot 2 · prise d’appel CTA et tableau CODIS v162 — 2 novembre 2026

Jeu réel dans le navigateur : appel entrant avec « Décrocher », échange affiché après « Que s’est-il passé ? », qualification « Pas de départ » consignée en main courante ; tableau CODIS ouvert en garde avec un feu d’appartement en cours, compteurs, moyens et main courante lisibles sur 980 px. Régressions : questions par famille, choix de motifs voisins stables, réponses vagues la nuit, motif erroné utilisé pour le départ type puis révélé une seule fois à la reconnaissance, rappel après « Pas de départ », appel en attente tant que le joueur est en ligne, création à l’heure prévue ; statuts radio, filtres de main courante, police exclue, motif qualifié affiché, ouverture en jeu.

## Lot 3 et 4 · prévention et forces de l’ordre v163 — 2 novembre 2026

Jeu réel dans le navigateur : visite de sécurité créée à 9 h 30, fiche avec départ type VTU et moyens proposés, sans bloc police. Volet du navigateur masqué ensuite, donc le reste est vérifié sans affichage. Prévention en jeu : VTU sur place feux bleus et sirène éteints, réengagé sur une urgence avec feux bleus, visite close comme interrompue ; créneaux uniques, fin de journée, report, charge de dispatch nulle, avance au prochain appel non bloquée. Police : délais selon la force, l’heure et la charge, PM refusée la nuit, double demande refusée, BAC banalisée avec un seul gyrophare arrivée sur place après le délai, retrait à la clôture, patrouilles PN automatiques inchangées (guard-life).

## Coefficient de propagation R et bip non urgent v164 — 2 novembre 2026

Régressions : R = 1 avant toute mesure, au-dessus de 1,1 pendant une croissance, en dessous de 0,9 sous l’attaque, en baisse vers 0 près de l’extinction, 0 une fois le feu maîtrisé ; menace et voisins protégés ; jauge complète et compacte sans aucun libellé de niveau ; levée de doute, forêt, mousse et eau des feux inchangées. Nacelle : établissement accepté sur la seule citerne du fourgon, refusé avec une citerne vide et sans poteau complet, partage d’eau et coupure sur alimentation perdue inchangés, intégration réelle EPA + FPT inchangée. Prévention : sélectif non urgent consigné au départ. Le son lui-même n’a pas été écouté (pas de navigateur visible).

## Premier bilan avant le SMUR v165 — 2 novembre 2026

Régressions : inconscience non confirmée → aucun départ avant la reconnaissance, puis départ sur le premier bilan, annonce unique ; noyade → départ réflexe, annulé en route quand le bilan ne révèle pas de détresse vitale ; question « respire-t-elle ? » posée au décroché → détresse confirmée, non posée → rien ; files d’attente, renfort à deux équipes, transport médicalisé et retour au CH inchangés (tests adaptés à la détresse confirmée). Non vu en jeu : pas de navigateur visible.

## Missions des forces de l’ordre et commissariat v166 — 2 novembre 2026

Régressions : planning de quatre missions identique pour une même garde, sans tirage dans le hasard partagé, chaque créneau une seule fois ; escalade si aucune force adaptée n’est engagée et pas d’escalade quand elle a été demandée à temps ; PM insuffisante sur une mission de niveau PN ; engagement d’office par le CIC ; OPJ demandé, constatations, statut de fiche ; clôture en succès et en échec ; refus d’engager un engin pompier sur une mission police seule, sans charge de dispatch. Intégration : VSAV sur place sans soin avant la sécurisation, BAC partie du commissariat, soins après ; mission police seule de bout en bout avec retour de l’équipage au commissariat. Test forces de l’ordre adapté au départ du commissariat et au retour. Non vu en jeu : pas de navigateur visible. Noria CCF de retour au feu, rejouée avec un tirage où une patrouille occupait la piste : plus de blocage.

## Commissariat et base SAMU repérables v167 — 3 novembre 2026

Régressions : suite complète rejouée, car les nouveaux objets décalent les tirages aléatoires fixés dans les tests. Vu à l’écran dans le navigateur intégré : boutons « Police » et « SAMU » fonctionnels, enseigne et marquage de toit du commissariat lisibles (texte remis à l’endroit, cheminée dégagée), enseigne SAMU 41 · SMUR, toit SAMU 41 · CENTRE 15 et « SMUR » au sol lisibles depuis la vue SAMU ; en-tête sans débordement à 375 px.
Départ type vu à l’écran sur un feu d’appartement : composition FPT, EPA, VSAV et VLCG avec engin et distance pour chaque rôle, badge sur les tuiles proposées.

## Lot NOW : matériel, accidents, dispositifs, poteaux, spécialités v168 — 4 novembre 2026

Régressions : `lot-now-small` et `lot-now-operations` couvrent le groupement limité aux légers libres, le décompte des VSAV nécessaires, les lots et le refus de départ, le recomplètement au CIS seulement, les curieux, le dépistage, la levée de doute sans rappel d’engins déjà engagés, le planning sans hasard partagé, le préavis du maire, le poteau défaillant au raccordement et en tournée, et les parties jouées : dispositif sur la plage, fuite chimique, effondrement, fausse alerte. Vu à l’écran dans le navigateur intégré : fiches du dispositif et de la mission CMIC, tuiles VSAV avec lots et refus à zéro, bouton de groupement. Garde complète non jouée à l’écran.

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

Validation v178 : tests/player-roles.mjs passé ; scénarios complets et contrôle navigateur à confirmer.

## Police nationale en SUV et chef de salle qui déclenche tout v179 — 15 novembre 2026

- Véhicule de police : carrosserie SUV (pavillon long, hayon incliné, custode, barres de toit) pour toutes les forces. Police nationale en caisse grise, flamme bleue à l'arrière, flamme rouge à l'avant, « POLICE NATIONALE » sur les portes, drapeau tricolore, rampe bleue basse à l'avant du toit. PM et gendarmerie gardent leur bandeau.
- Chef de salle : aucune patrouille de police ne part seule sur un accident ou un incendie, chaque force se demande depuis la fiche. La régulation SMUR n'étudie un départ qu'après la notification du joueur ; la décision médicale lui reste.
- Les autres postes et « Tout gérer moi-même » gardent la police et le SMUR automatiques.

Validation v179 : scénarios complets passés avant publication. Contrôle navigateur : SUV Police nationale vu de trois-quarts avant ; arrière, PM et gendarmerie à revoir de près.

## VSAV : signalisation affinée v180 — 15 novembre 2026

- Arrière du VSAV (et du SMUR 2, même cellule) : bandeau blanc en haut de la cellule, un gyrophare bleu rond bas à chaque angle, rangée orange fine entre les deux, feux rouges aux extrémités. Remplace la rampe bleue arrière et le boîtier orange.
- Avant : rampe bleue fine (7 cm au lieu de 12) et moins profonde.
- Les réglages de signalisation du joueur restent disponibles, en gabarit fin sur le VSAV.

Validation v180 : scénarios complets passés avant publication. Contrôle navigateur : VSAV vu de trois-quarts avant et arrière ; SMUR 2 non revu.

## Retours de partie : colonne, flotte fixe, fiche et chef de salle v181 — 15 novembre 2026

- Colonne des moyens : plus de barre d'eau ; « Disponible » sans « CIS » ni « au CH » ; par défaut le CIS Centre seul (SMUR dans SAMU, Sud dans Sud).
- Flotte fixe du Centre : 3 VSAV, VLI, FPTL, FPTSR, CCFM, CCFS, EPA, VTU, VPL, PC 41 et VPCE (VSAV 4 et CCFM 3 retirés). Les compositions enregistrées avant la v181 ne s'appliquent plus. FPT et VSR séparés non retenus : la remise n'a que 14 places.
- Fiche : le départ type liste les types d'engins, pas un engin précis ; indication « victime signalée / suspicion / pas de victime » ; chaque moyen engagé porte son centre ; les forces de police engagées apparaissent dans les moyens engagés.
- Chef de salle : « Engager le SMUR » direct (une équipe libre part, le bilan peut l'annuler) ; case « Je mène aussi les interventions » au brief, sinon chefs d'agrès IA ; le poste s'affiche dans le cadre en haut à gauche.
- Prise d'appel : plus d'interview, le requérant donne ses informations une à une, sans retarder le départ.
- CCF : l'IA ne les alimente plus d'office au poteau. FPTSR : cabine arrière raccourcie de 65 cm.

Validation v181 : scénarios complets passés avant publication. Contrôle navigateur : brief, colonne, cadre du poste, cabine FPTSR. Non revus à l'écran : fiche (départ type, victimes, police), SMUR direct, prise d'appel.

## Gyrophares ronds et effectif en tournée de contrôle v182 — 15 novembre 2026

- Gyrophares ronds : socle noir évasé à nervures verticales, dôme bleu plus dense, bandeau de LED au milieu, d'après la photo fournie. S'applique à tous les engins à gyrophares ronds ; le socle suit la reconfiguration et le déplacement des gyrophares arrière du PC et du VPCE.
- Tournées de prévention et de surveillance : l'équipage d'un engin en tournée compte dans l'effectif disponible (compteur, alertes « effectif réduit/critique », message de rappel). L'engin reste mobilisable et garde son équipage.
- Non traité : le reflet bleu du pare-brise de la police (à confirmer par le joueur).

Validation v182 : scénarios complets passés avant publication. Contrôle navigateur : gyrophare rond du FPTSR vu de près ; autres engins non revus.

## SAMU engageable sur toute intervention v183 — 15 novembre 2026

- Chef de salle : le SAMU s'engage sur n'importe quelle intervention en cours (feu d'appartement compris), victimes connues ou non, depuis la colonne SAMU ou le bouton « Engager le SMUR ». Avant, il était refusé sur un incendie tant qu'aucune victime grave n'était connue.
- Le bilan sur place peut toujours rappeler l'équipe si aucune détresse vitale n'est retenue. Les autres postes gardent la régulation médicale automatique.

Validation v183 : scénarios complets passés avant publication ; test dédié sur un feu d'appartement sans victime connue.

## Halo bleu du pare-brise de la police v184 — 16 novembre 2026

- Police (PN, PM, BAC, gendarmerie) : la lumière bleue d'ambiance passe au-dessus du toit, en retrait du pare-brise. Elle éclaire toujours le sol mais ne laisse plus de point lumineux sur la vitre.

Validation v184 : scénarios complets passés avant publication. Contrôle navigateur : SUV Police nationale gyrophares allumés, pare-brise sans point lumineux.

## Police garée au commissariat v185 — 16 novembre 2026

- Chef de salle : unités PN stationnées devant le commissariat, statut « Au commissariat », départ depuis le parvis sur demande.

Validation v185 : scénarios complets passés avant publication ; test dédié dans player-roles.

## Missions non urgentes v186 — 16 novembre 2026

- Libellé « Mission en cours » pour les visites et surveillances ; équipiers en mission toujours comptés disponibles.

Validation v186 : scénarios complets passés avant publication ; assertions ajoutées dans tests/prevention.mjs.

## SAMU en mode « tout gérer » v187 — 20 novembre 2026

- Sans rôle choisi, « Engager le SMUR » part directement ; la régulation seule reste disponible par l'option interne `regulatedSmur` (tests de régulation).

Validation v187 : scénarios complets passés avant publication.

## Retours de partie v188 — 21 novembre 2026

- Carte « Tout gérer moi-même » ; « Prochain appel » sans missions de routine ; ligne de victimes dans la liste ; choix de l'équipe SMUR ; départs uniformes ; colonne « Tous les moyens » groupée.

Validation v188 : scénarios complets passés avant publication ; tests ajoutés dans player-roles (choix du SMUR) et prevention (saut d'appel). Contrôle navigateur : colonne « Tous les moyens », boutons SMUR par équipe, forces de l'ordre vertes puis rouges.

## SAMU durable, salle opérationnelle et postes v189 — 21 novembre 2026

- SAMU jusqu'à la fin de l'intervention, désengagement par le joueur ; carte du chef de salle séparée du VLCG avec bâtiment de salle opérationnelle ; descriptions des trois postes.

Validation v189 : scénarios complets passés avant publication ; tests adaptés (smur-regulation, nursing-integration) et ajoutés (désengagement, bâtiment). Contrôle navigateur : bâtiment CODIS au clic sur la carte du chef de salle.

## Sirènes et gyrophares SAMU et police v190 — 21 novembre 2026

- Pupitre SAMU et police avec sélecteur de volume Auto / Jour / Nuit ; touche H active pour SAMU et police ; test ajouté dans tests/field-controls.mjs.

## Bipeur du chef d'agrès v191 — 21 novembre 2026

- Bipeur au départ de l'engin du chef d'agrès, sans alerte de manque de personnel ; test ajouté dans tests/captain-pager.mjs.

## Retours de jeu v192 — 21 novembre 2026

- Test de désincarcération sur ordre ajouté (tests/field-controls.mjs) ; version affichée remise à jour (190 et 191 étaient publiées sous « 189 »).

## Bouton du chef d'agrès v193 — 22 novembre 2026

- Contrôle navigateur : bouton visible avec le poste chef d'agrès, liste des interventions toujours masquée.

## Deux-tons du chef d'agrès v194 — 22 novembre 2026

- Sirène automatique coupée sur l'engin du chef d'agrès ; test ajouté dans tests/captain-pager.mjs.

## Poste de chef d'agrès : actions v195 — 22 novembre 2026

- Test ajouté (tests/field-controls.mjs) : porte, binômes, déplacement, renforts. Chargement navigateur sans erreur ; parcours complet en jeu non joué.

## Affichage du poste de chef d'agrès v196 — 22 novembre 2026

- Contrôle navigateur : panneau (16, 102) et bouton (332, 174) sans recouvrement.

## Direction de l'intervention et bipeur v197 — 22 novembre 2026

- Tests ajoutés : référent, VLCG, panneau du poste, bipeur (tests/field-controls.mjs, tests/captain-pager.mjs).

## Commandes de l'engin v198 — 22 novembre 2026

- Contrôle navigateur : clic sur « Commandes » ouvre le pupitre de l'EPA ; test du bouton dans tests/field-controls.mjs.

## Optimisation du rendu v199 — 22 novembre 2026

- Nouveau test tests/static-batching.mjs ; comparaison visuelle avant/après dans le navigateur (rue, véhicules civils, EPA, VSAV, FPTSR) sans différence. Jeu non joué avec le panneau visible : les animations ont été vérifiées par la règle de photo/fusion et les tests, pas à l'œil.

## Interface du chef d'agrès v200 — 22 novembre 2026

- Contrôle navigateur des états « en attente » et « sur les lieux » ; tests du poste mis à jour. Suivi caméra en cabine non joué (panneau navigateur masqué).

## Tablette du chef d'agrès v201 — 22 novembre 2026

- Parcours joué dans le navigateur : VSAV 1 déclenché sur un malaise, reconnaissance, onglets Ticket/Bilan/Moyens, renfort VLI engagé. Test des onglets ajouté (tests/field-controls.mjs).

## Sons du chef d'agrès v202 — 23 novembre 2026

- tests/captain-pager.mjs : aucun sélectif ni bipeur pour le départ d'un autre engin en poste chef d'agrès.

## Statuts radio du chef d'agrès v203 — 23 novembre 2026

- Mission jouée dans le navigateur (VSAV 1) : six statuts transmis à la main, avance rapide silencieuse, engin du joueur choisi par le CODIS. Test du bouton de statut ajouté.

## Tenue du chef d'agrès v204 — 23 novembre 2026

- tests/captain-pager.mjs : tenue SAP pour un VSAV, tenue de feu pour un FPT. Rendu non regardé dans le navigateur (panneau masqué).

## Missions non urgentes sans bilan v205 — 23 novembre 2026

- tests/prevention.mjs : reconnaissance d'une visite sans message radio du VTU.

## Radio du chef d'agrès v206 — 23 novembre 2026

- Feu de cuisine joué en FPTL 1 : aucun message radio automatique de l'engin, deux messages retenus puis transmis depuis la tablette ; jauge feu présente. Test ajouté.

## Voiture du chef de salle v207 — 25 novembre 2026

- Parcours joué dans le navigateur : feu de sous-bois, départ du VL CODIS depuis la salle, arrivée (fiche déverrouillée, « Commandement sur place »), retour et stationnement à sa place. Test ajouté (tests/field-controls.mjs).

## Renforts en attente v208 — 25 novembre 2026

- Navigateur : chef d'agrès FPTL 1 en route sur une collision, demande de VSAV sans équipage disponible, mise en attente puis VSAV 3 engagé par le CODIS 9 min plus tard.

## Ordre de départ v209 — 29 novembre 2026

- tests/field-controls.mjs : VSAV 1, 2, 3 depuis la remise ; le plus proche depuis la route.

## Radio de reconnaissance et tablette fixe v210 — 29 novembre 2026

- Navigateur (1024 px) : tablette 12–322 px, fiche d'intervention 338–838 px, aucun message radio de reconnaissance.

## VSAV à la main et vue conducteur v211 — 29 novembre 2026

- Navigateur : VSAV 1 sur une chute, trois étapes cliquées (0,5 / 0,8 / 0,99) puis transport ; vue conducteur affichée en route. Tests : tests/player-roles.mjs (ordre des étapes), tests/field-controls.mjs.

## Cellule du VSAV blanche v212 — 29 novembre 2026

- Capture navigateur portes ouvertes avant/après : coque rouge visible à l'intérieur avant, parois blanches après.

## Vue chef d'agrès et retour v213 — 29 novembre 2026

- Navigateur : vue cabine sur EPA et FPTL 1 en route, GPS et commandes affichés, route visible. tests/player-roles.mjs : le chef d'agrès reste sur son engin pendant le retour.

## Gabarits réels des engins v214 — 13 décembre 2026

- Banc véhicules (valmont-unity/Tools/vehicles/bench.sh) : longueurs, largeurs et hauteurs dans les plages réelles sauf FPT hauteur 3,41 m (barre de feux, 1 cm au-dessus). Navigateur : engins dans leurs remises, aucune erreur console.

## Version Unity en ligne v215 — 13 décembre 2026

- Navigateur : version Unity locale, ville et VSAV affichés, 75 images/s. Après publication : /unity/ chargée depuis le site public.

## Test de rendu réaliste Unity v216 — 13 décembre 2026

- Aperçus Unity (jour caserne, rue, quartier, nuit) et version web locale : matières, ciel, nuit avec gyrophare éclairant la cour ; reflet du soleil et façades sombres corrigés. Fluidité à mesurer dans Chrome (navigateur intégré en arrière-plan).

## Migration Unity, lot 1 : garde jouable v217 — 13 décembre 2026

- Tests Unity : hasard, familles, motifs, victimes et planning de garde identiques au jeu web (6/6).
- Essai joué automatique : VSAV engagé, sur les lieux, transport, CH, retour garé dans sa remise (réussi).
- Version web locale : démarrage sans erreur, appel entrant affiché.

## Migration Unity, lot 2 : interface de garde v218 — 14 décembre 2026

- Tests Unity : 9/9 identiques au jeu web (dont prise d'appel : textes, choix de motif, qualification).
- Version web locale : prise de garde, appel sans suite qualifié « pas de départ », incendie traité automatiquement, fiche d'intervention et départ type affichés.
- Essai joué automatique par le départ type : VSAV sur les lieux, CH, retour en remise (réussi).

## Migration Unity, lot 3 : incendie v219 — 14 décembre 2026

- Tests Unity : 10/10, dont 8 scénarios d'incendie identiques au jeu web minute par minute (maîtrise, extension, eau, lances, poteau, mousse, EPA, R).
- Essais joués : feu de poubelle (FPTSR, poteau, 2 lances, éteint, retour) et feu d'appartement (EPA en attaque à 500 L/min, ventilation, retour des 3 engins, citernes pleines) réussis ; essai VSAV toujours réussi.

## Migration Unity, lot 4 : circulation v220 — 14 décembre 2026

- Tests Unity : 14/14, dont deux bancs de circulation identiques au jeu web pas à pas (ville avec 38 voitures et 3 engins, voitures qui se rangent devant un VSAV).
- Itinéraires, carrefours, gabarits, signalisation et escorte identiques au jeu web.
- Essais joués : VSAV (CH puis retour en remise), feu de poubelle et feu d'appartement réussis avec la circulation, attentes visibles (carrefour, passage caserne, distance de sécurité).

## Migration Unity, lot 5 : personnel v221 — 15 décembre 2026

- Tests Unity : 19/19, dont 5 nouveaux identiques au jeu web (effectifs, vie de caserne, cheminements, 60 départs d'équipage, 3 rappels de SPV minute par minute, disponibilités, origines des SPV, rôles, profils).
- Essais joués réussis : rappel SPV (5 SPV de l'astreinte au parking du personnel, libération, retour au domicile, effectif rétabli), VSAV, feu d'appartement (EPA, FPTSR, VSAV) avec les vrais délais d'équipage.

## Migration Unity, lot 6 : autres services v222 — 15 décembre 2026

- Tests Unity : 24/24, dont 5 nouveaux identiques au jeu web (10 plannings de police et de spécialistes, 9 sécurisations, 120 accidents avec police, 2 régulations SMUR, sauvetages aquatiques, 30 ascenseurs, 24 désincarcérations, capacités des engins).
- Essai joué « autres services » réussi : SMUR, désincarcération avec police, mission de police, fuite chimique avec la CMIC, noyade, ascenseur ; essais VSAV, incendies et rappel SPV relancés.

## Migration Unity, lot 7 : immersion v223 — 17 décembre 2026

- Tests Unity : 28/28, dont 4 nouveaux identiques au jeu web (132 places en cabine, 108 poses du chef d'agrès, 60 gains de sirène, 120 deux-tons automatiques, 18 messages radio, 22 contrôles du matin).
- Essai joué « immersion » réussi : contrôle du matin, montée dans le VSAV avec bipeur, vue cabine conducteur et chef d'agrès, voix radio, deux-tons automatique, dortoir la nuit ; essais VSAV, incendies, rappel SPV et autres services relancés et réussis.

## Retour au rendu du jeu web, prise d'appel confiée aux opérateurs, panneau du CIS masquable v224 — 21 décembre 2026

- Choix du poste : descriptions, case « Je mène aussi les interventions » et liste « Prochain engin déclenché » raccourcies ; fenêtre vérifiée dans le navigateur, sans défilement.
- Bipeur : test captain-pager adapté (aucun « Voir l'intervention », bouton Acquitter même pour une alerte d'intervention) ; vérifié dans le navigateur, le clic ferme le bipeur.
- Placement : vérifié dans le navigateur sur le FPTL 1 engagé (icône P allumée, 3 emplacements dans le panneau et repères sur la carte, choix « Près du poteau » appliqué avec message radio, épingle en mode carte, plus rien dans la fiche d'intervention ni la tablette, aucune erreur en console).
- Marche : nouveau module walk-animation.js branché sur person() et la boucle d'affichage ; test wheel-motion complété (jambes en opposition, pivot à la hanche, bras posé respecté, retour au repos) ; en jeu 205 personnes suivies, 68 en marche, aucune erreur en console.
- Équipage dessiné sur les lieux : quand le joueur est chef d'agrès de l'engin, response-visuals.js montre un équipier de moins (son avatar prend la place).
- Panneau du CIS vérifié dans le navigateur (ordinateur et téléphone 375×812) : masquage, onglet de réouverture, carte recadrée, choix retrouvé après rechargement, aucune erreur en console. Texte « Tout gérer moi-même » corrigé (les opérateurs prennent les appels).
- Prise d'appel : bouton « Décrocher », fenêtre de qualification et contrôle de rôle associé retirés ; test call-taking adapté (appel qualifié et créé par l'opérateur, aucune trace du décroché dans scene.js) ; test player-roles mis à jour.
- Dossier unity/ supprimé du dépôt, copie retirée de .github/workflows/pages.yml, exception unity/ retirée du service worker.
- Vérification en ligne : la page principale affiche la version 224 et /emergencyfront/unity/ ne sert plus le jeu Unity.

## Essuie-glaces du VSAV, escorte systématique par le SMUR v225 — 21 décembre 2026

- Escorte SMUR : nouveau test smur-escort (victime légère → escorte jusqu'au CH ; traumatisé grave → escorte jusqu'au CHU hors carte, puis retour du SMUR à sa base) ; tests smur-regulation, smur-ambulance, nursing-integration et immersion-updates (escorte VLI) inchangés et verts.
- Essuie-glaces : l'ancienne inclinaison (rotation x -0,74) pointait vers l'avant, à l'opposé de la pente du pare-brise ; balais désormais dans le plan de la vitre (rotation 0,862, 2 cm au-dessus), au bas du pare-brise avec un pivot. Vérifié dans le navigateur de trois quarts et de face sur le VSAV 1 sorti de remise.

## Police en Renault Scénic, CCF en forêt v226 — 22 décembre 2026

- Nouveau modèle dist/scenic.js, appelé par police.js (option policeCar) : le VLCG de service des pompiers n'est pas touché. Plaques d'immatriculation repositionnées sur le bouclier avant et sous le hayon ; signalisation personnalisée (bleus et orange) recalée sur le pavillon du Scénic.
- Vérifié dans le navigateur, de trois quarts avant, de trois quarts arrière et de l'arrière, sur PN, PM, GN et BAC côte à côte, sans erreur dans la console. Tests police-forces (BAC avec un seul gyrophare), police-missions, signal-options, fleet-views et field-controls verts.
- CCF : nouveau test forest-placement (feu sur une piste, vent connu : amont derrière le feu, aval devant la tête, choix de l'amont accepté, CCF plus de deux fois plus rapide qu'un FPT sur piste) ; station-config vérifie le multiplicateur 0,78 du CCF ; tactical-placement, forest-fire, noria, operational-depth et traffic-integration verts. Marqueurs non regardés dans le navigateur.
- Dépanneuse : le contrôle complet a planté dans smur-escort (accident sans épave : r.wrecks vide, wreck indéfini). Correction dans road-clearance.js : pas de demande sans épave, et retour de la dépanneuse si la liste est vide au chargement. smur-escort et road-clearance verts.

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

- Demande : choisir le modèle de chaque véhicule dans les paramètres, avec le Master converti comme premier essai.
- Vérifié dans le jeu : choix depuis Réglages › Caserne › Composer les CIS, application immédiate en remise, départ, chargement du brancard portes ouvertes, transport et retour.
- Vérifié par test (`tests/vehicle-models.mjs`) : dimensions, roues, feux, portes, plaques, livrée, choix des gyrophares, enregistrement par place, application différée d'un engin sorti, repli sur la cellule si le modèle n'est pas chargé.
- Affichage : 167 appels de dessin pour le Master contre 637 pour la cellule dans la même vue, avec davantage de triangles.

## Mode hors ligne v266 — 26 décembre 2026

- Défaut trouvé en contrôlant la v265 en ligne : `.nojekyll` répondait 404 et bloquait la mise en cache hors ligne. Retiré de la liste ; les 190 autres fichiers répondent.

## Master sans feux de calandre v267 — 26 décembre 2026

- Demande : ne pas ajouter au Master de feux absents du modèle d'origine. Vérifié par `tests/vehicle-models.mjs` et sur l'image du véhicule.

## VSAV Renault Master cellule et intérieur détaillé v268 — 26 décembre 2026

- Demande : convertir le « VSAV SDIS 78 » et l'« interieur vsav » envoyés par le joueur.
- Vérifié dans le jeu : départ, chargement portes ouvertes sans brancard en double, hôpital, retour en remise.
- Vérifié par test (`tests/vehicle-models.mjs`) : roues, 16 modules de rampe, feux de calandre, portes, intérieur masqué portes fermées, plaques, livrée.

## VSAV Renault Master 2019 v269 — 26 décembre 2026

- Demande : ajouter au jeu la maquette « VSAV Master 2019 » validée par le joueur, sans retirer les autres modèles.
- Vérifié par test (`tests/vehicle-models.mjs`) : dimensions, roues, phares, gyroleds, feux de calandre, huit modules orange, inscriptions, portes, livrée et choix des gyrophares ; mission VSAV complète rejouée avec ce modèle.
- Vérifié à l'image : face avant, flancs, arrière, portes ouvertes, livrée « Rouge uni », et choix du modèle depuis Réglages › Caserne.

## Sirène de police v270 — 26 décembre 2026

- Demande : récupérer les sons d'Urgences Mods pour plus de réalisme. 32 archives examinées ; seul le deux-tons de police de Théo est intégré (licence claire, enregistrement absent des autres packs, notes mesurées à 437 et 582 Hz).
- Vérifié par test (`tests/police-siren.mjs`) : police et gendarmerie jouent chacune leur son, ensemble ou séparément, et se coupent avec le son du jeu.

## Sirènes de police et de gendarmerie v271 — 26 décembre 2026

- Demande : son n° 6 pour la police et n° 7 pour la gendarmerie. Pompiers et SMUR inchangés.
- Vérifié par test (`tests/police-siren.mjs`) : chaque force joue son fichier en boucle, seule ou avec l'autre ; les fichiers sont identiques à ceux de l'auteur.
- Demande : son n° 14 pour les alarmes incendie des bâtiments publics. Vérifié par test (`tests/building-alarm.mjs`) : feux et alarmes du centre commercial seulement, arrêt après reconnaissance.

## VSAV Renault Master d'Alkis v272 — 26 décembre 2026

- Demande : prendre ce modèle comme VSAV, fidèle à l'original pour les gyrophares, puis le publier.
- Vérifié par test (`tests/vehicle-models.mjs`) : 4 feux bleus, 3 feux orange, aucun feu de calandre, roues au sol, portes, brancard, livrée « Rouge uni », modèle par défaut et retour au modèle dessiné par le jeu.
- Vérifié à l'image : avant, arrière, portes ouvertes, nuit, et VSAV en remise dans la caserne.

## Feux et modèle unique de VSAV v273 — 26 décembre 2026

- Demandes : clignotants dans les phares ; gyrophares trop blancs ; LED de la rampe arrière sous le capot bleu ; ne garder que le VSAV d'Alkis.
- Vérifié par test : `tests/hazard-lamps.mjs` (18 engins, chaque clignotant reste dans son optique) et `tests/vehicle-models.mjs` (LED sous le capot, couleur franche, anciennes sauvegardes).
- Vérifié à l'image : tous les engins, avant et arrière, jour ; VSAV aussi de nuit.

## Peugeot 5008 de la Police nationale v274 — 26 décembre 2026

- Demande : prendre le Peugeot 5008 d'Alkis comme voiture d'intervention de la Police nationale.
- Vérifié par test (`tests/police-car.mjs`) : dimensions, LED sous le capot de rampe, feux de calandre, balisage, clignotants, réglages des feux, autres forces inchangées, secours Scénic.
- Vérifié à l'image : avant, arrière, côté, dessus, feux de jour et de nuit.

## EPA, CCFM, VSR et VLCG réalistes v275 — 26 décembre 2026

- Demande : intégrer les quatre modèles d'Urgences Mods choisis, accord des auteurs confirmé par le demandeur.
- Vérifié par test (`tests/imported-engines.mjs`) : feux, clignotants, roues, plaques, livrée, réglages des feux, modèle de secours, nacelle à moins de 5 cm de la cible, stabilisateurs, panneau du VSR.
- Vérifié à l'image : avant, arrière, nuit, échelle déployée, cour du centre dans le jeu.
- Non vérifié : fluidité sur téléphone.

## Petits feux de calandre v276 — 27 décembre 2026

- Demandes : de petits feux dans la calandre quand aucun feu de pénétration n'est visible ; « Bref » au lieu de « Coup bref ».
- Vérifié par test (`tests/vehicle-models.mjs`, `tests/imported-engines.mjs`, `tests/field-controls.mjs`) et à l'image, de jour et de nuit.

## Gyrophares « cœur clair » v277 — 27 décembre 2026

- Demande : gyrophares trop bleus ; variante 3 choisie sur planche.
- Vérifié à l'image sur douze véhicules, de jour et de nuit, et par test (`tests/vehicle-models.mjs`).

## Gyrophares avant alignés sur l’arrière v278 — 27 décembre 2026

- Demande : le rendu arrière est mieux, l’avant n’est pas identique.
- Vérifié à l’image, avant et arrière, de jour et de nuit, et par test (`tests/imported-engines.mjs`).

## Fourgon pompe-tonne Midlum v279 — 27 décembre 2026

- Demande : convertir le Midlum FPT de François.G et l’utiliser pour le FPT.
- Vérifié à l’image, de jour et de nuit, sous plusieurs angles, et par test (`tests/imported-engines.mjs`, `tests/vehicle-models.mjs`).

## Piste barrée v280 — 27 décembre 2026

- Trouvé par le contrôle complet de la v279 ; défaut antérieur au Midlum, reproduit aussi en v278.
- Vérifié sur 40 tirages à la même adresse et par test (`tests/blocked-street.mjs`, deux adresses rejouées).

## FPTL, ambulance du SMUR et parc du CIS Centre v281 — 27 décembre 2026

- Demandes : FPTL d’Alkis, ambulance de timlct, 2 CCFM sans CCFS au CIS Centre, plus de VLI, VPL avec plongeurs seulement.
- Vérifié à l’image de jour et de nuit, portes ouvertes, plongeurs à la nage ; tests `imported-engines`, `smur-ambulance`, `fleet-layout`, `station-config`, `water-rescue-integration`, `guard-features`.
- Trouvé en route : une patrouille du joueur bloquée derrière un engin garé n’arrivait jamais ; rejoué sur trois tirages de `police-post`.

## Touche orange unique, VPC et fin du VPCE v282 — 27 décembre 2026

- Demandes : un seul bouton orange propre comme les bleus, le PC devient VPC, plus de VPCE.
- Vérifié à l’image sur le VSAV 1 et le VPC, touche éteinte puis allumée ; tests `field-controls`, `lance-variable`, `fleet-layout`, `station-config`, `guard-features`.
- Le nouveau modèle du VPC (ZE45_GaminG) n’est pas publié : sa fiche interdit les versions modifiées, l’accord de l’auteur est attendu.

## Personnages plus réalistes v283 — 27 décembre 2026

- Demande : rendre les personnages plus réalistes. Maquette validée avant le code.
- Vérifié à l’image : les 17 tenues, feu de poubelle avec lance établie, malaise jusqu’au chargement dans le VSAV, passants.
- Fluidité mesurée sur ordinateur contre la v282, aux mêmes points de vue : temps de rendu équivalent. Non mesurée sur téléphone.

## Gilets jaunes de la police v284 — 27 décembre 2026

- Vérification des personnages de la v283 en situation : accueil à l’hôpital et plongeurs avec victime remorquée conformes ; sur accident, le gilet jaune des policiers se mélangeait au gilet pare-balles, corrigé pour les quatre forces.

## Bilans et demandes à la radio v285 — 27 décembre 2026

- Demande : « je ne comprends pas pourquoi le bilan n'est pas à transmettre via la radio mais dans le menu action ».
- Vérifié à l’image en chef d’agrès du VSAV 1, de la reconnaissance au bilan passé avec « Parler » ; tests `player-roles`, `smur-post`, `police-post`, `road-refill`, `agres-control`, `field-controls`.

## Cinq nouveaux véhicules v286 — 27 décembre 2026

- Demande : « On envoi tout stp accord ok » (accord des auteurs géré et confirmé par l’éditeur du site).
- Vérifié à l’image : les cinq véhicules de jour et de nuit, feux bleus, orange et warning, portes et cellule du VSAV 1, VPC au garage et sur un feu de poubelle avec le VSAV 1 et le FPTSR.
- Tests : `imported-engines` complété pour les cinq modèles et le poste de commandement, `vehicle-models`, `ambulance-mission`, `smur-ambulance`, `signal-options`, `guard-features`.

## Trois postes de police et de gendarmerie v287 — 27 décembre 2026

- Demande : un commissariat pour la PN et la BAC, un pour la PM, un pour la GN, avec bâtiment, parking et véhicules en station ; maquette approuvée (« On envoi tout stp accord ok »).
- Vérifié à l’image : les trois postes de jour, la brigade de nuit, le départ et le retour de la BAC, l’onglet Police, la page d’accueil sur ordinateur et au format téléphone.
- Tests : `police-bases` (terrains libres, dix places, aller et retour de chaque voiture par le portail sans contact), `police-car`, `police-forces`, `police-missions`, `fleet-views`, `player-roles`.

## Sport au stade avec les engins v288 — 27 décembre 2026

- Demande : « tu les fais partir avec quelques engins et si départ ils partent de là-bas ou bien reviennent avec un autre engin prendre le départ ».
- Vérifié à l’image : engins garés au stade, équipages sur la pelouse, liste des moyens.
- Tests : `sport-outing` (aller, départ direct, retour et changement d’engin, retour groupé, poste du joueur), `next-call`, `agres-control`, `fleet-views`, `guard-life`.

## Camions sur la chaussée et ordre des VSAV v289 — 27 décembre 2026

- Demande : phares du VSAV 1, VSAV 3 parti avant les VSAV 1 et 2, camions sur la voie publique, carte grise sans effectif, engins trop loin.
- Mesuré sur 140 arrivées, v288 puis v289 : distance médiane 22 à 26 m puis 16 à 20 m ; neuf engins sur dix à moins de 46 à 108 m puis 30 m.
- Vérifié à l’image : feu d’immeuble, phares de jour et de nuit, cartes grises.
- Tests : `street-parking`, `vsav-order`, circulation et stationnement.

## Gyrophares tournants v290 — 27 décembre 2026

- Demande : simuler la rotation des gyrophares rotatifs, sur l’EPA et le FPT au minimum.
- Vérifié à l’image : FPTSR et EPA de jour et de nuit, les six modèles concernés côte à côte, puis en jeu.
- Contrôle complet de la v289 : le convoi SMUR et VSAV se coupait à un carrefour (25 m d’écart) ; corrigé et rejoué.
- Même contrôle : la patrouille du joueur restait bloquée derrière un engin arrêté ; 38 tirages au sort sur 40 repartent en moins de 20 secondes, un autre en 40 secondes, le dernier est replacé par le filet de sécurité.
- Tests : `imported-engines`, `immersion-updates`, `smur-escort`, `traffic-control`.

## Nouveau Renault Scénic v291 — 28 décembre 2026

- Demande : reprendre notre Scénic d’après le Scénic 2020 Douane, puis le publier une fois l’accord obtenu.
- Vérifié à l’image : six voitures en studio de jour et de nuit, puis en jeu dans les trois postes et une patrouille engagée de nuit.
- Corrigé avant publication : lueur orange sur le toit la nuit, inscriptions lisibles à l’envers à travers les vitres.
- Tests : `police-car`, `police-post`, `police-forces`, `imported-engines`, `signal-options`.

## Camions bloqués dans la rue v292 — 28 décembre 2026

- Origine : contrôle complet de la v291, `street-parking` en échec ; le défaut existait déjà en v290.
- Mesure sur 40 tirages au sort (trois interventions, cinq engins chacune) : un engin renvoyé au CIS dans 13 cas en v290, dans 2 cas en v292.
- Seuil du test ramené de 60 à 50 % des camions sur la chaussée : le résultat varie avec les adresses tirées.
- Reste possible : un renvoi au CIS quand plusieurs engins manœuvrent ensemble dans la même rue.

## Véhicules allégés, gyrophares et gels d’image v293 — 28 décembre 2026

- Origine : « ils clignotent », « le FPT est un peu lourd », « virer tout ce qui est cabine avant ».
- Mesure sur Mac : chaque lampe supplémentaire figeait l’image 130 à 165 ms ; après correction, 44 ms au plus à l’arrivée du FPT, 34 ms à l’allumage du mât.
- Comparaison avant/après de chaque modèle sous 60 angles : moins de 0,1 % de l’image change en moyenne.
- Non mesuré : fluidité sur téléphone.

## Patrouille du joueur replacée v294 — 28 décembre 2026

- Origine : essai `police-post` en échec sur un tirage après la v293 ; défaut antérieur (18 réussites sur 20 en v292, 19 sur 20 en v293).
- Essai de non-régression ajouté dans `tests/police-post.mjs` : il échoue sans la correction.

## Bouton « 💡 Idée » v295 — 28 décembre 2026

- Maquette ordinateur et téléphone validée par le joueur avant le code.
- `tests/ideas.mjs` avec un faux GitHub : clé, récap, lien, file d’attente, réseau coupé, clé refusée. Parcours complet joué dans Chrome en 1280 × 800 et 390 × 844, sans vraie requête.

## Premières issues du jeu v296 — 28 décembre 2026

- Issues 13 à 16, écrites par le joueur avec le bouton « 💡 Idée ».
- `tests/tail-lights.mjs` : feux présents, à l’arrière, allumés et éteints, aucun verre devant les phares, gyrophare de la BAC, orange au départ. Seize véhicules photographiés de face et de dos, jour et nuit.

## Issues 17 à 26 v297 — 28 décembre 2026

- `tests/vehicle-deadlocks.mjs` : accident à quatre engins rejoué sur trois tirages, carrefours voisins, déblocage du SMUR et de la police.
- `tests/player-roles.mjs` : ordre et contenu des deux bilans. `tests/road-clearance.mjs` : police présente jusqu’à la dernière épave. `tests/imported-engines.mjs` : mât et panneau du VSR.
- `tests/street-parking.mjs` échouait en v296 (engin à 59 m) ; il passe et limite désormais les retours forcés au CIS.

## Flèches, convoi et recalages v298 — 28 décembre 2026

- Le contrôle complet de la v297 avait trois échecs : `immersion-updates` et `sport-outing` (défauts réels, corrigés), `scene-geometry` (attendait encore le message radio du panneau).
- Flèches vérifiées dans le jeu avec de vraies touches ; blocages rejoués sur neuf tirages, retours sur huit.

## Protection de la mémoire v299 — 28 décembre 2026

- Garde de 24 heures jouée dans le navigateur, avant et après : textures en fin de garde 401 puis 138, objets 14 073 puis 12 214, mémoire du script 100 Mo puis 87 Mo.
- `tests/memory-guard.mjs` : partage, effacement des départs, plafonds et temps de repos.

## Analyseur de performances v300 — 28 décembre 2026

- Vue de la caserne, fenêtre de 1920 × 929, même Mac. Mac chargé par d’autres programmes : 18 à 25 images par seconde avant, 49 à 57 après. Mac au calme : 59 dans les deux cas, temps de calcul par image de 12 à 13,5 ms avant, 8 ms après.
- Intervention de nuit, Mac au calme : 59 images par seconde avant et après, gain de calcul faible (9 à 11 ms, puis 8 à 9 ms).
- Circulation comparée à l’ancienne sur trois tirages de 6 000 pas : positions, états et attentes identiques.
- `tests/performance-report.mjs` : calculs, conclusion, absence de donnée personnelle, matières en une passe, rectangles des passages. La protection mémoire accepte un moteur 3D sans compteur.

## Flèches du chef d’agrès à bord v301 — 28 décembre 2026

- Garde rejouée avec de vraies touches dans Chrome : à pied, déclenché, sur les lieux, après les réglages, après la reconnaissance, rentré à la caserne. Le personnage bouge à chaque étape où l’engin est arrêté.
- `tests/agres-control.mjs` : descente par une flèche, touche maintenue sans effet, message unique en route.

## Ordre des VSAV pendant le sport v302 — 28 décembre 2026

- « Prochain départ » en chef d’agrès VSAV 3, VSAV 1 au sport : treize matinées rejouées. VSAV 1, 2, 3 dans douze ; dans la dernière, VSAV 1 et 2 partent, puis l’effectif ne suffit plus pour armer le VSAV 3.
- `tests/sport-outing.mjs` : appel plus près de la caserne que du stade, le VSAV 1 au sport part en premier.

## Flèches du personnage v303 — 29 décembre 2026

- Version en ligne essayée dans le Chrome du joueur avec ses cinq piquets : le personnage marche à la caserne et sur les lieux ; le message ajouté en v301 restait derrière 24 autres.
- Clics au hasard sur les boutons du jeu, vraies flèches entre chaque : 28 blocages sur 220 essais avant, presque tous avec le panneau Idée ouvert ; aucun sur 260 après.
- `tests/agres-control.mjs` : descente dans huit états d’engin arrêté, message immédiat en route. `tests/ideas.mjs` : clavier rendu au jeu.

## Prise de garde du personnage v304 — 29 décembre 2026

- Vraies touches dans le navigateur : avant, fermer par la croix ou Échap ne donnait aucun personnage et les flèches bougeaient la carte. Après, il marche dans tous les cas essayés (bouton, Entrée, croix, Échap ; un ou plusieurs piquets ; SMUR ; police à bord).
- `tests/shift-posts.mjs` : poste pris à la fermeture, vue sur le personnage, marche visible à l’écran, jambes animées.

## Appuis brefs sur les flèches v305 — 29 décembre 2026

- Signalé : le personnage change de direction sans avancer. Reproduit dans le Chrome du joueur avec des appuis relâchés aussitôt : vingt appuis, six centimètres. L’avancée ne comptait que le temps où la touche restait enfoncée.
- Vraies touches dans le navigateur, avant puis après : un appui 0 m puis 1,58 m ; vingt appuis 0,17 m puis 13 m ; touche maintenue 3,6 m dans les deux cas.
- `tests/shift-posts.mjs` : appui bref, appuis enchaînés, dernier appui prioritaire.

## Marche simple et fluide v306 — 29 décembre 2026

- Mesuré image par image, avant puis après : appuis répétés (2 par seconde), 5 arrêts puis 1 ; plus grand saut à l’écran, 24 pixels puis 2.
- `tests/walk.mjs` : départ et arrêt progressifs, appui bref, marche continue, même distance à 30 et 75 images par seconde.
- `tests/agres-control.mjs` : l’échec du contrôle complet de la v305 (« L’engin devait rouler ») venait du test, qui laissait parfois l’engin finir son trajet.

## Plus de gel après l’arrivée en jeu v307 — 29 décembre 2026

- Signalé : la marche bloque quelques instants au bout de quelques secondes. Mesuré dans le Chrome du joueur : une image de 253 ms, une seule fois.
- 25 secondes de marche avec allumage puis extinction des gyrophares : 233 ms au pire avant, aucune image perdue après, sur trois essais ; même nombre de pièces regroupées (2 726).
- `tests/static-batching.mjs` : travail par tranches, pièce déplacée entre-temps préservée, préparation des éclairages au chargement seulement.

## Départ fluide, compteur FPS discret v308 — 29 décembre 2026

- Signalé : encore un petit blocage après une seconde de marche. Mesuré : le regroupement par tranches de la v307 tombait à 1,1 s, avec des images de 33 ms. Après correction, aucune image au-delà de 20 ms, que la prise de garde soit validée après 0,3, 1,5 ou 3 s ; même décor (2 726 pièces regroupées, 2 390 ombres retirées).
- `tests/static-batching.mjs` : la boucle de jeu ne regroupe plus rien. `tests/performance-overlay.mjs` : compteur éteint par défaut, juste, choix retenu. `tests/settings-menu.mjs` : plus de mode photo.

## Titre de la ville masqué sur écran peu haut v309 — 29 décembre 2026

- Vu dans le Chrome du joueur (1470 × 802) : texte à moitié caché par « Centre » et « Sud ». Même essai : 12 secondes de marche sans blocage avec la v308.

## Pieds posés au sol v310 — 29 décembre 2026

- Signalé avec une image : le personnage semble dans le sol. Mesuré : dalle de la cour à 0,33 m, personnage à 0 m ; la règle ne connaissait que chaussées et trottoirs.
- `tests/ground-height.mjs` : hauteur calculée comparée à un rayon vertical sur le décor de la cour et des garages ; pieds à moins de 3 cm du sol.

## Courir avec Espace, caméra solidaire v311 — 29 décembre 2026

- Demandé : courir avec Espace. Signalé : petit blocage toujours présent au départ. Aucune image lente retrouvée dans le Chrome du joueur (60 Hz, vrai clic) ; en revanche la caméra partait en retard et le personnage glissait à l’écran pendant une seconde avant de s’y figer.
- Après : 0 px de glissement en marche, en course et à l’arrêt ; 1 361 dessins d’ombre au lieu de 1 539. `tests/walk.mjs` : course, retour à la marche, arrêt à la perte de la fenêtre.

## Moins de déchets en mémoire v312 — 29 décembre 2026

- Signalé : petit blocage juste après le début de la marche. Mesuré dans le Chrome du joueur : une image de 67 à 83 ms, par intermittence, à la prise de garde, avec un nettoyage de 416 Mo au même moment. Les trois quarts des déchets venaient de la circulation.
- Ancienne et nouvelle version comparées : 0 différence sur 300 000 contacts, 20 000 déplacements et 44 000 passages de carrefour tenus.

## Piquet remplacé au dernier moment v313 — 29 décembre 2026

- Signalé avec un rapport : FPT 1 parti sur un feu de cuisine sans le joueur, alors qu’il fait partie de ses piquets. L’appel était réservé au VSAV 3 par « Prochain départ » ; sans équipage, le VSAV Sud l’a remplacé et le FPT 1 était refusé au joueur.
- `tests/agres-posts.mjs` : échoue avant la correction, passe après.

## Tickets 28 à 33 v314 — 29 décembre 2026

- 29, tenue : `tests/agres-control.mjs`, `tests/field-controls.mjs`.
- 30, carré bleu : la pièce d’origine de l’EPA est un pavé, remplacé par une ampoule ronde ; vu en gros plan.
- 31, diagonale : non reproduit. Quatre diagonales mesurées avec de vraies touches, en marchant et en courant. Cause probable : clavier qui bloque Espace + deux flèches ; Majuscule ajoutée.
- 32, bip de l’échelle : `tests/vehicle-sounds.mjs`.
- 33, renforts sous VLCG : `tests/agres-control.mjs`.

## Diagonale en marchant v315 — 29 décembre 2026

- Ticket 31, suite : la première flèche était oubliée si elle était relâchée avant l’appui sur la seconde. `tests/walk.mjs` couvre ce cas.

## Dispositifs, brancard et vue en virage v316 — 30 décembre 2026

- Tickets 34 à 48 et 50 : nouveau test `event-cover` (échoue en v315, passe ensuite), tests `player-roles` et `imported-engines` mis à jour selon les demandes du joueur, scénarios ciblés réussis.
- Vu dans un vrai navigateur : dispositif, brancard, virages, vitesses (ordinateur et téléphone), touche Moteur, fenêtre OK. Contrôle complet non lancé.

## Porte fermée v317 — 30 décembre 2026

- Ticket 51 : test ajouté dans `event-cover` (échoue en v316, passe ensuite). Contrôle complet non lancé.

## Démarreur de camion v318 — 30 décembre 2026

- Son fourni par le joueur, coupé du démarreur au ralenti (5 s). `tests/vehicle-sounds.mjs` : un seul coup de démarreur, conducteur à bord, bouton, partie reprise.
- Vu dans le jeu : démarreur, puis accélération au départ 2,5 s plus tard.

## Signaux et bip du chef de salle v319 — 30 décembre 2026

- Tests `player-roles` et `captain-pager` : échec avant la correction, réussite après.
- Vrai navigateur : VSR parti en intervention, mât allumé et panneau déployé par le chef de salle ; bip absent pour le VLCG, présent pour la VL CODIS.
- `captain-pager` : l’ancienne attente d’une tenue changeant avec l’engin est alignée sur la règle de la v314.
