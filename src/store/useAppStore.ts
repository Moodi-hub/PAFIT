import { useMemo } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Address,
  Cart,
  CartLine,
  DeliveryOrder,
  Mode,
  Order,
  RescueOrder,
  Restaurant,
  SurpriseBag,
} from '@/types';
import {
  deliveryProgress,
  deliveryStepFromProgress,
  generateId,
  generatePickupCode,
} from '@/lib/time';

export const SERVICE_FEE_CENTS = 99;

export const ADDRESSES: Address[] = [
  { id: 'a-home', label: 'Domicile', line: '12 rue Sergent Blandan, Lyon 1er', details: '3e étage, code 4821' },
  { id: 'a-work', label: 'Bureau', line: '90 cours Gambetta, Lyon 3e', details: 'Accueil, 2e étage' },
  { id: 'a-gym', label: 'Salle de sport', line: '5 quai Victor Augagneur, Lyon 3e' },
];

interface AppState {
  mode: Mode;
  addressId: string;
  cart: Cart;
  favoriteRestaurantIds: string[];
  favoriteBagIds: string[];
  orders: Order[];
  /** Stock restant par panier, décrémenté à la réservation. */
  bagStock: Record<string, number>;

  setMode: (mode: Mode) => void;
  setAddressId: (id: string) => void;

  addLine: (restaurantId: string, line: Omit<CartLine, 'lineId'>) => void;
  setLineQuantity: (lineId: string, quantity: number) => void;
  clearCart: () => void;

  toggleFavoriteRestaurant: (id: string) => void;
  toggleFavoriteBag: (id: string) => void;

  placeDeliveryOrder: (restaurant: Restaurant, tipCents: number) => DeliveryOrder;
  reserveBag: (bag: SurpriseBag, quantity: number) => RescueOrder | null;
  markCollected: (orderId: string) => void;
  cancelReservation: (orderId: string) => void;
  /** Recalcule les statuts de livraison à partir du temps écoulé. */
  refreshOrderStatuses: () => void;
}

const COURIERS = [
  { name: 'Nadia', vehicle: 'Vélo' as const },
  { name: 'Youssef', vehicle: 'Scooter' as const },
  { name: 'Marek', vehicle: 'Vélo' as const },
  { name: 'Chloé', vehicle: 'À pied' as const },
];

const emptyCart: Cart = { restaurantId: null, lines: [] };

