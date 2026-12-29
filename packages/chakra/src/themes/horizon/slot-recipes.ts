import { accordionSlotRecipe } from './recipes/accordion.recipe';
import { bannerSlotRecipe } from './recipes/banner.recipe';
import { sidebarSlotRecipe } from './recipes/sidebar.recipe';
import { pendingSlotRecipe } from './recipes/pending.recipe';
import { navbarSlotRecipe } from './recipes/navbar.recipe';
import { robotPanelSlotRecipe } from './recipes/robot-panel.recipe';
import { batteryBadgeSlotRecipe } from './recipes/battery-badge.recipe';

export const slotRecipes = {
  accordion: accordionSlotRecipe,
  banner: bannerSlotRecipe,
  sidebar: sidebarSlotRecipe,
  pending: pendingSlotRecipe,
  navbar: navbarSlotRecipe,
  robotPanel: robotPanelSlotRecipe,
  batteryBadge: batteryBadgeSlotRecipe,
};
