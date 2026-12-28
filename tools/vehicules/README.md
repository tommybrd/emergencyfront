# Convertisseur de véhicules : règles

1. **Pas d'intérieur de cabine.** Sièges, volant, tableau de bord, doublures de portes et mécanique ne sont pas gardés. Les vitres sont opaques et sombres (`glazing()` dans `dist/vehicle-models.js`).
2. **On ne garde que ce qui se voit du dehors.** `alleger.mjs` regarde le modèle sous 321 angles et retire les triangles toujours cachés. `exporter.mjs` et le convertisseur de mods l'appellent d'office. À la main : `node tools/vehicules/alleger.mjs <modele.js>`.
3. **Les pièces mobiles ne cachent rien** : portes, brancard, échelle, nacelle, dévidoirs, béquilles. Ce qu'elles découvrent en bougeant, comme la cellule arrière des VSAV et des AR, reste donc modélisé.
4. **Repère de poids** : 25 000 triangles par véhicule, 40 000 au plus pour un engin à échelle ou très équipé. `tests/vehicle-weight.mjs` bloque au-delà.
5. **Fidèle au modèle** : aucun feu ajouté, sauf deux petits feux de calandre quand il n'y en a pas.
6. **Lumières** : un véhicule n'ajoute jamais de lampe qui échappe à `dist/light-budget.js`. Changer le nombre de lampes actives fige l'image.
7. **Contrôle** : comparer avant et après sous des angles différents de ceux du calcul ; l'écart doit rester invisible.
8. **Optiques dégagées.** `feux-rouges.mjs` retire le verre posé devant les phares, clignotants et feux arrière (il serait opaque comme les vitres) et isole les feux rouges dans `rougeGauche` et `rougeDroit`, allumés avec les phares. Chaque nouveau modèle a sa ligne dans `FEUX` : la teinte de ses verres rouges. À la main : `node tools/vehicules/feux-rouges.mjs <modele.js> <modele-avant-allegement.js>`.
