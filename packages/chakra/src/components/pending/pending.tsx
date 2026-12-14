import { Spinner, chakra, useSlotRecipe } from '@chakra-ui/react';
import type { HTMLChakraProps, SpinnerProps } from '@chakra-ui/react';

export interface PendingRootProps extends HTMLChakraProps<'div'> {}

export const PendingRoot = chakra('div', {
  base: {
    position: 'absolute',
    inset: '0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

PendingRoot.displayName = 'Pending.Root';

export interface PendingOverlayProps extends HTMLChakraProps<'div'> {}

export const PendingOverlay = chakra('div', {
  base: {
    position: 'absolute',
    inset: '0',
    bg: { base: 'bg/80', _dark: 'bg/70' },
  },
});

PendingOverlay.displayName = 'Pending.Overlay';

export interface PendingSpinnerProps extends SpinnerProps {}
export function PendingSpinner(props: PendingSpinnerProps) {
  const recipe = useSlotRecipe({ key: 'pending' });
  const styles = recipe();
  return (
    <Spinner
      css={styles.spinner}
      size="xl"
      borderWidth="5px"
      // PendingOverlay is absolutely positioned and painted first, so a
      // static spinner ends up behind it. Both are needed: the z-index
      // applies as a flex child of PendingRoot, the position covers the
      // spinner being nested in something else.
      position="relative"
      zIndex="1"
      {...props}
    />
  );
}
