import { useCallback, useEffect, useRef, useState } from 'react';
import { Box, chakra } from '@chakra-ui/react';
import type { Scene, SiteMap } from '@rmf2-ui/data';
import { useSceneViewer2DViewport } from './use-scene-viewer-2d';
import { SceneRenderer } from '../../classes/scene-renderer';
import type {
  SceneLocation,
  SceneEffect,
  SceneMarker,
  ScenePath,
  SceneRendererOptions,
} from '../../classes/scene-renderer';

/**
 * Bottom to top. Goal effects go under the node dots, which is where a ring
 * belongs, and plans go over the robots so a route stays readable under one.
 */
const LAYERS = [
  'background',
  'edges',
  'goals',
  'nodes',
  'orders',
  'robots',
  'plans',
];

/** The layers "fit" frames: the map itself, not what is moving over it. */
const MAP_LAYERS = ['edges', 'nodes'];

/**
 * The drawing options belong to the renderer, which documents them and fills
 * in its own defaults.
 */
export interface SceneViewer2DViewportProps extends SceneRendererOptions {
  /** Index of the initial layout to display. Defaults to 0. */
  initialLayoutIndex?: number;
}

/** The positions of `layout`'s nodes, by id. Empty when nothing is loaded. */
function nodePositions(
  lifData: SiteMap.LifData | null,
  layoutIndex: number | null,
) {
  const layout = layoutIndex === null ? null : lifData?.layouts[layoutIndex];
  return new Map<string, SceneLocation>(
    (layout?.nodes ?? []).map((node) => [node.nodeId, node.nodePosition]),
  );
}

