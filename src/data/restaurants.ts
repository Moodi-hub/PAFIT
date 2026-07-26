import type { OptionGroup, Restaurant } from '@/types';

/* Groupes d'options réutilisés d'un menu à l'autre. ------------------ */

const sizeGroup = (deltas: [number, number, number]): OptionGroup => ({
  id: 'size',
  name: 'Taille',
  required: true,
  min: 1,
  max: 1,
  choices: [
    { id: 'size-s', name: 'Petite', priceDeltaCents: deltas[0] },
    { id: 'size-m', name: 'Moyenne', priceDeltaCents: deltas[1] },
    { id: 'size-l', name: 'Grande', priceDeltaCents: deltas[2] },
  ],
});

const drinkGroup: OptionGroup = {
  id: 'drink',
  name: 'Boisson',
  required: true,
  min: 1,
  max: 1,
  choices: [
    { id: 'drink-water', name: 'Eau plate 50 cl', priceDeltaCents: 0 },
    { id: 'drink-cola', name: 'Cola 33 cl', priceDeltaCents: 50 },
    { id: 'drink-lemon', name: 'Limonade artisanale', priceDeltaCents: 120 },
    { id: 'drink-none', name: 'Sans boisson', priceDeltaCents: -100 },
  ],
};

const extrasGroup = (choices: OptionGroup['choices']): OptionGroup => ({
  id: 'extras',
  name: 'Suppléments',
  required: false,
  min: 0,
  max: 4,
  choices,
});

const sauceGroup: OptionGroup = {
  id: 'sauce',
  name: 'Sauces',
  required: false,
  min: 0,
  max: 2,
  choices: [
    { id: 'sauce-algerienne', name: 'Algérienne', priceDeltaCents: 0 },
    { id: 'sauce-bbq', name: 'Barbecue', priceDeltaCents: 0 },
    { id: 'sauce-samurai', name: 'Samouraï', priceDeltaCents: 0 },
    { id: 'sauce-truffe', name: 'Mayo truffe', priceDeltaCents: 90 },
  ],
};

/* ------------------------------------------------------------------ */

