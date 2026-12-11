import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from './utils';
import userEvent from '@testing-library/user-event';
import { Robot } from '@rmf2-ui/data';
import { RobotPanel } from '@/components/robot-panel';

const ROBOTS: Robot.State[] = [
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
    connection: 'OFFLINE',
    batteryPercent: 12,
    x: 5.1,
    y: 2.3,
    theta: -1.2,
    lastNodeId: null,
    operatingMode: null,
    actionStates: [],
    nodeStates: [],
    edgeStates: [],
  },
];

const client = () => new Robot.MockClient(ROBOTS);

describe('RobotPanelCard', () => {
  it('follows the panel selection when given no robot', async () => {
    render(
      <RobotPanel.Root robotClient={client()} autoSelectFirst>
        <RobotPanel.Card />
      </RobotPanel.Root>,
    );
    expect(await screen.findByText('AMR-001')).toBeInTheDocument();
  });

  it('shows nothing when there is no robot to show', () => {
    const { container } = render(
      <RobotPanel.Root robotClient={client()}>
        <RobotPanel.Card />
      </RobotPanel.Root>,
    );
    // The panel's own wrapper stays, but the card contributes nothing.
    expect(container.querySelector('[aria-label^="Battery"]')).toBeNull();
    expect(screen.queryByText('AMR-001')).not.toBeInTheDocument();
  });

  it('prefers an externally supplied robot over the selection', async () => {
    render(
      <RobotPanel.Root robotClient={client()} autoSelectFirst>
        <RobotPanel.Card robot={ROBOTS[1]} />
      </RobotPanel.Root>,
    );
    expect(await screen.findByText('AMR-002')).toBeInTheDocument();
    expect(screen.queryByText('AMR-001')).not.toBeInTheDocument();
    expect(screen.getByText('5.100')).toBeInTheDocument();
  });

  it('renders standalone, with no panel and no client', () => {
    render(<RobotPanel.Card robot={ROBOTS[0]} />);
    expect(screen.getByText('AMR-001')).toBeInTheDocument();
    // The factsheet needs a client, so that section stays out.
    expect(screen.queryByText('Factsheet')).not.toBeInTheDocument();
  });

  it('fetches the factsheet when a client is passed directly', async () => {
    render(<RobotPanel.Card robot={ROBOTS[0]} robotClient={client()} />);
    expect(await screen.findByText('Factsheet')).toBeInTheDocument();
    expect(screen.getByText('Mock Series')).toBeInTheDocument();
  });

  it('takes a preset expanded state', () => {
    render(<RobotPanel.Card robot={ROBOTS[0]} expanded />);
    expect(
      screen.getByRole('button', { name: 'Collapse' }),
    ).toBeInTheDocument();
  });

  it('manages its own expanded state when uncontrolled', async () => {
    render(<RobotPanel.Card robot={ROBOTS[0]} />);
    const expand = screen.getByRole('button', { name: 'Expand' });
    await userEvent.click(expand);
    expect(
      await screen.findByRole('button', { name: 'Collapse' }),
    ).toBeInTheDocument();
  });

  it('reports presses to onExpandedChange', async () => {
    let next: boolean | null = null;
    render(
      <RobotPanel.Card
        robot={ROBOTS[0]}
        expanded={false}
        onExpandedChange={(v) => {
          next = v;
        }}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Expand' }));
    await waitFor(() => expect(next).toBe(true));
  });

  it('disables the expand button with expandDisabled', async () => {
    render(<RobotPanel.Card robot={ROBOTS[0]} expandDisabled />);
    const expand = screen.getByRole('button', { name: 'Expand' });
    expect(expand).toBeDisabled();
    await userEvent.click(expand);
    expect(screen.getByRole('button', { name: 'Expand' })).toBeInTheDocument();
  });

  it('leaves the expand button out with hideExpandButton', () => {
    render(<RobotPanel.Card robot={ROBOTS[0]} hideExpandButton />);
    expect(screen.queryByRole('button', { name: 'Expand' })).toBeNull();
  });
});
