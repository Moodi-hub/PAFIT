import { Check, MapPin, Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ADDRESSES, useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/cn';

export default function Addresses() {
  const addressId = useAppStore((s) => s.addressId);
  const setAddressId = useAppStore((s) => s.setAddressId);

  return (
    <div className="pb-6">
      <PageHeader title="Mes adresses" />

      <ul className="space-y-2 px-4 pt-4">
        {ADDRESSES.map((address) => {
          const active = address.id === addressId;
          return (
            <li key={address.id}>
              <button
                type="button"
                onClick={() => setAddressId(address.id)}
                aria-pressed={active}
                className={cn(
                  'flex w-full items-start gap-3 rounded-card border p-3 text-left transition-colors',
                  active ? 'border-brand-600 bg-brand-50' : 'border-ink-200 bg-white',
                )}
              >
                <MapPin
                  className={cn(
                    'mt-0.5 size-5 shrink-0',
                    active ? 'text-brand-600' : 'text-ink-400',
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold">{address.label}</span>
                  <span className="block text-sm text-ink-500">{address.line}</span>
                  {address.details && (
                    <span className="block text-xs text-ink-400">{address.details}</span>
                  )}
                </span>
                {active && <Check className="size-5 shrink-0 text-brand-600" />}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="px-4 pt-3">
        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-card border border-dashed border-ink-200 py-3.5 text-sm font-bold text-ink-500"
        >
          <Plus className="size-4" />
          Ajouter une adresse
        </button>
      </div>
    </div>
  );
}
