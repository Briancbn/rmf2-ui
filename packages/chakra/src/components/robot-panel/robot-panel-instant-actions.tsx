import { useState } from 'react';
import { Box, Text, Badge } from '@chakra-ui/react';
import type { Robot } from '@rmf2-ui/data';
import { DebugConfirmButton } from '../debug-confirm-button';

interface ActionResult {
  accepted: boolean;
  errors: Robot.InstantActionError[];
}

export interface RobotPanelInstantActionsProps {
  robotId: string;
  factsheet: Robot.Factsheet;
  robotClient: Robot.IClient;
}

export function RobotPanelInstantActions({
  robotId,
  factsheet,
  robotClient,
}: RobotPanelInstantActionsProps) {
  const [results, setResults] = useState<
    Record<string, ActionResult | undefined>
  >({});
  const [pending, setPending] = useState<Record<string, boolean>>({});

  const instantActions = (factsheet.agvActions ?? []).filter((a) =>
    a.actionScopes.includes('INSTANT'),
  );

  const handleAction = async (action: Robot.FactsheetAction) => {
    setPending((prev) => ({ ...prev, [action.actionType]: true }));
    try {
      const result = await robotClient.sendCustomInstantAction(
        robotId,
        action.actionType,
        'NONE',
      );
      setResults((prev) => ({
        ...prev,
        [action.actionType]: {
          accepted: result.decision === 'ACCEPTED',
          errors: result.errors,
        },
      }));
    } finally {
      setPending((prev) => ({ ...prev, [action.actionType]: false }));
    }
  };

  if (instantActions.length === 0) return null;

  return (
    <Box mt="8px">
      <Text
        fontSize="2xs"
        color="fg.subtle"
        textTransform="uppercase"
        letterSpacing="wide"
        mb="4px"
      >
        Instant Actions
      </Text>
      <Box display="flex" flexWrap="wrap" gap="4px">
        {instantActions.map((action) => {
          const result = results[action.actionType];
          const isPending = pending[action.actionType] ?? false;
          return (
            <Box key={action.actionType}>
              <DebugConfirmButton
                title="Send instant action?"
                description={
                  <>
                    This will dispatch{' '}
                    <Text as="span" fontFamily="mono" fontWeight="bold">
                      {action.actionType}
                    </Text>{' '}
                    to{' '}
                    <Text as="span" fontFamily="mono">
                      {robotId}
                    </Text>
                    . Instant actions execute immediately on the AGV.
                  </>
                }
                onConfirm={() => void handleAction(action)}
                size="xs"
                variant="outline"
                loading={isPending}
              >
                {action.actionDescription ?? action.actionType}
              </DebugConfirmButton>
              {result && (
                <Badge
                  size="xs"
                  ml="4px"
                  colorPalette={
                    result.accepted && result.errors.length === 0
                      ? 'green'
                      : 'red'
                  }
                  variant="subtle"
                >
                  {result.accepted ? 'OK' : 'ERR'}
                </Badge>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