/** Deux lignes fusionnent si elles pointent le même article avec les mêmes options. */
function lineSignature(line: Omit<CartLine, 'lineId'>): string {
  return `${line.itemId}|${[...line.choiceLabels].sort().join(',')}|${line.note ?? ''}`;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      mode: 'delivery',
      addressId: ADDRESSES[0].id,
      cart: emptyCart,
      favoriteRestaurantIds: [],
      favoriteBagIds: [],
      orders: [],
      bagStock: {},

      setMode: (mode) => set({ mode }),
      setAddressId: (addressId) => set({ addressId }),

      addLine: (restaurantId, line) =>
        set((state) => {
          // Changer de restaurant vide le panier : on ne mélange pas les cuisines.
          const base =
            state.cart.restaurantId && state.cart.restaurantId !== restaurantId
              ? { restaurantId, lines: [] as CartLine[] }
              : { restaurantId, lines: state.cart.lines };

          const signature = lineSignature(line);
          const existing = base.lines.find((l) => lineSignature(l) === signature);

          const lines = existing
            ? base.lines.map((l) =>
                l.lineId === existing.lineId
                  ? { ...l, quantity: l.quantity + line.quantity }
                  : l,
              )
            : [...base.lines, { ...line, lineId: generateId('line') }];

          return { cart: { restaurantId, lines } };
        }),

      setLineQuantity: (lineId, quantity) =>
        set((state) => {
          const lines = state.cart.lines
            .map((l) => (l.lineId === lineId ? { ...l, quantity } : l))
            .filter((l) => l.quantity > 0);
          return {
            cart: {
              restaurantId: lines.length ? state.cart.restaurantId : null,
              lines,
            },
          };
        }),

      clearCart: () => set({ cart: emptyCart }),

      toggleFavoriteRestaurant: (id) =>
        set((state) => ({
          favoriteRestaurantIds: state.favoriteRestaurantIds.includes(id)
            ? state.favoriteRestaurantIds.filter((f) => f !== id)
            : [...state.favoriteRestaurantIds, id],
        })),

      toggleFavoriteBag: (id) =>
        set((state) => ({
          favoriteBagIds: state.favoriteBagIds.includes(id)
            ? state.favoriteBagIds.filter((f) => f !== id)
            : [...state.favoriteBagIds, id],
        })),

      placeDeliveryOrder: (restaurant, tipCents) => {
        const { cart, addressId } = get();
        const subtotalCents = cart.lines.reduce(
          (sum, l) => sum + l.unitPriceCents * l.quantity,
          0,
        );
        const address =
          ADDRESSES.find((a) => a.id === addressId)?.line ?? ADDRESSES[0].line;
        const courier = COURIERS[Math.floor(Math.random() * COURIERS.length)];

        const order: DeliveryOrder = {
          id: generateId('ord'),
          kind: 'delivery',
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          emoji: restaurant.emoji,
          lines: cart.lines,
          subtotalCents,
          deliveryFeeCents: restaurant.deliveryFeeCents,
          serviceFeeCents: SERVICE_FEE_CENTS,
          tipCents,
          totalCents:
            subtotalCents + restaurant.deliveryFeeCents + SERVICE_FEE_CENTS + tipCents,
          address,
          placedAt: Date.now(),
          // Le suivi est joué en accéléré : la fourchette annoncée en minutes
          // se déroule en autant de dizaines de secondes.
          etaMs: restaurant.etaMaxMinutes * 10_000,
          courierName: courier.name,
          courierVehicle: courier.vehicle,
          status: 'confirmed',
        };

        set((state) => ({ orders: [order, ...state.orders], cart: emptyCart }));
        return order;
      },

      reserveBag: (bag, quantity) => {
        const stock = get().bagStock[bag.id] ?? bag.quantityLeft;
        if (stock < quantity || quantity < 1) return null;

        const order: RescueOrder = {
          id: generateId('ord'),
          kind: 'rescue',
          bagId: bag.id,
          storeName: bag.storeName,
          title: bag.title,
          emoji: bag.emoji,
          quantity,
          unitPriceCents: bag.priceCents,
          totalCents: bag.priceCents * quantity,
          savedCents: (bag.originalValueCents - bag.priceCents) * quantity,
          co2SavedGrams: bag.co2SavedGrams * quantity,
          address: bag.address,
          pickupStartHour: bag.pickupStartHour,
          pickupEndHour: bag.pickupEndHour,
          pickupDayOffset: bag.pickupDayOffset,
          placedAt: Date.now(),
          pickupCode: generatePickupCode(),
          status: 'reserved',
        };

        set((state) => ({
          orders: [order, ...state.orders],
          bagStock: { ...state.bagStock, [bag.id]: stock - quantity },
        }));
        return order;
      },

      markCollected: (orderId) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId && o.kind === 'rescue'
              ? { ...o, status: 'collected' as const }
              : o,
          ),
        })),

      cancelReservation: (orderId) =>
        set((state) => {
          const order = state.orders.find((o) => o.id === orderId);
          if (!order || order.kind !== 'rescue' || order.status !== 'reserved') {
            return state;
          }
          const stock = state.bagStock[order.bagId];
          return {
            orders: state.orders.filter((o) => o.id !== orderId),
            bagStock:
              stock === undefined
                ? state.bagStock
                : { ...state.bagStock, [order.bagId]: stock + order.quantity },
          };
        }),

      refreshOrderStatuses: () =>
        set((state) => {
          let changed = false;
          const orders = state.orders.map((order) => {
            if (order.kind !== 'delivery' || order.status === 'delivered') return order;
            const progress = deliveryProgress(order.placedAt, order.etaMs);
            const status = deliveryStepFromProgress(progress);
            if (status === order.status) return order;
            changed = true;
            return { ...order, status };
          });
          return changed ? { orders } : state;
        }),
    }),
    {
      name: 'saveeats-v1',
      partialize: (state) => ({
        mode: state.mode,
        addressId: state.addressId,
        cart: state.cart,
        favoriteRestaurantIds: state.favoriteRestaurantIds,
        favoriteBagIds: state.favoriteBagIds,
        orders: state.orders,
        bagStock: state.bagStock,
      }),
    },
  ),
);

/* Sélecteurs dérivés ------------------------------------------------- */

export function useCartCount(): number {
  return useAppStore((s) => s.cart.lines.reduce((n, l) => n + l.quantity, 0));
}

export function useCartSubtotal(): number {
  return useAppStore((s) =>
    s.cart.lines.reduce((sum, l) => sum + l.unitPriceCents * l.quantity, 0),
  );
}

/** Stock restant d'un panier : valeur du catalogue, minorée des réservations. */
export function useBagStock(bagId: string, initialQuantity: number): number {
  return useAppStore((s) => s.bagStock[bagId] ?? initialQuantity);
}

export interface Impact {
  bagsSaved: number;
  moneySavedCents: number;
  co2SavedGrams: number;
  ordersCount: number;
}

export function useImpact(): Impact {
  // Le sélecteur renvoie le tableau brut : `useMemo` évite de recréer un objet
  // à chaque rendu, ce que `useSyncExternalStore` refuserait.
  const orders = useAppStore((s) => s.orders);
  return useMemo(() => {
    const rescue = orders.filter(
      (o): o is RescueOrder => o.kind === 'rescue' && o.status !== 'expired',
    );
    return {
      bagsSaved: rescue.reduce((n, o) => n + o.quantity, 0),
      moneySavedCents: rescue.reduce((n, o) => n + o.savedCents, 0),
      co2SavedGrams: rescue.reduce((n, o) => n + o.co2SavedGrams, 0),
      ordersCount: orders.length,
    };
  }, [orders]);
}
