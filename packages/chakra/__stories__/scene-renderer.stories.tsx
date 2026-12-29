import { useCallback, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Box, Button, HStack, Stack, Text } from '@chakra-ui/react';
import { SceneRenderer } from '../src/classes/scene-renderer';
import type {
  SceneComponent,
  SceneEdge,
  SceneLayerContent,
  SceneLocation,
  SceneNode,
  ScenePick,
  SceneRendererOptions,
} from '../src/classes/scene-renderer';

/**
 * The renderer owns its SVG, so a story only has to hand it a container and
 * the layers to draw: no React below this div. The layers are module
 * constants, so the mount callback can take them from the closure and run
 * once, the way a component would hold them in a ref.
 */
function SceneCanvas(props: {
  layers: { id: string; content: SceneLayerContent }[];
  options?: SceneRendererOptions;
  onReady?: (renderer: SceneRenderer) => void;
  height?: string;
}) {
  const { layers, options, onReady, height = '420px' } = props;
  const mount = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const renderer = new SceneRenderer({
      container: node,
      // Roomier than the viewer's default, so labels at the edge of a small
      // demo scene are not cut off by the frame.
      fitPadding: 0.08,
      ...options,
    });
    renderer.attachLayersToScene(layers.map((layer) => layer.id));
    for (const layer of layers) renderer.setLayer(layer.id, layer.content);
    renderer.resetZoom();
    onReady?.(renderer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Box
      ref={mount}
      h={height}
      w="100%"
      borderWidth="1px"
      borderColor="border.subtle"
      borderRadius="md"
      color="fg"
      overflow="hidden"
    />
  );
}

const meta = {
  title: 'RMF2-UI/SceneRenderer',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'The imperative renderer behind SceneViewer2D. Drag to pan, wheel to zoom: ' +
          'marks hold their size because every length is a multiple of one scene unit.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/**
 * Scenes are laid out in metres, the scale a real map comes in at. The label
 * font size is a scene length, and Chrome garbles text below roughly 0.2px of
 * one, which a scene a few units wide would land under.
 */
const CELL = 10;

/** A square grid of labelled nodes, wired up row by row and column by column. */
function grid(cols: number, rows: number, spacing: number) {
  const nodes: SceneNode[] = [];
  const edges: SceneEdge[] = [];
  const at = (col: number, row: number) => ({
    x: col * spacing,
    y: row * spacing,
  });
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const id = `P${row * cols + col + 1}`;
      nodes.push({
        kind: 'node',
        id,
        position: at(col, row),
        label: { text: id },
      });
      if (col > 0) {
        edges.push({
          kind: 'edge',
          id: `${id}-w`,
          start: at(col - 1, row),
          end: at(col, row),
        });
      }
      if (row > 0) {
        edges.push({
          kind: 'edge',
          id: `${id}-s`,
          start: at(col, row - 1),
          end: at(col, row),
        });
      }
    }
  }
  return { nodes, edges };
}

const GRAPH = grid(5, 4, CELL);

export const Graph: Story = {
  render: () => (
    <SceneCanvas
      layers={[
        { id: 'edges', content: { components: GRAPH.edges } },
        { id: 'nodes', content: { components: GRAPH.nodes } },
      ]}
    />
  ),
};

/**
 * Nodes drawn against the defaults: a size in scene units, a colour, and a
 * label parked somewhere other than above the dot.
 */
export const Nodes: Story = {
  render: () => (
    <SceneCanvas
      layers={[
        {
          id: 'nodes',
          content: {
            components: [
              {
                kind: 'node',
                id: 'default',
                position: { x: 0, y: 0 },
                label: { text: 'default' },
              },
              {
                kind: 'node',
                id: 'big',
                position: { x: 20, y: 0 },
                radius: 2,
                label: { text: 'radius 2', offset: { x: 0, y: 2.8 } },
              },
              {
                kind: 'node',
                id: 'small',
                position: { x: 40, y: 0 },
                radius: 0.5,
                label: { text: 'radius 0.5' },
              },
              {
                kind: 'node',
                id: 'coloured',
                position: { x: 60, y: 0 },
                color: '#dd6b20',
                label: { text: 'coloured', color: '#dd6b20' },
              },
              {
                kind: 'node',
                id: 'offset',
                position: { x: 80, y: 0 },
                label: { text: 'label below', offset: { x: 0, y: -2.4 } },
              },
            ],
          },
        },
      ]}
      height="260px"
    />
  ),
};

