import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from './utils';
import userEvent from '@testing-library/user-event';
import {
  DebugConfirmButton,
  DEFAULT_DEBUG_WARN_KEY,
  clearDebugWarn,
  readDebugWarn,
  writeDebugWarn,
} from '@/components/debug-confirm-button';

const OTHER_KEY = 'rmf2.debug.showWarning.clearPlan';

const renderButton = (
  props: Partial<React.ComponentProps<typeof DebugConfirmButton>> = {},
) => {
  const onConfirm = vi.fn();
  render(
    <DebugConfirmButton
      title="Submit plan task?"
      description="Dispatches the pending goals."
      onConfirm={onConfirm}
      {...props}
    >
      Submit
    </DebugConfirmButton>,
  );
  return { onConfirm, button: screen.getByRole('button', { name: 'Submit' }) };
};

describe('debug warn preference', () => {
  beforeEach(() => localStorage.clear());

  it('warns by default', () => {
    expect(readDebugWarn()).toBe(true);
    expect(readDebugWarn(OTHER_KEY)).toBe(true);
  });

  it('reads and writes the default key', () => {
    writeDebugWarn(false);
    expect(localStorage.getItem(DEFAULT_DEBUG_WARN_KEY)).toBe('false');
    expect(readDebugWarn()).toBe(false);
  });

  it('clears a key back to warning', () => {
    writeDebugWarn(false);
    writeDebugWarn(false, OTHER_KEY);

    clearDebugWarn();
    expect(localStorage.getItem(DEFAULT_DEBUG_WARN_KEY)).toBeNull();
    expect(readDebugWarn()).toBe(true);
    // Clearing one key leaves the others alone.
    expect(readDebugWarn(OTHER_KEY)).toBe(false);

    clearDebugWarn(OTHER_KEY);
    expect(readDebugWarn(OTHER_KEY)).toBe(true);
  });

  it('keeps keys independent', () => {
    writeDebugWarn(false, OTHER_KEY);
    expect(readDebugWarn(OTHER_KEY)).toBe(false);
    expect(readDebugWarn()).toBe(true);
  });
});

describe('DebugConfirmButton', () => {
  beforeEach(() => localStorage.clear());

  it('asks before running the action', async () => {
    const { onConfirm, button } = renderButton();
    await userEvent.click(button);
    expect(await screen.findByText('Submit plan task?')).toBeVisible();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('runs the action once confirmed', async () => {
    const { onConfirm, button } = renderButton();
    await userEvent.click(button);
    await userEvent.click(
      await screen.findByRole('button', { name: 'Confirm' }),
    );
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('drops the action on cancel', async () => {
    const { onConfirm, button } = renderButton();
    await userEvent.click(button);
    await userEvent.click(
      await screen.findByRole('button', { name: 'Cancel' }),
    );
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('remembers a dismissed warning under the default key', async () => {
    const { onConfirm, button } = renderButton();
    await userEvent.click(button);
    await userEvent.click(
      await screen.findByText("Don't show this warning again"),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(readDebugWarn()).toBe(false);
  });

  it('stores a dismissal under a custom warnKey', async () => {
    const { button } = renderButton({ warnKey: OTHER_KEY });
    await userEvent.click(button);
    await userEvent.click(
      await screen.findByText("Don't show this warning again"),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(readDebugWarn(OTHER_KEY)).toBe(false);
    // The shared default key is untouched.
    expect(readDebugWarn()).toBe(true);
  });

  it('skips the popover once its own key is dismissed', async () => {
    writeDebugWarn(false, OTHER_KEY);
    const { onConfirm, button } = renderButton({ warnKey: OTHER_KEY });
    await userEvent.click(button);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    // Chakra keeps the popover mounted while closed, so check visibility.
    expect(screen.getByText('Submit plan task?')).not.toBeVisible();
  });

  it('still warns when another key was dismissed', async () => {
    writeDebugWarn(false);
    const { onConfirm, button } = renderButton({ warnKey: OTHER_KEY });
    await userEvent.click(button);
    expect(await screen.findByText('Submit plan task?')).toBeVisible();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});

describe('warning text', () => {
  beforeEach(() => localStorage.clear());

  it('shows a default warning', async () => {
    const { button } = renderButton();
    await userEvent.click(button);
    expect(
      await screen.findByText('This might disrupt normal operation!'),
    ).toBeVisible();
  });

  it('takes a custom warning', async () => {
    const { button } = renderButton({
      warning: 'The fleet is live right now.',
    });
    await userEvent.click(button);
    expect(
      await screen.findByText('The fleet is live right now.'),
    ).toBeVisible();
    expect(
      screen.queryByText('This might disrupt normal operation!'),
    ).not.toBeInTheDocument();
  });

  it('leaves the warning out when null', async () => {
    const { button } = renderButton({ warning: null });
    await userEvent.click(button);
    expect(await screen.findByText('Submit plan task?')).toBeVisible();
    expect(
      screen.queryByText('This might disrupt normal operation!'),
    ).not.toBeInTheDocument();
  });
});
