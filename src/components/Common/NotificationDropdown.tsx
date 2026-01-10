import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LaptopOutlinedIcon from '@mui/icons-material/LaptopOutlined';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import {
  Menu,
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Button,
  Badge,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import React, { useEffect } from 'react';

import { useNotificationStore } from '../../store/useNotificationStore';
import { Notification, NotificationType } from '../../types/notification';

interface NotificationDropdownProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
}

// Map notification types to icons
const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case 'user_added':
      return <PersonOutlineIcon sx={{ fontSize: 18, color: '#616161' }} />;
    case 'leave_request':
      return <EmailOutlinedIcon sx={{ fontSize: 18, color: '#616161' }} />;
    case 'attendance':
      return (
        <DescriptionOutlinedIcon sx={{ fontSize: 18, color: '#616161' }} />
      );
    case 'project_update':
      return (
        <DescriptionOutlinedIcon sx={{ fontSize: 18, color: '#616161' }} />
      );
    case 'report':
      return <AssessmentOutlinedIcon sx={{ fontSize: 18, color: '#616161' }} />;
    case 'payslip':
      return (
        <AccountBalanceWalletOutlinedIcon
          sx={{ fontSize: 18, color: '#616161' }}
        />
      );
    case 'asset_request':
      return <LaptopOutlinedIcon sx={{ fontSize: 18, color: '#616161' }} />;
    default:
      return <NotificationsIcon sx={{ fontSize: 18, color: '#616161' }} />;
  }
};

// Format timestamp to relative time
const formatTimestamp = (timestamp: string): string => {
  const now = new Date();
  const time = new Date(timestamp);
  const diffMs = now.getTime() - time.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) {
    return 'Just now';
  } else if (diffMins < 60) {
    return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
  } else if (diffHours < 24) {
    if (diffHours === 1) {
      return '1 hour ago';
    } else if (diffHours < 12) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else {
      // For same day, show time
      const hours = time.getHours();
      const minutes = time.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const displayHours = hours % 12 || 12;
      const displayMinutes = minutes.toString().padStart(2, '0');
      return `Today, ${displayHours}:${displayMinutes} ${ampm}`;
    }
  } else if (diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  } else if (diffDays < 14) {
    return '1 Week ago';
  } else {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks} Week${weeks > 1 ? 's' : ''} ago`;
  }
};

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  anchorEl,
  open,
  onClose,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const {
    notifications,
    isLoading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    unreadCount,
  } = useNotificationStore();

  useEffect(() => {
    if (open) {
      fetchNotifications();
    }
  }, [open, fetchNotifications]);

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }
    onClose();
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      PaperProps={{
        sx: {
          width: isMobile ? '90vw' : 360,
          maxWidth: '90vw',
          maxHeight: 450,
          mt: 1,
          borderRadius: 1,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
          overflow: 'hidden',
        },
      }}
      MenuListProps={{
        sx: { p: 0 },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          bgcolor: '#1E1B4B',
          color: '#fff',
          px: 1.5,
          py: 1,
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
        }}
      >
        <NotificationsIcon sx={{ fontSize: 18 }} />
        <Typography
          variant='subtitle2'
          sx={{ fontWeight: 600, flex: 1, fontSize: 14 }}
        >
          Notifications
        </Typography>
        {unreadCount > 0 && (
          <Badge
            badgeContent={unreadCount}
            color='error'
            sx={{
              '& .MuiBadge-badge': {
                fontSize: 10,
                height: 18,
                minWidth: 18,
              },
            }}
          />
        )}
      </Box>

      {/* Notification List */}
      <Box
        sx={{
          maxHeight: 350,
          overflowY: 'auto',
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#f1f1f1',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#888',
            borderRadius: '3px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: '#555',
          },
        }}
      >
        {isLoading ? (
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <Typography
              variant='body2'
              color='text.secondary'
              sx={{ fontSize: 12 }}
            >
              Loading notifications...
            </Typography>
          </Box>
        ) : notifications.length === 0 ? (
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <Typography
              variant='body2'
              color='text.secondary'
              sx={{ fontSize: 12 }}
            >
              No notifications
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {notifications.map((notification, index) => (
              <React.Fragment key={notification.id}>
                <ListItem disablePadding>
                  <ListItemButton
                    onClick={() => handleNotificationClick(notification)}
                    sx={{
                      px: 1.5,
                      py: 1,
                      backgroundColor: notification.isRead ? '#fff' : '#F3F4F6',
                      borderLeft: notification.isRead
                        ? 'none'
                        : '3px solid #2563EB',
                      '&:hover': {
                        backgroundColor: '#F9FAFB',
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      {getNotificationIcon(notification.type)}
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography
                          variant='body2'
                          sx={{
                            fontSize: 13,
                            fontWeight: notification.isRead ? 400 : 500,
                            color: '#1F2937',
                            mb: 0.25,
                            lineHeight: 1.4,
                          }}
                        >
                          {notification.description}
                        </Typography>
                      }
                      secondary={
                        <Typography
                          variant='caption'
                          sx={{
                            fontSize: 11,
                            color: '#9CA3AF',
                            lineHeight: 1.3,
                          }}
                        >
                          {formatTimestamp(notification.timestamp)}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                </ListItem>
                {index < notifications.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        )}
      </Box>

      {/* Footer - Mark all as read */}
      {notifications.length > 0 && unreadCount > 0 && (
        <Box>
          <Divider />
          <Box sx={{ p: 1, textAlign: 'center' }}>
            <Button
              onClick={handleMarkAllAsRead}
              sx={{
                textTransform: 'none',
                fontSize: 12,
                color: '#2563EB',
                fontWeight: 500,
                py: 0.5,
                minWidth: 'auto',
                '&:hover': {
                  backgroundColor: 'transparent',
                  textDecoration: 'underline',
                },
              }}
            >
              Mark all as read
            </Button>
          </Box>
        </Box>
      )}
    </Menu>
  );
};

export default NotificationDropdown;
