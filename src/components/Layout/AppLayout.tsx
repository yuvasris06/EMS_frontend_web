import { useMediaQuery, Theme } from '@mui/material';
import React, { useState } from 'react';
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

  const [collapsed, setCollapsed] = useState(isMobile);
  const sidebarWidth = collapsed ? 72 : 240;

  // Get user and logout from store
  const { logout } = useAuthStore();

  // Logout function passed to Header
  const handleLogout = () => {
    logout(); // Clears auth state
    navigate('/login', { replace: true }); // Navigate to login
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      {/* Sidebar */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        sidebarWidth={sidebarWidth}
      />

      {/* Main content */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        {/* Header */}
        <Header logout={handleLogout} />

        {/* Page content */}
        <main
          style={{
            flex: 1,
            backgroundColor: title === 'Dashboard' ? 'transparent' : '#F8FAFC',
            padding: title === 'Dashboard' ? 0 : 24,
            overflowY: 'auto',
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
