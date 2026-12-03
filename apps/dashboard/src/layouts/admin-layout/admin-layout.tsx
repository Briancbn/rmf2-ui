import { Outlet, useNavigation } from 'react-router';
import { Box } from '@chakra-ui/react';
import { Navbar, Pending, Searchbar, Sidebar } from '@rmf2-ui/chakra';
import { RMFIFreeLogo } from '@/components/icons';
import { ThemeControlFooter } from '@/components/theme-control-footer';
import { routes } from './admin-routes';
import { AdminAvatarMenu } from './admin-avatar-menu';

// Custom Chakra theme
export function AdminLayout() {
  const logoColor = 'navbar.title';
  const logoBadgeColor = 'brand.700';

  const navigation = useNavigation();
  const isNavigating = Boolean(navigation.location);

  return (
    <Box h="100vh">
      <Sidebar.Root routes={routes}>
        <Sidebar.Positioner>
          <Sidebar.Header>
            <RMFIFreeLogo
              h="70px"
              w="220px"
              my="10px"
              color={logoColor}
              badgeColor={logoBadgeColor}
            />
          </Sidebar.Header>
          <Sidebar.Content>
            <Sidebar.Items />
          </Sidebar.Content>
          <Sidebar.Footer>
            {/*<Horizon.HorizonSidebarCard />*/}
            <ThemeControlFooter />
          </Sidebar.Footer>
        </Sidebar.Positioner>

        <Box
          float="right"
          minHeight="100vh"
          height="100%"
          overflow="auto"
          position="relative"
          maxHeight="100%"
          w={{ base: '100%', xl: 'calc( 100% - 290px )' }}
          maxWidth={{ base: '100%', xl: 'calc( 100% - 290px )' }}
          transition="all 0.33s cubic-bezier(0.685, 0.0473, 0.346, 1)"
          transitionDuration=".2s, .2s, .35s"
          transitionProperty="top, bottom, width"
          transitionTimingFunction="linear, linear, ease"
        >
          <Navbar.Root routes={routes} zIndex="10">
            <Navbar.Header>
              <Navbar.Breadcrumb />
              <Navbar.Title />
            </Navbar.Header>
            <Navbar.Toolbar>
              {/* Searchbar */}
              <Searchbar />

              {/* Floating Sidebar */}
              <Sidebar.Responsive>
                <Sidebar.Header>
                  <RMFIFreeLogo
                    h="70px"
                    w="220px"
                    my="10px"
                    color={logoColor}
                    badgeColor={logoBadgeColor}
                  />
                </Sidebar.Header>
                <Sidebar.Content>
                  <Sidebar.Items />
                </Sidebar.Content>
                <Sidebar.Footer>
                  {/*<Horizon.HorizonSidebarCard />*/}
                  <ThemeControlFooter />
                </Sidebar.Footer>
              </Sidebar.Responsive>

              {/* Horizon Notification Button */}
              {/*<Horizon.HorizonNavbarNotification /> */}

              {/* Horizon Info Button */}
              {/*<Horizon.HorizonNavbarInfo />*/}

              {/* Avatar Button */}
              <AdminAvatarMenu />
            </Navbar.Toolbar>
          </Navbar.Root>

          <Box
            mx="auto"
            p="30px"
            minH="100vh"
            pt={{ base: '180px', md: '120px' }}
          >
            <Outlet />
            {isNavigating && (
              <Pending.Root>
                <Pending.Overlay />
                <Pending.Spinner />
              </Pending.Root>
            )}
          </Box>
        </Box>
      </Sidebar.Root>
    </Box>
  );
}

export default AdminLayout;
