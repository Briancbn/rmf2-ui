import type { Meta, StoryObj } from '@storybook/react';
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

const meta = {
  title: 'RMF2-UI/RobotPanel',
  tags: ['autodocs'],
  parameters: {
    backgrounds: { disable: true },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(DUMMY_ROBOTS);
    return (
      <div style={{ width: 320, padding: 16 }}>
        <RobotPanel.Root robotClient={mockRobotClient}>
          <RobotPanel.InfoList />
          <RobotPanel.SelectedCard />
        </RobotPanel.Root>
      </div>
    );
  },
};

export const WithSelection: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(DUMMY_ROBOTS);
    return (
      <div style={{ width: 320, padding: 16 }}>
        <RobotPanel.Root robotClient={mockRobotClient} autoSelectFirst>
          <RobotPanel.InfoList />
          <RobotPanel.SelectedCard />
        </RobotPanel.Root>
      </div>
    );
  },
};

/** List only — no selected-card detail. */
export const ListOnly: Story = {
  render: () => {
    const mockRobotClient = new Robot.MockClient(DUMMY_ROBOTS);
    return (
      <div style={{ width: 320, padding: 16 }}>
        <RobotPanel.Root robotClient={mockRobotClient}>
          <RobotPanel.InfoList />
        </RobotPanel.Root>
      </div>
    );
  },
};

export const Empty: Story = {
  render: () => {
    const emptyRobotClient = new Robot.MockClient([]);
    return (
      <div style={{ width: 320, padding: 16 }}>
        <RobotPanel.Root robotClient={emptyRobotClient}>
          <RobotPanel.InfoList />
          <RobotPanel.SelectedCard />
        </RobotPanel.Root>
      </div>
    );
  },
};
