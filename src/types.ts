/**
 * Modèle de données SaveEats.
 *
 * L'application fusionne deux univers :
 *  - « Livraison »  : catalogue de restaurants, menus, panier, suivi de commande.
 *  - « Anti-gaspi » : paniers surprise à prix cassé, à retirer sur un créneau.
 *
 * Tous les montants sont stockés en centimes (entiers) pour éviter les
 * arrondis flottants ; le formatage est centralisé dans `lib/format.ts`.
 */

export type Mode = 'delivery' | 'rescue';

/* ------------------------------------------------------------------ */
/* Livraison                                                           */
/* ------------------------------------------------------------------ */

export interface OptionChoice {
  id: string;
  name: string;
  priceDeltaCents: number;
}

export interface OptionGroup {
  id: string;
  name: string;
  /** `true` => l'utilisateur doit choisir au moins `min` options. */
  required: boolean;
  min: number;
  max: number;
  choices: OptionChoice[];
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  emoji: string;
  popular?: boolean;
  /** Article issu des invendus du jour : remisé et en quantité limitée. */
  rescued?: boolean;
  optionGroups: OptionGroup[];
}

export interface MenuSection {
  id: string;
  name: string;
  items: MenuItem[];
}

export interface Restaurant {
  id: string;
  name: string;
  emoji: string;
  gradient: string;
  cuisines: string[];
  categoryIds: string[];
  rating: number;
  reviewCount: number;
  priceLevel: 1 | 2 | 3;
  distanceKm: number;
  etaMinMinutes: number;
  etaMaxMinutes: number;
  deliveryFeeCents: number;
  minOrderCents: number;
  address: string;
  /** Position sur la carte stylisée, en pourcentage du viewport (0-100). */
  mapX: number;
  mapY: number;
  promo?: string;
  badges: string[];
  openUntil: string;
  menu: MenuSection[];
}

/* ------------------------------------------------------------------ */
/* Anti-gaspi                                                          */
/* ------------------------------------------------------------------ */

export type StoreKind =
  | 'Boulangerie'
  | 'Supermarché'
  | 'Restaurant'
  | 'Primeur'
  | 'Traiteur'
  | 'Café'
  | 'Sushi'
  | 'Fleuriste';

export interface SurpriseBag {
  id: string;
  storeName: string;
  storeKind: StoreKind;
  title: string;
  description: string;
  emoji: string;
  gradient: string;
  priceCents: number;
  originalValueCents: number;
  quantityLeft: number;
  /** Créneau de retrait, en heures locales sur 24 h (ex. 18.5 = 18 h 30). */
  pickupStartHour: number;
  pickupEndHour: number;
  /** 0 = aujourd'hui, 1 = demain. */
  pickupDayOffset: 0 | 1;
  rating: number;
  ratingCount: number;
  distanceKm: number;
  address: string;
  mapX: number;
  mapY: number;
  /** Exemples de contenu — le panier reste une surprise. */
  contentHints: string[];
  /** Équivalent CO₂ évité, en grammes. */
  co2SavedGrams: number;
  dietTags: string[];
}

/* ------------------------------------------------------------------ */
/* Panier & commandes                                                  */
/* ------------------------------------------------------------------ */

export interface CartLine {
  /** Identifiant de ligne = article + combinaison d'options choisies. */
  lineId: string;
  itemId: string;
  name: string;
  emoji: string;
  unitPriceCents: number;
  quantity: number;
  choiceLabels: string[];
  note?: string;
}

export interface Cart {
  restaurantId: string | null;
  lines: CartLine[];
}

export type DeliveryStatus =
  | 'confirmed'
  | 'preparing'
  | 'picked_up'
  | 'on_the_way'
  | 'delivered';

export type RescueStatus = 'reserved' | 'collected' | 'expired';

export interface DeliveryOrder {
  id: string;
  kind: 'delivery';
  restaurantId: string;
  restaurantName: string;
  emoji: string;
  lines: CartLine[];
  subtotalCents: number;
  deliveryFeeCents: number;
  serviceFeeCents: number;
  tipCents: number;
  totalCents: number;
  address: string;
  /** Horodatage (ms) de création — sert de base au suivi en temps réel. */
  placedAt: number;
  /** Durée totale simulée de la livraison, en ms. */
  etaMs: number;
  courierName: string;
  courierVehicle: 'Vélo' | 'Scooter' | 'À pied';
  status: DeliveryStatus;
}

export interface RescueOrder {
  id: string;
  kind: 'rescue';
  bagId: string;
  storeName: string;
  title: string;
  emoji: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
  savedCents: number;
  co2SavedGrams: number;
  address: string;
  pickupStartHour: number;
  pickupEndHour: number;
  pickupDayOffset: 0 | 1;
  placedAt: number;
  /** Code à présenter en boutique. */
  pickupCode: string;
  status: RescueStatus;
}

export type Order = DeliveryOrder | RescueOrder;

/* ------------------------------------------------------------------ */
/* Divers                                                              */
/* ------------------------------------------------------------------ */

export interface Category {
  id: string;
  label: string;
  emoji: string;
}

export interface Address {
  id: string;
  label: string;
  line: string;
  details?: string;
}
