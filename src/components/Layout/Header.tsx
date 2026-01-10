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
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAnnouncementStore } from '../../store/useAnnouncementStore';
import { useNotificationStore } from '../../store/useNotificationStore';
import { Announcement } from '../../types/announcement';
import ViewAnnouncementModal from '../Announcements/Components/ViewAnnouncementModal';
import AnnouncementDropdown from '../Common/AnnouncementDropdown';
import NotificationDropdown from '../Common/NotificationDropdown';

interface HeaderProps {
  logout: () => void;
  onMenuClick: () => void;
  isMobile: boolean;
}

const Header: React.FC<HeaderProps> = ({ logout, onMenuClick, isMobile }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationAnchorEl, setNotificationAnchorEl] =
    useState<null | HTMLElement>(null);
  const [announcementAnchorEl, setAnnouncementAnchorEl] =
    useState<null | HTMLElement>(null);
  const [showViewAnnouncement, setShowViewAnnouncement] = useState(false);
  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState<
    string | null
  >(null);
  const open = Boolean(anchorEl);
  const notificationOpen = Boolean(notificationAnchorEl);
  const announcementOpen = Boolean(announcementAnchorEl);
  const navigate = useNavigate();

  const { unreadCount, fetchNotifications } = useNotificationStore();
  const { announcements } = useAnnouncementStore();

  // Fetch notifications on mount (only once)
  // Announcements are fetched when the dropdown is opened (in AnnouncementDropdown component)
  useEffect(() => {
    fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) =>
    setAnchorEl(event.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleNotificationOpen = (event: React.MouseEvent<HTMLElement>) => {
    setNotificationAnchorEl(event.currentTarget);
  };
  const handleNotificationClose = () => {
    setNotificationAnchorEl(null);
  };

  const handleAnnouncementOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnnouncementAnchorEl(event.currentTarget);
  };
  const handleAnnouncementClose = () => {
    setAnnouncementAnchorEl(null);
  };

  const handleViewAnnouncement = (announcement: Announcement) => {
    setSelectedAnnouncementId(announcement.id);
    setShowViewAnnouncement(true);
    handleAnnouncementClose();
  };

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

  // Calculate today's announcement count
  const todayAnnouncementCount = useMemo(() => {
    const today = new Date();
    return announcements.filter(ann => {
      const annDate = new Date(ann.createdAt);
      return (
        annDate.getDate() === today.getDate() &&
        annDate.getMonth() === today.getMonth() &&
        annDate.getFullYear() === today.getFullYear()
      );
    }).length;
  }, [announcements]);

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
          onClick={handleAnnouncementOpen}
          sx={{
            width: buttonSize,
            height: buttonSize,
            position: 'relative',
            '&:focus-visible': {
              outline: '2px solid #2563eb',
              outlineOffset: 2,
            },
          }}
        >
          <Badge
            badgeContent={
              todayAnnouncementCount > 0 ? todayAnnouncementCount : undefined
            }
            color='primary'
            sx={{
              '& .MuiBadge-badge': {
                pointerEvents: 'none',
              },
            }}
          >
            <CampaignIcon
              sx={{
                fontSize: iconSize,
                color: '#616161',
                pointerEvents: 'none',
              }}
            />
          </Badge>
        </IconButton>

        {/* Announcement Dropdown */}
        <AnnouncementDropdown
          anchorEl={announcementAnchorEl}
          open={announcementOpen}
          onClose={handleAnnouncementClose}
          onViewAnnouncement={handleViewAnnouncement}
        />

        {/* View Announcement Modal */}
        <ViewAnnouncementModal
          open={showViewAnnouncement}
          onClose={() => {
            setShowViewAnnouncement(false);
            setSelectedAnnouncementId(null);
          }}
          announcementId={selectedAnnouncementId}
        />

        {/* Notification */}
        <IconButton
          onClick={handleNotificationOpen}
          sx={{
            width: buttonSize,
            height: buttonSize,
            '&:focus-visible': {
              outline: '2px solid #2563eb',
              outlineOffset: 2,
            },
          }}
        >
          <Badge
            badgeContent={unreadCount > 0 ? unreadCount : undefined}
            color='error'
          >
            <NotificationsIcon sx={{ fontSize: iconSize, color: '#616161' }} />
          </Badge>
        </IconButton>

        {/* Notification Dropdown */}
        <NotificationDropdown
          anchorEl={notificationAnchorEl}
          open={notificationOpen}
          onClose={handleNotificationClose}
        />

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
