import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from './utils';
import userEvent from '@testing-library/user-event';
import { Robot } from '@rmf2-ui/data';
import { RobotPanelAssignShortestPath } from '@/components/robot-panel';
import { writeDebugWarn } from '@/components/debug-confirm-button';

const ROBOT_ID = 'AMR-001';

/** Client that records the order it is asked to send. */
function stubClient(decision = 'ACCEPTED') {
  const send = vi.fn(async () => ({
    decision,
    errors: [],
    actions: [],
  }));
  const client = new Robot.MockClient([]);
  client.sendAssignShortestPath =
    send as unknown as Robot.IClient['sendAssignShortestPath'];
  return { client, send };
}

const field = (label: string) => screen.getByRole('textbox', { name: label });

describe('RobotPanelAssignShortestPath', () => {
  // Skip the confirmation popover; it has its own tests.
  beforeEach(() => {
    localStorage.clear();
    writeDebugWarn(false);
  });

  it('cannot send until both nodes are given', async () => {
    const { client } = stubClient();
    render(
      <RobotPanelAssignShortestPath robotId={ROBOT_ID} robotClient={client} />,
    );
    const send = screen.getByRole('button', { name: 'Assign shortest path' });
    expect(send).toBeDisabled();

    await userEvent.type(field('Start node'), 'node-1');
    expect(send).toBeDisabled();

    await userEvent.type(field('End node'), 'node-9');
    expect(send).toBeEnabled();
  });

  it('pre-fills the start node from defaultStartNodeId', () => {
    const { client } = stubClient();
    render(
      <RobotPanelAssignShortestPath
        robotId={ROBOT_ID}
        robotClient={client}
        defaultStartNodeId="node-12"
      />,
    );
    expect(field('Start node')).toHaveValue('node-12');
  });

  it('sends the order and shows the decision', async () => {
    const { client, send } = stubClient();
    render(
      <RobotPanelAssignShortestPath
        robotId={ROBOT_ID}
        robotClient={client}
        defaultStartNodeId="node-1"
      />,
    );
    await userEvent.type(field('End node'), 'node-9');
    await userEvent.click(
      screen.getByRole('button', { name: 'Assign shortest path' }),
    );

    await waitFor(() =>
      expect(send).toHaveBeenCalledWith(
        ROBOT_ID,
        'node-1',
        'node-9',
        undefined,
        undefined,
      ),
    );
    expect(await screen.findByText('ACCEPTED')).toBeInTheDocument();
  });

  it('passes the optional layout and deviation through', async () => {
    const { client, send } = stubClient();
    render(
      <RobotPanelAssignShortestPath
        robotId={ROBOT_ID}
        robotClient={client}
        defaultStartNodeId="node-1"
      />,
    );
    await userEvent.type(field('End node'), 'node-9');
    await userEvent.type(field('Layout ID'), 'layout-a');
    await userEvent.type(
      screen.getByRole('spinbutton', { name: 'Deviation XY (m)' }),
      '0.25',
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Assign shortest path' }),
    );

    await waitFor(() =>
      expect(send).toHaveBeenCalledWith(
        ROBOT_ID,
        'node-1',
        'node-9',
        'layout-a',
        0.25,
      ),
    );
  });

  it('reports a rejected order', async () => {
    const { client } = stubClient('REJECTED');
    render(
      <RobotPanelAssignShortestPath
        robotId={ROBOT_ID}
        robotClient={client}
        defaultStartNodeId="node-1"
      />,
    );
    await userEvent.type(field('End node'), 'node-9');
    await userEvent.click(
      screen.getByRole('button', { name: 'Assign shortest path' }),
    );
    expect(await screen.findByText('REJECTED')).toBeInTheDocument();
  });

  it('asks for confirmation when the warning is live', async () => {
    writeDebugWarn(true);
    const { client, send } = stubClient();
    render(
      <RobotPanelAssignShortestPath
        robotId={ROBOT_ID}
        robotClient={client}
        defaultStartNodeId="node-1"
      />,
    );
    await userEvent.type(field('End node'), 'node-9');
    await userEvent.click(
      screen.getByRole('button', { name: 'Assign shortest path' }),
    );
    expect(await screen.findByText('Assign shortest path?')).toBeVisible();
    expect(send).not.toHaveBeenCalled();
  });
});
