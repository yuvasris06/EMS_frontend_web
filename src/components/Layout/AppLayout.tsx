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

  // Update collapsed state when screen size changes
  useEffect(() => {
    if (isMobile) {
      setCollapsed(true);
      setMobileOpen(false);
    } else {
      setCollapsed(false);
    }
  }, [isMobile]);

  // Get user and logout from store
  const { logout } = useAuthStore();

  // Logout function passed to Header
  const handleLogout = () => {
    logout(); // Clears auth state
    navigate('/login', { replace: true }); // Navigate to login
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

        {/* Page content */}
        <Box
          component='main'
          sx={{
            flex: 1,
            display: 'flex',
            height: '100vh',
            backgroundImage: 'url(/assets/bg.jpg)',
            backgroundSize: 'cover',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',
            padding: title === 'Dashboard' ? 0 : { xs: 2, sm: 3, md: 3 },
            overflowY: 'auto',
            paddingLeft: isMobile ? 2 : title === 'Dashboard' ? 0 : 3,
            paddingRight: isMobile ? 2 : title === 'Dashboard' ? 0 : 3,
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default AppLayout;
