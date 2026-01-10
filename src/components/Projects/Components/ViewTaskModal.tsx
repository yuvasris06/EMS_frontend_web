import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import PersonIcon from '@mui/icons-material/Person';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  Typography,
  Divider,
  Avatar,
  Chip,
} from '@mui/material';
import React from 'react';

import { ProjectTask } from '../../../services/projectService';

interface ViewTaskModalProps {
  open: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  task: ProjectTask | null;
}

const ViewTaskModal: React.FC<ViewTaskModalProps> = ({
  open,
  onClose,
  onEdit,
  onDelete,
  task,
}) => {
  if (!task) return null;

  // Format date for display
  const formatDate = (dateString?: string) => {
    if (!dateString) return '--';
    try {
      return new Date(dateString).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return '--';
    }
  };

  // Get priority color
  const getPriorityColor = (priority?: string) => {
    if (!priority) return { bg: '#6B7280', color: '#fff' };
    const priorityLower = priority.toLowerCase();
    if (priorityLower.includes('high')) return { bg: '#DC2626', color: '#fff' };
    if (priorityLower.includes('medium'))
      return { bg: '#F59E0B', color: '#fff' };
    if (priorityLower.includes('low')) return { bg: '#10B981', color: '#fff' };
    return { bg: '#6B7280', color: '#fff' };
  };

  // Get status color
  const getStatusColor = (status?: string) => {
    if (!status) return { bg: '#6B7280', color: '#fff' };
    const statusLower = status.toLowerCase();
    if (statusLower.includes('completed') || statusLower.includes('complete')) {
      return { bg: '#10B981', color: '#fff' };
    }
    if (statusLower.includes('on-going') || statusLower.includes('ongoing')) {
      return { bg: '#3B82F6', color: '#fff' };
    }
    if (statusLower.includes('on-hold') || statusLower.includes('on hold')) {
      return { bg: '#DC2626', color: '#fff' };
    }
    if (statusLower.includes('yet') || statusLower.includes('to start')) {
      return { bg: '#F59E0B', color: '#fff' };
    }
    return { bg: '#6B7280', color: '#fff' };
  };

  const priorityColor = getPriorityColor(task.priority || task.priority_name);
  const statusColor = getStatusColor(task.status || task.status_name);

  // Try multiple ways to get assignee name
  const assigneeName =
    task.assigned_to_name ||
    (task.assignee_names &&
      Array.isArray(task.assignee_names) &&
      task.assignee_names[0]) ||
    (typeof task.assignee_names === 'string' ? task.assignee_names : '') ||
    '';

  const estimatedHr = task.estimated_hr || '--';
  const actualHr = task.actual_hr || '--';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='sm'
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          maxHeight: '90vh', // Limit max height to prevent scrollbar
        },
      }}
    >
      <DialogContent
        sx={{
          p: 0,
          overflow: 'hidden', // Hide scrollbar
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh',
        }}
      >
        {/* Header with title, priority badge, and close button */}
        <Box
          sx={{
            backgroundColor: '#1A165B',
            color: '#fff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 3,
            py: 2,
          }}
        >
          <Typography sx={{ fontSize: 18, fontWeight: 600, flex: 1, mr: 2 }}>
            {task.title}
          </Typography>
          {task.priority || task.priority_name ? (
            <Chip
              label={task.priority || task.priority_name || 'Medium'}
              sx={{
                backgroundColor: priorityColor.bg,
                color: priorityColor.color,
                fontWeight: 600,
                fontSize: 12,
                height: 28,
                mr: 2,
              }}
            />
          ) : null}
          <IconButton
            size='small'
            onClick={onClose}
            sx={{
              color: '#fff',
              '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
            }}
          >
            <CloseIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>

        <Box
          sx={{
            p: 3,
            overflowY: 'auto', // Allow scrolling inside content
            overflowX: 'hidden', // Hide horizontal scrollbar
            maxHeight: 'calc(90vh - 64px)', // Adjust based on header height
            // Hide scrollbar completely
            scrollbarWidth: 'none', // Firefox
            msOverflowStyle: 'none', // IE and Edge
            '&::-webkit-scrollbar': {
              display: 'none', // Chrome, Safari, Opera
            },
          }}
        >
          {/* Assignee Section */}
          <Box sx={{ mb: 3 }}>
            <Typography
              variant='caption'
              sx={{
                color: '#6B7280',
                fontSize: 12,
                fontWeight: 600,
                display: 'block',
                mb: 1.5,
                textTransform: 'uppercase',
              }}
            >
              Assignee
            </Typography>
            {assigneeName ? (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  p: 1.5,
                  backgroundColor: '#F9FAFB',
                  borderRadius: 1.5,
                  border: '1px solid #E5E7EB',
                }}
              >
                <Avatar
                  src={task.assigned_to_profile_pic || undefined}
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: '#E5E7EB',
                    color: '#111827',
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  {assigneeName.charAt(0).toUpperCase()}
                </Avatar>
                <Typography
                  sx={{
                    fontSize: 14,
                    color: '#111827',
                    fontWeight: 500,
                  }}
                >
                  {assigneeName}
                </Typography>
              </Box>
            ) : task.assigned_to ? (
              // If assigned_to exists but name is missing, show the ID or a message
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  p: 1.5,
                  backgroundColor: '#FEF3C7',
                  borderRadius: 1.5,
                  border: '1px solid #FCD34D',
                }}
              >
                <Typography
                  sx={{
                    fontSize: 13,
                    color: '#92400E',
                    fontStyle: 'italic',
                  }}
                >
                  Assignee ID: {task.assigned_to} (Name not available)
                </Typography>
              </Box>
            ) : (
              <Typography
                sx={{
                  fontSize: 14,
                  color: '#9CA3AF',
                  fontStyle: 'italic',
                }}
              >
                No assignee
              </Typography>
            )}
          </Box>

          {/* Task Details Section */}
          <Box sx={{ mb: 3 }}>
            <Typography
              variant='caption'
              sx={{
                color: '#6B7280',
                fontSize: 12,
                fontWeight: 600,
                display: 'block',
                mb: 1.5,
                textTransform: 'uppercase',
              }}
            >
              Task Details
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 2,
              }}
            >
              <Box>
                <Typography
                  variant='caption'
                  sx={{
                    color: '#9CA3AF',
                    fontSize: 11,
                    display: 'block',
                    mb: 0.5,
                  }}
                >
                  Created On
                </Typography>
                <Typography
                  sx={{
                    fontSize: 13,
                    color: '#111827',
                    fontWeight: 500,
                  }}
                >
                  {formatDate(task.created_at)}
                </Typography>
              </Box>
              <Box>
                <Typography
                  variant='caption'
                  sx={{
                    color: '#9CA3AF',
                    fontSize: 11,
                    display: 'block',
                    mb: 0.5,
                  }}
                >
                  Estimated Hr
                </Typography>
                <Typography
                  sx={{
                    fontSize: 13,
                    color: '#111827',
                    fontWeight: 500,
                  }}
                >
                  {estimatedHr === '--' ? '--' : `${estimatedHr} hours`}
                </Typography>
              </Box>
              <Box>
                <Typography
                  variant='caption'
                  sx={{
                    color: '#9CA3AF',
                    fontSize: 11,
                    display: 'block',
                    mb: 0.5,
                  }}
                >
                  Actual Hr
                </Typography>
                <Typography
                  sx={{
                    fontSize: 13,
                    color: '#111827',
                    fontWeight: 500,
                  }}
                >
                  {actualHr === '--' ? '--' : `${actualHr} hours`}
                </Typography>
              </Box>
              <Box>
                <Typography
                  variant='caption'
                  sx={{
                    color: '#9CA3AF',
                    fontSize: 11,
                    display: 'block',
                    mb: 0.5,
                  }}
                >
                  Status
                </Typography>
                <Chip
                  label={task.status || task.status_name || '--'}
                  sx={{
                    backgroundColor: statusColor.bg,
                    color: statusColor.color,
                    fontWeight: 500,
                    fontSize: 11,
                    height: 24,
                  }}
                />
              </Box>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Description Section */}
          <Box>
            <Typography
              variant='caption'
              sx={{
                color: '#6B7280',
                fontSize: 12,
                fontWeight: 600,
                display: 'block',
                mb: 1.5,
                textTransform: 'uppercase',
              }}
            >
              Description
            </Typography>
            <Box
              sx={{
                p: 2,
                backgroundColor: '#F9FAFB',
                borderRadius: 1.5,
                border: '1px solid #E5E7EB',
                minHeight: 100,
              }}
            >
              <Typography
                sx={{
                  fontSize: 14,
                  color: task.description ? '#111827' : '#9CA3AF',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                  fontStyle: task.description ? 'normal' : 'italic',
                }}
              >
                {task.description ||
                  'A brief elaboration on the headline, highlighting key benefits or unique selling points.'}
              </Typography>
            </Box>
          </Box>

          {/* Action Buttons */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 2,
              mt: 3,
              pt: 3,
              borderTop: '1px solid #E5E7EB',
            }}
          >
            <Button
              variant='outlined'
              startIcon={<DeleteIcon sx={{ fontSize: 16 }} />}
              onClick={onDelete}
              sx={{
                textTransform: 'none',
                fontSize: 14,
                color: '#DC2626',
                borderColor: '#DC2626',
                '&:hover': {
                  borderColor: '#B91C1C',
                  backgroundColor: '#FEE2E2',
                },
              }}
            >
              Delete
            </Button>
            <Button
              variant='contained'
              startIcon={<EditIcon sx={{ fontSize: 16 }} />}
              onClick={onEdit}
              sx={{
                textTransform: 'none',
                fontSize: 14,
                backgroundColor: '#1A165B',
                '&:hover': { backgroundColor: '#130F3B' },
              }}
            >
              Edit
            </Button>
          </Box>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default ViewTaskModal;
