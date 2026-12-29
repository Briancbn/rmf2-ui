import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from './utils';
import {
  BatteryBadge,
  batteryLevel,
  DEFAULT_BATTERY_THRESHOLDS,
} from '@/components/battery-badge';

/** The charge bar's group, which carries the level variant's styles. */
const chargeGroup = (container: HTMLElement) =>
  container.querySelector('[data-part="charge"]');

describe('batteryLevel', () => {
  it('defaults to the [20, 50] thresholds', () => {
    expect(DEFAULT_BATTERY_THRESHOLDS).toEqual([20, 50]);
    expect(batteryLevel(100)).toBe('normal');
    expect(batteryLevel(51)).toBe('normal');
    expect(batteryLevel(50)).toBe('low');
    expect(batteryLevel(21)).toBe('low');
    expect(batteryLevel(20)).toBe('critical');
    expect(batteryLevel(0)).toBe('critical');
  });

  it('reports an unknown level for a missing reading', () => {
    expect(batteryLevel(null)).toBe('unknown');
    expect(batteryLevel(undefined)).toBe('unknown');
  });

  it('honours custom thresholds', () => {
    expect(batteryLevel(40, [40, 80])).toBe('critical');
    expect(batteryLevel(60, [40, 80])).toBe('low');
    expect(batteryLevel(90, [40, 80])).toBe('normal');
  });
});

describe('BatteryBadge', () => {
  it('renders the rounded percentage', () => {
    render(<BatteryBadge percent={86.6} />);
    expect(screen.getByText('87%')).toBeInTheDocument();
  });

  it('renders an em dash when the reading is missing', () => {
    render(<BatteryBadge percent={null} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('labels itself for assistive tech', () => {
    render(<BatteryBadge percent={42} />);
    expect(screen.getByLabelText('Battery 42%')).toBeInTheDocument();
  });

  it('drops the text with hideLabel', () => {
    render(<BatteryBadge percent={42} hideLabel />);
    expect(screen.queryByText('42%')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Battery 42%')).toBeInTheDocument();
  });

  it('styles the charge bar per level from the recipe', () => {
    const { container: low } = render(<BatteryBadge percent={30} />);
    const { container: normal } = render(<BatteryBadge percent={90} />);
    expect(chargeGroup(low)?.className).not.toBe(
      chargeGroup(normal)?.className,
    );
  });

  it('moves the level boundary with custom thresholds', () => {
    const { container: byDefault } = render(<BatteryBadge percent={30} />);
    const { container: raised } = render(
      <BatteryBadge percent={30} thresholds={[40, 80]} />,
    );
    expect(chargeGroup(byDefault)?.className).not.toBe(
      chargeGroup(raised)?.className,
    );
  });

  it('forwards chakra props to the root', () => {
    const { container } = render(
      <BatteryBadge percent={50} data-testid="badge" color="blue.500" />,
    );
    expect(screen.getByTestId('badge')).toBeInTheDocument();
    expect(container.querySelector('[data-part="icon"]')).toBeInTheDocument();
  });
});
