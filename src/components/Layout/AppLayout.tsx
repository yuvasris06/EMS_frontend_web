import { useMediaQuery, Theme } from '@mui/material';
import React, { useState } from 'react';

import Header from './Header';
import Sidebar from './Sidebar';

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children, title }) => {
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );
  const [collapsed, setCollapsed] = useState(isMobile);
  const sidebarWidth = collapsed ? 72 : 240;

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        sidebarWidth={sidebarWidth}
      />
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        <Header
          title={title}
          sidebarWidth={sidebarWidth}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
        />
        <main
          style={{
            flex: 1,
            backgroundColor: title === 'Dashboard' ? 'transparent' : '#F8FAFC',
            padding: title === 'Dashboard' ? 0 : 24, // 👈 Fix padding issue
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
