import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Badge, Button, HStack, Stack, Text } from '@chakra-ui/react';
import { LuEye, LuRotateCcw, LuSend, LuTrash2 } from 'react-icons/lu';
import {
  DebugConfirmButton,
  DEFAULT_DEBUG_WARN_KEY,
  clearDebugWarn,
  writeDebugWarn,
} from '../src/components/debug-confirm-button';

const CLEAR_PLAN_KEY = 'rmf2.debug.showWarning.clearPlan';

/** Keys the stories use, shown even before anything is written to them. */
const KNOWN_KEYS = [DEFAULT_DEBUG_WARN_KEY, CLEAR_PLAN_KEY];
const KEY_PREFIX = 'rmf2.debug.';

/** Known keys plus anything else under the prefix, e.g. a key typed in a control. */
function listWarnKeys(): string[] {
  const keys = new Set(KNOWN_KEYS);
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key?.startsWith(KEY_PREFIX)) keys.add(key);
    }
  } catch {
    /* ignore */
  }
  return [...keys].sort();
}

/**
 * Shows what each warn key currently holds and clears it again. Polls, because
 * the button writes to `localStorage` without telling anyone.
 */
function WarnKeyInspector() {
  const [entries, setEntries] = React.useState<[string, string | null][]>([]);

  React.useEffect(() => {
    const read = () => {
      try {
        setEntries(listWarnKeys().map((k) => [k, localStorage.getItem(k)]));
      } catch {
        setEntries([]);
      }
    };
    read();
    const id = setInterval(read, 300);
    return () => clearInterval(id);
  }, []);

  const stored = entries.filter(([, value]) => value != null);

  return (
    <Stack
      gap="8px"
      p="12px"
      borderWidth="1px"
      borderColor="border"
      borderRadius="md"
      maxW="520px"
    >
      <HStack justify="space-between">
        <Text fontSize="xs" fontWeight="bold" textTransform="uppercase">
          localStorage
        </Text>
        <Button
          size="2xs"
          variant="subtle"
          disabled={stored.length === 0}
          onClick={() => stored.forEach(([key]) => clearDebugWarn(key))}
        >
          <LuRotateCcw />
          Clear all
        </Button>
      </HStack>

      {entries.map(([key, value]) => (
        <HStack key={key} gap="8px">
          <Text fontSize="2xs" fontFamily="mono" flex="1" minW={0} truncate>
            {key}
          </Text>
          <Badge
            size="sm"
            variant="subtle"
            colorPalette={value == null ? 'green' : 'orange'}
          >
            {value == null ? 'unset — warns' : `${value} — dismissed`}
          </Badge>
          <Button
            size="2xs"
            variant="ghost"
            disabled={value == null}
            onClick={() => clearDebugWarn(key)}
          >
            Clear
          </Button>
        </HStack>
      ))}
    </Stack>
  );
}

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
  /**
   * Every story carries the inspector below it, so a dismissed warning is
   * visible and can be cleared without reaching for devtools.
   */
  decorators: [
    (Story: React.ComponentType) => (
      <Stack gap="16px" align="start">
        <Story />
        <WarnKeyInspector />
      </Stack>
    ),
  ],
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
        warnKey={CLEAR_PLAN_KEY}
      >
        <LuTrash2 />
        Clear
      </DebugConfirmButton>
    </HStack>
  ),
};

/**
 * Once a warning is dismissed the action runs on the first click. Dismiss it
 * from here, try the action, then clear the key in the inspector below.
 */
export const DismissedWarning: Story = {
  render: (args) => (
    <Stack gap="12px" align="start">
      <Button size="xs" variant="subtle" onClick={() => writeDebugWarn(false)}>
        Dismiss the default key
      </Button>
      <DebugConfirmButton {...args}>
        <LuSend />
        Submit
      </DebugConfirmButton>
    </Stack>
  ),
};
