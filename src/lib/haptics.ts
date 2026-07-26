/**
 * Retour haptique.
 *
 * Le web n'expose pas le Taptic Engine comme le fait UIKit. Deux chemins
 * existent, et on prend le meilleur disponible :
 *
 *  1. `navigator.vibrate` (Android / Chrome) — durée et motif contrôlables,
 *     donc on peut vraiment distinguer une sélection d'un succès.
 *  2. Safari iOS 17.4+ — l'API Vibration n'existe pas, mais basculer un
 *     `<input type="checkbox" switch>` déclenche un tap système. On garde
 *     un interrupteur caché que l'on actionne à la demande. Toutes les
 *     intensités rendent alors le même tap : c'est une approximation
 *     assumée, pas une équivalence.
 *
 * Ailleurs, les appels sont silencieusement ignorés — jamais d'erreur, et
 * aucun appelant n'a à tester la plateforme.
 */

export type ImpactStyle = 'light' | 'medium' | 'heavy' | 'soft' | 'rigid';
export type NotificationStyle = 'success' | 'warning' | 'error';

/** Motifs en millisecondes, calés sur le vocabulaire du Taptic Engine. */
const IMPACT_PATTERNS: Record<ImpactStyle, number | number[]> = {
  light: 8,
  soft: 12,
  medium: 16,
  rigid: 10,
  heavy: 26,
};

const NOTIFICATION_PATTERNS: Record<NotificationStyle, number[]> = {
  success: [14, 70, 24],
  warning: [22, 60, 22],
  error: [26, 50, 26, 50, 34],
};

let enabled = true;
let iosSwitch: HTMLLabelElement | null | undefined;

function supportsVibrate(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

/**
 * Prépare (une seule fois) l'interrupteur caché utilisé par Safari iOS.
 * Renvoie `null` si le navigateur ne connaît pas l'attribut `switch`.
 */
function getIosSwitch(): HTMLLabelElement | null {
  if (iosSwitch !== undefined) return iosSwitch;

  if (typeof document === 'undefined' || !('switch' in document.createElement('input'))) {
    iosSwitch = null;
    return null;
  }

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  input.id = 'se-haptic-switch';
  input.tabIndex = -1;
  input.setAttribute('aria-hidden', 'true');

  const label = document.createElement('label');
  label.htmlFor = input.id;
  label.setAttribute('aria-hidden', 'true');

  const host = document.createElement('div');
  host.style.cssText =
    'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;top:0';
  host.append(input, label);
  document.body.appendChild(host);

  iosSwitch = label;
  return label;
}

function fire(pattern: number | number[]): void {
  if (!enabled) return;

  if (supportsVibrate()) {
    try {
      navigator.vibrate(pattern);
      return;
    } catch {
      // Certains navigateurs refusent la vibration hors geste utilisateur.
    }
  }

  getIosSwitch()?.click();
}

/** Contact physique : appui sur un bouton, ouverture d'une feuille. */
export function impact(style: ImpactStyle = 'light'): void {
  fire(IMPACT_PATTERNS[style]);
}

/** Changement de valeur discret : onglet, segment, incrément de quantité. */
export function selection(): void {
  fire(6);
}

/** Issue d'une action : commande passée, panier réservé, erreur. */
export function notify(style: NotificationStyle): void {
  fire(NOTIFICATION_PATTERNS[style]);
}

/** Permet de couper le retour haptique depuis les réglages. */
export function setHapticsEnabled(value: boolean): void {
  enabled = value;
}

export function areHapticsEnabled(): boolean {
  return enabled;
}

export const haptics = { impact, selection, notify };
