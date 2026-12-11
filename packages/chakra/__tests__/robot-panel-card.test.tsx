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
        <RobotPanel.DefaultCard />
      </RobotPanel.Root>,
    );
    expect(await screen.findByText('AMR-001')).toBeInTheDocument();
  });

  it('shows nothing when there is no robot to show', () => {
    const { container } = render(
      <RobotPanel.Root robotClient={client()}>
        <RobotPanel.DefaultCard />
      </RobotPanel.Root>,
    );
    // The panel's own wrapper stays, but the card contributes nothing.
    expect(container.querySelector('[aria-label^="Battery"]')).toBeNull();
    expect(screen.queryByText('AMR-001')).not.toBeInTheDocument();
  });

  it('prefers an externally supplied robot over the selection', async () => {
    render(
      <RobotPanel.Root robotClient={client()} autoSelectFirst>
        <RobotPanel.DefaultCard robot={ROBOTS[1]} />
      </RobotPanel.Root>,
    );
    expect(await screen.findByText('AMR-002')).toBeInTheDocument();
    expect(screen.queryByText('AMR-001')).not.toBeInTheDocument();
    expect(screen.getByText('5.100')).toBeInTheDocument();
  });

  it('renders standalone, with no panel and no client', () => {
    render(<RobotPanel.DefaultCard robot={ROBOTS[0]} />);
    expect(screen.getByText('AMR-001')).toBeInTheDocument();
    // The factsheet needs a client, so that section stays out.
    expect(screen.queryByText('Factsheet')).not.toBeInTheDocument();
  });

  it('fetches the factsheet when a client is passed directly', async () => {
    render(<RobotPanel.DefaultCard robot={ROBOTS[0]} robotClient={client()} />);
    expect(await screen.findByText('Factsheet')).toBeInTheDocument();
    expect(screen.getByText('Mock Series')).toBeInTheDocument();
  });

  it('takes a preset expanded state', () => {
    render(<RobotPanel.DefaultCard robot={ROBOTS[0]} expanded />);
    expect(
      screen.getByRole('button', { name: 'Collapse' }),
    ).toBeInTheDocument();
  });

  it('manages its own expanded state when uncontrolled', async () => {
    render(<RobotPanel.DefaultCard robot={ROBOTS[0]} />);
    const expand = screen.getByRole('button', { name: 'Expand' });
    await userEvent.click(expand);
    expect(
      await screen.findByRole('button', { name: 'Collapse' }),
    ).toBeInTheDocument();
  });

  it('reports presses to onExpandedChange', async () => {
    let next: boolean | null = null;
    render(
      <RobotPanel.DefaultCard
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
    render(<RobotPanel.DefaultCard robot={ROBOTS[0]} expandDisabled />);
    const expand = screen.getByRole('button', { name: 'Expand' });
    expect(expand).toBeDisabled();
    await userEvent.click(expand);
    expect(screen.getByRole('button', { name: 'Expand' })).toBeInTheDocument();
  });

  it('leaves the expand button out with hideExpandButton', () => {
    render(<RobotPanel.DefaultCard robot={ROBOTS[0]} hideExpandButton />);
    expect(screen.queryByRole('button', { name: 'Expand' })).toBeNull();
  });

  it('nests children inside the card body', () => {
    render(
      <RobotPanel.Card robot={ROBOTS[0]}>
        <div data-testid="nested">Maintenance</div>
      </RobotPanel.Card>,
    );
    const nested = screen.getByTestId('nested');
    expect(nested).toBeInTheDocument();
    // Inside the card, not a sibling of it.
    expect(nested.closest('.chakra-card__body')).not.toBeNull();
  });
});

