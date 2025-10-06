import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
} from '@mui/material';
import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { menuItems } from '../../components/config/menuItems';
import { DUMMY_WORKSPACE_LOGO } from '../../constants/constants';
import { useWorkspaceStore } from '../../store/workspaceLogo';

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
}) => {
  const { fetchWorkspaceLogo, logoUrl } = useWorkspaceStore();

  const location = useLocation();
  const navigate = useNavigate();

  // Fetch workspace logo on mount
  useEffect(() => {
    if (localStorage.getItem('authToken')) {
      fetchWorkspaceLogo();
    }
  }, [fetchWorkspaceLogo]);

  // Fallback to default logo if logoUrl is empty
  const imgSrc = logoUrl || DUMMY_WORKSPACE_LOGO;

  const handleDrawerToggle = () => {
    if (isMobile) {
      setMobileOpen(!mobileOpen);
    } else {
      setCollapsed(!collapsed);
    }
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) setMobileOpen(false);
  };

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
        }}
        onClick={handleDrawerToggle}
      >
        <Box
          component='img'
          src={imgSrc}
          alt='Workspace Logo'
          sx={{
            width: collapsed ? 40 : 120,
            height: collapsed ? 40 : 60,
            maxWidth: 120,
            maxHeight: 70,
            objectFit: 'contain',
            display: 'block',
            marginTop: 3,
          }}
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
                minHeight: 45,
                width: collapsed ? 85 : 'auto',
                flexDirection: collapsed ? 'column' : 'row',
                justifyContent: 'center',
                alignItems: 'center',
                px: collapsed ? 0 : 2,
                backgroundColor: active ? '#1A165B' : 'transparent',
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: active ? '#1A165B' : '#c5c5ff',
                },
                '&:focus-visible': {
                  outline: '2px solid #2563eb',
                  outlineOffset: 2,
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: collapsed ? 'auto' : 36,
                  justifyContent: 'center',
                  mb: collapsed ? 0.5 : 0,
                  color: active ? '#fff' : '#000',
                }}
              >
                {item.icon}
              </ListItemIcon>

              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  fontSize: collapsed ? '0.7rem' : '1rem',
                  fontWeight: active ? 600 : 500,
                  textAlign: collapsed ? 'center' : 'left',
                  color: active ? '#fff' : '#000',
                  lineHeight: 1.2,
                }}
                sx={{
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitLineClamp: collapsed ? 2 : 1,
                  WebkitBoxOrient: 'vertical',
                  textAlign: 'center',
                }}
              />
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
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: sidebarWidth,
            backgroundColor: '#ffffff',
            color: '#000000',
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
            backgroundColor: '#ffffff',
            color: '#000000',
            height: '100vh',
            overflowY: 'scroll',
            scrollBehavior: 'smooth',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            display: 'flex',
            flexDirection: 'column',
            boxShadow: '2px 0 10px rgba(0,0,0,0.1)',
            borderRight: '1px solid rgba(0,0,0,0.05)',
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
