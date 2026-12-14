import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from './utils';
import {
  PendingRoot,
  PendingOverlay,
  PendingSpinner,
} from '@/components/pending/pending';

describe('PendingRoot', () => {
  it('renders without crashing', () => {
    const { container } = render(<PendingRoot />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders children', () => {
    render(<PendingRoot>Loading...</PendingRoot>);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('accepts additional chakra props', () => {
    render(<PendingRoot data-testid="pending-root" />);
    expect(screen.getByTestId('pending-root')).toBeInTheDocument();
  });

  it('has displayName set', () => {
    expect(PendingRoot.displayName).toBe('Pending.Root');
  });
});

describe('PendingOverlay', () => {
  it('renders without crashing', () => {
    const { container } = render(<PendingOverlay />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('accepts additional chakra props', () => {
    render(<PendingOverlay data-testid="pending-overlay" />);
    expect(screen.getByTestId('pending-overlay')).toBeInTheDocument();
  });

  it('has displayName set', () => {
    expect(PendingOverlay.displayName).toBe('Pending.Overlay');
  });
});

describe('PendingSpinner', () => {
  it('renders without crashing', () => {
    const { container } = render(<PendingSpinner />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('accepts spinner props', () => {
    render(<PendingSpinner data-testid="pending-spinner" size="md" />);
    expect(screen.getByTestId('pending-spinner')).toBeInTheDocument();
  });
});

describe('PendingSpinner stacking', () => {
  /**
   * PendingOverlay is absolutely positioned and painted first, so a consumer
   * showing a spinner over it has to lift the spinner itself. A z-index is
   * enough: as a flex child of PendingRoot the spinner takes part in painting
   * order without being positioned.
   */
  it('forwards stacking props so a caller can lift it above the overlay', () => {
    render(<PendingSpinner data-testid="spinner" zIndex="1" />);
    expect(screen.getByTestId('spinner')).toHaveStyle({ zIndex: '1' });
  });
});
