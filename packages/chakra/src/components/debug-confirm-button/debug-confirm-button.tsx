import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Button,
  Checkbox,
  HStack,
  Popover,
  Stack,
  Text,
} from '@chakra-ui/react';
import type { ButtonProps } from '@chakra-ui/react';
import {
  DEFAULT_DEBUG_WARN_KEY,
  readDebugWarn,
  writeDebugWarn,
} from './debug-warn-helpers';

const DEFAULT_WARNING = 'This might disrupt normal operation!';

export interface DebugConfirmButtonProps extends Omit<ButtonProps, 'onClick'> {
  /** Heading of the confirmation popover. */
  title: string;
  /** Body of the confirmation popover. */
  description: ReactNode;
  /** Run once the action is confirmed, or straight away once dismissed. */
  onConfirm: () => void;
  /**
   * Line shown under the description, styled by the recipe's `warning` slot.
   * Pass `null` to leave it out.
   */
  warning?: ReactNode;
  /**
   * `localStorage` key holding this button's "don't warn again" preference.
   * Share one key between buttons to dismiss them together, or give a button
   * its own to keep its warning independent.
   */
  warnKey?: string;
}

/**
 * Button that asks for confirmation before running a disruptive debug action.
 * The confirmation can be dismissed for good, which is remembered under
 * `warnKey`; after that the action runs on the first click.
 *
 * Takes Chakra's `Button` props except `onClick`, which the confirmation owns.
 *
 * The popover's own styles are hardcoded for now, theming to come later.
 */
export function DebugConfirmButton({
  title,
  description,
  onConfirm,
  warning = DEFAULT_WARNING,
  warnKey = DEFAULT_DEBUG_WARN_KEY,
  ...rest
}: DebugConfirmButtonProps) {
  const [open, setOpen] = useState(false);
  const [dontWarn, setDontWarn] = useState(false);

  const handleClick = () => {
    if (!readDebugWarn(warnKey)) {
      onConfirm();
    } else {
      setDontWarn(false);
      setOpen(true);
    }
  };

  const handleConfirm = () => {
    if (dontWarn) writeDebugWarn(false, warnKey);
    setOpen(false);
    onConfirm();
  };

  return (
    <Popover.Root open={open} onOpenChange={(e) => setOpen(e.open)}>
      <Popover.Anchor asChild>
        <Button onClick={handleClick} {...rest} />
      </Popover.Anchor>
      <Popover.Positioner>
        <Popover.Content maxW="260px">
          <Popover.Arrow />
          <Popover.Body>
            <Stack gap={3}>
              <Text fontSize="sm" fontWeight="medium">
                {title}
              </Text>
              <Text fontSize="xs" color="fg.muted">
                {description}
              </Text>
              {warning && (
                <Text fontSize="xs" color="fg.warning">
                  {warning}
                </Text>
              )}
              <Checkbox.Root
                size="sm"
                checked={dontWarn}
                onCheckedChange={(e) => setDontWarn(!!e.checked)}
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label fontSize="xs">
                  {"Don't show this warning again"}
                </Checkbox.Label>
              </Checkbox.Root>
              <HStack gap={2} justify="flex-end">
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
                <Button size="xs" variant="brand" onClick={handleConfirm}>
                  Confirm
                </Button>
              </HStack>
            </Stack>
          </Popover.Body>
        </Popover.Content>
      </Popover.Positioner>
    </Popover.Root>
  );
}
