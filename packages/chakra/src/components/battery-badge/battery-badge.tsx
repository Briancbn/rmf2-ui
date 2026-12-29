import type { HTMLChakraProps, SystemStyleObject } from '@chakra-ui/react';
import { chakra, useSlotRecipe } from '@chakra-ui/react';
import type { BatteryThresholds } from './battery-level-helpers';
import {
  batteryLevel,
  DEFAULT_BATTERY_THRESHOLDS,
  fmtBattery,
} from './battery-level-helpers';

export interface BatteryBadgeProps
  extends Omit<HTMLChakraProps<'div'>, 'children'> {
  /** Remaining charge, 0–100. `null`/`undefined` renders an unknown state. */
  percent: number | null | undefined;
  /**
   * Percentages at which the level steps up, as `[critical, low]`.
   * Defaults to `[20, 50]`.
   */
  thresholds?: BatteryThresholds;
  /** Height of the battery glyph; its width follows the aspect ratio. */
  iconHeight?: HTMLChakraProps<'div'>['h'];
  /** Hide the percentage text and show the glyph alone. */
  hideLabel?: boolean;
}

/**
 * Battery level as a small glyph plus a percentage. Every colour and metric
 * comes from the `batteryBadge` slot recipe; the casing and terminal draw in
 * `currentColor`, so they inherit the surrounding text colour, while the charge
 * bar is coloured by the recipe's `level` variant.
 */
export function BatteryBadge({
  percent,
  thresholds = DEFAULT_BATTERY_THRESHOLDS,
  iconHeight,
  hideLabel = false,
  ...rest
}: BatteryBadgeProps) {
  const recipe = useSlotRecipe({ key: 'batteryBadge' });
  const styles = recipe({ level: batteryLevel(percent, thresholds) });

  const fill = percent == null ? 0 : Math.max(0, Math.min(100, percent)) / 100;
  const label = fmtBattery(percent);
  const iconCss: SystemStyleObject | SystemStyleObject[] = iconHeight
    ? [styles.icon, { h: iconHeight }]
    : styles.icon;

  return (
    <chakra.div
      css={styles.root}
      data-part="root"
      aria-label={`Battery ${label}`}
      {...rest}
    >
      <chakra.svg
        css={iconCss}
        data-part="icon"
        viewBox="0 0 12 20"
        aria-hidden
      >
        {/*
          Slot styles sit on wrapping groups rather than the rects themselves:
          `fill`, `stroke` and `stroke-width` inherit down in SVG, while
          `width`/`height` are Chakra style props and would be read as size
          tokens instead of user-space units on a `chakra.rect`.
        */}
        <chakra.g css={styles.casing} data-part="casing">
          <rect x="1.5" y="3" width="9" height="15" rx="1.5" />
        </chakra.g>
        <chakra.g css={styles.terminal} data-part="terminal">
          <rect x="4.25" y="0.75" width="3.5" height="2" rx="0.75" />
        </chakra.g>
        {/* Charge, growing upwards from the base */}
        <chakra.g css={styles.charge} data-part="charge">
          <rect
            x="3"
            y={16 - 12 * fill}
            width="6"
            height={12 * fill}
            rx="0.75"
          />
        </chakra.g>
      </chakra.svg>
      {!hideLabel && (
        <chakra.span css={styles.label} data-part="label">
          {label}
        </chakra.span>
      )}
    </chakra.div>
  );
}
