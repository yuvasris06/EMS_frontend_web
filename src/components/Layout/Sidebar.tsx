import {
  Dashboard,
  People,
  Inventory,
  AccountTree,
  Business,
  CalendarMonth,
  Assignment,
  Work,
  Payments,
  Campaign,
  BarChart,
  Settings,
} from '@mui/icons-material';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
} from '@mui/material';
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
  sidebarWidth: number;
}

const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  sidebarWidth,
}) => {
  // Use default logo initially
  const [logoSrc, setLogoSrc] = React.useState('/default-logo.png');

  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
    { text: 'Employees', icon: <People />, path: '/employees' },
    { text: 'Assets', icon: <Inventory />, path: '/assets' },
    { text: 'Org structure', icon: <AccountTree />, path: '/org-structure' },
    { text: 'Masters', icon: <Business />, path: '/master' },
    { text: 'Attendance', icon: <CalendarMonth />, path: '/attendance' },
    { text: 'Request', icon: <Assignment />, path: '/requests' },
    { text: 'Deductions', icon: <Work />, path: '/deductions' },
    { text: 'Projects', icon: <Work />, path: '/projects' },
    { text: 'Payroll', icon: <Payments />, path: '/payroll' },
    { text: 'Announcement', icon: <Campaign />, path: '/announcements' },
    { text: 'Reports', icon: <BarChart />, path: '/reports' },
    { text: 'Settings', icon: <Settings />, path: '/settings' },
  ];

  return (
    <Drawer
      variant='permanent'
      sx={{
        width: sidebarWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: sidebarWidth,
          boxSizing: 'border-box',
          backgroundColor: '#131B2C',
          color: '#fff',
          borderRight: 'none',
          height: '100vh',
          overflowX: 'hidden',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          display: 'flex',
          flexDirection: 'column',
        },
      }}
      PaperProps={{ elevation: 0 }}
    >
      {/* Logo and toggle */}
      <Toolbar
        disableGutters
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 64,
          px: 2,
          cursor: 'pointer',
        }}
        onClick={() => setCollapsed(!collapsed)}
      >
        <Box
          component='img'
          src={logoSrc}
          alt='Workspace Logo'
          sx={{
            height: 40,
            width: 40,
            borderRadius: '50%',
            objectFit: 'contain',
            transition: 'all 0.3s',
          }}
          onError={() => setLogoSrc('/default-logo.png')}
        />
      </Toolbar>

      {/* Menu List */}
      <List
        sx={{
          mt: collapsed ? 1 : 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: collapsed ? 'center' : 'flex-start',
          px: collapsed ? 0 : 2,
          flexGrow: 1,
        }}
      >
        {menuItems.map(item => {
          const active = location.pathname.startsWith(item.path);
          return (
            <ListItemButton
              key={item.text}
              onClick={() => navigate(item.path)}
              sx={{
                my: 0.5,
                borderRadius: 2,
                color: active ? '#fff' : '#b0b9c5',
                backgroundColor: active ? '#2563eb' : 'transparent',
                '&:hover': { backgroundColor: '#223052', color: '#fff' },
                minHeight: 48,
                width: collapsed ? 'auto' : '100%',
                justifyContent: collapsed ? 'center' : 'flex-start',
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 36 }}>
                {item.icon}
              </ListItemIcon>
              {!collapsed && (
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '1rem',
                    fontWeight: active ? 600 : 500,
                  }}
                />
              )}
            </ListItemButton>
          );
        })}
      </List>
    </Drawer>
  );
};

export default Sidebar;
