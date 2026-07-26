import { useMemo, useState } from 'react';
import type { MenuItem, OptionChoice, Restaurant } from '@/types';
import { Sheet } from '@/components/motion/Sheet';
import { Button } from '@/components/ui/Button';
import { Stepper } from '@/components/ui/Stepper';
import { Cover } from '@/components/ui/Cover';
import { Badge } from '@/components/ui/Badge';
import { useAppStore } from '@/store/useAppStore';
import { notify, selection } from '@/lib/haptics';
import { formatPrice } from '@/lib/format';
import { cn } from '@/lib/cn';

/**
 * Personnalisation d'un article : choix obligatoires, suppléments plafonnés,
 * quantité et note. Le prix du bouton se recalcule à chaque interaction, ce
 * qui rend la conséquence de chaque option immédiatement lisible.
 */
export function ItemSheet({
  item,
  restaurant,
  onClose,
}: {
  item: MenuItem;
  restaurant: Restaurant;
  onClose: () => void;
}) {
  const addLine = useAppStore((s) => s.addLine);
  const cartRestaurantId = useAppStore((s) => s.cart.restaurantId);

  const [selected, setSelected] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(
      item.optionGroups.map((group) => [
        group.id,
        group.required && group.choices[0] ? [group.choices[0].id] : [],
      ]),
    ),
  );
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  const chosen: OptionChoice[] = useMemo(
    () =>
      item.optionGroups.flatMap((group) =>
        group.choices.filter((choice) => selected[group.id]?.includes(choice.id)),
      ),
    [item, selected],
  );

  const unitPriceCents =
    item.priceCents + chosen.reduce((sum, choice) => sum + choice.priceDeltaCents, 0);

  const missingRequired = item.optionGroups.some(
    (group) => group.required && (selected[group.id]?.length ?? 0) < group.min,
  );

  const willReplaceCart = cartRestaurantId !== null && cartRestaurantId !== restaurant.id;

  function toggle(groupId: string, choiceId: string, max: number, single: boolean) {
    selection();
    setSelected((current) => {
      const values = current[groupId] ?? [];
      if (single) return { ...current, [groupId]: [choiceId] };
      if (values.includes(choiceId)) {
        return { ...current, [groupId]: values.filter((id) => id !== choiceId) };
      }
      if (values.length >= max) return current;
      return { ...current, [groupId]: [...values, choiceId] };
    });
  }

  function handleAdd() {
    addLine(restaurant.id, {
      itemId: item.id,
      name: item.name,
      emoji: item.emoji,
      unitPriceCents,
      quantity,
      choiceLabels: chosen.map((choice) => choice.name),
      note: note.trim() || undefined,
    });
    notify('success');
    onClose();
  }

  return (
    <Sheet
      title={item.name}
      onClose={onClose}
      footer={
        <div className="space-y-2.5">
          {willReplaceCart && (
            <p className="rounded-card bg-gold-soft px-3.5 py-2 text-caption font-medium text-gold-strong">
              Votre panier contient des articles d’un autre restaurant : il sera remplacé.
            </p>
          )}
          <div className="flex items-center gap-3">
            <Stepper value={quantity} onChange={setQuantity} min={1} max={20} />
            <Button
              size="lg"
              fullWidth
              haptic={false}
              disabled={missingRequired}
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
        className="h-32 w-full rounded-card"
        emojiClassName="text-6xl"
      />

      <div className="pt-3.5">
        {(item.popular || item.rescued) && (
          <div className="flex flex-wrap gap-1.5 pb-2">
            {item.popular && <Badge tone="gold">Populaire</Badge>}
            {item.rescued && <Badge tone="brand">Anti-gaspi · quantité limitée</Badge>}
          </div>
        )}
        <p className="text-subhead text-label-2">{item.description}</p>
      </div>

      <div className="mt-5 space-y-5">
        {item.optionGroups.map((group) => {
          const single = group.max === 1;
          const values = selected[group.id] ?? [];
          return (
            <fieldset key={group.id}>
              <legend className="flex w-full items-baseline justify-between gap-2 pb-2">
                <span className="text-headline font-semibold">{group.name}</span>
                <span className="text-caption font-medium text-label-3">
                  {group.required ? 'Obligatoire' : `${group.max} max`}
                </span>
              </legend>

              <div className="divide-y divide-separator overflow-hidden rounded-card bg-surface">
                {group.choices.map((choice) => {
                  const isSelected = values.includes(choice.id);
                  const blocked = !single && !isSelected && values.length >= group.max;
                  return (
                    <label
                      key={choice.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 px-3.5 py-3',
                        blocked && 'cursor-not-allowed opacity-40',
                      )}
                    >
                      <input
                        type={single ? 'radio' : 'checkbox'}
                        name={group.id}
                        checked={isSelected}
                        disabled={blocked}
                        onChange={() => toggle(group.id, choice.id, group.max, single)}
                        className="size-[1.15rem] accent-[var(--c-brand)]"
                      />
                      <span className="flex-1 text-callout">{choice.name}</span>
                      {choice.priceDeltaCents !== 0 && (
                        <span className="text-subhead font-medium text-label-2">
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
          <label
            htmlFor="item-note"
            className="block pb-2 text-headline font-semibold"
          >
            Instructions
          </label>
          <textarea
            id="item-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
            maxLength={140}
            placeholder="Sans oignons, sauce à part…"
            className="w-full resize-none rounded-card bg-surface px-3.5 py-3 text-callout outline-none placeholder:text-label-3"
          />
        </div>
      </div>
    </Sheet>
  );
}
