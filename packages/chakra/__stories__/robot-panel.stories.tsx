import type React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Box } from '@chakra-ui/react';
import { Robot } from '@rmf2-ui/data';
import { RobotPanel } from '../src/components/robot-panel';

const DUMMY_ROBOTS: Robot.State[] = [
  {
    robotId: 'AMR-001',
    connection: 'ONLINE',
    batteryPercent: 87,
    x: 1.23,
    y: 4.56,
    theta: 0.5,
    lastNodeId: 'node-12',
    operatingMode: 'AUTOMATIC',
    actionStates: [],
    nodeStates: [],
    edgeStates: [],
  },
  {
    robotId: 'AMR-002',
    connection: 'ONLINE',
    batteryPercent: 42,
    x: 5.1,
    y: 2.3,
    theta: -1.2,
    lastNodeId: 'node-07',
    operatingMode: 'AUTOMATIC',
    actionStates: [],
    nodeStates: [],
    edgeStates: [],
  },
  {
    robotId: 'AMR-003',
    connection: 'OFFLINE',
    batteryPercent: 0,
    x: 0,
    y: 0,
    theta: 0,
    lastNodeId: null,
    operatingMode: null,
    actionStates: [],
    nodeStates: [],
    edgeStates: [],
  },
];

/** Generate more robots than one page holds, to exercise `pageSize`. */
const createRobots = (count: number): Robot.State[] =>
  Array.from({ length: count }, (_, i) => ({
    robotId: `AMR-${String(i + 1).padStart(3, '0')}`,
    connection: i % 5 === 0 ? 'OFFLINE' : 'ONLINE',
    batteryPercent: (i * 7) % 100,
    x: i * 1.5,
    y: i * -0.5,
    theta: (i * Math.PI) / 6,
    lastNodeId: `node-${i + 1}`,
    operatingMode: i % 5 === 0 ? null : 'AUTOMATIC',
    actionStates: [],
    nodeStates: [],
    edgeStates: [],
  }));

const meta = {
  title: 'RMF2-UI/RobotPanel',
  tags: ['autodocs'],
  parameters: {
    backgrounds: { disable: true },
    // Drop Storybook's own 1rem padding so the decorator below can size
    // itself against the viewport exactly.
    layout: 'fullscreen',
  },
  /**
   * Give every story a definite full-screen height to grow into. The global
   * preview decorator only sets `minH`, which a percentage height cannot
   * resolve against; the offset accounts for that decorator's `p={4}`.
   */
  decorators: [
    (Story: React.ComponentType) => (
      <Box h="calc(100vh - 32px)" w="100%">
        <Story />
      </Box>
    ),
  ],
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(DUMMY_ROBOTS);
    return (
      <RobotPanel.Root robotClient={mockRobotClient}>
        <RobotPanel.InfoList />
        <RobotPanel.Card />
      </RobotPanel.Root>
    );
  },
};

export const WithSelection: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(DUMMY_ROBOTS);
    return (
      <RobotPanel.Root robotClient={mockRobotClient} autoSelectFirst>
        <RobotPanel.InfoList />
        <RobotPanel.Card />
      </RobotPanel.Root>
    );
  },
};

/** List only — no selected-card detail. */
export const ListOnly: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(DUMMY_ROBOTS);
    return (
      <RobotPanel.Root robotClient={mockRobotClient}>
        <RobotPanel.InfoList />
      </RobotPanel.Root>
    );
  },
};

export const Empty: Story = {
  render: () => {
    const emptyRobotClient = new Robot.MockClient([]);
    return (
      <RobotPanel.Root robotClient={emptyRobotClient}>
        <RobotPanel.InfoList />
        <RobotPanel.Card />
      </RobotPanel.Root>
    );
  },
};

/**
 * `alwaysVisible` keeps the list mounted while the selected card is expanded —
 * without it the list unmounts and the card takes over the panel. Both share the
 * column evenly here, so the list stays on screen alongside the card.
 */
export const AlwaysVisibleList: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(DUMMY_ROBOTS);
    return (
      <RobotPanel.Root
        robotClient={mockRobotClient}
        autoSelectFirst
        initialExpanded
      >
        <RobotPanel.InfoList alwaysVisible flex={1} />
        <RobotPanel.Card />
      </RobotPanel.Root>
    );
  },
};

/** More robots than one page holds — pager appears above the list. */
export const MultiplePages: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(createRobots(24));
    return (
      <RobotPanel.Root robotClient={mockRobotClient}>
        <RobotPanel.InfoList pageSize={10} />
        <RobotPanel.Card />
      </RobotPanel.Root>
    );
  },
};

/** Sizing overridden to a thin sidebar-style panel. */
export const Thin: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(DUMMY_ROBOTS);
    return (
      <RobotPanel.Root robotClient={mockRobotClient} w="320px" p="16px">
        <RobotPanel.InfoList />
        <RobotPanel.Card />
      </RobotPanel.Root>
    );
  },
};

/**
 * The card takes an explicit `robot`, so it can show a robot the panel has not
 * selected — here the third robot, while the list drives its own selection.
 */
export const CardWithExternalRobot: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(DUMMY_ROBOTS);
    return (
      <RobotPanel.Root robotClient={mockRobotClient} w="360px" p="16px">
        <RobotPanel.InfoList />
        <RobotPanel.Card robot={DUMMY_ROBOTS[2]} />
      </RobotPanel.Root>
    );
  },
};

/**
 * `expanded` presets the state from outside. Paired with `hideExpandButton`
 * the card stays expanded and offers no way to collapse it.
 */
export const CardPresetExpanded: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(DUMMY_ROBOTS);
    return (
      <RobotPanel.Root robotClient={mockRobotClient} autoSelectFirst>
        <RobotPanel.Card expanded hideExpandButton />
      </RobotPanel.Root>
    );
  },
};

/** `expandDisabled` keeps the button visible but inert. */
export const CardExpandDisabled: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(DUMMY_ROBOTS);
    return (
      <RobotPanel.Root robotClient={mockRobotClient} autoSelectFirst>
        <RobotPanel.InfoList />
        <RobotPanel.Card expandDisabled />
      </RobotPanel.Root>
    );
  },
};

/**
 * Standalone with a client: no panel around the card, but a `robotClient` of
 * its own, so it fetches the factsheet and offers the instant actions once
 * expanded. It manages its own expanded state.
 */
export const CardStandaloneWithClient: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(DUMMY_ROBOTS);
    return (
      <Box w="360px">
        <RobotPanel.Card
          robot={DUMMY_ROBOTS[0]}
          robotClient={mockRobotClient}
        />
      </Box>
    );
  },
};

/**
 * Standalone with no client: the card renders only the state it is handed.
 * Factsheet and instant actions need a `robotClient`, so both sections are
 * absent — everything else behaves the same.
 */
export const CardStandaloneNoClient: Story = {
  render: () => (
    <Box w="360px">
      <RobotPanel.Card robot={DUMMY_ROBOTS[0]} />
    </Box>
  ),
};
