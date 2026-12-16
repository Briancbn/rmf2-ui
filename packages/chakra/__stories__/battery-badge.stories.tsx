import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { HStack, Text, VStack } from '@chakra-ui/react';
import { BatteryBadge } from '../src/components/battery-badge';
import type { BatteryBadgeProps } from '../src/components/battery-badge';

const LEVELS = [100, 75, 50, 35, 20, 5, 0];

const meta = {
  title: 'RMF2-UI/BatteryBadge',
  component: BatteryBadge,
  tags: ['autodocs'],
  args: {
    percent: 87,
  },
  argTypes: {
    percent: {
      control: { type: 'range', min: 0, max: 100, step: 1 },
      description: 'Remaining charge; `null` renders the unknown state.',
    },
    thresholds: {
      control: 'object',
      description:
        'Percentages at which the level steps up, as `[critical, low]`.',
    },
    iconHeight: { control: 'text' },
    hideLabel: { control: 'boolean' },
  },
} satisfies Meta<BatteryBadgeProps>;

export default meta;
type Story = StoryObj<BatteryBadgeProps>;

export const Default: Story = {};

/**
 * Colours come from the `batteryBadge` slot recipe's `level` variant, so each
 * theme sets its own — switch themes in the toolbar to compare.
 */
export const Levels: Story = {
  render: () => (
    <HStack gap="24px">
      {LEVELS.map((percent) => (
        <BatteryBadge key={percent} percent={percent} />
      ))}
      <BatteryBadge percent={null} />
    </HStack>
  ),
};

/**
 * `thresholds` moves the `critical` and `low` boundaries. Raising them to
 * `[40, 80]` makes the same readings look worse.
 */
export const CustomThresholds: Story = {
  render: () => (
    <VStack align="start" gap="16px">
      {(
        [
          [20, 50],
          [40, 80],
        ] as const
      ).map((thresholds) => (
        <HStack key={thresholds.join()} gap="24px">
          <Text fontSize="xs" w="72px" fontFamily="mono">
            [{thresholds.join(', ')}]
          </Text>
          {LEVELS.map((percent) => (
            <BatteryBadge
              key={percent}
              percent={percent}
              thresholds={thresholds}
            />
          ))}
        </HStack>
      ))}
    </VStack>
  ),
};

/** No reading available — em dash label, empty casing. */
export const Unknown: Story = {
  args: { percent: null },
};

/** Glyph alone, for tight rows where the number is shown elsewhere. */
export const HideLabel: Story = {
  args: { hideLabel: true },
};

/** `iconHeight` overrides the recipe's glyph height. */
export const IconHeights: Story = {
  render: () => (
    <VStack align="start" gap="12px">
      {['12px', '16px', '24px', '40px'].map((iconHeight) => (
        <HStack key={iconHeight} gap="12px">
          <Text fontSize="xs" w="48px" fontFamily="mono">
            {iconHeight}
          </Text>
          <BatteryBadge percent={64} iconHeight={iconHeight} />
        </HStack>
      ))}
    </VStack>
  ),
};

/**
 * The casing and terminal draw in `currentColor`, so they inherit from the
 * surrounding text; only the charge bar is coloured by level.
 */
export const InheritedColor: Story = {
  render: () => (
    <HStack gap="24px">
      <BatteryBadge percent={87} color="blue.500" />
      <BatteryBadge percent={87} color="purple.500" />
      <BatteryBadge percent={87} color="fg.muted" />
    </HStack>
  ),
};
