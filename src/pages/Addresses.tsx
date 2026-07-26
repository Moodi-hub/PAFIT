import { Check, MapPin, Plus } from 'lucide-react';
import { NavBar } from '@/components/layout/NavBar';
import { Pressable } from '@/components/motion/Pressable';
import { ADDRESSES, useAppStore } from '@/store/useAppStore';
import { selection } from '@/lib/haptics';

export default function Addresses() {
  const addressId = useAppStore((s) => s.addressId);
  const setAddressId = useAppStore((s) => s.setAddressId);

  return (
    <div className="pb-tabbar">
      <NavBar title="Adresses" back />

      <div className="space-y-3 px-4 pt-1">
        <ul className="divide-y divide-separator overflow-hidden rounded-card bg-surface">
          {ADDRESSES.map((address) => {
            const active = address.id === addressId;
            return (
              <li key={address.id}>
                <Pressable
                  onClick={() => {
                    selection();
                    setAddressId(address.id);
                  }}
                  haptic={false}
                  scale={0.99}
                  aria-pressed={active}
                  className="flex w-full items-start gap-3 px-3.5 py-3.5 text-left"
                >
                  <MapPin
                    className={`mt-0.5 size-[1.15rem] shrink-0 ${
                      active ? 'text-brand' : 'text-label-3'
                    }`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-callout font-medium">{address.label}</span>
                    <span className="block text-subhead text-label-2">{address.line}</span>
                    {address.details && (
                      <span className="block text-caption text-label-3">
                        {address.details}
                      </span>
                    )}
                  </span>
                  <Check
                    className="size-[1.15rem] shrink-0 text-brand transition-opacity duration-200"
                    style={{ opacity: active ? 1 : 0 }}
                  />
                </Pressable>
              </li>
            );
          })}
        </ul>

        <Pressable
          scale={0.985}
          className="flex w-full items-center justify-center gap-2 rounded-card border border-dashed border-separator py-3.5 text-subhead font-semibold text-label-2"
        >
          <Plus className="size-4" />
          Ajouter une adresse
        </Pressable>
      </div>
    </div>
  );
}
