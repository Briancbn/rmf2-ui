import {
  Card as ChakraCard,
  Flex,
  Separator,
  Stack,
  Text,
} from '@chakra-ui/react';
import { Card, PlanPanel, RobotPanel, SceneViewer2D } from '@rmf2-ui/chakra';
import { Plan, Robot, Scene, SiteMap } from '@rmf2-ui/data';

// Mock clients for now — swap these for the live VDA5050 map/robot/plan
// clients once the backend endpoints are wired up for this page.
const mapClient = new SiteMap.MockClient({
  gridLayouts: [
    {
      layoutId: 'warehouse',
      layoutName: 'Warehouse Floor',
      rows: 8,
      cols: 10,
      spacing: 2,
      obstacles: [
        { row: 3, col: 4 },
        { row: 3, col: 5 },
        { row: 4, col: 4 },
        { row: 4, col: 5 },
      ],
    },
  ],
});
const sceneClient = Scene.MockClient.fromColor('#f3f4f6');
const robotClient = new Robot.MockClient();
const planClient = new Plan.MockClient();

export function SceneViewer2DPage() {
  return (
    <Stack h="calc(100dvh - 150px)" gap="0">
      <Card
        flexDirection="column"
        gap="5px"
        p="25px"
        flex="1"
        minH="0"
        overflow="hidden"
      >
        <Flex justifyContent="space-between" align="center">
          <Text fontSize="22px" fontWeight="700">
            Scene Viewer 2D
          </Text>
        </Flex>

        <SceneViewer2D.Root
          mapClient={mapClient}
          sceneClient={sceneClient}
          robotClient={robotClient}
          planClient={planClient}
          flex="1"
          minH="0"
          h="auto"
        >
          <SceneViewer2D.ViewportPositioner>
            <SceneViewer2D.Viewport />
            <SceneViewer2D.Controls />
            <SceneViewer2D.AxisDisplay />
            <SceneViewer2D.LoadingOverlay />
          </SceneViewer2D.ViewportPositioner>

          <SceneViewer2D.TabsRoot>
            <SceneViewer2D.TabsControl />
            <SceneViewer2D.TabsContentRobot>
              <SceneViewer2D.RobotPanel>
                <RobotPanel.InfoList />
                <RobotPanel.DefaultCard />
              </SceneViewer2D.RobotPanel>
            </SceneViewer2D.TabsContentRobot>
            <SceneViewer2D.TabsContentPlan>
              <SceneViewer2D.PlanPanel>
                <ChakraCard.Root variant="subtle" size="sm">
                  <ChakraCard.Body p={3}>
                    <PlanPanel.PlanActions />
                  </ChakraCard.Body>
                </ChakraCard.Root>
                <Separator />
                <ChakraCard.Root flex="1" minH={0} variant="subtle" size="sm">
                  <ChakraCard.Body
                    display="flex"
                    flexDirection="column"
                    gap={3}
                    overflow="hidden"
                    p={3}
                  >
                    <PlanPanel.Scrubber />
                    <PlanPanel.PlanInfo />
                  </ChakraCard.Body>
                </ChakraCard.Root>
              </SceneViewer2D.PlanPanel>
            </SceneViewer2D.TabsContentPlan>
          </SceneViewer2D.TabsRoot>
        </SceneViewer2D.Root>
      </Card>
    </Stack>
  );
}

export default SceneViewer2DPage;
