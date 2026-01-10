import CampaignIcon from '@mui/icons-material/Campaign';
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
import React, { useEffect, useMemo } from 'react';

import { useAnnouncementStore } from '../../store/useAnnouncementStore';
import { Announcement } from '../../types/announcement';

interface AnnouncementDropdownProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  onViewAnnouncement?: (announcement: Announcement) => void;
}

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

// Check if announcement is from today
const isToday = (dateString: string): boolean => {
  const today = new Date();
  const date = new Date(dateString);
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

const AnnouncementDropdown: React.FC<AnnouncementDropdownProps> = ({
  anchorEl,
  open,
  onClose,
  onViewAnnouncement,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const { announcements, fetchAnnouncements } = useAnnouncementStore();

  // Fetch announcements when dropdown opens (only if not already loaded)
  useEffect(() => {
    if (open && announcements.length === 0) {
      fetchAnnouncements();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]); // Only depend on open state, prevent duplicate calls

  // Get today's announcements (most recent first)
  const todayAnnouncements = useMemo(() => {
    return announcements
      .filter(ann => isToday(ann.createdAt))
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [announcements]);

  const handleAnnouncementClick = (announcement: Announcement) => {
    if (onViewAnnouncement) {
      onViewAnnouncement(announcement);
    }
    onClose();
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
        <CampaignIcon sx={{ fontSize: 18 }} />
        <Typography
          variant='subtitle2'
          sx={{ fontWeight: 600, flex: 1, fontSize: 14 }}
        >
          Announcements
        </Typography>
        {todayAnnouncements.length > 0 && (
          <Badge
            badgeContent={todayAnnouncements.length}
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

      {/* Announcement List */}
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
        {todayAnnouncements.length === 0 ? (
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <Typography
              variant='body2'
              color='text.secondary'
              sx={{ fontSize: 12 }}
            >
              No announcements for today
            </Typography>
          </Box>
        ) : (
          <List sx={{ p: 0 }}>
            {todayAnnouncements.map((announcement, index) => (
              <React.Fragment key={announcement.id}>
                <ListItem disablePadding>
                  <ListItemButton
                    onClick={() => handleAnnouncementClick(announcement)}
                    sx={{
                      px: 1.5,
                      py: 1,
                      backgroundColor: '#F3F4F6',
                      borderLeft: '3px solid #2563EB',
                      '&:hover': {
                        backgroundColor: '#F9FAFB',
                      },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 32 }}>
                      <CampaignIcon sx={{ fontSize: 18, color: '#616161' }} />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Typography
                          variant='body2'
                          sx={{
                            fontSize: 13,
                            fontWeight: 500,
                            color: '#1F2937',
                            mb: 0.25,
                            lineHeight: 1.4,
                          }}
                        >
                          {announcement.announcementName}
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
                          {formatTimestamp(announcement.createdAt)}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                </ListItem>
                {index < todayAnnouncements.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        )}
      </Box>
    </Menu>
  );
};

export default AnnouncementDropdown;
