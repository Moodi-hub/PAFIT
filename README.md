# SaveEats

Application mobile qui réunit **la livraison de repas** (à la Uber Eats) et **le
sauvetage de paniers anti-gaspi** (à la Too Good To Go) dans un seul produit :
un compte, une carte, un historique de commandes — deux façons de manger.

La charte reprend le logo fourni : vert dominant, jaune du sac / du mot
« Eats », blanc.

## Le socle de design

La direction est celle d'une application iOS native : matière, mouvement et
retour physique priment sur la densité d'information. Tout est concentré dans
`src/index.css` (jetons) et `src/components/motion/` (primitives), de sorte que
les écrans se contentent de les assembler.

**Typographie.** Pile système, qui résout vers SF Pro sur iPhone et Mac sans
télécharger un octet. Échelle iOS complète (`text-large`, `title1`…`micro`),
avec interlignes et approches appariés à chaque niveau.

**Matériaux.** Un « verre » à trois ingrédients — teinte translucide, flou
saturé, liseré spéculaire — décliné en `glass`, `glass-strong` et `specular`.
Réservé à ce qui surplombe du contenu : barre d'onglets, barres de navigation,
boutons flottants. Les feuilles modales, elles, sont opaques : la lisibilité
prime.

**Mouvement.** Un mouvement paraît mécanique quand tout partage la même courbe,
la même durée et le même départ. Le système est donc construit sur trois
écarts délibérés.

*Des courbes par rôle.* Ce qui doit avoir de la matière suit un ressort amorti
réel (masse, raideur, amortissement) échantillonné en `linear()` CSS :
`--ease-press` pour le relâchement d'un appui, `--ease-entrance` pour une
arrivée, `--ease-bouncy` pour une apparition marquée, `--ease-sheet` pour une
feuille. Ce qui doit rester sobre suit des béziers : `--ease-out` décélère,
`--ease-exit` accélère, `--ease-glide` lisse les valeurs continues — position
d'un livreur, barre de progression — qui, en `linear`, se lisent comme un
sprite qui coulisse.

*Des durées inégales.* Ce qui arrive prend son temps, ce qui part s'efface plus
vite (`--duration-screen-in` 460 ms contre `--duration-sheet-out` 260 ms), et
les micro-retours sont presque instantanés (180 ms).

*Des départs décalés.* À l'intérieur d'une animation, l'opacité se règle dans
la première moitié pendant que la géométrie continue. À l'intérieur d'une
carte, la vignette arrive, puis le texte, puis l'emoji et la remise. Entre
cartes, les retards se resserrent géométriquement (`lib/motion.ts`) au lieu de
suivre un métronome : 0, 58, 100, 130, 152 ms.

**Haptique.** `src/lib/haptics.ts` expose `impact`, `selection` et `notify`.
Sur Android, des motifs distincts via l'API Vibration. Sur Safari iOS, qui ne
l'expose pas, un interrupteur caché déclenche le tap système — toutes les
intensités rendent alors le même retour, approximation assumée. Ailleurs, les
appels sont ignorés sans erreur.

**Thèmes.** Clair et sombre, définis par jetons sémantiques. Le sélecteur de
l'hôte (`data-theme`) l'emporte sur la préférence système dans les deux sens.

Le reste — contenus, logo, libellés, barèmes — est appelé à bouger : il est
tenu à l'écart du socle, dans `src/data/` et les écrans.

## Les deux univers

Un sélecteur en haut de l'accueil bascule entre les deux fils, et chacun
renvoie vers l'autre là où c'est utile (encart anti-gaspi dans le fil
livraison, articles invendus dans les menus, résultats croisés en recherche).

### Livraison

- fil de restaurants avec catégories, promotions, notes, délais et frais ;
- fiche restaurant : menu par rubriques, articles populaires, invendus remisés ;
- personnalisation d'un article : options obligatoires, suppléments plafonnés,
  quantité, note pour le restaurant ;
- panier mono-restaurant, minimum de commande, frais de service ;
- validation : adresse, pourboire, moyen de paiement, récapitulatif ;
- suivi en temps réel : carte animée, livreur, étapes, heure d'arrivée.

### Anti-gaspi

- paniers surprise à prix cassé, avec valeur d'origine, remise et stock restant ;
- créneaux de retrait, badges « à retirer maintenant » et « dernière chance » ;
- fiche panier : contenu possible, impact estimé, adresse et carte ;
- réservation immédiate avec code de retrait à présenter en boutique ;
- suivi de la réservation : récupération, annulation, remise en stock ;
- page « Mon impact » : paniers sauvés, CO₂ évité, économies, équivalences.

### Commun aux deux

Recherche unifiée, carte des commerces autour de soi, favoris, adresses,
historique de commandes, profil. L'état est conservé localement, donc les
commandes et l'impact survivent à un rechargement.

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
```

| Script | Effet |
| --- | --- |
| `npm run dev` | serveur de développement |
| `npm run build` | build de production dans `dist/` |
| `npm run preview` | sert le build de production |
| `npm run lint` | vérification TypeScript |
| `npm run build:single` | bundle **auto-portant** dans `dist-single/index.html` |
| `npm run build:artifact` | page prête à publier dans `dist-artifact/saveeats.html` |

### Version à ouvrir depuis un téléphone

`npm run build:single` produit un **unique fichier HTML** (~380 Ko) qui
embarque tout : JavaScript, styles, visuels. Aucune requête réseau, aucun
serveur — il s'ouvre depuis un partage de fichiers, une pièce jointe ou
n'importe quel hébergement statique. Le routage se fait par hash (`#/panier`),
il n'y a donc pas de réécriture d'URL à configurer.

`npm run build:artifact` en dérive une variante sans squelette `html/head/body`,
destinée à un hôte qui fournit déjà la page.

## Choix techniques

- **React 19 + TypeScript + Vite**, **Tailwind CSS v4** (thème dans
  `src/index.css`), **React Router** (routage par hash), **Zustand** persisté
  dans `localStorage`.
- **Aucune bibliothèque d'animation** : les ressorts sont des courbes CSS, et
  les transitions d'écran un empilement de calques maison qui conserve la
  position de lecture de chaque écran au retour arrière.
- **Aucune ressource distante** : pas de police hébergée, pas de tuiles de
  carte, pas d'images. Les vignettes sont des dégradés de marque + emoji, la
  carte est un SVG maison. L'app fonctionne donc hors ligne et sans clé d'API.
- Les montants sont stockés en **centimes entiers** ; le formatage (`fr-FR`)
  est centralisé dans `src/lib/format.ts`.
- Le suivi de livraison est joué **en accéléré** (la fourchette annoncée en
  minutes se déroule en autant de dizaines de secondes) pour rendre la
  démonstration observable.

## Organisation

```
src/
  index.css     jetons : couleurs, typographie, matériaux, ressorts
  components/
    motion/     primitives d'interaction (appui, feuille, transitions)
    layout/     shell, barre d'onglets, barres de navigation
    ui/         boutons, badges, pas-à-pas, vignettes
    delivery/ rescue/ map/ orders/   composants métier
  pages/        un écran par route
  data/         catalogue restaurants et paniers surprise
  store/        état global (panier, commandes, favoris, impact)
  hooks/        défilement d'écran, horloge, appui
  lib/          haptique, formatage, dates, utilitaires
```

## Portée

C'est une **maquette produit fonctionnelle**, pas un service en production :
les données sont locales, le paiement est simulé, et le code de retrait est un
visuel de démonstration — pas un QR code lisible par un scanner. Il n'y a ni
back-end, ni compte utilisateur, ni géolocalisation réelle.
