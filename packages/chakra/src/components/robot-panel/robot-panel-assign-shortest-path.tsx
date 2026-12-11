import { useEffect, useRef, useState } from 'react';
import { Badge, Field, HStack, Input, Stack, Text } from '@chakra-ui/react';
import type { Robot } from '@rmf2-ui/data';
import { DebugConfirmButton } from '../debug-confirm-button';

/** Palette for an order decision coming back from the client. */
function decisionPalette(decision: string): string {
  const d = decision.toUpperCase();
  if (d === 'ACCEPTED') return 'green';
  if (d === 'REJECTED' || d.startsWith('ERROR')) return 'red';
  return 'gray';
}

export interface RobotPanelAssignShortestPathProps {
  robotId: string;
  robotClient: Robot.IClient;
  /** Pre-fills the start node, usually the robot's last known node. */
  defaultStartNodeId?: string | null;
}

/**
 * Debug form that asks the client to route a robot between two nodes by its
 * shortest path. Sending goes through {@link DebugConfirmButton}, since the
 * robot acts on the order immediately.
 */
export function RobotPanelAssignShortestPath({
  robotId,
  robotClient,
  defaultStartNodeId,
}: RobotPanelAssignShortestPathProps) {
  const [startNodeId, setStartNodeId] = useState(defaultStartNodeId ?? '');
  const [endNodeId, setEndNodeId] = useState('');
  const [layoutId, setLayoutId] = useState('');
  const [allowedDeviationXy, setAllowedDeviationXy] = useState('');
  const [busy, setBusy] = useState(false);
  const [decision, setDecision] = useState<string | null>(null);

  // Adopt a later default without overwriting what the user has typed.
  const startNodeIdRef = useRef(startNodeId);
  startNodeIdRef.current = startNodeId;
  useEffect(() => {
    if (defaultStartNodeId && !startNodeIdRef.current)
      setStartNodeId(defaultStartNodeId);
  }, [defaultStartNodeId]);

  const doSend = async () => {
    setBusy(true);
    setDecision(null);
    try {
      const parsed = allowedDeviationXy.trim()
        ? parseFloat(allowedDeviationXy)
        : NaN;
      const result = await robotClient.sendAssignShortestPath(
        robotId,
        startNodeId.trim(),
        endNodeId.trim(),
        layoutId.trim() || undefined,
        isNaN(parsed) ? undefined : parsed,
      );
      setDecision(result.decision);
    } catch (err) {
      setDecision(`Error: ${String(err)}`);
    } finally {
      setBusy(false);
    }
  };

  const canSend = !!(startNodeId.trim() && endNodeId.trim());

  return (
    <Stack gap="8px">
      <HStack gap="8px">
        <Field.Root flex="1">
          <Field.Label fontSize="xs" textTransform="uppercase">
            Start node
          </Field.Label>
          <Input
            size="xs"
            fontFamily="mono"
            placeholder={defaultStartNodeId ?? 'node-id'}
            value={startNodeId}
            onChange={(e) => setStartNodeId(e.target.value)}
          />
        </Field.Root>
        <Field.Root flex="1">
          <Field.Label fontSize="xs" textTransform="uppercase">
            End node
          </Field.Label>
          <Input
            size="xs"
            fontFamily="mono"
            placeholder="node-id"
            value={endNodeId}
            onChange={(e) => setEndNodeId(e.target.value)}
          />
        </Field.Root>
      </HStack>

      <HStack gap="8px">
        <Field.Root flex="1">
          <Field.Label fontSize="xs" textTransform="uppercase">
            Layout ID
          </Field.Label>
          <Input
            size="xs"
            fontFamily="mono"
            placeholder="optional"
            value={layoutId}
            onChange={(e) => setLayoutId(e.target.value)}
          />
        </Field.Root>
        <Field.Root flex="1">
          <Field.Label fontSize="xs" textTransform="uppercase">
            Deviation XY (m)
          </Field.Label>
          <Input
            size="xs"
            fontFamily="mono"
            type="number"
            placeholder="optional"
            value={allowedDeviationXy}
            onChange={(e) => setAllowedDeviationXy(e.target.value)}
          />
        </Field.Root>
      </HStack>

      <DebugConfirmButton
        title="Assign shortest path?"
        description={
          <>
            Route{' '}
            <Text as="span" fontFamily="mono">
              {startNodeId}
            </Text>
            {' → '}
            <Text as="span" fontFamily="mono">
              {endNodeId}
            </Text>{' '}
            on{' '}
            <Text as="span" fontFamily="mono">
              {robotId}
            </Text>
            .
          </>
        }
        onConfirm={() => void doSend()}
        size="xs"
        variant="outline"
        colorPalette="orange"
        loading={busy}
        disabled={!canSend}
      >
        Assign shortest path
      </DebugConfirmButton>

      {decision && (
        <Badge
          size="sm"
          colorPalette={decisionPalette(decision)}
          alignSelf="flex-start"
        >
          {decision}
        </Badge>
      )}
    </Stack>
  );
}
