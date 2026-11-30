import type { Meta, StoryObj } from '@storybook/react';
import { SiteMap, Plan } from '@rmf2-ui/data';
import { SceneViewer2D } from '../src/components/scene-viewer-2d';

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
    <SceneViewer2D.Root>
      <SceneViewer2D.ViewportPositioner>
        <SceneViewer2D.LoadingOverlay />
        <SceneViewer2D.Viewport />
        <SceneViewer2D.Controls />
      </SceneViewer2D.ViewportPositioner>
    </SceneViewer2D.Root>
  ),
};

export const WithRobotPanel: Story = {
  render: () => (
    <SceneViewer2D.Root>
      <SceneViewer2D.ViewportPositioner>
        <SceneViewer2D.LoadingOverlay />
        <SceneViewer2D.Viewport />
        <SceneViewer2D.Controls />
      </SceneViewer2D.ViewportPositioner>
      <SceneViewer2D.RobotPanel />
    </SceneViewer2D.Root>
  ),
};

export const WithPlanPanel: Story = {
  render: () => (
    <SceneViewer2D.Root planClient={new Plan.FallbackClient()}>
      <SceneViewer2D.ViewportPositioner>
        <SceneViewer2D.LoadingOverlay />
        <SceneViewer2D.Viewport />
        <SceneViewer2D.Controls />
      </SceneViewer2D.ViewportPositioner>
      <SceneViewer2D.PlanPanel />
    </SceneViewer2D.Root>
  ),
};

export const FullLayout: Story = {
  render: () => (
    <SceneViewer2D.Root planClient={new Plan.FallbackClient()}>
      <SceneViewer2D.ViewportPositioner>
        <SceneViewer2D.LoadingOverlay />
        <SceneViewer2D.Viewport />
        <SceneViewer2D.Controls />
      </SceneViewer2D.ViewportPositioner>
      <SceneViewer2D.RobotPanel />
      <SceneViewer2D.PlanPanel />
    </SceneViewer2D.Root>
  ),
};

export const LoadingState: Story = {
  render: () => (
    <SceneViewer2D.Root
      mapClient={new SiteMap.FallbackClient({ delay: 9_999_999 })}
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
      mapClient={
        new SiteMap.FallbackClient({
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
      <SceneViewer2D.RobotPanel />
    </SceneViewer2D.Root>
  ),
};
