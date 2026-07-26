/**
 * Rythme des entrées en série.
 *
 * Un retard proportionnel à l'index (`i × 45 ms`) produit un défilé régulier,
 * qui se lit comme un métronome. On resserre donc les intervalles : les
 * premiers éléments sont franchement espacés, les suivants se rattrapent.
 * La série converge, ce qui évite aussi qu'une longue liste finisse par
 * animer plusieurs secondes après l'arrivée à l'écran.
 *
 *   stagger(0) = 0 ms, puis 58, 100, 130, 152, 168, 179…
 */
export function stagger(
  index: number,
  { step = 58, decay = 0.72, cap = 8 }: { step?: number; decay?: number; cap?: number } = {},
): string {
  const i = Math.min(Math.max(index, 0), cap);
  const delay = Math.round((step * (1 - decay ** i)) / (1 - decay));
  return `${delay}ms`;
}

/**
 * Retard d'un élément secondaire par rapport à son parent : il « suit »
 * plutôt qu'il n'accompagne. C'est ce décalage qui donne de la matière au
 * mouvement d'ensemble.
 */
export function follow(index: number, base = 70, step = 45): string {
  return `${base + index * step}ms`;
}
