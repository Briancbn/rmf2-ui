/** Charge levels the `batteryBadge` recipe styles, worst to best. */
export type BatteryLevel = 'unknown' | 'critical' | 'low' | 'normal';

/**
 * Upper bounds, ascending, for the `critical` and `low` levels: a reading at or
 * below the first is `critical`, at or below the second is `low`, anything
 * above is `normal`.
 */
export type BatteryThresholds = readonly [critical: number, low: number];

export const DEFAULT_BATTERY_THRESHOLDS: BatteryThresholds = [20, 50];

/** Pick the recipe's `level` variant for a reading. */
export function batteryLevel(
  percent: number | null | undefined,
  thresholds: BatteryThresholds = DEFAULT_BATTERY_THRESHOLDS,
): BatteryLevel {
  if (percent == null) return 'unknown';
  const [critical, low] = thresholds;
  if (percent <= critical) return 'critical';
  if (percent <= low) return 'low';
  return 'normal';
}

/** Battery level as a rounded percentage, or an em dash when unknown. */
export function fmtBattery(percent: number | null | undefined): string {
  if (percent == null) return '—';
  return `${Math.round(percent)}%`;
}