/**
 * Width, dash and opacity, all in one row of edges — each named by a label of
 * its own, which an edge places at the midpoint it works out from its ends.
 */
export const Edges: Story = {
  render: () => (
    <SceneCanvas
      layers={[
        {
          id: 'edges',
          content: {
            components: [
              {
                kind: 'edge',
                id: 'default',
                start: { x: 0, y: 30 },
                end: { x: 40, y: 30 },
                label: { text: 'default' },
              },
              {
                kind: 'edge',
                id: 'thick',
                start: { x: 0, y: 20 },
                end: { x: 40, y: 20 },
                width: 1,
                label: { text: 'width 1' },
              },
              {
                kind: 'edge',
                id: 'dashed',
                start: { x: 0, y: 10 },
                end: { x: 40, y: 10 },
                dash: '3 2',
                label: { text: 'dashed' },
              },
              {
                kind: 'edge',
                id: 'faint',
                start: { x: 0, y: 0 },
                end: { x: 40, y: 0 },
                color: '#3182ce',
                opacity: 0.3,
                width: 1.5,
                label: { text: 'faint, width 1.5', color: '#3182ce' },
              },
            ],
          },
        },
      ]}
      height="320px"
    />
  ),
};

/**
 * The two forms text comes in. A mark that needs naming carries a `label`,
 * drawn into its own group at the point it reports — a dot's centre, an edge's
 * midpoint, a route's middle vertex — so the text travels with it and a click
 * on the text picks the mark. A `label` component is for text with no mark
 * under it.
 */
export const Labels: Story = {
  render: () => (
    <SceneCanvas
      layers={[
        {
          id: 'marks',
          content: {
            components: [
              {
                kind: 'node',
                id: 'dot',
                position: { x: 0, y: 0 },
                label: { text: 'on a node' },
              },
              {
                kind: 'edge',
                id: 'line',
                start: { x: 20, y: 0 },
                end: { x: 60, y: 0 },
                label: { text: 'on an edge, at its midpoint' },
              },
              {
                kind: 'path',
                id: 'route',
                points: [
                  { x: 20, y: -20 },
                  { x: 40, y: -20 },
                  { x: 60, y: -20 },
                ],
                color: '#38a169',
                width: 1,
                label: { text: 'on a path', color: '#38a169' },
              },
              {
                kind: 'marker',
                id: 'robot-1',
                position: { x: 0, y: -20 },
                heading: Math.PI / 4,
                color: '#3182ce',
                label: { text: 'on a marker' },
              },
              {
                kind: 'label',
                id: 'title',
                text: 'a label of its own',
                position: { x: 30, y: 20 },
                bold: true,
              },
              {
                kind: 'label',
                id: 'aside',
                text: 'left-aligned, offset',
                position: { x: 0, y: 14 },
                textAnchor: 'start',
                offset: { x: 1, y: 0 },
                color: '#dd6b20',
              },
            ],
          },
        },
      ]}
      height="380px"
    />
  ),
};

/** Haloes, rings and step diamonds, the marks that say what a place means. */
export const Effects: Story = {
  render: () => (
    <SceneCanvas
      layers={[
        {
          id: 'nodes',
          content: {
            components: [
              {
                kind: 'node',
                id: 'halo-at',
                position: { x: 0, y: 0 },
                label: { text: 'halo' },
              },
              {
                kind: 'node',
                id: 'ring-at',
                position: { x: 30, y: 0 },
                label: { text: 'ring' },
              },
              {
                kind: 'node',
                id: 'diamond-at',
                position: { x: 60, y: 0 },
                label: { text: 'diamond' },
              },
            ],
          },
        },
        {
          id: 'effects',
          content: {
            components: [
              {
                kind: 'effect',
                id: 'halo',
                position: { x: 0, y: 0 },
                size: 2.4,
                fill: '#3182ce',
                opacity: 0.3,
              },
              {
                kind: 'effect',
                id: 'ring',
                position: { x: 30, y: 0 },
                size: 2,
                fill: 'none',
                stroke: '#38a169',
                strokeWidth: 0.4,
              },
              {
                kind: 'effect',
                id: 'diamond',
                position: { x: 60, y: 0 },
                size: 2,
                shape: 'diamond',
                fill: '#dd6b20',
                opacity: 0.9,
              },
            ],
          },
        },
      ]}
      height="260px"
    />
  ),
};

