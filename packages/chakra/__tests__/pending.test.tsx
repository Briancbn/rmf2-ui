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
   * PendingOverlay is absolutely positioned and rendered first, so a static
   * spinner is painted behind it and the wheel disappears behind the scrim.
   */
  it('sits above the overlay', () => {
    render(
      <PendingRoot>
        <PendingOverlay data-testid="overlay" />
        <PendingSpinner data-testid="spinner" />
      </PendingRoot>,
    );
    const spinner = screen.getByTestId('spinner');
    const overlay = screen.getByTestId('overlay');

    // The spinner comes after the overlay and carries its own stacking level.
    expect(overlay.compareDocumentPosition(spinner)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(spinner).toHaveStyle({ position: 'relative', zIndex: '1' });
  });

  it('lets a caller override the stacking', () => {
    render(<PendingSpinner data-testid="spinner" zIndex="5" />);
    expect(screen.getByTestId('spinner')).toHaveStyle({ zIndex: '5' });
  });
});
