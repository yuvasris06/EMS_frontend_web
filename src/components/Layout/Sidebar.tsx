import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
  Popover,
  Typography,
} from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import React, { useEffect, useState, useRef } from 'react';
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
  const [anchorEl, setAnchorEl] = useState<{
    [key: string]: HTMLElement | null;
  }>({});
  const menuItemRefs = useRef<{ [key: string]: HTMLElement | null }>({});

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

  const handleSubmenuToggle = (
    itemText: string,
    event: React.MouseEvent<HTMLElement>
  ) => {
    const currentAnchor = anchorEl[itemText];
    setAnchorEl(prev => ({
      ...prev,
      [itemText]: currentAnchor ? null : event.currentTarget,
    }));
  };

  const handleSubmenuClose = (itemText: string) => {
    setAnchorEl(prev => ({
      ...prev,
      [itemText]: null,
    }));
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
          const hasSubItems = item.subItems && item.subItems.length > 0;
          const isSubmenuActive =
            hasSubItems &&
            item.subItems?.some(subItem => location.pathname === subItem.path);
          const isSubmenuOpen = Boolean(anchorEl[item.text]);

          return (
            <React.Fragment key={item.text}>
              <ListItemButton
                ref={el => {
                  if (el) menuItemRefs.current[item.text] = el;
                }}
                onClick={e => {
                  if (hasSubItems && !collapsed) {
                    handleSubmenuToggle(item.text, e);
                  } else {
                    handleNavigation(item.path);
                  }
                }}
                sx={{
                  my: 0.5,
                  borderRadius: 1,
                  minHeight: 45,
                  width: collapsed ? 85 : 'auto',
                  flexDirection: collapsed ? 'column' : 'row',
                  justifyContent: 'center',
                  alignItems: 'center',
                  px: collapsed ? 0 : 2,
                  backgroundColor:
                    active || isSubmenuActive ? '#1A165B' : 'transparent',
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  '&:hover': {
                    backgroundColor:
                      active || isSubmenuActive ? '#1A165B' : '#c5c5ff',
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
                    color: active || isSubmenuActive ? '#fff' : '#000',
                  }}
                >
                  {item.icon}
                </ListItemIcon>

                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: collapsed ? '0.7rem' : '1rem',
                    fontWeight: active || isSubmenuActive ? 600 : 500,
                    textAlign: collapsed ? 'center' : 'left',
                    color: active || isSubmenuActive ? '#fff' : '#000',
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
                {hasSubItems && !collapsed && (
                  <Box
                    sx={{
                      ml: 'auto',
                      color: active || isSubmenuActive ? '#fff' : '#000',
                    }}
                  >
                    <ExpandMore />
                  </Box>
                )}
              </ListItemButton>
              {hasSubItems && !collapsed && (
                <Popover
                  open={isSubmenuOpen}
                  anchorEl={anchorEl[item.text]}
                  onClose={() => handleSubmenuClose(item.text)}
                  anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                  }}
                  transformOrigin={{
                    vertical: 'top',
                    horizontal: 'left',
                  }}
                  PaperProps={{
                    sx: {
                      mt: 0.5,
                      ml: 0.5,
                      minWidth: 200,
                      backgroundColor: '#1A165B',
                      borderRadius: 1,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                      overflow: 'hidden',
                    },
                  }}
                >
                  <Box sx={{ py: 0.5 }}>
                    <Box
                      sx={{
                        px: 2,
                        py: 1,
                        borderBottom: '1px solid rgba(255,255,255,0.1)',
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          color: '#fff',
                        }}
                      >
                        Reports
                      </Typography>
                    </Box>
                    {item.subItems?.map(subItem => {
                      const isSubItemActive =
                        location.pathname === subItem.path;
                      return (
                        <ListItemButton
                          key={subItem.text}
                          onClick={() => {
                            handleNavigation(subItem.path);
                            handleSubmenuClose(item.text);
                          }}
                          sx={{
                            px: 2,
                            py: 1.2,
                            minHeight: 40,
                            backgroundColor: isSubItemActive
                              ? 'rgba(255,255,255,0.15)'
                              : 'transparent',
                            '&:hover': {
                              backgroundColor: isSubItemActive
                                ? 'rgba(255,255,255,0.15)'
                                : 'rgba(255,255,255,0.08)',
                            },
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: '0.875rem',
                              fontWeight: isSubItemActive ? 600 : 400,
                              color: '#fff',
                            }}
                          >
                            {subItem.text}
                          </Typography>
                        </ListItemButton>
                      );
                    })}
                  </Box>
                </Popover>
              )}
            </React.Fragment>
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
