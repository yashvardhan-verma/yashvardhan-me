// Haptic ticks — docs/HANDOVER.md "Haptics toggle".
// Android/Chrome: navigator.vibrate. iOS Safari has no Vibration API; on iOS 18+ toggling a
// hidden <input type="checkbox" switch> produces a system tick (see switchTick).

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

/**
 * iOS 18+: clicking the label of a native switch makes Safari play its system tick.
 * Same shape as the known-working technique: a fresh, display:none label + switch in <head>,
 * clicked synchronously inside the user's tap, then removed. The tap must not have passed
 * through an `await` first, or Safari treats it as script-initiated and stays silent.
 * The phone's Settings → Sounds & Haptics → System Haptics must be on.
 */
function switchTick(): void {
  const label = document.createElement('label');
  label.setAttribute('aria-hidden', 'true');
  label.style.display = 'none';
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.setAttribute('switch', '');
  label.append(input);
  document.head.append(label);
  label.click();
  label.remove();
}

/** Fire one short tick, if the user has haptics on. Call only from a user gesture. */
export function haptic(force = false): void {
  if (!force && !hapticsEnabled()) return;
  if (canVibrate()) navigator.vibrate(10);
  else if (canSwitchTick()) switchTick();
}
