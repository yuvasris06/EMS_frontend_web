import { Notifications, Logout, Person, Settings } from '@mui/icons-material';
import {
  AppBar,
  Toolbar,
  Box,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Typography,
  useMediaQuery,
  Theme,
} from '@mui/material';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuthStore } from '../../store/authStore';

interface HeaderProps {
  title?: string;
  sidebarWidth: number;
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

const Header: React.FC<HeaderProps> = ({
  title,
  sidebarWidth,
  collapsed,
  setCollapsed,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) =>
    setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/login');
  };

  return (
    <AppBar
      position='static'
      elevation={0}
      sx={{
        zIndex: theme => theme.zIndex.drawer + 1,
        backgroundColor: '#fff',
        color: '#111827',
        borderBottom: '1px solid #E5E7EB',
        width: '100%',
      }}
    >
      <Toolbar
        sx={{ display: 'flex', justifyContent: 'space-between', minHeight: 64 }}
      >
        <Typography
          variant='h6'
          fontWeight={700}
          sx={{ color: '#222', letterSpacing: 0.5 }}
        >
          {title}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton color='inherit'>
            <Notifications />
          </IconButton>
          <IconButton onClick={handleMenuOpen} color='inherit'>
            <Avatar
              sx={{
                width: 32,
                height: 32,
                bgcolor: '#2563EB',
                fontSize: '0.875rem',
              }}
            >
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </Avatar>
          </IconButton>
        </Box>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{ sx: { mt: 1, minWidth: 200 } }}
        >
          <MenuItem
            onClick={() => {
              handleMenuClose();
              navigate('/profile');
            }}
          >
            <Person fontSize='small' style={{ marginRight: 8 }} />
            Profile
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleMenuClose();
              navigate('/settings');
            }}
          >
            <Settings fontSize='small' style={{ marginRight: 8 }} />
            Settings
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout}>
            <Logout fontSize='small' style={{ marginRight: 8 }} />
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
