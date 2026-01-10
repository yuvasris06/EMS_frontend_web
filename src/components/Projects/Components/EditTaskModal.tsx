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
  ProjectTask,
} from '../../../services/projectService';
import { logger } from '../../../utils/logger';

interface EditTaskModalProps {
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
  task: ProjectTask | null;
}

const EditTaskModal: React.FC<EditTaskModalProps> = ({
  open,
  onClose,
  onSave,
  task,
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
  const taskRef = React.useRef<ProjectTask | null>(null);

  // Update task ref when task changes
  useEffect(() => {
    taskRef.current = task;
  }, [task]);

  // Populate form when modal opens with task data
  useEffect(() => {
    if (open && task) {
      logger.log('[EditTaskModal] Populating form with task data:', task);
      // Use the exact values from task - they should match dropdown values
      const taskStatus = task.status || task.status_name || '';
      const taskPriority = task.priority || task.priority_name || '';
      const taskAssignee =
        task.assigned_to || (task.assignee_ids && task.assignee_ids[0]) || '';

      setFormData({
        title: task.title || '',
        assignee: taskAssignee,
        estimatedHr: task.estimated_hr || '',
        actualHr: task.actual_hr || '',
        status: taskStatus,
        priority: taskPriority,
        description: task.description || '',
      });

      logger.log('[EditTaskModal] Form data set:', {
        title: task.title || '',
        assignee: taskAssignee,
        estimatedHr: task.estimated_hr || '',
        actualHr: task.actual_hr || '',
        status: taskStatus,
        priority: taskPriority,
        description: task.description || '',
      });

      // Reset loaded refs to allow fresh data load for dropdowns when modal opens
      usersLoadedRef.current = false;
      statusesLoadedRef.current = false;
      prioritiesLoadedRef.current = false;

      // Pre-load dropdowns when modal opens so values can be matched
      // Call them directly - they check for loading state internally
      handleAssigneeDropdownOpen();
      handleStatusDropdownOpen();
      handlePriorityDropdownOpen();
    } else if (!open) {
      // Reset form only when modal closes
      setFormData({
        title: '',
        assignee: '',
        estimatedHr: '',
        actualHr: '',
        status: '',
        priority: '',
        description: '',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task]); // Only depend on open and task - callbacks are stable enough

  // Load users when assignee dropdown opens (or when modal opens with task)
  const handleAssigneeDropdownOpen = useCallback(async () => {
    if (usersLoadedRef.current || loadingUsers) return;

    setLoadingUsers(true);
    usersLoadedRef.current = true;
    try {
      logger.log('[EditTaskModal] Loading users list...');
      const userList = await fetchEmployeeBasicInfo();
      logger.log('[EditTaskModal] Users loaded:', userList);
      setUsers(userList);
    } catch (error) {
      logger.error('[EditTaskModal] Error loading users:', error);
      usersLoadedRef.current = false; // Allow retry on error
    } finally {
      setLoadingUsers(false);
    }
  }, [loadingUsers]);

  // Load statuses when status dropdown opens (or when modal opens with task)
  const handleStatusDropdownOpen = useCallback(async () => {
    if (statusesLoadedRef.current || loadingStatuses) return;

    setLoadingStatuses(true);
    statusesLoadedRef.current = true;
    try {
      logger.log('[EditTaskModal] Loading task statuses list...');
      const statusList = await fetchTaskStatuses();
      logger.log('[EditTaskModal] Task statuses loaded:', statusList);
      setStatuses(statusList);

      // After loading statuses, ensure form status value matches one of the dropdown options
      // Use taskRef to get current task without dependency
      const currentTask = taskRef.current;
      if (currentTask && (currentTask.status || currentTask.status_name)) {
        const taskStatusName =
          currentTask.status || currentTask.status_name || '';
        const matchingStatus = statusList.find(
          s =>
            s.name === taskStatusName ||
            s.name.toLowerCase() === taskStatusName.toLowerCase() ||
            s.name.replace(/\s+/g, '-').toLowerCase() ===
              taskStatusName.replace(/\s+/g, '-').toLowerCase()
        );

        if (matchingStatus && matchingStatus.name !== taskStatusName) {
          // Update form with the exact matched status name
          setFormData(prev => ({ ...prev, status: matchingStatus.name }));
          logger.log(
            '[EditTaskModal] Matched and updated status:',
            matchingStatus.name
          );
        } else if (matchingStatus) {
          logger.log(
            '[EditTaskModal] Status matches dropdown:',
            matchingStatus.name
          );
        } else {
          logger.warn(
            '[EditTaskModal] Status not found in dropdown options:',
            taskStatusName,
            'Available:',
            statusList.map(s => s.name)
          );
        }
      }
    } catch (error) {
      logger.error('[EditTaskModal] Error loading task statuses:', error);
      statusesLoadedRef.current = false; // Allow retry on error
    } finally {
      setLoadingStatuses(false);
    }
  }, [loadingStatuses]);

  // Load priorities when priority dropdown opens (or when modal opens with task)
  const handlePriorityDropdownOpen = useCallback(async () => {
    if (prioritiesLoadedRef.current || loadingPriorities) return;

    setLoadingPriorities(true);
    prioritiesLoadedRef.current = true;
    try {
      logger.log('[EditTaskModal] Loading task priorities list...');
      const priorityList = await fetchTaskPriorities();
      logger.log('[EditTaskModal] Task priorities loaded:', priorityList);
      setPriorities(priorityList);

      // After loading priorities, ensure form priority value matches one of the dropdown options
      // Use taskRef to get current task without dependency
      const currentTask = taskRef.current;
      if (currentTask && (currentTask.priority || currentTask.priority_name)) {
        const taskPriorityName =
          currentTask.priority || currentTask.priority_name || '';
        const matchingPriority = priorityList.find(
          p =>
            p.name === taskPriorityName ||
            p.name.toLowerCase() === taskPriorityName.toLowerCase() ||
            p.name.replace(/\s+/g, '-').toLowerCase() ===
              taskPriorityName.replace(/\s+/g, '-').toLowerCase()
        );

        if (matchingPriority && matchingPriority.name !== taskPriorityName) {
          // Update form with the exact matched priority name
          setFormData(prev => ({ ...prev, priority: matchingPriority.name }));
          logger.log(
            '[EditTaskModal] Matched and updated priority:',
            matchingPriority.name
          );
        } else if (matchingPriority) {
          logger.log(
            '[EditTaskModal] Priority matches dropdown:',
            matchingPriority.name
          );
        } else {
          logger.warn(
            '[EditTaskModal] Priority not found in dropdown options:',
            taskPriorityName,
            'Available:',
            priorityList.map(p => p.name)
          );
        }
      }
    } catch (error) {
      logger.error('[EditTaskModal] Error loading task priorities:', error);
      prioritiesLoadedRef.current = false; // Allow retry on error
    } finally {
      setLoadingPriorities(false);
    }
  }, [loadingPriorities]);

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
          Edit task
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
            Update
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default EditTaskModal;
