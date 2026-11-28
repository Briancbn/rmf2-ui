import { Box, Text } from '@chakra-ui/react';
import type { BoxProps } from '@chakra-ui/react';

export interface SceneInfoProps extends BoxProps {
  title?: string;
  subtitle?: string;
}

export function SceneInfo({
  title,
  subtitle,
  children,
  ...rest
}: SceneInfoProps) {
  return (
    <Box
      borderWidth="1px"
      borderRadius="lg"
      p={4}
      display="flex"
      flexDirection="column"
      gap={3}
      h="100%"
      overflowY="auto"
      {...rest}
    >
      {(title || subtitle) && (
        <Box>
          {title && (
            <Text fontWeight="semibold" fontSize="sm">
              {title}
            </Text>
          )}
          {subtitle && (
            <Text fontSize="xs" color="fg.muted">
              {subtitle}
            </Text>
          )}
        </Box>
      )}
      {children}
    </Box>
  );
}
