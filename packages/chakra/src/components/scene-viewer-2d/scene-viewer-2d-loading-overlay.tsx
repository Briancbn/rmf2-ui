import { Box, Text } from '@chakra-ui/react';
import {
  PendingRoot,
  PendingOverlay,
  PendingSpinner,
} from '@/components/pending';
import { useSceneViewer2DLoadingOverlay } from './use-scene-viewer-2d';

export function SceneViewer2DLoadingOverlay() {
  const { loadStatus, loadMessage } = useSceneViewer2DLoadingOverlay();

  if (loadStatus === 'success') return null;

  return (
    <PendingRoot>
      <PendingOverlay />
      {loadStatus === 'loading' ? (
        <PendingSpinner />
      ) : (
        <Box
          // Above PendingOverlay, same as PendingSpinner.
          position="relative"
          zIndex="1"
          textAlign="center"
          p={6}
          borderRadius="lg"
          bg="bg"
          shadow="md"
          maxW="sm"
        >
          <Text fontWeight="semibold" color="red.500">
            {loadMessage?.title ?? 'Error loading map'}
          </Text>
          {loadMessage?.description && (
            <Text fontSize="sm" color="fg.muted" mt={1}>
              {loadMessage.description}
            </Text>
          )}
        </Box>
      )}
    </PendingRoot>
  );
}
