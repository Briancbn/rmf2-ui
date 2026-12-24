/** `localStorage` key holding the "don't warn again" preference. */
export const DEFAULT_DEBUG_WARN_KEY = 'rmf2.debug.showWarning';

/**
 * Whether the confirmation should still be shown for `key`. Defaults to `true`,
 * including when `localStorage` is unavailable, so the warning is never skipped
 * by accident.
 */
export function readDebugWarn(key: string = DEFAULT_DEBUG_WARN_KEY): boolean {
  try {
    return localStorage.getItem(key) !== 'false';
  } catch {
    return true;
  }
}

/** Store whether the confirmation should still be shown for `key`. */
export function writeDebugWarn(
  value: boolean,
  key: string = DEFAULT_DEBUG_WARN_KEY,
) {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    /* ignore */
  }
}

/** Forget the preference for `key`, so the confirmation is shown again. */
export function clearDebugWarn(key: string = DEFAULT_DEBUG_WARN_KEY) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
