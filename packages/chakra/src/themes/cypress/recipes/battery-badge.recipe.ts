import { defineSlotRecipe } from '@chakra-ui/react';

export const batteryBadgeSlotRecipe = defineSlotRecipe({
  slots: ['root', 'icon', 'casing', 'terminal', 'charge', 'label'],
  base: {
    root: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      flexShrink: 0,
    },
    icon: {
      display: 'block',
      flexShrink: 0,
      aspectRatio: '12 / 20',
      h: '16px',
    },
    casing: {
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '1.25',
    },
    terminal: { fill: 'currentColor' },
    charge: { fill: 'currentColor' },
    label: {
      fontSize: '2xs',
      fontWeight: 'semibold',
      fontFamily: 'mono',
    },
  },
  variants: {
    /**
     * Charge level, derived from the percentage and the badge's thresholds.
     * `unknown` covers a missing reading.
     */
    level: {
      unknown: { charge: { fill: { base: 'gray.400', _dark: 'gray.500' } } },
      critical: { charge: { fill: { base: 'red.500', _dark: 'red.400' } } },
      low: { charge: { fill: { base: 'yellow.500', _dark: 'yellow.400' } } },
      normal: { charge: { fill: { base: 'green.500', _dark: 'green.400' } } },
    },
  },
  defaultVariants: {
    level: 'normal',
  },
});
