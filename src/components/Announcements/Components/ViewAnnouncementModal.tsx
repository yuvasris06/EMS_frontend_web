import CloseIcon from '@mui/icons-material/Close';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import DescriptionIcon from '@mui/icons-material/Description';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Stack,
} from '@mui/material';
import React from 'react';

import { Announcement } from '../../../types/announcement';

interface ViewAnnouncementModalProps {
  open: boolean;
  onClose: () => void;
  announcement: Announcement | null;
}

const ViewAnnouncementModal: React.FC<ViewAnnouncementModalProps> = ({
  open,
  onClose,
  announcement,
}) => {
  if (!announcement) return null;

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '—';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString().slice(-2);
    return `${day}/${month}/${year}`;
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='xs'
      PaperProps={{
        sx: {
          borderRadius: 2,
          maxHeight: '90vh',
          overflow: 'hidden',
          width: 420,
          maxWidth: '90vw',
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          bgcolor: '#1A165B',
          color: '#fff',
          px: 3,
          py: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography variant='h6' sx={{ fontWeight: 600, fontSize: 16 }}>
          Announcement
        </Typography>
        <IconButton
          onClick={onClose}
          sx={{
            color: '#fff',
            bgcolor: 'rgba(255, 255, 255, 0.1)',
            width: 32,
            height: 32,
            '&:hover': {
              bgcolor: 'rgba(255, 255, 255, 0.2)',
            },
          }}
        >
          <CloseIcon fontSize='small' />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 0, backgroundColor: '#F9FAFB' }}>
        {/* Illustration Section */}
        <Box
          sx={{
            backgroundColor: '#fff',
            p: 4,
            textAlign: 'center',
            background: 'linear-gradient(135deg, rgba(243, 244, 246, 0.8) 0%, rgba(229, 231, 235, 0.6) 100%), linear-gradient(135deg, rgba(251, 207, 232, 0.2) 0%, rgba(196, 181, 253, 0.2) 100%)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              width: '100%',
              maxWidth: 400,
              height: 200,
              mx: 'auto',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            {/* Enhanced megaphone illustration with people */}
            <Box
              sx={{
                width: '100%',
                height: '100%',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {/* Person on left */}
              <Box
                sx={{
                  position: 'absolute',
                  left: 20,
                  top: 60,
                  width: 50,
                  height: 60,
                  bgcolor: '#1A165B',
                  borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: -10,
                    left: 15,
                    width: 20,
                    height: 20,
                    bgcolor: '#FBBF24',
                    borderRadius: '50%',
                  },
                }}
              />

              {/* Main megaphone */}
              <Box
                sx={{
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                {/* Megaphone body (red) */}
                <Box
                  sx={{
                    width: 0,
                    height: 0,
                    borderLeft: '50px solid transparent',
                    borderRight: '50px solid transparent',
                    borderBottom: '80px solid #DC2626',
                    position: 'relative',
                    '&::after': {
                      content: '""',
                      position: 'absolute',
                      top: 20,
                      left: -30,
                      width: 60,
                      height: 60,
                      bgcolor: '#fff',
                      borderRadius: '50%',
                    },
                  }}
                />
                {/* Megaphone handle (purple) */}
                <Box
                  sx={{
                    width: 25,
                    height: 40,
                    bgcolor: '#1A165B',
                    position: 'absolute',
                    left: '50%',
                    top: 70,
                    transform: 'translateX(-50%)',
                    borderRadius: '0 0 6px 6px',
                  }}
                />
              </Box>

              {/* Person in front */}
              <Box
                sx={{
                  position: 'absolute',
                  left: 80,
                  top: 100,
                  width: 45,
                  height: 55,
                  bgcolor: '#9333EA',
                  borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                }}
              />

              {/* Person on right with tablet */}
              <Box
                sx={{
                  position: 'absolute',
                  right: 60,
                  top: 50,
                  width: 50,
                  height: 60,
                  bgcolor: '#3B82F6',
                  borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: 20,
                    right: -15,
                    width: 30,
                    height: 40,
                    bgcolor: '#fff',
                    borderRadius: 2,
                    border: '2px solid #E5E7EB',
                  },
                }}
              />

              {/* Person far right */}
              <Box
                sx={{
                  position: 'absolute',
                  right: 20,
                  top: 80,
                  width: 45,
                  height: 55,
                  bgcolor: '#10B981',
                  borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                }}
              />

              {/* Decorative icons */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 20,
                  left: 30,
                  width: 30,
                  height: 30,
                  bgcolor: '#10B981',
                  borderRadius: '50%',
                  opacity: 0.6,
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  top: 30,
                  right: 40,
                  width: 25,
                  height: 25,
                  bgcolor: '#9333EA',
                  borderRadius: '50%',
                  opacity: 0.5,
                }}
              />
            </Box>
          </Box>
        </Box>

        {/* Content Section */}
        <Box sx={{ p: 3, backgroundColor: '#fff' }}>
          <Typography
            variant='h6'
            sx={{
              fontWeight: 600,
              fontSize: 18,
              color: '#1F2937',
              mb: 1.5,
            }}
          >
            {announcement.announcementName}
          </Typography>

          <Typography
            variant='body2'
            sx={{
              fontSize: 14,
              color: '#6B7280',
              mb: 3,
              lineHeight: 1.6,
            }}
          >
            {announcement.description}
          </Typography>

          {/* Info Section */}
          <Box sx={{ mb: 3 }}>
            <Typography
              variant='subtitle2'
              sx={{
                fontWeight: 600,
                fontSize: 13,
                color: '#1F2937',
                mb: 1.5,
              }}
            >
              Info
            </Typography>

            <Stack spacing={1.5}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <DescriptionIcon sx={{ fontSize: 16, color: '#6B7280' }} />
                <Typography sx={{ fontSize: 13, color: '#1F2937' }}>
                  {announcement.assigned.value}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CalendarTodayIcon sx={{ fontSize: 16, color: '#6B7280' }} />
                <Typography sx={{ fontSize: 13, color: '#1F2937' }}>
                  On {formatDate(announcement.createdAt)}
                </Typography>
              </Box>
            </Stack>
          </Box>

          {/* File Attachment */}
          <Box
            sx={{
              border: '1px solid #E5E7EB',
              borderRadius: 1,
              p: 2,
              mb: 2,
              backgroundColor: '#F9FAFB',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                bgcolor: '#1A165B',
                borderRadius: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <DescriptionIcon sx={{ fontSize: 24, color: '#fff' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#1F2937', mb: 0.5 }}>
                Sample 01
              </Typography>
              <Typography sx={{ fontSize: 11, color: '#6B7280' }}>
                24 KB of 50 kB
              </Typography>
            </Box>
          </Box>

          {/* Image Previews */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Box
              sx={{
                width: 120,
                height: 90,
                borderRadius: 1,
                backgroundColor: '#E5E7EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #D1D5DB',
                backgroundImage: 'linear-gradient(135deg, #F3F4F6 0%, #E5E7EB 100%)',
              }}
            >
              <Typography sx={{ fontSize: 10, color: '#9CA3AF' }}>Image 1</Typography>
            </Box>
            <Box
              sx={{
                width: 120,
                height: 90,
                borderRadius: 1,
                backgroundColor: '#E5E7EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #D1D5DB',
                backgroundImage: 'linear-gradient(135deg, #F3F4F6 0%, #E5E7EB 100%)',
              }}
            >
              <Typography sx={{ fontSize: 10, color: '#9CA3AF' }}>Image 2</Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default ViewAnnouncementModal;
