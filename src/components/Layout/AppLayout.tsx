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

  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        backgroundImage: 'url(/assets/bg.jpg)',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
      }}
    >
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
            padding: title === 'Dashboard' ? 0 : 24,
            overflowY: 'auto',
            backgroundColor: 'transparent', 
          }}
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
