import type { BoxProps } from '@chakra-ui/react';
import { Box, Flex, Tabs } from '@chakra-ui/react';

export interface SceneViewer2DTabsRootProps extends Tabs.RootProps {}

/** Tab frame for the viewer's side panel, sized to sit beside the viewport. */
export function SceneViewer2DTabsRoot(props: SceneViewer2DTabsRootProps) {
  const { children, ...rest } = props;
  return (
    <Flex
      direction="column"
      w={{ base: '100%', xl: '360px' }}
      flexShrink={0}
      h="100%"
      minH="440px"
    >
      <Tabs.Root
        defaultValue="robots"
        lazyMount
        unmountOnExit
        display="flex"
        flexDirection="column"
        flex="1"
        minH={0}
        borderWidth="1px"
        borderColor="border.subtle"
        borderRadius="lg"
        overflow="hidden"
        {...rest}
      >
        {children}
      </Tabs.Root>
    </Flex>
  );
}

interface SceneTabLayoutConfig {
  value: string;
  description?: string;
}

export interface SceneViewer2DTabsControlProps extends BoxProps {
  /** Custom tab layout, default: robots and plans tab */
  tabsLayout?: SceneTabLayoutConfig[];
}

const DEFAULT_SCENE_TABS_LAYOUT: SceneTabLayoutConfig[] = [
  { value: 'robots', description: 'Robots' },
  { value: 'plans', description: 'Plans' },
];

export function SceneViewer2DTabsControl(props: SceneViewer2DTabsControlProps) {
  const { tabsLayout: defaultTabsLayout, children, ...rest } = props;

  const tabsLayout: SceneTabLayoutConfig[] =
    defaultTabsLayout ?? DEFAULT_SCENE_TABS_LAYOUT;

  return (
    <Box flexShrink={0} {...rest}>
      <Tabs.List>
        {tabsLayout.map((config) => (
          <Tabs.Trigger key={config.value} value={config.value}>
            {config.description}
          </Tabs.Trigger>
        ))}
        {children}
      </Tabs.List>
    </Box>
  );
}

/** Layout shared by the tab panels: fills the frame and scrolls on its own. */
const tabContentProps = {
  display: 'flex',
  flexDirection: 'column' as const,
  flex: '1',
  minH: 0,
  overflowY: 'auto' as const,
  p: '12px',
};

export interface SceneViewer2DTabsContentRobotProps
  extends Omit<Tabs.ContentProps, 'value'> {}

export function SceneViewer2DTabsContentRobot(
  props: SceneViewer2DTabsContentRobotProps,
) {
  const { children, ...rest } = props;
  return (
    <Tabs.Content value="robots" {...tabContentProps} {...rest}>
      {children}
    </Tabs.Content>
  );
}

export interface SceneViewer2DTabsContentPlanProps
  extends Omit<Tabs.ContentProps, 'value'> {}

export function SceneViewer2DTabsContentPlan(
  props: SceneViewer2DTabsContentPlanProps,
) {
  const { children, ...rest } = props;
  return (
    <Tabs.Content value="plans" {...tabContentProps} {...rest}>
      {children}
    </Tabs.Content>
  );
}