export const RESTAURANTS: Restaurant[] = [
  {
    id: 'r-brasero',
    name: 'Brasero Burger',
    emoji: '🍔',
    gradient: 'from-orange-400 to-red-500',
    cuisines: ['Burgers', 'Américain'],
    categoryIds: ['burger'],
    rating: 4.7,
    reviewCount: 2841,
    priceLevel: 2,
    distanceKm: 1.2,
    etaMinMinutes: 20,
    etaMaxMinutes: 30,
    deliveryFeeCents: 0,
    minOrderCents: 1200,
    address: '14 rue des Halles, Lyon 1er',
    mapX: 34,
    mapY: 28,
    promo: 'Livraison offerte dès 15 €',
    badges: ['Top vendeur', 'Emballages recyclés'],
    openUntil: '23:30',
    menu: [
      {
        id: 'r-brasero-pop',
        name: 'Les incontournables',
        items: [
          {
            id: 'i-brasero-signature',
            name: 'Le Brasero Signature',
            description:
              'Bœuf charolais 180 g, cheddar affiné 18 mois, oignons confits, sauce maison.',
            priceCents: 1290,
            emoji: '🍔',
            popular: true,
            optionGroups: [
              {
                id: 'cook',
                name: 'Cuisson',
                required: true,
                min: 1,
                max: 1,
                choices: [
                  { id: 'cook-saignant', name: 'Saignant', priceDeltaCents: 0 },
                  { id: 'cook-apoint', name: 'À point', priceDeltaCents: 0 },
                  { id: 'cook-bien', name: 'Bien cuit', priceDeltaCents: 0 },
                ],
              },
              extrasGroup([
                { id: 'ex-bacon', name: 'Bacon fumé', priceDeltaCents: 150 },
                { id: 'ex-cheddar', name: 'Double cheddar', priceDeltaCents: 120 },
                { id: 'ex-egg', name: 'Œuf au plat', priceDeltaCents: 100 },
                { id: 'ex-avocado', name: 'Avocat', priceDeltaCents: 180 },
              ]),
              sauceGroup,
            ],
          },
          {
            id: 'i-brasero-chicken',
            name: 'Crispy Chicken',
            description:
              'Poulet fermier pané maison, coleslaw croquant, pickles, sauce ranch.',
            priceCents: 1190,
            emoji: '🍗',
            popular: true,
            optionGroups: [sauceGroup],
          },
          {
            id: 'i-brasero-veggie',
            name: 'Veggie Halloumi',
            description: 'Halloumi grillé, aubergine fumée, roquette, houmous citron.',
            priceCents: 1150,
            emoji: '🧆',
            optionGroups: [sauceGroup],
          },
        ],
      },
      {
        id: 'r-brasero-sides',
        name: 'Accompagnements',
        items: [
          {
            id: 'i-brasero-fries',
            name: 'Frites fraîches',
            description: 'Pommes de terre de Corrèze, double cuisson, fleur de sel.',
            priceCents: 390,
            emoji: '🍟',
            optionGroups: [sizeGroup([0, 120, 220])],
          },
          {
            id: 'i-brasero-onion',
            name: 'Onion rings',
            description: 'Six anneaux d’oignon panés, sauce cheddar.',
            priceCents: 450,
            emoji: '🧅',
            optionGroups: [],
          },
        ],
      },
      {
        id: 'r-brasero-antigaspi',
        name: 'Invendus du soir · -50 %',
        items: [
          {
            id: 'i-brasero-rescue',
            name: 'Duo burger de la veille',
            description:
              'Deux burgers préparés aujourd’hui, à consommer dans la journée. Quantité limitée.',
            priceCents: 990,
            emoji: '♻️',
            rescued: true,
            optionGroups: [],
          },
        ],
      },
    ],
  },
  {
    id: 'r-forno',
    name: 'Forno Napoli',
    emoji: '🍕',
    gradient: 'from-red-400 to-amber-500',
    cuisines: ['Pizza', 'Italien'],
    categoryIds: ['pizza'],
    rating: 4.8,
    reviewCount: 1936,
    priceLevel: 2,
    distanceKm: 0.8,
    etaMinMinutes: 15,
    etaMaxMinutes: 25,
    deliveryFeeCents: 199,
    minOrderCents: 1000,
    address: '3 place Sathonay, Lyon 1er',
    mapX: 58,
    mapY: 40,
    promo: '2 pizzas achetées, 1 dessert offert',
    badges: ['Four à bois', 'Produits AOP'],
    openUntil: '22:45',
    menu: [
      {
        id: 'r-forno-pizze',
        name: 'Pizze',
        items: [
          {
            id: 'i-forno-margherita',
            name: 'Margherita DOP',
            description: 'San Marzano, fior di latte, basilic frais, huile d’olive.',
            priceCents: 1090,
            emoji: '🍕',
            popular: true,
            optionGroups: [
              sizeGroup([0, 250, 450]),
              extrasGroup([
                { id: 'ex-burrata', name: 'Burrata', priceDeltaCents: 350 },
                { id: 'ex-jambon', name: 'Jambon de Parme', priceDeltaCents: 320 },
                { id: 'ex-roquette', name: 'Roquette', priceDeltaCents: 100 },
              ]),
            ],
          },
          {
            id: 'i-forno-diavola',
            name: 'Diavola',
            description: 'Nduja calabraise, mozzarella, miel de châtaignier.',
            priceCents: 1350,
            emoji: '🌶️',
            popular: true,
            optionGroups: [sizeGroup([0, 250, 450])],
          },
          {
            id: 'i-forno-tartufo',
            name: 'Tartufo',
            description: 'Crème de truffe, champignons, scamorza fumée, thym.',
            priceCents: 1590,
            emoji: '🍄',
            optionGroups: [sizeGroup([0, 250, 450])],
          },
        ],
      },
      {
        id: 'r-forno-dolci',
        name: 'Dolci',
        items: [
          {
            id: 'i-forno-tiramisu',
            name: 'Tiramisu maison',
            description: 'Mascarpone, café ristretto, cacao amer.',
            priceCents: 550,
            emoji: '🍮',
            optionGroups: [],
          },
        ],
      },
    ],
  },
  {
    id: 'r-sakura',
    name: 'Sakura Sushi',
    emoji: '🍣',
    gradient: 'from-rose-400 to-pink-600',
    cuisines: ['Sushi', 'Japonais'],
    categoryIds: ['sushi', 'asian'],
    rating: 4.6,
    reviewCount: 1204,
    priceLevel: 3,
    distanceKm: 2.4,
    etaMinMinutes: 30,
    etaMaxMinutes: 45,
    deliveryFeeCents: 290,
    minOrderCents: 1800,
    address: '27 cours Vitton, Lyon 6e',
    mapX: 72,
    mapY: 18,
    badges: ['Poisson frais du jour'],
    openUntil: '22:00',
    menu: [
      {
        id: 'r-sakura-box',
        name: 'Box à partager',
        items: [
          {
            id: 'i-sakura-box24',
            name: 'Box Sakura · 24 pièces',
            description:
              'California saumon-avocat, maki concombre, sushi thon, spring roll.',
            priceCents: 2490,
            emoji: '🍱',
            popular: true,
            optionGroups: [
              {
                id: 'ginger',
                name: 'Accompagnements',
                required: false,
                min: 0,
                max: 3,
                choices: [
                  { id: 'g-wasabi', name: 'Wasabi supplémentaire', priceDeltaCents: 0 },
                  { id: 'g-ginger', name: 'Gingembre mariné', priceDeltaCents: 0 },
                  { id: 'g-soy', name: 'Sauce soja sucrée', priceDeltaCents: 60 },
                ],
              },
            ],
          },
          {
            id: 'i-sakura-chirashi',
            name: 'Chirashi saumon',
            description: 'Riz vinaigré, saumon Label Rouge, édamame, sésame torréfié.',
            priceCents: 1690,
            emoji: '🍚',
            optionGroups: [],
          },
        ],
      },
      {
        id: 'r-sakura-hot',
        name: 'Plats chauds',
        items: [
          {
            id: 'i-sakura-ramen',
            name: 'Ramen tonkotsu',
            description: 'Bouillon 12 h, porc chashu, œuf mollet, nori.',
            priceCents: 1490,
            emoji: '🍜',
            optionGroups: [
              extrasGroup([
                { id: 'ex-egg2', name: 'Œuf mollet supplémentaire', priceDeltaCents: 150 },
                { id: 'ex-chashu', name: 'Chashu supplémentaire', priceDeltaCents: 320 },
              ]),
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'r-greenbowl',
    name: 'Green Bowl',
    emoji: '🥗',
    gradient: 'from-lime-400 to-emerald-600',
    cuisines: ['Healthy', 'Bowls'],
    categoryIds: ['healthy'],
    rating: 4.5,
    reviewCount: 876,
    priceLevel: 2,
    distanceKm: 1.6,
    etaMinMinutes: 15,
    etaMaxMinutes: 25,
    deliveryFeeCents: 149,
    minOrderCents: 900,
    address: '8 rue Sainte-Hélène, Lyon 2e',
    mapX: 22,
    mapY: 62,
    promo: '-20 % sur votre première commande',
    badges: ['Bio', 'Zéro déchet'],
    openUntil: '21:00',
    menu: [
      {
        id: 'r-green-bowls',
        name: 'Bowls signature',
        items: [
          {
            id: 'i-green-poke',
            name: 'Poké saumon mangue',
            description: 'Riz sushi, saumon mariné, mangue, edamame, sauce ponzu.',
            priceCents: 1390,
            emoji: '🥣',
            popular: true,
            optionGroups: [
              {
                id: 'base',
                name: 'Base',
                required: true,
                min: 1,
                max: 1,
                choices: [
                  { id: 'base-rice', name: 'Riz sushi', priceDeltaCents: 0 },
                  { id: 'base-quinoa', name: 'Quinoa', priceDeltaCents: 80 },
                  { id: 'base-salad', name: 'Jeunes pousses', priceDeltaCents: 0 },
                ],
              },
              extrasGroup([
                { id: 'ex-avo', name: 'Avocat', priceDeltaCents: 180 },
                { id: 'ex-feta', name: 'Feta', priceDeltaCents: 140 },
                { id: 'ex-seeds', name: 'Graines torréfiées', priceDeltaCents: 90 },
              ]),
            ],
          },
          {
            id: 'i-green-falafel',
            name: 'Bowl falafel',
            description: 'Falafels maison, houmous, chou rouge, tahini citronné.',
            priceCents: 1250,
            emoji: '🧆',
            optionGroups: [],
          },
        ],
      },
      {
        id: 'r-green-jus',
        name: 'Jus pressés',
        items: [
          {
            id: 'i-green-detox',
            name: 'Jus détox',
            description: 'Pomme, concombre, épinard, citron vert, gingembre.',
            priceCents: 590,
            emoji: '🥤',
            optionGroups: [sizeGroup([0, 100, 190])],
          },
        ],
      },
    ],
  },
  {
    id: 'r-marrakech',
    name: 'Marrakech Express',
    emoji: '🥙',
    gradient: 'from-amber-400 to-orange-600',
    cuisines: ['Oriental', 'Tajines'],
    categoryIds: ['oriental'],
    rating: 4.4,
    reviewCount: 654,
    priceLevel: 1,
    distanceKm: 3.1,
    etaMinMinutes: 25,
    etaMaxMinutes: 40,
    deliveryFeeCents: 250,
    minOrderCents: 1000,
    address: '61 avenue Berthelot, Lyon 7e',
    mapX: 46,
    mapY: 78,
    badges: ['Halal'],
    openUntil: '23:00',
    menu: [
      {
        id: 'r-marrakech-plats',
        name: 'Plats',
        items: [
          {
            id: 'i-marrakech-tajine',
            name: 'Tajine poulet citron confit',
            description: 'Mijoté 3 h, olives violettes, semoule fine, coriandre.',
            priceCents: 1290,
            emoji: '🍲',
            popular: true,
            optionGroups: [drinkGroup],
          },
          {
            id: 'i-marrakech-couscous',
            name: 'Couscous royal',
            description: 'Merguez, agneau, poulet, légumes de saison, bouillon safrané.',
            priceCents: 1690,
            emoji: '🍛',
            optionGroups: [drinkGroup],
          },
        ],
      },
      {
        id: 'r-marrakech-sucre',
        name: 'Douceurs',
        items: [
          {
            id: 'i-marrakech-corne',
            name: 'Cornes de gazelle (x4)',
            description: 'Pâte d’amande, fleur d’oranger.',
            priceCents: 480,
            emoji: '🥮',
            optionGroups: [],
          },
        ],
      },
    ],
  },
  {
    id: 'r-panetiere',
    name: 'La Panetière',
    emoji: '🥐',
    gradient: 'from-yellow-300 to-amber-500',
    cuisines: ['Boulangerie', 'Petit-déjeuner'],
    categoryIds: ['bakery', 'dessert'],
    rating: 4.9,
    reviewCount: 3211,
    priceLevel: 1,
    distanceKm: 0.4,
    etaMinMinutes: 10,
    etaMaxMinutes: 20,
    deliveryFeeCents: 99,
    minOrderCents: 600,
    address: '2 rue du Bœuf, Lyon 5e',
    mapX: 15,
    mapY: 40,
    promo: 'Invendus à -60 % dès 18 h',
    badges: ['Levain naturel', 'Anti-gaspi'],
    openUntil: '19:30',
    menu: [
      {
        id: 'r-pane-viennoiseries',
        name: 'Viennoiseries',
        items: [
          {
            id: 'i-pane-croissant',
            name: 'Croissant pur beurre',
            description: 'Beurre AOP Charentes-Poitou, feuilletage 48 h.',
            priceCents: 130,
            emoji: '🥐',
            popular: true,
            optionGroups: [],
          },
          {
            id: 'i-pane-painchoc',
            name: 'Pain au chocolat',
            description: 'Deux barres de chocolat noir 70 %.',
            priceCents: 150,
            emoji: '🍫',
            optionGroups: [],
          },
        ],
      },
      {
        id: 'r-pane-pains',
        name: 'Pains',
        items: [
          {
            id: 'i-pane-tradition',
            name: 'Baguette tradition',
            description: 'Farine T65, pointage lent, cuisson sur sole.',
            priceCents: 120,
            emoji: '🥖',
            optionGroups: [],
          },
        ],
      },
      {
        id: 'r-pane-antigaspi',
        name: 'Fin de journée · anti-gaspi',
        items: [
          {
            id: 'i-pane-rescue',
            name: 'Sachet surprise viennoiseries',
            description: '5 à 7 viennoiseries du jour, à sauver avant la fermeture.',
            priceCents: 390,
            emoji: '♻️',
            rescued: true,
            optionGroups: [],
          },
        ],
      },
    ],
  },
  {
    id: 'r-wokstreet',
    name: 'Wok Street',
    emoji: '🍜',
    gradient: 'from-teal-400 to-cyan-600',
    cuisines: ['Thaï', 'Asiatique'],
    categoryIds: ['asian'],
    rating: 4.3,
    reviewCount: 512,
    priceLevel: 1,
    distanceKm: 2.0,
    etaMinMinutes: 20,
    etaMaxMinutes: 35,
    deliveryFeeCents: 0,
    minOrderCents: 1400,
    address: '19 rue Paul Bert, Lyon 3e',
    mapX: 82,
    mapY: 58,
    promo: 'Livraison offerte',
    badges: ['Wok minute'],
    openUntil: '22:30',
    menu: [
      {
        id: 'r-wok-woks',
        name: 'Woks',
        items: [
          {
            id: 'i-wok-padthai',
            name: 'Pad Thaï crevettes',
            description: 'Nouilles de riz, tamarin, cacahuètes, citron vert.',
            priceCents: 1250,
            emoji: '🍤',
            popular: true,
            optionGroups: [
              {
                id: 'spice',
                name: 'Niveau de piment',
                required: true,
                min: 1,
                max: 1,
                choices: [
                  { id: 'spice-0', name: 'Doux', priceDeltaCents: 0 },
                  { id: 'spice-1', name: 'Relevé', priceDeltaCents: 0 },
                  { id: 'spice-2', name: 'Thaï 🔥', priceDeltaCents: 0 },
                ],
              },
            ],
          },
          {
            id: 'i-wok-currygreen',
            name: 'Curry vert poulet',
            description: 'Lait de coco, aubergines thaï, basilic sacré, riz jasmin.',
            priceCents: 1190,
            emoji: '🍛',
            optionGroups: [],
          },
        ],
      },
    ],
  },
  {
    id: 'r-primeur',
    name: 'Marché Frais · Épicerie',
    emoji: '🛒',
    gradient: 'from-emerald-400 to-green-700',
    cuisines: ['Courses', 'Primeur'],
    categoryIds: ['grocery', 'healthy'],
    rating: 4.2,
    reviewCount: 389,
    priceLevel: 1,
    distanceKm: 1.1,
    etaMinMinutes: 25,
    etaMaxMinutes: 40,
    deliveryFeeCents: 199,
    minOrderCents: 1500,
    address: '44 rue de Marseille, Lyon 7e',
    mapX: 62,
    mapY: 70,
    badges: ['Circuit court'],
    openUntil: '20:00',
    menu: [
      {
        id: 'r-primeur-frais',
        name: 'Fruits & légumes',
        items: [
          {
            id: 'i-primeur-panier',
            name: 'Panier de saison (3 kg)',
            description: 'Assortiment de fruits et légumes de producteurs régionaux.',
            priceCents: 1490,
            emoji: '🧺',
            popular: true,
            optionGroups: [],
          },
          {
            id: 'i-primeur-moches',
            name: 'Lot « moches mais bons » (2 kg)',
            description: 'Fruits et légumes déclassés pour leur forme, parfaits au goût.',
            priceCents: 590,
            emoji: '🥕',
            rescued: true,
            optionGroups: [],
          },
        ],
      },
      {
        id: 'r-primeur-epicerie',
        name: 'Épicerie',
        items: [
          {
            id: 'i-primeur-oeufs',
            name: 'Œufs plein air (x6)',
            description: 'Poules élevées en plein air, ferme de l’Ain.',
            priceCents: 320,
            emoji: '🥚',
            optionGroups: [],
          },
        ],
      },
    ],
  },
];

export function getRestaurant(id: string): Restaurant | undefined {
  return RESTAURANTS.find((r) => r.id === id);
}

export function getMenuItem(restaurantId: string, itemId: string) {
  const restaurant = getRestaurant(restaurantId);
  if (!restaurant) return undefined;
  for (const section of restaurant.menu) {
    const item = section.items.find((i) => i.id === itemId);
    if (item) return item;
  }
  return undefined;
}
