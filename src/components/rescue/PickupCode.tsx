import { useMemo } from 'react';

/**
 * Rendu visuel du code de retrait.
 *
 * La matrice est générée de façon déterministe à partir du code : c'est un
 * visuel de démonstration, pas un QR code lisible par un scanner. Une
 * intégration réelle brancherait ici un encodeur QR côté commerçant.
 */
export function PickupCode({ code, size = 21 }: { code: string; size?: number }) {
  const cells = useMemo(() => {
    // Hachage simple (FNV-1a) pour dériver un motif stable du code.
    let hash = 2166136261;
    for (const char of code) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    let state = hash >>> 0;
    const next = () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 0xffffffff;
    };

    return Array.from({ length: size * size }, (_, i) => {
      const x = i % size;
      const y = Math.floor(i / size);
      // Repères d'angle, comme sur un vrai QR code.
      const inFinder = (fx: number, fy: number) =>
        x >= fx && x < fx + 7 && y >= fy && y < fy + 7;
      if (inFinder(0, 0) || inFinder(size - 7, 0) || inFinder(0, size - 7)) {
        const lx = x < 7 ? x : x - (size - 7);
        const ly = y < 7 ? y : y - (size - 7);
        const ring = Math.max(Math.abs(lx - 3), Math.abs(ly - 3));
        return ring === 1 ? false : ring <= 3;
      }
      return next() > 0.5;
    });
  }, [code, size]);

  return (
    // Contraste fixe, indépendant du thème : un code doit rester scannable
    // et lisible dans n'importe quelle condition d'éclairage.
    <div
      className="grid gap-px rounded-[1.1rem] bg-white p-3.5"
      style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      role="img"
      aria-label={`Code de retrait ${code}`}
    >
      {cells.map((filled, i) => (
        <span
          key={i}
          className="aspect-square"
          style={{ backgroundColor: filled ? '#0d1711' : '#ffffff' }}
        />
      ))}
    </div>
  );
}
