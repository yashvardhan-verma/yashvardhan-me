// Haptic ticks — docs/HANDOVER.md "Haptics toggle".
// Android/Chrome: navigator.vibrate. iOS Safari has no Vibration API; on iOS 18+ toggling a
// hidden <input type="checkbox" switch> produces a system tick. TODO: verify on a real iPhone.

const KEY = 'haptics';

function canVibrate(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

function canSwitchTick(): boolean {
  if (typeof document === 'undefined') return false;
  const input = document.createElement('input');
  input.setAttribute('switch', '');
  // Safari 17.4+ exposes the `switch` IDL attribute; only touch devices give a tick.
  return 'switch' in input && matchMedia('(pointer: coarse)').matches;
}

export function hapticsSupported(): boolean {
  // Desktop Chrome has navigator.vibrate but no motor: only offer haptics on touch devices.
  if (!matchMedia('(pointer: coarse)').matches) return false;
  return canVibrate() || canSwitchTick();
}

export function hapticsEnabled(): boolean {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(KEY);
  } catch {}
  if (stored === 'on') return true;
  if (stored === 'off') return false;
  // Default on, except for people who asked for reduced motion.
  return !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function setHapticsEnabled(on: boolean): void {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {}
}

let switchLabel: HTMLLabelElement | null = null;

function switchTick(): void {
  if (!switchLabel) {
    switchLabel = document.createElement('label');
    switchLabel.setAttribute('aria-hidden', 'true');
    switchLabel.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;pointer-events:none';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    input.tabIndex = -1;
    switchLabel.append(input);
    document.body.append(switchLabel);
  }
  switchLabel.click();
}

/** Fire one short tick, if the user has haptics on. Call only from a user gesture. */
export function haptic(force = false): void {
  if (!force && !hapticsEnabled()) return;
  if (canVibrate()) navigator.vibrate(10);
  else if (canSwitchTick()) switchTick();
}
