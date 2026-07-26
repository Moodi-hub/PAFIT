import { useEffect, useMemo, useState } from 'react';
import type { MenuItem, OptionChoice, Restaurant } from '@/types';
import { Sheet } from '@/components/ui/Sheet';
import { Button } from '@/components/ui/Button';
import { Stepper } from '@/components/ui/Stepper';
import { Cover } from '@/components/ui/Cover';
import { Badge } from '@/components/ui/Badge';
import { useAppStore } from '@/store/useAppStore';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';

/**
 * Personnalisation d'un article : options obligatoires (radio) et facultatives
 * (cases à cocher plafonnées), quantité, note pour le restaurant.
 */
export function ItemSheet({
  item,
  restaurant,
  onClose,
}: {
  item: MenuItem | null;
  restaurant: Restaurant;
  onClose: () => void;
}) {
  const addLine = useAppStore((s) => s.addLine);
  const cartRestaurantId = useAppStore((s) => s.cart.restaurantId);

  const [selection, setSelection] = useState<Record<string, string[]>>({});
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  // Réinitialise le formulaire à chaque ouverture, en présélectionnant le
  // premier choix des groupes obligatoires.
  useEffect(() => {
    if (!item) return;
    const initial: Record<string, string[]> = {};
    for (const group of item.optionGroups) {
      initial[group.id] = group.required && group.choices[0] ? [group.choices[0].id] : [];
    }
    setSelection(initial);
    setQuantity(1);
    setNote('');
  }, [item]);

  const chosen: OptionChoice[] = useMemo(() => {
    if (!item) return [];
    return item.optionGroups.flatMap((group) =>
      group.choices.filter((c) => selection[group.id]?.includes(c.id)),
    );
  }, [item, selection]);

  if (!item) return null;

  const unitPriceCents =
    item.priceCents + chosen.reduce((sum, c) => sum + c.priceDeltaCents, 0);

  const missingRequired = item.optionGroups.filter(
    (g) => g.required && (selection[g.id]?.length ?? 0) < g.min,
  );

  const willResetCart =
    cartRestaurantId !== null && cartRestaurantId !== restaurant.id;

  function toggleChoice(groupId: string, choiceId: string, max: number, single: boolean) {
    setSelection((current) => {
      const selected = current[groupId] ?? [];
      if (single) return { ...current, [groupId]: [choiceId] };
      if (selected.includes(choiceId)) {
        return { ...current, [groupId]: selected.filter((id) => id !== choiceId) };
      }
      if (selected.length >= max) return current;
      return { ...current, [groupId]: [...selected, choiceId] };
    });
  }

  function handleAdd() {
    addLine(restaurant.id, {
      itemId: item!.id,
      name: item!.name,
      emoji: item!.emoji,
      unitPriceCents,
      quantity,
      choiceLabels: chosen.map((c) => c.name),
      note: note.trim() || undefined,
    });
    onClose();
  }

  return (
    <Sheet
      open
      title={item.name}
      onClose={onClose}
      footer={
        <div className="space-y-2 pb-2">
          {willResetCart && (
            <p className="rounded-xl bg-gold-100 px-3 py-2 text-xs font-bold text-gold-600">
              Votre panier contient déjà des articles d’un autre restaurant. Il sera
              remplacé.
            </p>
          )}
          <div className="flex items-center gap-3">
            <Stepper value={quantity} onChange={setQuantity} min={1} max={20} />
            <Button
              size="lg"
              fullWidth
              disabled={missingRequired.length > 0}
              onClick={handleAdd}
            >
              Ajouter · {formatPrice(unitPriceCents * quantity)}
            </Button>
          </div>
        </div>
      }
    >
      <Cover
        emoji={item.emoji}
        gradient={restaurant.gradient}
        className="h-32 w-full rounded-2xl"
        emojiClassName="text-6xl"
      />

      <div className="pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {item.popular && <Badge tone="gold">Populaire</Badge>}
          {item.rescued && <Badge tone="green">Anti-gaspi · quantité limitée</Badge>}
        </div>
        <p className="mt-2 text-sm text-ink-500">{item.description}</p>
        <p className="mt-1 font-black">{formatPrice(item.priceCents)}</p>
      </div>

      <div className="mt-4 space-y-5">
        {item.optionGroups.map((group) => {
          const single = group.max === 1;
          const selected = selection[group.id] ?? [];
          return (
            <fieldset key={group.id}>
              <legend className="flex w-full items-center justify-between pb-2">
                <span className="font-extrabold">{group.name}</span>
                <Badge tone={group.required ? 'green' : 'neutral'}>
                  {group.required
                    ? 'Obligatoire'
                    : `Jusqu’à ${group.max} au choix`}
                </Badge>
              </legend>
              <div className="divide-y divide-ink-100 rounded-2xl bg-ink-50 px-3">
                {group.choices.map((choice) => {
                  const isSelected = selected.includes(choice.id);
                  const blocked = !single && !isSelected && selected.length >= group.max;
                  return (
                    <label
                      key={choice.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 py-3',
                        blocked && 'cursor-not-allowed opacity-45',
                      )}
                    >
                      <input
                        type={single ? 'radio' : 'checkbox'}
                        name={group.id}
                        checked={isSelected}
                        disabled={blocked}
                        onChange={() =>
                          toggleChoice(group.id, choice.id, group.max, single)
                        }
                        className="size-5 accent-brand-600"
                      />
                      <span className="flex-1 text-sm font-semibold">{choice.name}</span>
                      {choice.priceDeltaCents !== 0 && (
                        <span className="text-sm font-bold text-ink-500">
                          {choice.priceDeltaCents > 0 ? '+' : '−'}
                          {formatPrice(Math.abs(choice.priceDeltaCents))}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        })}

        <div>
          <label htmlFor="item-note" className="block pb-2 font-extrabold">
            Instructions pour le restaurant
          </label>
          <textarea
            id="item-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            maxLength={140}
            placeholder="Ex. sans oignons, sauce à part…"
            className="w-full resize-none rounded-2xl bg-ink-50 px-3 py-2.5 text-sm outline-none placeholder:text-ink-400 focus:ring-2 focus:ring-brand-400"
          />
        </div>
      </div>
    </Sheet>
  );
}