export function SceneViewer2DViewport(props: SceneViewer2DViewportProps) {
  const { initialLayoutIndex = 0 } = props;
  const {
    mapClient,
    sceneClient,
    robotClient,
    setLoadStatus,
    setLoadMessage,
    lifDataRef,
    currentLayoutIndex,
    setCurrentLayoutIndex,
    zoomHandlerRef,
    targetZoom,
    robots,
    selectedRobotId,
    setSelectedRobotId,
    plansByRobotRef,
    planStep,
    planDataRevision,
    planModeActive,
    goalInfo,
    pickNode,
  } = useSceneViewer2DViewport();

  const [background, setBackground] = useState<Scene.Background | null>(null);

  const rendererRef = useRef<SceneRenderer | null>(null);
  const options = props as SceneRendererOptions;

  // Initialize the renderer on container creation: it draws the scene and
  // works the camera, and owns every element inside the container.
  const containerRef = useCallback(
    (node: HTMLDivElement) => {
      const renderer = new SceneRenderer({
        container: node,
        zoomHandler: zoomHandlerRef.current,
        ...options,
      });
      renderer.attachLayersToScene(LAYERS);
      rendererRef.current = renderer;
      return () => {
        renderer.destroy();
        rendererRef.current = null;
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [zoomHandlerRef],
  );

  useEffect(() => {
    setLoadStatus('loading');
    setCurrentLayoutIndex(null);
    let cancelled = false;

    async function load() {
      try {
        const data = await mapClient.getMapData();
        if (cancelled) return;

        if (data.layouts.length === 0) {
          setLoadStatus('error');
          setLoadMessage({
            title: 'No layouts',
            description: 'The map contains no layouts.',
          });
          return;
        }

        // TODO(anyone): allow controls of multiple layouts
        const initial = data.layouts[initialLayoutIndex]
          ? initialLayoutIndex
          : 0;

        lifDataRef.current = data;
        setCurrentLayoutIndex(initial);
        setLoadStatus('success');
      } catch (err) {
        if (cancelled) return;
        setLoadStatus('error');
        setLoadMessage({
          title: 'Failed to load map',
          description: err instanceof Error ? err.message : 'Unknown error',
        });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [
    mapClient,
    initialLayoutIndex,
    setLoadStatus,
    setLoadMessage,
    lifDataRef,
    setCurrentLayoutIndex,
  ]);

  useEffect(() => {
    if (!sceneClient) return;
    let cancelled = false;

    const load = async () => {
      const bg = await sceneClient.getBackground();
      if (!cancelled) setBackground(bg);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [sceneClient]);

  useEffect(() => {
    rendererRef.current?.setLayer(
      'background',
      background?.type === 'image'
        ? {
            pickable: false,
            components: [
              {
                kind: 'image',
                id: 'background',
                href: background.imageUrl,
                position: background.offset,
                size: background.scale,
                rotation: background.rotation,
              },
            ],
          }
        : {},
    );
  }, [background]);

  useEffect(() => {
    const nodeById = nodePositions(lifDataRef.current, currentLayoutIndex);
    const layout =
      currentLayoutIndex === null
        ? null
        : lifDataRef.current?.layouts[currentLayoutIndex];

    rendererRef.current?.setLayer('edges', {
      pickable: false,
      components: (layout?.edges ?? []).flatMap((edge) => {
        const start = nodeById.get(edge.startNodeId);
        const end = nodeById.get(edge.endNodeId);
        if (!start || !end) return [];
        return [
          { kind: 'edge' as const, id: edge.edgeId, start, end, opacity: 0.25 },
        ];
      }),
    });
  }, [lifDataRef, currentLayoutIndex]);

  // A node wears the colour of the robot whose goal it is, so this is redrawn
  // when the goals change as well as when the layout does.
  useEffect(() => {
    const nodeById = nodePositions(lifDataRef.current, currentLayoutIndex);
    const goalColors = new Map(
      Object.entries(goalInfo.goals).map(([robotId, nodeId]) => [
        nodeId,
        robotClient.getRobotColor(robotId),
      ]),
    );

    rendererRef.current?.setLayer('nodes', {
      cursor: planModeActive ? 'crosshair' : undefined,
      components: [...nodeById].map(([nodeId, position]) => ({
        kind: 'node' as const,
        id: nodeId,
        position,
        label: { text: nodeId },
        color: goalColors.get(nodeId),
      })),
    });
  }, [lifDataRef, currentLayoutIndex, goalInfo, planModeActive, robotClient]);

  useEffect(() => {
    const nodeById = nodePositions(lifDataRef.current, currentLayoutIndex);

    rendererRef.current?.setLayer('goals', {
      pickable: false,
      components: Object.entries(goalInfo.goals).flatMap(
        ([robotId, nodeId]) => {
          const position = nodeById.get(nodeId);
          if (!position) return [];
          const effects: SceneEffect[] = [];
          if (robotId === goalInfo.armedRobotId) {
            effects.push({
              kind: 'effect',
              id: `${robotId}-armed`,
              position,
              size: 2.4,
              fill: robotClient.getRobotColor(robotId),
              opacity: 0.3,
            });
          }
          effects.push({
            kind: 'effect',
            id: `${robotId}-goal`,
            position,
            size: 1.8,
            opacity: 0.35,
          });
          return effects;
        },
      ),
    });
  }, [lifDataRef, currentLayoutIndex, goalInfo, robotClient]);

  // The route each robot was given: solid where the order is released, dashed
  // for the horizon it has not been cleared into yet.
  useEffect(() => {
    if (currentLayoutIndex === null) {
      rendererRef.current?.clearLayer('orders');
      return;
    }

    const nodeById = nodePositions(lifDataRef.current, currentLayoutIndex);
    const paths: ScenePath[] = [];
    const effects: SceneEffect[] = [];

    for (const robot of robots) {
      if (robot.nodeStates.length === 0) continue;
      const color = robotClient.getRobotColor(robot.robotId);
      const sorted = [...robot.nodeStates].sort(
        (a, b) => a.sequenceId - b.sequenceId,
      );

      const startX = robot.x ?? nodeById.get(robot.lastNodeId ?? '')?.x;
      const startY = robot.y ?? nodeById.get(robot.lastNodeId ?? '')?.y;
      const points: Array<SceneLocation & { released: boolean }> = [];
      if (startX != null && startY != null) {
        points.push({ x: startX, y: startY, released: true });
      }

      for (const state of sorted) {
        const position =
          nodeById.get(state.nodeId) ??
          (state.position
            ? { x: state.position[0], y: state.position[1] }
            : null);
        if (!position) continue;
        points.push({ ...position, released: state.released });
        effects.push({
          kind: 'effect',
          id: `${robot.robotId}-${state.sequenceId}`,
          position,
          size: 0.6,
          fill: color,
          opacity: state.released ? 1 : 0.5,
        });
      }
      if (points.length < 2) continue;

      const width = 0.5;
      const released = points.filter((p) => p.released);
      const horizon = points.filter((p) => !p.released);
      if (released.length >= 2) {
        paths.push({
          kind: 'path',
          id: `${robot.robotId}-released`,
          points: released,
          color,
          width,
        });
      }
      if (horizon.length >= 2) {
        paths.push({
          kind: 'path',
          id: `${robot.robotId}-horizon`,
          points: horizon,
          color,
          width,
          dash: '4 4',
        });
      }
    }

    // The dots go in first, so the routes are drawn over them.
    rendererRef.current?.setLayer('orders', {
      pickable: false,
      components: [...effects, ...paths],
    });
  }, [lifDataRef, currentLayoutIndex, robots, robotClient]);

  // Robot states come from their own subscription, which does not wait for the
  // map, and their positions are theirs rather than the layout's. Nothing is
  // drawn until a layout has loaded: the camera is only fitted then, so a
  // marker drawn before it sits at an arbitrary scale behind the loading
  // overlay and jumps once the map arrives. The routes above are the same.
  useEffect(() => {
    if (currentLayoutIndex === null) {
      rendererRef.current?.clearLayer('robots');
      return;
    }

    const markers: SceneMarker[] = [];
    for (const robot of robots) {
      if (robot.x == null || robot.y == null) continue;
      markers.push({
        kind: 'marker',
        id: robot.robotId,
        position: { x: robot.x, y: robot.y },
        heading: robot.theta ?? 0,
        color: robotClient.getRobotColor(robot.robotId),
        label: { text: robot.robotId },
        selected: robot.robotId === selectedRobotId,
      });
    }
    rendererRef.current?.setLayer('robots', { components: markers });
  }, [currentLayoutIndex, robots, selectedRobotId, robotClient]);

  // The plan being scrubbed through: the whole route faintly, the part walked
  // so far over it, and a ghost at the step in hand.
  useEffect(() => {
    const nodeById = nodePositions(lifDataRef.current, currentLayoutIndex);
    const paths: ScenePath[] = [];
    const effects: SceneEffect[] = [];

    for (const [robotId, waypoints] of Object.entries(
      plansByRobotRef.current.byRobot,
    )) {
      if (waypoints.length === 0) continue;
      const color = robotClient.getRobotColor(robotId);
      const step = Math.min(planStep, waypoints.length - 1);
      const positions = waypoints.map((wp) => nodeById.get(wp.name));
      const route = positions.filter((position) => position !== undefined);
      if (route.length === 0) continue;

      const width = 2;
      paths.push({
        kind: 'path',
        id: `${robotId}-plan`,
        points: route,
        color,
        width,
        dash: '8 4',
        opacity: 0.2,
        rounded: true,
      });
      if (step > 0) {
        paths.push({
          kind: 'path',
          id: `${robotId}-plan-walked`,
          points: positions
            .slice(0, step + 1)
            .filter((position) => position !== undefined),
          color,
          width,
          dash: '8 4',
          opacity: 0.55,
          rounded: true,
        });
      }

      positions.forEach((position, index) => {
        if (!position) return;
        effects.push({
          kind: 'effect',
          id: `${robotId}-plan-${index}`,
          position,
          shape: 'diamond',
          size: 0.8,
          fill: color,
          opacity: index <= step ? 0.9 : 0.3,
        });
      });

      const ghost = positions[step];
      if (ghost) {
        effects.push({
          kind: 'effect',
          id: `${robotId}-plan-ghost`,
          position: ghost,
          size: 1.2,
          fill: color,
          opacity: 0.55,
        });
      }
    }

    rendererRef.current?.setLayer('plans', {
      pickable: false,
      components: [...effects, ...paths],
    });
  }, [
    lifDataRef,
    currentLayoutIndex,
    plansByRobotRef,
    planStep,
    planDataRevision,
    robotClient,
  ]);

  useEffect(() => {
    rendererRef.current?.zoomTo(targetZoom);
  }, [targetZoom]);

  // Frames the layout when it loads, and again whenever it is switched, then
  // leaves the same fit behind as a command: fitting is not state, so the
  // controls call `fit('map')` and this runs again after a pan or a zoom.
  // It runs after the layer effects above, so there is something to frame.
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || currentLayoutIndex === null) return;

    renderer.resetZoom(MAP_LAYERS);
    return zoomHandlerRef.current.registerFitMode('map', () =>
      renderer.resetZoom(MAP_LAYERS),
    );
  }, [zoomHandlerRef, currentLayoutIndex]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;

    return renderer.onPick((pick) => {
      if (pick?.layerId === 'nodes') {
        if (planModeActive) pickNode(pick.entryId);
      } else if (pick?.layerId === 'robots') {
        setSelectedRobotId((current) =>
          current === pick.entryId ? null : pick.entryId,
        );
      }
    });
  }, [planModeActive, pickNode, setSelectedRobotId]);

  return (
    <Box
      position="relative"
      w="100%"
      h="100%"
      overflow="hidden"
      borderWidth="1px"
      borderRadius="lg"
    >
      <Box
        position="absolute"
        inset={0}
        bg={
          background?.type === 'color'
            ? background.color
            : { base: 'white', _dark: 'black' }
        }
        _dark={{ filter: 'invert(1)' }}
      />
      <chakra.div
        ref={containerRef}
        position="relative"
        w="100%"
        h="100%"
        fontWeight="semibold"
        letterSpacing="normal"
        color="gray.500"
        css={{
          '& [data-entry-kind="image"]': {
            filter: { base: 'none', _dark: 'invert(1)' },
          },
        }}
      />
    </Box>
  );
}
