import type { Meta, StoryObj } from '@storybook/react';
import { Plan, Robot } from '@rmf2-ui/data';
import { PlanPanel } from '../src/components/plan-panel';

const mockPlanClient = new Plan.MockClient();
const mockRobotClient = new Robot.MockClient();

const mockRobots: Robot.State[] = [
  {
    robotId: 'AMR-001',
    connection: 'ONLINE',
    batteryPercent: 87,
    x: 1.23,
    y: 4.56,
    theta: 0.5,
    lastNodeId: 'node-12',
    operatingMode: 'AUTOMATIC',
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
  },
];

function PlanPanelStory() {
  return (
    <div style={{ width: 320, padding: 16 }}>
      <PlanPanel.Root
        planClient={mockPlanClient}
        robotClient={mockRobotClient}
        robots={mockRobots}
      >
        <PlanPanel.PlanActions />
        <PlanPanel.Scrubber />
        <PlanPanel.PlanInfo />
      </PlanPanel.Root>
    </div>
  );
}

const meta = {
  title: 'RMF2-UI/PlanPanel',
  tags: ['autodocs'],
  parameters: {
    backgrounds: { disable: true },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => <PlanPanelStory />,
};
