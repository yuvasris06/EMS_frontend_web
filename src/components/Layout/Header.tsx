import CampaignIcon from '@mui/icons-material/Campaign';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PersonIcon from '@mui/icons-material/Person';
import {
  Box,
  IconButton,
  Badge,
  Avatar,
  Typography,
  Menu,
  MenuItem,
  ListItemIcon,
  useMediaQuery,
  Theme,
} from '@mui/material';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  logout: () => void;
  onMenuClick: () => void;
  isMobile: boolean;
}

const Header: React.FC<HeaderProps> = ({ logout, onMenuClick, isMobile }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const navigate = useNavigate();

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) =>
    setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleProfile = () => {
    handleMenuClose();
    navigate('/profile');
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
  };

  const isMobileScreen = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('sm')
  );
  const isTablet = useMediaQuery((theme: Theme) =>
    theme.breakpoints.between('sm', 'md')
  );

  const iconSize = isMobileScreen ? 20 : isTablet ? 24 : 26;
  const avatarSize = isMobileScreen ? 30 : isTablet ? 34 : 36;
  const fontSize = isMobileScreen ? 14 : isTablet ? 15 : 16;
  const spacing = isMobileScreen ? 1.2 : 2;
  const buttonSize = isMobileScreen ? 44 : 40;

  return (
    <Box
      sx={{
        height: isMobileScreen ? 56 : 64,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: isMobileScreen ? 2 : 3,
        bgcolor: '#fff',
        boxShadow: 1,
      }}
    >
      {/* Left section - Menu button for mobile */}
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        {isMobile && (
          <IconButton
            onClick={onMenuClick}
            sx={{
              mr: 1,
              color: '#616161',
              width: buttonSize,
              height: buttonSize,
              '&:focus-visible': {
                outline: '2px solid #2563eb',
                outlineOffset: 2,
              },
            }}
          >
            <MenuIcon sx={{ fontSize: iconSize }} />
          </IconButton>
        )}
      </Box>

      {/* Right section */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: spacing }}>
        {/* Announcement */}
        <IconButton
          sx={{
            width: buttonSize,
            height: buttonSize,
            '&:focus-visible': {
              outline: '2px solid #2563eb',
              outlineOffset: 2,
            },
          }}
        >
          <Badge badgeContent={2} color='primary'>
            <CampaignIcon sx={{ fontSize: iconSize, color: '#616161' }} />
          </Badge>
        </IconButton>

        {/* Notification */}
        <IconButton
          sx={{
            width: buttonSize,
            height: buttonSize,
            '&:focus-visible': {
              outline: '2px solid #2563eb',
              outlineOffset: 2,
            },
          }}
        >
          <Badge badgeContent={3} color='error'>
            <NotificationsIcon sx={{ fontSize: iconSize, color: '#616161' }} />
          </Badge>
        </IconButton>

        {/* User Info */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            cursor: 'pointer',
          }}
          onClick={handleMenuOpen}
        >
          <Avatar
            sx={{
              bgcolor: '#2563eb',
              width: avatarSize,
              height: avatarSize,
              fontSize: fontSize * 0.9,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            U
          </Avatar>
          {!isMobileScreen && (
            <Typography
              sx={{
                fontWeight: 600,
                fontSize,
                color: '#333',
                lineHeight: 1,
              }}
            >
              MD. Radha
            </Typography>
          )}
        </Box>

        {/* Dropdown Menu */}
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleMenuClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{ sx: { mt: 1, minWidth: 150 } }}
        >
          <MenuItem onClick={handleProfile}>
            <ListItemIcon>
              <PersonIcon fontSize='small' />
            </ListItemIcon>
            My Profile
          </MenuItem>
          <MenuItem onClick={handleLogout}>
            <ListItemIcon>
              <LogoutIcon fontSize='small' />
            </ListItemIcon>
            Logout
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
};

export default Header;