/** Markers point where their heading says, and one of them is selected. */
export const Markers: Story = {
  render: () => (
    <SceneCanvas
      layers={[
        {
          id: 'robots',
          content: {
            components: [0, 1, 2, 3].map((i) => ({
              kind: 'marker' as const,
              id: `robot-${i + 1}`,
              position: { x: i * 3 * CELL, y: 0 },
              heading: (i * Math.PI) / 2,
              color: ['#3182ce', '#dd6b20', '#38a169', '#805ad5'][i],
              label: { text: `robot-${i + 1}` },
              selected: i === 1,
            })),
          },
        },
      ]}
      height="260px"
    />
  ),
};

/** The same route three ways: plain, dashed and rounded, faint and wide. */
export const Paths: Story = {
  render: () => {
    const points = [
      { x: 0, y: 0 },
      { x: 20, y: 0 },
      { x: 20, y: 20 },
      { x: 50, y: 20 },
    ];
    const shift = (dy: number) => points.map((p) => ({ ...p, y: p.y + dy }));
    return (
      <SceneCanvas
        layers={[
          {
            id: 'paths',
            content: {
              components: [
                {
                  kind: 'path',
                  id: 'plain',
                  points: shift(0),
                  color: '#3182ce',
                },
                {
                  kind: 'path',
                  id: 'dashed',
                  points: shift(30),
                  color: '#dd6b20',
                  width: 1,
                  dash: '4 2',
                  rounded: true,
                },
                {
                  kind: 'path',
                  id: 'wide',
                  points: shift(60),
                  color: '#38a169',
                  width: 2,
                  opacity: 0.3,
                  rounded: true,
                },
              ],
            },
          },
        ]}
        height="360px"
      />
    );
  },
};

const TILE = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80">
     <rect width="80" height="80" fill="#e2e8f0"/>
     <path d="M0 40h80M40 0v80" stroke="#a0aec0" stroke-width="2"/>
   </svg>`,
)}`;

const LAYER_IDS = ['floor', 'edges', 'nodes', 'robots'];

/** Each view is a whole set of layers, shown in one call. */
const LAYER_VIEWS = [
  { label: 'Everything', shown: LAYER_IDS },
  { label: 'Graph only', shown: ['edges', 'nodes'] },
  { label: 'Robots on the floor', shown: ['floor', 'robots'] },
  { label: 'Nothing', shown: [] },
];

/**
 * Layers stack in the order they are attached and can be hidden without
 * losing what they hold: `setLayerVisibilities` writes one style per layer and
 * draws nothing. A panel hands over its whole state in one call rather than
 * toggling a layer at a time, so switching view never leaves the scene half
 * way between two of them. Clicks come back through `onPick`, naming the
 * layer and the entry.
 */
function LayersAndPickingDemo() {
  const rendererRef = useRef<SceneRenderer | null>(null);
  const [view, setView] = useState(0);
  const [pick, setPick] = useState<ScenePick | null>(null);

  const showView = (index: number) => {
    setView(index);
    const { shown } = LAYER_VIEWS[index];
    rendererRef.current?.setLayerVisibilities(
      LAYER_IDS.map((id) => ({ id, visible: shown.includes(id) })),
    );
  };

  return (
    <Stack gap={3}>
      <HStack gap={2}>
        {LAYER_VIEWS.map((option, index) => (
          <Button
            key={option.label}
            size="xs"
            variant={index === view ? 'solid' : 'outline'}
            onClick={() => showView(index)}
          >
            {option.label}
          </Button>
        ))}
      </HStack>
      <SceneCanvas
        layers={[
          {
            id: 'floor',
            content: {
              pickable: false,
              components: [
                {
                  kind: 'image',
                  id: 'tile',
                  href: TILE,
                  position: { x: -5, y: 35 },
                  size: 50,
                },
              ],
            },
          },
          { id: 'edges', content: { components: GRAPH.edges } },
          {
            id: 'nodes',
            content: { components: GRAPH.nodes, cursor: 'pointer' },
          },
          {
            id: 'robots',
            content: {
              components: [
                {
                  kind: 'marker',
                  id: 'robot-1',
                  position: { x: 10, y: 10 },
                  heading: Math.PI / 4,
                  color: '#3182ce',
                  label: { text: 'robot-1' },
                },
              ],
            },
          },
        ]}
        onReady={(renderer) => {
          rendererRef.current = renderer;
          renderer.onPick(setPick);
        }}
      />
      <Text fontSize="xs" fontFamily="mono">
        {pick
          ? `picked ${pick.kind} ${pick.entryId} in ${pick.layerId}`
          : 'click a mark'}
      </Text>
    </Stack>
  );
}

export const LayersAndPicking: Story = {
  render: () => <LayersAndPickingDemo />,
};

