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
  Typography,
  useMediaQuery,
  Theme,
} from '@mui/material';
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (val: boolean) => void;
  sidebarWidth: number;
  mobileOpen: boolean;
  setMobileOpen: (val: boolean) => void;
  isMobile: boolean;
  onDrawerToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  setCollapsed,
  sidebarWidth,
  mobileOpen,
  setMobileOpen,
  isMobile,
  onDrawerToggle,
}) => {
  const [logoSrc, setLogoSrc] = React.useState('/default-logo.png');
  const location = useLocation();
  const navigate = useNavigate();

  const handleDrawerToggle = () => {
    if (isMobile) {
      setMobileOpen(!mobileOpen);
    } else {
      setCollapsed(!collapsed);
    }
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) {
      setMobileOpen(false);
    }
  };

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

  const drawerContent = (
    <>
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
          color: '#fff',
        }}
        onClick={handleDrawerToggle}
      >
        <Box
          component='img'
          src={logoSrc}
          alt='Workspace Logo'
          sx={{
            color: '#fff',
            fontWeight: 700,
            fontSize: collapsed ? '1rem' : '1.2rem',
            textAlign: 'center',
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
              onClick={() => handleNavigation(item.path)}
              sx={{
                my: 0.5,
                borderRadius: 1,
                minHeight: collapsed ? 45 : 45,
                width: collapsed ? 85 : 'auto',
                flexDirection: collapsed ? 'column' : 'row',
                justifyContent: 'center',
                alignItems: 'center',
                px: collapsed ? 0 : 2,
                backgroundColor: active
                  ? '#3A2F9B !important'
                  : 'transparent !important',
                color: '#fff !important',
                '&:hover': {
                  backgroundColor: '#3A2F9B !important',
                  color: '#fff !important',
                  '& .MuiListItemIcon-root': { color: '#fff !important' },
                },
                transition: 'all 0.3s',
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: collapsed ? 'auto' : 36,
                  color: '#fff !important',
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
                    color: '#fff !important',
                  }}
                  sx={{
                    textAlign: 'center',
                    overflow: 'hidden',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    color: '#fff !important',
                  }}
                />
              ) : (
                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: '1rem',
                    fontWeight: active ? 600 : 500,
                    color: '#fff !important',
                  }}
                  sx={{
                    color: '#fff !important',
                  }}
                />
              )}
            </ListItemButton>
          );
        })}
      </List>
    </>
  );

  return (
    <>
      {/* Mobile Drawer */}
      <Drawer
        variant='temporary'
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: sidebarWidth,
            backgroundColor: '#1A165B !important',
            color: '#fff !important',
            backgroundImage:
              'linear-gradient(to bottom, #1A165B, #2A1F7B) !important',
            '& *': {
              color: '#fff !important',
            },
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant='permanent'
        sx={{
          display: { xs: 'none', md: 'block' },
          width: sidebarWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: sidebarWidth,
            boxSizing: 'border-box',
            backgroundColor: '#1A165B !important',
            color: '#fff !important',
            height: '100vh',
            overflow: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '2px 0 10px rgba(0,0,0,0.1)',
            borderRight: '1px solid rgba(0,0,0,0.05)',
            backgroundImage:
              'linear-gradient(to bottom, #1A165B, #2A1F7B) !important',
            '& *': {
              color: '#fff !important',
            },
          },
        }}
        PaperProps={{ elevation: 0 }}
      >
        {drawerContent}
      </Drawer>
    </>
  );
};

export default Sidebar;