describe('RobotPanelCard debug section', () => {
  it('stays hidden until the card is expanded', () => {
    render(<RobotPanel.DefaultCard robot={ROBOTS[0]} robotClient={client()} />);
    expect(screen.queryByText('Debugging only')).not.toBeInTheDocument();
  });

  it('offers the shortest-path order once expanded', async () => {
    render(
      <RobotPanel.DefaultCard
        robot={ROBOTS[0]}
        robotClient={client()}
        expanded
      />,
    );
    expect(await screen.findByText('Debugging only')).toBeInTheDocument();
    expect(screen.getByText('Send Shortest Path Order')).toBeInTheDocument();
  });

  it('shows the instant actions only once a factsheet arrives', async () => {
    render(
      <RobotPanel.DefaultCard
        robot={ROBOTS[0]}
        robotClient={client()}
        expanded
      />,
    );
    // The shortest-path form needs no factsheet, so it is there immediately.
    expect(await screen.findByText('Send Shortest Path Order')).toBeVisible();
    expect(await screen.findByText('Send Instant Actions')).toBeVisible();
  });

  it('stays out entirely without a client', () => {
    render(<RobotPanel.DefaultCard robot={ROBOTS[0]} expanded />);
    expect(screen.queryByText('Debugging only')).not.toBeInTheDocument();
  });
});

describe('RobotPanelCard composition', () => {
  it('draws nothing of its own', () => {
    render(<RobotPanel.Card robot={ROBOTS[0]} />);
    // The frame and expand button are there, but no robot detail.
    expect(screen.getByRole('button', { name: 'Expand' })).toBeInTheDocument();
    expect(screen.queryByText('AMR-001')).not.toBeInTheDocument();
  });

  it('renders only the sections nested in it', () => {
    render(
      <RobotPanel.Card robot={ROBOTS[0]}>
        <RobotPanel.CardHeader />
      </RobotPanel.Card>,
    );
    expect(screen.getByText('AMR-001')).toBeInTheDocument();
    // Pose section was not nested, so its readings are absent.
    expect(screen.queryByText('1.230')).not.toBeInTheDocument();
  });

  it('feeds its sections the robot it resolved', () => {
    render(
      <RobotPanel.Root robotClient={client()} autoSelectFirst>
        <RobotPanel.Card>
          <RobotPanel.CardHeader />
          <RobotPanel.CardStats />
        </RobotPanel.Card>
      </RobotPanel.Root>,
    );
    expect(screen.getByText('AMR-001')).toBeInTheDocument();
    expect(screen.getByText('1.230')).toBeInTheDocument();
  });

  it('tells a section rendered outside a card what is wrong', () => {
    // React logs the error boundary trace; silence it for this assertion.
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<RobotPanel.CardHeader />)).toThrow(
      /must be rendered inside a RobotPanelCard/,
    );
    spy.mockRestore();
  });

  it('keeps the sections usable in any order', () => {
    render(
      <RobotPanel.Card robot={ROBOTS[0]}>
        <RobotPanel.CardStats />
        <RobotPanel.CardHeader />
      </RobotPanel.Card>,
    );
    const body = screen.getByText('AMR-001').closest('.chakra-card__body');
    const text = body?.textContent ?? '';
    expect(text.indexOf('1.230')).toBeLessThan(text.indexOf('AMR-001'));
  });
});

describe('RobotPanelDefaultCard', () => {
  it('takes no children: the arrangement is fixed', () => {
    // @ts-expect-error children is omitted from the props on purpose
    const rejected = (
      <RobotPanel.DefaultCard robot={ROBOTS[0]}>x</RobotPanel.DefaultCard>
    );
    expect(rejected).toBeTruthy();
  });

  it('assembles the usual sections', async () => {
    render(
      <RobotPanel.DefaultCard
        robot={ROBOTS[0]}
        robotClient={client()}
        expanded
      />,
    );
    // One assertion per section. The robot id appears in the debug popovers
    // too, so the header is identified by its battery badge instead.
    expect(screen.getByLabelText('Battery 87%')).toBeInTheDocument();
    expect(screen.getByText('1.230')).toBeInTheDocument();
    expect(await screen.findByText('Factsheet')).toBeInTheDocument();
    expect(screen.getByText('Debugging only')).toBeInTheDocument();
  });
});
