import { defineSlotRecipe } from '@chakra-ui/react';

export const robotPanelSlotRecipe = defineSlotRecipe({
  slots: ['info'],
  base: {
    info: {
      bg: 'transparent',
      borderColor: 'transparent',
      _hover: { bg: { base: 'teal.50', _dark: 'teal.900' } },
      _selected: {
        bg: { base: 'teal.50', _dark: 'teal.900' },
        borderColor: { base: 'teal.500', _dark: 'teal.700' },
      },
    },
  },
});