/** Marks in the scene: the grid's nodes, plus loose ones over the top. */
const STRESS_MARKS = 3000;
const STRESS_COLS = 30;
const STRESS_ROWS = 20;
const STRESS_COLORS = ['#3182ce', '#38a169', '#dd6b20', '#805ad5', '#d53f8c'];

/**
 * One mark of a kind picked at random, so a run covers every `draw` rather
 * than the cheapest one three thousand times over.
 */
function randomComponent(
  id: string,
  position: SceneLocation,
  color: string,
): SceneComponent {
  const near = () => ({
    x: position.x + (Math.random() - 0.5) * CELL * 2,
    y: position.y + (Math.random() - 0.5) * CELL * 2,
  });
  switch (Math.floor(Math.random() * 7)) {
    case 0:
      return { kind: 'node', id, position, color, radius: 0.6 };
    case 1:
      return {
        kind: 'effect',
        id,
        position,
        size: 1.2,
        shape: Math.random() < 0.5 ? 'diamond' : 'circle',
        fill: color,
        opacity: 0.6,
      };
    case 2:
      return {
        kind: 'marker',
        id,
        position,
        color,
        radius: 1,
        heading: Math.random() * Math.PI * 2,
      };
    case 3:
      return {
        kind: 'edge',
        id,
        start: position,
        end: near(),
        color,
        opacity: 0.5,
      };
    case 4:
      return {
        kind: 'path',
        id,
        points: [position, near(), near()],
        color,
        opacity: 0.6,
        rounded: true,
      };
    case 5:
      return { kind: 'label', id, position, text: id, color };
    default:
      return {
        kind: 'image',
        id,
        href: TILE,
        position,
        size: CELL / 2,
        rotation: Math.random() * 360,
      };
  }
}

/**
 * A scene big enough to feel. The graph is the same every run, so it is the
 * fixed half of the measurement; everything over it is thrown fresh.
 */
function stressScene(): { graph: SceneComponent[]; loose: SceneComponent[] } {
  const { nodes, edges } = grid(STRESS_COLS, STRESS_ROWS, CELL);
  const width = (STRESS_COLS - 1) * CELL;
  const height = (STRESS_ROWS - 1) * CELL;
  const loose: SceneComponent[] = [];
  for (let i = nodes.length; i < STRESS_MARKS; i++) {
    loose.push(
      randomComponent(
        `r${i}`,
        { x: Math.random() * width, y: Math.random() * height },
        STRESS_COLORS[i % STRESS_COLORS.length],
      ),
    );
  }
  // Edges under their nodes, as every other layer here stacks them.
  return { graph: [...edges, ...nodes], loose };
}

/**
 * Three thousand marks of every kind, redrawn on demand, for watching what a
 * real map costs. `setLayer` builds and attaches a layer's whole SVG in one
 * go, so the first number is that call and the second is when the frame it
 * caused reached the screen. Drag and wheel stay cheap however many marks
 * there are: zooming rewrites one custom property and redraws nothing.
 */
function StressDemo() {
  const rendererRef = useRef<SceneRenderer | null>(null);
  const [first] = useState(stressScene);
  const [stats, setStats] = useState<{ drawMs: number; frameMs: number }>();

  const randomize = () => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const next = stressScene();
    const started = performance.now();
    renderer.setLayer('graph', { components: next.graph, pickable: false });
    renderer.setLayer('loose', { components: next.loose });
    const drawMs = performance.now() - started;
    requestAnimationFrame(() =>
      setStats({ drawMs, frameMs: performance.now() - started }),
    );
  };

  const marks = first.graph.length + first.loose.length;

  return (
    <Stack gap={3}>
      <HStack gap={3}>
        <Button size="xs" variant="outline" onClick={randomize}>
          Randomize again
        </Button>
        <Text fontSize="xs" fontFamily="mono">
          {marks.toLocaleString()} marks
          {stats
            ? ` · built in ${stats.drawMs.toFixed(0)} ms · on screen in ${stats.frameMs.toFixed(0)} ms`
            : ' · press to redraw and time it'}
        </Text>
      </HStack>
      <SceneCanvas
        layers={[
          {
            id: 'graph',
            content: { components: first.graph, pickable: false },
          },
          { id: 'loose', content: { components: first.loose } },
        ]}
        onReady={(renderer) => {
          rendererRef.current = renderer;
        }}
        height="520px"
      />
    </Stack>
  );
}

export const Stress: Story = {
  render: () => <StressDemo />,
};
