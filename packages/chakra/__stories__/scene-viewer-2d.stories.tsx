import type { Meta, StoryObj } from '@storybook/react';
import { Scene, SiteMap, Plan, Robot } from '@rmf2-ui/data';
import { SceneViewer2D } from '../src/components/scene-viewer-2d';
import { RobotPanel } from '../src/components/robot-panel';
import { PlanPanel } from '../src/components/plan-panel';

const mockClients = {
  mapClient: new SiteMap.MockClient({ delay: 2000 }),
  sceneClient: Scene.MockClient.fromColor('#f3f4f6'),
  robotClient: new Robot.MockClient(),
  planClient: new Plan.MockClient(),
};

const meta = {
  title: 'RMF2-UI/SceneViewer2D',
  tags: ['autodocs'],
  parameters: {
    backgrounds: { disable: true },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <SceneViewer2D.Root {...mockClients}>
      <SceneViewer2D.ViewportPositioner>
        <SceneViewer2D.LoadingOverlay />
        <SceneViewer2D.Viewport />
        <SceneViewer2D.Controls />
      </SceneViewer2D.ViewportPositioner>
    </SceneViewer2D.Root>
  ),
};

export const WithTabs: Story = {
  render: () => (
    <SceneViewer2D.Root {...mockClients}>
      <SceneViewer2D.ViewportPositioner>
        <SceneViewer2D.LoadingOverlay />
        <SceneViewer2D.Viewport />
        <SceneViewer2D.Controls />
        <SceneViewer2D.AxisDisplay />
      </SceneViewer2D.ViewportPositioner>
      <SceneViewer2D.TabsRoot>
        <SceneViewer2D.TabsControl />
        <SceneViewer2D.TabsContentRobot>
          <SceneViewer2D.RobotPanel>
            <RobotPanel.InfoList />
            <RobotPanel.DefaultCard />
          </SceneViewer2D.RobotPanel>
        </SceneViewer2D.TabsContentRobot>
        <SceneViewer2D.TabsContentPlan>
          <SceneViewer2D.PlanPanel>
            <PlanPanel.PlanActions />
            <PlanPanel.Scrubber />
            <PlanPanel.PlanInfo />
          </SceneViewer2D.PlanPanel>
        </SceneViewer2D.TabsContentPlan>
      </SceneViewer2D.TabsRoot>
    </SceneViewer2D.Root>
  ),
};

export const LoadingState: Story = {
  render: () => (
    <SceneViewer2D.Root
      {...mockClients}
      mapClient={new SiteMap.MockClient({ delay: 9_999_999 })}
    >
      <SceneViewer2D.ViewportPositioner>
        <SceneViewer2D.LoadingOverlay />
        <SceneViewer2D.Viewport />
      </SceneViewer2D.ViewportPositioner>
    </SceneViewer2D.Root>
  ),
};

export const CustomGrid: Story = {
  render: () => (
    <SceneViewer2D.Root
      {...mockClients}
      mapClient={
        new SiteMap.MockClient({
          gridLayouts: [
            {
              layoutId: 'warehouse',
              layoutName: 'Warehouse Floor',
              rows: 8,
              cols: 10,
              spacing: 2,
              obstacles: [
                { row: 3, col: 4 },
                { row: 3, col: 5 },
                { row: 4, col: 4 },
                { row: 4, col: 5 },
              ],
            },
          ],
        })
      }
    >
      <SceneViewer2D.ViewportPositioner>
        <SceneViewer2D.LoadingOverlay />
        <SceneViewer2D.Viewport />
        <SceneViewer2D.Controls />
      </SceneViewer2D.ViewportPositioner>
      <SceneViewer2D.TabsRoot>
        <SceneViewer2D.TabsControl
          tabsLayout={[{ value: 'robots', description: 'Robots' }]}
        />
        <SceneViewer2D.TabsContentRobot>
          <SceneViewer2D.RobotPanel>
            <RobotPanel.InfoList />
            <RobotPanel.DefaultCard />
          </SceneViewer2D.RobotPanel>
        </SceneViewer2D.TabsContentRobot>
      </SceneViewer2D.TabsRoot>
    </SceneViewer2D.Root>
  ),
};

// Standalone RobotPanel without SceneViewer2D context
function StandaloneRobotPanelDemo() {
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
      actionStates: [],
      nodeStates: [],
      edgeStates: [],
    },
  ];
  return (
    <div style={{ width: 320, padding: 16 }}>
      <RobotPanel.Root robotClient={new Robot.MockClient(mockRobots)}>
        <RobotPanel.InfoList />
        <RobotPanel.DefaultCard />
      </RobotPanel.Root>
    </div>
  );
}

export const StandaloneRobotPanel: Story = {
  render: () => <StandaloneRobotPanelDemo />,
};

// Standalone PlanPanel without SceneViewer2D context
function StandalonePlanPanelDemo() {
  return (
    <div style={{ width: 320, padding: 16 }}>
      <PlanPanel.Root
        planClient={new Plan.MockClient()}
        robotClient={new Robot.MockClient()}
      >
        <PlanPanel.PlanActions />
        <PlanPanel.Scrubber />
        <PlanPanel.PlanInfo />
      </PlanPanel.Root>
    </div>
  );
}

export const StandalonePlanPanel: Story = {
  render: () => <StandalonePlanPanelDemo />,
};
