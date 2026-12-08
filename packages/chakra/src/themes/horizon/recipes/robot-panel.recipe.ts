import { defineSlotRecipe } from '@chakra-ui/react';

export const robotPanelSlotRecipe = defineSlotRecipe({
  slots: ['info'],
  base: {
    info: {
      bg: 'transparent',
      borderColor: 'transparent',
      _hover: { bg: 'bg.subtle' },
      _selected: {
        bg: 'bg.subtle',
        borderColor: 'brand.500',
      },
    },
  },
});
