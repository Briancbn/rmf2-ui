import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, HStack, Stack, Text } from '@chakra-ui/react';
import { LuEye, LuSend, LuTrash2 } from 'react-icons/lu';
import {
  DebugConfirmButton,
  DEFAULT_DEBUG_WARN_KEY,
  writeDebugWarn,
} from '../src/components/debug-confirm-button';

const meta = {
  title: 'RMF2-UI/DebugConfirmButton',
  component: DebugConfirmButton,
  tags: ['autodocs'],
  args: {
    title: 'Submit plan task?',
    description: 'This will dispatch 3 goals to the plan server.',
    children: 'Submit',
    size: 'xs',
    variant: 'outline',
    colorPalette: 'green',
  },
  argTypes: {
    warnKey: {
      control: 'text',
      description:
        '`localStorage` key for the "don\'t warn again" preference. ' +
        'Buttons sharing a key are dismissed together.',
    },
    onConfirm: { action: 'confirmed' },
  },
} satisfies Meta<typeof DebugConfirmButton>;

export default meta;
type Story = StoryObj<typeof DebugConfirmButton>;

export const Default: Story = {};

/**
 * Two buttons on the default key: dismissing the warning on either silences
 * both, since the preference is stored per key, not per button.
 */
export const SharedWarnKey: Story = {
  render: (args) => (
    <HStack gap="8px">
      <DebugConfirmButton {...args} title="Preview plan?" colorPalette="blue">
        <LuEye />
        Preview
      </DebugConfirmButton>
      <DebugConfirmButton {...args} title="Submit plan task?">
        <LuSend />
        Submit
      </DebugConfirmButton>
    </HStack>
  ),
};

/**
 * A destructive action can keep its own `warnKey`, so dismissing the warning
 * elsewhere does not silence it.
 */
export const SeparateWarnKeys: Story = {
  render: (args) => (
    <HStack gap="8px">
      <DebugConfirmButton {...args} title="Submit plan task?">
        <LuSend />
        Submit
      </DebugConfirmButton>
      <DebugConfirmButton
        {...args}
        title="Clear the whole plan?"
        description="Every pending goal is dropped. This cannot be undone."
        colorPalette="red"
        warnKey="rmf2.debug.showWarning.clearPlan"
      >
        <LuTrash2 />
        Clear
      </DebugConfirmButton>
    </HStack>
  ),
};

/**
 * Once a warning is dismissed the action runs on the first click. Use the
 * buttons below to set and clear the stored preference, then try the action.
 */
export const DismissedWarning: Story = {
  render: (args) => (
    <Stack gap="12px" align="start">
      <HStack gap="8px">
        <Button
          size="xs"
          variant="subtle"
          onClick={() => writeDebugWarn(false)}
        >
          Dismiss the warning
        </Button>
        <Button size="xs" variant="subtle" onClick={() => writeDebugWarn(true)}>
          Restore the warning
        </Button>
      </HStack>
      <DebugConfirmButton {...args}>
        <LuSend />
        Submit
      </DebugConfirmButton>
      <Text fontSize="xs" color="fg.muted" fontFamily="mono">
        {DEFAULT_DEBUG_WARN_KEY}
      </Text>
    </Stack>
  ),
};
