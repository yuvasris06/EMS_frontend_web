import CloseIcon from '@mui/icons-material/Close';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  TextField,
  Typography,
  CircularProgress,
  Avatar,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import React, { useState, useEffect, useCallback } from 'react';

import {
  fetchEmployeeBasicInfo,
  fetchTaskStatuses,
  fetchTaskPriorities,
  EmployeeBasicInfo,
  ProjectStatus,
  ProjectPriority,
} from '../../../services/projectService';
import { logger } from '../../../utils/logger';

interface AddTaskModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (taskData: {
    title: string;
    assignee: string;
    estimatedHr: string;
    actualHr: string;
    status: string;
    priority: string;
    description: string;
  }) => void;
}

const AddTaskModal: React.FC<AddTaskModalProps> = ({
  open,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    title: '',
    assignee: '',
    estimatedHr: '',
    actualHr: '',
    status: '',
    priority: '',
    description: '',
  });

  // API data states
  const [users, setUsers] = useState<EmployeeBasicInfo[]>([]);
  const [statuses, setStatuses] = useState<ProjectStatus[]>([]);
  const [priorities, setPriorities] = useState<ProjectPriority[]>([]);

  // Loading states
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingStatuses, setLoadingStatuses] = useState(false);
  const [loadingPriorities, setLoadingPriorities] = useState(false);

  // Refs to prevent duplicate API calls
  const usersLoadedRef = React.useRef(false);
  const statusesLoadedRef = React.useRef(false);
  const prioritiesLoadedRef = React.useRef(false);

  // Load users when assignee dropdown opens
  const handleAssigneeDropdownOpen = useCallback(async () => {
    if (usersLoadedRef.current || loadingUsers) return;

    setLoadingUsers(true);
    usersLoadedRef.current = true;
    try {
      logger.log('[AddTaskModal] Loading users list...');
      const userList = await fetchEmployeeBasicInfo();
      logger.log('[AddTaskModal] Users loaded:', userList);
      setUsers(userList);
    } catch (error) {
      logger.error('[AddTaskModal] Error loading users:', error);
      usersLoadedRef.current = false; // Allow retry on error
    } finally {
      setLoadingUsers(false);
    }
  }, [loadingUsers]);

  // Load statuses when status dropdown opens
  const handleStatusDropdownOpen = useCallback(async () => {
    if (statusesLoadedRef.current || loadingStatuses) return;

    setLoadingStatuses(true);
    statusesLoadedRef.current = true;
    try {
      logger.log('[AddTaskModal] Loading task statuses list...');
      const statusList = await fetchTaskStatuses();
      logger.log('[AddTaskModal] Task statuses loaded:', statusList);
      setStatuses(statusList);
      // Set default status if none selected and statuses are available
      // Database has "On Going" (with spaces), so normalize for comparison
      setFormData(prev => {
        if (!prev.status && statusList.length > 0) {
          const normalizedName = (name: string) =>
            name.toLowerCase().replace(/\s+/g, '-').replace(/_/g, '-');
          const defaultStatus =
            statusList.find(
              s =>
                normalizedName(s.name) === 'on-going' ||
                normalizedName(s.name) === 'ongoing' ||
                normalizedName(s.name) === 'in-progress'
            ) ||
            statusList.find(s => normalizedName(s.name).includes('going')) ||
            statusList[0];
          return { ...prev, status: defaultStatus.name };
        }
        return prev;
      });
    } catch (error) {
      logger.error('[AddTaskModal] Error loading task statuses:', error);
      statusesLoadedRef.current = false; // Allow retry on error
    } finally {
      setLoadingStatuses(false);
    }
  }, [loadingStatuses]);

  // Load priorities when priority dropdown opens
  const handlePriorityDropdownOpen = useCallback(async () => {
    if (prioritiesLoadedRef.current || loadingPriorities) return;

    setLoadingPriorities(true);
    prioritiesLoadedRef.current = true;
    try {
      logger.log('[AddTaskModal] Loading task priorities list...');
      const priorityList = await fetchTaskPriorities();
      logger.log('[AddTaskModal] Task priorities loaded:', priorityList);
      setPriorities(priorityList);
      // Set default priority if none selected and priorities are available
      setFormData(prev => {
        if (!prev.priority && priorityList.length > 0) {
          const defaultPriority =
            priorityList.find(p => p.name.toLowerCase() === 'medium') ||
            priorityList[0];
          return { ...prev, priority: defaultPriority.name };
        }
        return prev;
      });
    } catch (error) {
      logger.error('[AddTaskModal] Error loading task priorities:', error);
      prioritiesLoadedRef.current = false; // Allow retry on error
    } finally {
      setLoadingPriorities(false);
    }
  }, [loadingPriorities]);

  // Reset form and loaded flags when modal closes
  useEffect(() => {
    if (!open) {
      setFormData({
        title: '',
        assignee: '',
        estimatedHr: '',
        actualHr: '',
        status: '',
        priority: '',
        description: '',
      });
      // Don't reset loaded refs - keep data cached while modal is closed
      // usersLoadedRef.current = false;
      // statusesLoadedRef.current = false;
      // prioritiesLoadedRef.current = false;
    }
  }, [open]);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      return;
    }
    onSave(formData);
    // Form reset is handled by useEffect when modal closes
  };

  const handleClose = () => {
    setFormData({
      title: '',
      assignee: '',
      estimatedHr: '',
      actualHr: '',
      status: '',
      priority: '',
      description: '',
    });
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth='sm'
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle
        sx={{
          backgroundColor: '#1A165B',
          color: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          py: 1.5,
        }}
      >
        <Typography sx={{ fontSize: 18, fontWeight: 600, color: '#fff' }}>
          Add task
        </Typography>
        <IconButton
          size='small'
          onClick={handleClose}
          sx={{
            color: '#fff',
            '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' },
          }}
        >
          <CloseIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 3 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            gap: 2,
          }}
        >
          <TextField
            label='Todo Title'
            fullWidth
            value={formData.title}
            onChange={e => handleChange('title', e.target.value)}
            sx={{
              mt: 2,
              gridColumn: '1 / -1',
              '& .MuiOutlinedInput-root': {
                fontSize: 14,
                '& fieldset': {
                  borderColor: '#D1D5DB',
                },
                '&:hover fieldset': {
                  borderColor: '#9CA3AF',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#1A165B',
                },
              },
            }}
          />
          <TextField
            label='Add Assignee'
            select
            fullWidth
            value={formData.assignee}
            onChange={e => handleChange('assignee', e.target.value)}
            SelectProps={{
              onOpen: handleAssigneeDropdownOpen,
              renderValue: (selected: unknown): React.ReactNode => {
                if (!selected) return '';
                const selectedId = String(selected);
                const selectedUser = users.find(u => u.id === selectedId);
                if (!selectedUser) return selectedId;
                return (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Avatar
                      src={selectedUser.profile_pic || undefined}
                      sx={{
                        width: 24,
                        height: 24,
                        fontSize: 12,
                        bgcolor: '#E5E7EB',
                        color: '#111827',
                      }}
                    >
                      {(selectedUser.name || selectedUser.email || 'U')
                        .charAt(0)
                        .toUpperCase()}
                    </Avatar>
                    <Typography sx={{ fontSize: 14, color: '#111827' }}>
                      {selectedUser.name ||
                        selectedUser.email ||
                        `User ${selectedUser.id}`}
                    </Typography>
                  </Box>
                );
              },
            }}
            disabled={loadingUsers}
            sx={{
              '& .MuiOutlinedInput-root': {
                fontSize: 14,
                '& fieldset': {
                  borderColor: '#D1D5DB',
                },
                '&:hover fieldset': {
                  borderColor: '#9CA3AF',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#1A165B',
                },
              },
            }}
          >
            {loadingUsers ? (
              <MenuItem disabled>
                <CircularProgress size={20} sx={{ mr: 1 }} />
                Loading users...
              </MenuItem>
            ) : users.length === 0 ? (
              <MenuItem disabled>No users available</MenuItem>
            ) : (
              users.map(user => (
                <MenuItem key={user.id} value={user.id}>
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <Avatar
                      src={user.profile_pic || undefined}
                      sx={{
                        width: 32,
                        height: 32,
                        fontSize: 14,
                        bgcolor: '#E5E7EB',
                        color: '#111827',
                      }}
                    >
                      {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                    </Avatar>
                  </ListItemIcon>
                  <ListItemText
                    primary={user.name || user.email || `User ${user.id}`}
                    primaryTypographyProps={{
                      fontSize: 14,
                      color: '#111827',
                    }}
                  />
                </MenuItem>
              ))
            )}
          </TextField>
          <TextField
            label='Estimated Hr'
            fullWidth
            value={formData.estimatedHr}
            onChange={e => handleChange('estimatedHr', e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                fontSize: 14,
                '& fieldset': {
                  borderColor: '#D1D5DB',
                },
                '&:hover fieldset': {
                  borderColor: '#9CA3AF',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#1A165B',
                },
              },
            }}
          />
          <TextField
            label='Actual Hr'
            fullWidth
            value={formData.actualHr}
            onChange={e => handleChange('actualHr', e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                fontSize: 14,
                '& fieldset': {
                  borderColor: '#D1D5DB',
                },
                '&:hover fieldset': {
                  borderColor: '#9CA3AF',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#1A165B',
                },
              },
            }}
          />
          <TextField
            label='Status'
            select
            fullWidth
            value={formData.status}
            onChange={e => handleChange('status', e.target.value)}
            SelectProps={{
              onOpen: handleStatusDropdownOpen,
            }}
            disabled={loadingStatuses}
            sx={{
              '& .MuiOutlinedInput-root': {
                fontSize: 14,
                '& fieldset': {
                  borderColor: '#D1D5DB',
                },
                '&:hover fieldset': {
                  borderColor: '#9CA3AF',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#1A165B',
                },
              },
            }}
          >
            {loadingStatuses ? (
              <MenuItem disabled>
                <CircularProgress size={20} sx={{ mr: 1 }} />
                Loading statuses...
              </MenuItem>
            ) : statuses.length === 0 ? (
              <MenuItem disabled>No statuses available</MenuItem>
            ) : (
              statuses.map(status => (
                <MenuItem key={status.id} value={status.name}>
                  {status.name}
                </MenuItem>
              ))
            )}
          </TextField>
          <TextField
            label='Priority'
            select
            fullWidth
            value={formData.priority}
            onChange={e => handleChange('priority', e.target.value)}
            SelectProps={{
              onOpen: handlePriorityDropdownOpen,
            }}
            disabled={loadingPriorities}
            sx={{
              '& .MuiOutlinedInput-root': {
                fontSize: 14,
                '& fieldset': {
                  borderColor: '#D1D5DB',
                },
                '&:hover fieldset': {
                  borderColor: '#9CA3AF',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#1A165B',
                },
              },
            }}
          >
            {loadingPriorities ? (
              <MenuItem disabled>
                <CircularProgress size={20} sx={{ mr: 1 }} />
                Loading priorities...
              </MenuItem>
            ) : priorities.length === 0 ? (
              <MenuItem disabled>No priorities available</MenuItem>
            ) : (
              priorities.map(priority => (
                <MenuItem key={priority.id} value={priority.name}>
                  {priority.name}
                </MenuItem>
              ))
            )}
          </TextField>
          <TextField
            label='Description'
            multiline
            rows={4}
            fullWidth
            value={formData.description}
            onChange={e => handleChange('description', e.target.value)}
            placeholder='A brief elaboration on the headline, highlighting key benefits or unique selling points.'
            sx={{
              gridColumn: '1 / -1',
              '& .MuiOutlinedInput-root': {
                fontSize: 14,
                '& fieldset': {
                  borderColor: '#D1D5DB',
                },
                '&:hover fieldset': {
                  borderColor: '#9CA3AF',
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#1A165B',
                },
              },
            }}
          />
        </Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 2,
            mt: 3,
          }}
        >
          <Button
            variant='outlined'
            onClick={handleClose}
            sx={{
              textTransform: 'none',
              fontSize: 14,
              color: '#6B7280',
              borderColor: '#D1D5DB',
              '&:hover': {
                borderColor: '#9CA3AF',
                backgroundColor: '#F9FAFB',
              },
            }}
          >
            Cancel
          </Button>
          <Button
            variant='contained'
            onClick={handleSubmit}
            sx={{
              textTransform: 'none',
              fontSize: 14,
              backgroundColor: '#1A165B',
              '&:hover': { backgroundColor: '#130F3B' },
            }}
          >
            Save
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default AddTaskModal;
