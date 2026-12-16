import { useEffect, useState } from 'react';
import {
  Flex,
  Button,
  IconButton,
  Menu,
  Portal,
  Text,
  Tooltip,
} from '@chakra-ui/react';
import { LuPlus, LuMinus, LuChevronUp } from 'react-icons/lu';
import { SceneViewer2DPanel } from './scene-viewer-2d-panel';
import type { SceneViewer2DPanelProps } from './scene-viewer-2d-panel';
import { useSceneViewer2DControls } from './use-scene-viewer-2d';
import type { FitMode } from './use-scene-viewer-2d';

const iconButtonProps = {
  size: 'sm',
  variant: 'surface',
  pointerEvents: 'auto',
  borderRadius: '2xl',
  css: { _icon: { width: '18px', height: '18px' } },
} as const;

// ─── Zoom ────────────────────────────────────────────────────────────────────

interface SceneViewer2DZoomControlsProps {
  zoomStep?: number;
  zoomPresets?: number[];
}

export function SceneViewer2DZoomControls({
  zoomStep = 1.25,
  zoomPresets = [25, 50, 100, 150, 200],
}: SceneViewer2DZoomControlsProps) {
  const { zoomHandlerRef, setTargetZoom } = useSceneViewer2DControls();
  // Seeded from the handler, since the map may have fitted (and set the zoom)
  // before this mounted. Rounding here means a wheel gesture only re-renders
  // when the whole percentage changes.
  const [zoomDisplay, setZoomDisplay] = useState(() =>
    Math.round(zoomHandlerRef.current.get()),
  );

  useEffect(
    () =>
      zoomHandlerRef.current.subscribe((zoom) =>
        setZoomDisplay(Math.round(zoom)),
      ),
    [zoomHandlerRef],
  );

  return (
    <Flex gap="10px" align="center">
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <IconButton
            aria-label="Zoom out"
            onClick={() => setTargetZoom(zoomDisplay / zoomStep)}
            {...iconButtonProps}
          >
            <LuMinus />
          </IconButton>
        </Tooltip.Trigger>
        <Portal>
          <Tooltip.Positioner>
            <Tooltip.Content>Zoom out</Tooltip.Content>
          </Tooltip.Positioner>
        </Portal>
      </Tooltip.Root>

      <Menu.Root>
        <Menu.Trigger asChild>
          <Button
            size="xs"
            variant="ghost"
            minW="3.5em"
            px={2}
            fontWeight={600}
          >
            <Text fontSize="xs">{zoomDisplay}%</Text>
          </Button>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content>
              {zoomPresets.map((preset) => (
                <Menu.Item
                  key={preset}
                  value={String(preset)}
                  fontWeight={zoomDisplay === preset ? 'semibold' : 'normal'}
                  onClick={() => setTargetZoom(preset)}
                >
                  {preset}%
                </Menu.Item>
              ))}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>

      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <IconButton
            aria-label="Zoom in"
            onClick={() => setTargetZoom(zoomDisplay * zoomStep)}
            {...iconButtonProps}
          >
            <LuPlus />
          </IconButton>
        </Tooltip.Trigger>
        <Portal>
          <Tooltip.Positioner>
            <Tooltip.Content>Zoom in</Tooltip.Content>
          </Tooltip.Positioner>
        </Portal>
      </Tooltip.Root>
    </Flex>
  );
}

// ─── Fit mode ────────────────────────────────────────────────────────────────

const DEFAULT_FIT_MODES: { value: FitMode; label: string }[] = [
  { value: 'map', label: 'Map' },
  { value: 'robots', label: 'Robots' },
  { value: 'all', label: 'All' },
];

interface SceneViewer2DFitModeControlsProps {
  fitModes?: { value: FitMode; label: string }[];
  /** Mode the button starts on. Defaults to 'map'. */
  initialFitMode?: FitMode;
}

export function SceneViewer2DFitModeControls({
  fitModes = DEFAULT_FIT_MODES,
  initialFitMode = 'map',
}: SceneViewer2DFitModeControlsProps) {
  const { zoomHandlerRef } = useSceneViewer2DControls();
  // Only this button reads the mode, so it stays out of the viewer's context:
  // changing it re-renders the control, not every consumer.
  const [fitMode, setFitMode] = useState<FitMode>(initialFitMode);
  const current = fitModes.find((m) => m.value === fitMode)?.label ?? 'Fit';

  const fit = (mode: FitMode) => {
    setFitMode(mode);
    zoomHandlerRef.current.fit(mode);
  };

  return (
    <Flex align="center">
      <Button
        size="xs"
        variant="outline"
        _hover={{ bg: 'gray.200' }}
        borderLeftRadius="lg"
        borderRightRadius="0px"
        flexShrink={0}
        onClick={() => zoomHandlerRef.current.fit(fitMode)}
      >
        Fit {current}
      </Button>

      <Menu.Root>
        <Menu.Trigger asChild>
          <Button
            size="xs"
            variant="outline"
            _hover={{ bg: 'gray.200' }}
            borderLeftRadius={0}
            borderRightRadius="lg"
            borderLeft="1px solid"
            borderLeftColor="whiteAlpha.300"
            px={1.5}
            minW={0}
          >
            <LuChevronUp />
          </Button>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content>
              {fitModes.map(({ value, label }) => (
                <Menu.Item
                  key={value}
                  value={value}
                  fontWeight={fitMode === value ? 'semibold' : 'normal'}
                  disabled={!zoomHandlerRef.current.canFit(value)}
                  onClick={() => fit(value)}
                >
                  {label}
                </Menu.Item>
              ))}
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </Flex>
  );
}

// ─── Combined ────────────────────────────────────────────────────────────────

export function SceneViewer2DControls(props: SceneViewer2DPanelProps) {
  return (
    <SceneViewer2DPanel
      variant="bottom-left"
      borderWidth="0px"
      pointerEvents="auto"
      gap="10px"
      {...props}
    >
      <SceneViewer2DZoomControls />
      <SceneViewer2DFitModeControls />
    </SceneViewer2DPanel>
  );
}
