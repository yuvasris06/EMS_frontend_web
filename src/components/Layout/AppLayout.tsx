import { useMediaQuery, Theme, Box } from '@mui/material';
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuthStore } from '../../store/authStore';

import Header from './Header';
import Sidebar from './Sidebar';

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children, title }) => {
  const navigate = useNavigate();
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );
  const isTablet = useMediaQuery((theme: Theme) =>
    theme.breakpoints.between('md', 'lg')
  );

  const [collapsed, setCollapsed] = useState(isMobile);
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarWidth = collapsed ? 72 : 240;

  useEffect(() => {
    if (isMobile) {
      setCollapsed(true);
      setMobileOpen(false);
    } else {
      setCollapsed(false);
    }
  }, [isMobile]);

  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleDrawerToggle = () => {
    if (isMobile) {
      setMobileOpen(!mobileOpen);
    } else {
      setCollapsed(!collapsed);
    }
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      {/* Sidebar */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        sidebarWidth={sidebarWidth}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        isMobile={isMobile}
        onDrawerToggle={handleDrawerToggle}
      />

      {/* Main content */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        {/* Header */}
        <Header
          logout={handleLogout}
          onMenuClick={handleDrawerToggle}
          isMobile={isMobile}
        />

        {/* Page content with background and overlay */}
        <Box
          sx={{
            position: 'relative',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Background image */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 0,
              backgroundImage:
                'linear-gradient(rgba(248,250,252,0.65), rgba(248,250,252,0.45)), url(/assets/bg.jpg)',
              backgroundSize: 'cover',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center',
            }}
          />
          Overlay for contrast
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 1, // above the background
              // bgcolor: 'rgba(248,250,252,0.20)', // slightly darker overlay
              pointerEvents: 'none', // ensures clicks pass through
            }}
          />
          {/* Scrollable content with glass effect */}
          <Box
            sx={{
              position: 'relative',
              zIndex: 2,
              flex: 1,
              overflowY: 'auto',
              padding: title === 'Dashboard' ? 0 : { xs: 2, sm: 3, md: 3 },
              paddingLeft: isMobile ? 2 : title === 'Dashboard' ? 0 : 3,
              paddingRight: isMobile ? 2 : title === 'Dashboard' ? 0 : 3,
              backdropFilter: 'blur(6px)', // optional glass effect
            }}
          >
            {children}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default AppLayout;
