import type { BoxProps } from '@chakra-ui/react';
import { Box, Text } from '@chakra-ui/react';

export interface RobotPanelCardStatProps extends Omit<BoxProps, 'children'> {
  label: string;
  value: string;
}

/** One labelled reading, as the card's sections lay them out. */
export function RobotPanelCardStat({
  label,
  value,
  ...rest
}: RobotPanelCardStatProps) {
  return (
    <Box {...rest}>
      <Text fontSize="2xs" textTransform="uppercase" color="fg.muted">
        {label}
      </Text>
      <Text fontSize="sm" fontFamily="mono">
        {value}
      </Text>
    </Box>
  );
}
