// Haptic ticks — docs/HANDOVER.md "Haptics toggle".
//
// Android: navigator.vibrate, called from the element's own click handler via haptic().
//
// iOS has no Vibration API. Safari plays its system tick only when the user's finger *natively*
// activates the label of an <input type="checkbox" switch>; a scripted label.click() is silent.
// So on iOS, while haptics are on, every tappable element in HAPTIC_TARGETS gets an invisible
// <label for="haptic-switch"> laid over it. The real tap hits the label (tick), the switch's
// change event fires inside that same tap, and we then click the element underneath so its own
// handlers run (still inside the user gesture, which clipboard writes need).
// The phone's Settings → Sounds & Haptics → System Haptics must be on.

const KEY = 'haptics';
const SWITCH_ID = 'haptic-switch';

/** Everything that should tick (handover: theme, trace spans, journal filters, chips; plus copy link and Home's "How I work" tabs). */
const HAPTIC_TARGETS = [
  '[data-theme-toggle]',
  '[data-haptics-toggle]',
  '[data-span]',
  '[data-filter]',
  'a.chip',
  '[data-copy-link]',
  '[data-how-tabs] [role="tab"]',
].join(',');

const coarse = () => typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
const canVibrate = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';

function canSwitchTick(): boolean {
  if (typeof document === 'undefined') return false;
  const input = document.createElement('input');
  input.setAttribute('switch', '');
  return 'switch' in input; // Safari 17.4+
}

/** iPhone/iPad (every iOS browser is WebKit; iPadOS reports itself as a Mac with touch). */
function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false;
  return (
    /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  );
}

/** iOS path: the native-switch tick. Feature check first, user agent as the fallback. */
const useSwitch = () => !canVibrate() && (isIOS() || (coarse() && canSwitchTick()));

export function hapticsSupported(): boolean {
  if (useSwitch()) return true;
  // Desktop Chrome has navigator.vibrate but no motor: only offer it on touch devices.
  return coarse() && canVibrate();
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
  syncSwitchOverlays();
}

/** Android tick, from inside an element's click handler. On iOS the overlay label already ticked. */
export function haptic(force = false): void {
  if (!force && !hapticsEnabled()) return;
  if (canVibrate()) navigator.vibrate(10);
}

// ---------- iOS overlay labels ----------

type Hit = HTMLLabelElement & { _target?: HTMLElement };
let pending: HTMLElement | null = null;
let pendingTimer = 0;

function flush() {
  clearTimeout(pendingTimer);
  const el = pending;
  pending = null;
  el?.click();
}

function attach(el: HTMLElement) {
  if (el.dataset.hapticWired) return;
  el.dataset.hapticWired = '1';
  const display = getComputedStyle(el).display;
  const wrap = document.createElement('span');
  wrap.className = 'haptic-wrap';
  // Keep the element's box: block-level stays block, everything else sits inline.
  wrap.style.display = display === 'block' || display === 'flex' || display === 'grid' ? 'block' : 'inline-flex';
  el.replaceWith(wrap);
  wrap.append(el);
  const hit = document.createElement('label') as Hit;
  hit.className = 'haptic-hit';
  hit.setAttribute('aria-hidden', 'true');
  hit.htmlFor = SWITCH_ID;
  hit._target = el;
  wrap.append(hit);
}

function syncSwitchOverlays() {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('has-ios-haptics', useSwitch() && hapticsEnabled());
}

/** Call once per page, after the DOM is parsed (Header does this). */
export function initHaptics(): void {
  if (!useSwitch()) return;
  const sw = document.createElement('input');
  sw.type = 'checkbox';
  sw.setAttribute('switch', '');
  sw.id = SWITCH_ID;
  sw.className = 'haptic-switch';
  sw.tabIndex = -1;
  sw.setAttribute('aria-hidden', 'true');
  document.body.prepend(sw);
  sw.addEventListener('change', flush); // fires synchronously inside the tap

  document.querySelectorAll<HTMLElement>(HAPTIC_TARGETS).forEach(attach);

  document.addEventListener('click', (e) => {
    const hit = (e.target as HTMLElement).closest?.('.haptic-hit') as Hit | null;
    if (!hit?._target) return;
    // Don't preventDefault: the label's native activation is what plays the tick.
    pending = hit._target;
    clearTimeout(pendingTimer);
    pendingTimer = window.setTimeout(flush, 45); // fallback if no change event arrives
  });

  syncSwitchOverlays();
}
