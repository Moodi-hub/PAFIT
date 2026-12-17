# Second Brain — Direction artistique v4 « Mégapole »

Statut : proposition, à valider par Moodi avant toute ligne de code.

## L'idée en une phrase
Une seule mégapole dense posée sur une baie vallonnée, à l'heure dorée qui vire au corail :
MOODI au centre, sept arrondissements collés autour, chacun reconnaissable à sa silhouette.

## Principes (ce qui décide de tout)
1. **Densité avant étendue.** Chaque vue montre de la ville jusqu'à l'horizon. Aucun grand terrain vide :
   la grandeur vient des couches (premier plan, quartier, skyline, montagnes), pas de la distance.
2. **Une silhouette par arrondissement**, lisible à 2 km :
   - MOODI : gratte-ciel de verre et de pierre, une tour iconique unique (modèle sur mesure).
   - Forge : briques, grues, toits en dents de scie, cheminées, docks sur la rivière.
   - Hearth : maisons basses chaudes, jardins, rues arborées.
   - Atelier : façades colorées, verrières, toits-terrasses, ateliers d'artistes.
   - Temple : blanc et vert, colonnades, bassins, jardins en terrasses.
   - Library : pierre monumentale, dômes, une grande bibliothèque-phare.
   - Clock : plan rayonnant autour d'une tour-horloge.
   - Roots : pierre ancienne, toits en terre cuite, ruelles méditerranéennes (Tyr, Bruxelles).
3. **Du relief.** La ville suit des collines et une baie. Une rivière coupe la ville et passe sous des ponts.
   Les arrondissements se répartissent entre les hauteurs et le bord de l'eau, ce qui crée de la profondeur.
4. **Une seule lumière.** Soleil bas, souvent à contre-jour. Ciel corail. Fenêtres chaudes nettes, quelques néons.
   Les ombres sont mauves, jamais grises.
5. **Le graphisme BD avec retenue.** Encre sur les silhouettes, trame seulement dans les ombres,
   léger décalage de couleur au loin. Il doit souligner le dessin, pas le salir.
6. **De vrais modèles, un seul style.** Des kits 3D professionnels libres de droits (Kenney),
   repeints dans notre palette et passés au même shader. Plus de fenêtres calculées qui scintillent.
7. **Chaque bâtiment important a un sens.** Les pièces sont des bâtiments distincts, éclairés et nommés.
   Le reste est le tissu de la ville, plus discret.
8. **L'interface reste SaveEats** : vert profond, crème, orange, Readex Pro, arcades, cadenas.
   Discrète, le monde reste la vedette.

## Palette
| Rôle | Couleur |
|---|---|
| Ciel haut | #e8907f |
| Nuages | #d9504a |
| Horizon | #f6c08a |
| Ombres | #6a4a6e |
| Fenêtres | #ffb35c |
| Néon rose / menthe | #ff6ad5 / #7dffb0 |
| UI : vert profond / crème / orange | #14271b / #f1f5ee / #e8a367 |

## Ce qu'on refuse
Les pelouses vides. Les boîtes toutes pareilles. Les textures qui scintillent. Les étiquettes partout.
Les changements de style d'une version à l'autre sans image cible validée.

## Plan de la ville (vue de dessus, schéma)
```
        montagnes ........................................
          Roots      Library      Clock
             \          |          /
   Hearth ---- MOODI (centre, tours) ---- Atelier
             /    ~~~~ rivière ~~~~   \
          Forge (docks)          Temple (terrasses)
        ~~~~~~~~~~~~~~~~ baie / mer (soleil couchant) ~~~~~~~~~
```

## Outils
- Moteur : Three.js 0.187 (dernière version), avec la chaîne d'effets BD existante.
- Modèles : kits Kenney City (commercial, suburban, industrial), libres de droits (licence CC0, à confirmer
  sur le fichier de licence au téléchargement), repeints dans la palette.
- Tour iconique de MOODI : générée sur mesure (Meshy ou Higgsfield) si le budget est validé, sinon modélisée.
- Image cible : générée (Higgsfield) pour valider la direction avant de construire.

## Étapes
1. Valider ce document.
2. Image cible : 4 propositions de la vue MOODI au coucher du soleil. Moodi en choisit une.
3. Prototype d'un seul arrondissement (MOODI) au niveau de l'image cible.
4. Les sept arrondissements, puis on rebranche les données, Today, Ask et le journal (inchangés).
