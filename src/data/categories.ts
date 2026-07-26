import type { Category } from '@/types';

/** Rail de catégories du fil « Livraison ». */
export const CATEGORIES: Category[] = [
  { id: 'burger', label: 'Burgers', emoji: '🍔' },
  { id: 'pizza', label: 'Pizza', emoji: '🍕' },
  { id: 'sushi', label: 'Sushi', emoji: '🍣' },
  { id: 'asian', label: 'Asiatique', emoji: '🍜' },
  { id: 'healthy', label: 'Healthy', emoji: '🥗' },
  { id: 'oriental', label: 'Oriental', emoji: '🥙' },
  { id: 'dessert', label: 'Desserts', emoji: '🍰' },
  { id: 'bakery', label: 'Boulangerie', emoji: '🥐' },
  { id: 'grocery', label: 'Courses', emoji: '🛒' },
];

/** Filtres rapides du fil « Anti-gaspi ». */
export const RESCUE_FILTERS = [
  { id: 'all', label: 'Tout', emoji: '✨' },
  { id: 'now', label: 'À retirer maintenant', emoji: '⏰' },
  { id: 'Boulangerie', label: 'Boulangerie', emoji: '🥖' },
  { id: 'Supermarché', label: 'Supermarché', emoji: '🛒' },
  { id: 'Restaurant', label: 'Restaurant', emoji: '🍽️' },
  { id: 'Primeur', label: 'Primeur', emoji: '🥦' },
  { id: 'Traiteur', label: 'Traiteur', emoji: '🍱' },
  { id: 'Café', label: 'Café', emoji: '☕' },
] as const;
