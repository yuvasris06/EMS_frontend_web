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
  Money,
  Folder,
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
    { text: 'Deductions', icon: <Money />, path: '/deductions' },
    { text: 'Projects', icon: <Folder />, path: '/projects' },
    { text: 'Payroll', icon: <Payments />, path: '/payroll' },
    { text: 'Announcement', icon: <Campaign />, path: '/announcements' },
    { text: 'Reports', icon: <BarChart />, path: '/reports' },
    { text: 'Settings', icon: <Settings />, path: '/settings' },
  ];

  return (
    <Drawer
      variant='permanent'
      sx={{
        width: collapsed ? 100 : sidebarWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: collapsed ? 100 : sidebarWidth,
          boxSizing: 'border-box',
          backgroundColor: '#f5f5f5',
          color: '#000',
          height: '100vh',
          overflow: 'auto',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '2px 0 10px rgba(0,0,0,0.1)',
          borderRight: '1px solid rgba(0,0,0,0.05)',
          backgroundImage: 'linear-gradient(to bottom, #ffffff, #f0f0f0)',
        },
      }}
      PaperProps={{ elevation: 0 }}
    >
      {/* Logo */}
      <Toolbar
        disableGutters
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 64,
          cursor: 'pointer',
          mb: 1,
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
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: collapsed ? 'center' : 'stretch',
          px: collapsed ? 0 : 1,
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
                borderRadius: 1,
                minHeight: collapsed ? 45 : 45,
                width: collapsed ? 85 : 'auto',
                flexDirection: collapsed ? 'column' : 'row',
                justifyContent: 'center',
                alignItems: 'center',
                px: collapsed ? 0 : 2,
                backgroundColor: active ? '#1A165B' : 'transparent',
                color: active ? '#fff' : '#000',
                '&:hover': {
                  backgroundColor: '#1A165B',
                  color: '#fff',
                  '& .MuiListItemIcon-root': { color: '#fff' },
                },
                transition: 'all 0.3s',
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: collapsed ? 'auto' : 36,
                  color: active ? '#fff' : '#000',
                  justifyContent: 'center',
                  mb: collapsed ? 0.5 : 0,
                }}
              >
                {item.icon}
              </ListItemIcon>
              {collapsed ? (
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '0.7rem',
                    fontWeight: active ? 600 : 500,
                    textAlign: 'center',
                    lineHeight: 1.2,
                  }}
                  sx={{
                    textAlign: 'center',
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                  }}
                />
              ) : (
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
