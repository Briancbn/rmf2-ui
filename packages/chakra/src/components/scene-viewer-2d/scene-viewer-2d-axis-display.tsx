import { chakra } from '@chakra-ui/react';

export const SceneViewer2DAxisDisplay = chakra('div', {
  base: {
    position: 'absolute',
    top: '12px',
    left: '12px',
    pointerEvents: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '1',
    fontSize: 'xs',
    fontWeight: 'semibold',
    color: 'fg.muted',
    lineHeight: '1',
    userSelect: 'none',
  },
});

SceneViewer2DAxisDisplay.displayName = 'SceneViewer2D.AxisDisplay';
