import AttachFileIcon from '@mui/icons-material/AttachFile';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CampaignIcon from '@mui/icons-material/Campaign';
import CloseIcon from '@mui/icons-material/Close';
import DescriptionIcon from '@mui/icons-material/Description';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Stack,
  CircularProgress,
} from '@mui/material';
import React, { useEffect, useState } from 'react';

import { useAnnouncementStore } from '../../../store/useAnnouncementStore';
import { Announcement } from '../../../types/announcement';

interface ViewAnnouncementModalProps {
  open: boolean;
  onClose: () => void;
  announcementId: string | null;
}

const ViewAnnouncementModal: React.FC<ViewAnnouncementModalProps> = ({
  open,
  onClose,
  announcementId,
}) => {
  const { fetchAnnouncementById } = useAnnouncementStore();
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (open && announcementId) {
      setIsLoading(true);
      setImageError(false); // Reset image error state
      fetchAnnouncementById(announcementId)
        .then(data => {
          setAnnouncement(data);
          setIsLoading(false);
        })
        .catch(() => {
          setIsLoading(false);
        });
    } else if (!open) {
      // Reset when modal closes
      setAnnouncement(null);
      setImageError(false);
    }
  }, [open, announcementId, fetchAnnouncementById]);

  if (!announcementId) return null;

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '—';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString().slice(-2);
    return `${day}/${month}/${year}`;
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Helper function to resolve assigned value - use backend-resolved names directly
  const resolveAssignedValue = (ann: Announcement): string => {
    if (
      ann.targetType === 'department' &&
      ann.targetDepartmentNames &&
      ann.targetDepartmentNames.length > 0
    ) {
      return ann.targetDepartmentNames.join(', ');
    }
    if (
      ann.targetType === 'employee' &&
      ann.targetEmployeeNames &&
      ann.targetEmployeeNames.length > 0
    ) {
      return ann.targetEmployeeNames.join(', ');
    }
    if (ann.assigned?.value) {
      return ann.assigned.value;
    }
    if (!ann.targetType || ann.targetType === 'all') {
      return 'All';
    }
    return ann.targetType === 'department' ? 'No departments' : 'No employees';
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
        {isLoading ? (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: 400,
            }}
          >
            <CircularProgress />
          </Box>
        ) : !announcement ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography sx={{ color: '#6B7280' }}>
              Announcement not found
            </Typography>
          </Box>
        ) : (
          <>
            {/* Professional Default Announcement Image Section */}
            <Box
              sx={{
                backgroundColor: '#F9FAFB',
                p: 2,
                textAlign: 'center',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  maxWidth: { xs: '100%', sm: '600px', md: '700px' },
                  mx: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                {/* Professional Default Announcement Image */}
                {!imageError ? (
                  <Box
                    component='img'
                    src='/assets/announcement.jpg'
                    alt='Announcement'
                    onError={() => {
                      // Fallback to icon if image fails to load
                      setImageError(true);
                    }}
                    sx={{
                      width: '100%',
                      maxWidth: '100%',
                      height: 'auto',
                      maxHeight: { xs: '250px', sm: '350px', md: '400px' },
                      objectFit: 'contain',
                      display: 'block',
                    }}
                  />
                ) : (
                  // Fallback Icon (shown if image fails to load)
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 2,
                      width: '100%',
                      minHeight: { xs: '250px', sm: '350px', md: '400px' },
                      backgroundColor: '#fff',
                      borderRadius: 2,
                      border: '1px solid #E5E7EB',
                    }}
                  >
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        backgroundColor: '#F3F4F6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '2px solid #E5E7EB',
                      }}
                    >
                      <CampaignIcon
                        sx={{
                          fontSize: 48,
                          color: '#6B7280',
                        }}
                      />
                    </Box>
                    <Typography
                      variant='body2'
                      sx={{
                        color: '#9CA3AF',
                        fontSize: 13,
                        fontWeight: 500,
                        textTransform: 'uppercase',
                        letterSpacing: 0.5,
                      }}
                    >
                      Announcement
                    </Typography>
                  </Box>
                )}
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
                      {resolveAssignedValue(announcement)}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarTodayIcon
                      sx={{ fontSize: 16, color: '#6B7280' }}
                    />
                    <Typography sx={{ fontSize: 13, color: '#1F2937' }}>
                      On {formatDate(announcement.createdAt)}
                    </Typography>
                  </Box>
                </Stack>
              </Box>

              {/* File Attachments */}
              {announcement.attachments &&
                announcement.attachments.length > 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Typography
                      variant='subtitle2'
                      sx={{
                        fontWeight: 600,
                        fontSize: 13,
                        color: '#1F2937',
                        mb: 1.5,
                      }}
                    >
                      Attachments
                    </Typography>
                    <Stack spacing={1.5}>
                      {announcement.attachments.map(attachment => (
                        <Box
                          key={attachment.id}
                          sx={{
                            border: '1px solid #E5E7EB',
                            borderRadius: 1,
                            p: 2,
                            backgroundColor: '#F9FAFB',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            cursor: 'pointer',
                            '&:hover': {
                              backgroundColor: '#F3F4F6',
                            },
                          }}
                          onClick={() => {
                            if (attachment.documentUrl) {
                              window.open(attachment.documentUrl, '_blank');
                            }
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
                            <AttachFileIcon
                              sx={{ fontSize: 24, color: '#fff' }}
                            />
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography
                              sx={{
                                fontSize: 13,
                                fontWeight: 500,
                                color: '#1F2937',
                                mb: 0.5,
                              }}
                            >
                              {attachment.fileName || 'Untitled'}
                            </Typography>
                            <Typography sx={{ fontSize: 11, color: '#6B7280' }}>
                              {formatFileSize(attachment.fileSize)}
                            </Typography>
                          </Box>
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                )}
            </Box>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ViewAnnouncementModal;
