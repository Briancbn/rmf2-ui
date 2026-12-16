import { defineSlotRecipe } from '@chakra-ui/react';

/**
 * Extends Chakra's own accordion recipe: the triggers are clickable, so they
 * take a pointer. A disabled trigger keeps `not-allowed`, which Chakra applies
 * through `_disabled` and so outranks this base rule.
 */
export const accordionSlotRecipe = defineSlotRecipe({
  slots: [
    'root',
    'item',
    'itemTrigger',
    'itemContent',
    'itemIndicator',
    'itemBody',
  ],
  base: {
    itemTrigger: { cursor: 'pointer' },
  },
});
