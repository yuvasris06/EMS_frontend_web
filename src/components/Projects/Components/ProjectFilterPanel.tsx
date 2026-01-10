import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Box,
  Typography,
  Button,
  Collapse,
  CircularProgress,
} from '@mui/material';
import React, { useState, useRef, useCallback } from 'react';

import {
  fetchProjectStatuses,
  fetchProjectPriorities,
  ProjectStatus,
  ProjectPriority,
} from '../../../services/projectService';
import { logger } from '../../../utils/logger';

interface ProjectFilterPanelProps {
  onClose?: () => void;
  priorityFilter: string;
  statusFilter: string;
  onPriorityChange: (priority: string) => void;
  onStatusChange: (status: string) => void;
}

const ProjectFilterPanel: React.FC<ProjectFilterPanelProps> = ({
  onClose,
  priorityFilter,
  statusFilter,
  onPriorityChange,
  onStatusChange,
}) => {
  const [localPriority, setLocalPriority] = useState(priorityFilter);
  const [localStatus, setLocalStatus] = useState(statusFilter);
  const [showStatusList, setShowStatusList] = useState(false);
  const [showPriorityList, setShowPriorityList] = useState(false);

  // API data states
  const [statuses, setStatuses] = useState<ProjectStatus[]>([]);
  const [priorities, setPriorities] = useState<ProjectPriority[]>([]);
  const [loadingStatuses, setLoadingStatuses] = useState(false);
  const [loadingPriorities, setLoadingPriorities] = useState(false);

  // Refs to prevent duplicate API calls
  const hasFetchedStatusesRef = useRef(false);
  const hasFetchedPrioritiesRef = useRef(false);
  const isFetchingStatusesRef = useRef(false);
  const isFetchingPrioritiesRef = useRef(false);

  // Fetch project statuses when status dropdown is opened
  const handleToggleStatus = useCallback(async () => {
    const nextState = !showStatusList;
    setShowStatusList(nextState);

    if (nextState) {
      setShowPriorityList(false);

      // Only fetch if not already fetched and not currently fetching
      if (!hasFetchedStatusesRef.current && !isFetchingStatusesRef.current) {
        isFetchingStatusesRef.current = true;
        setLoadingStatuses(true);

        try {
          const fetchedStatuses = await fetchProjectStatuses();
          // Filter only active statuses
          const activeStatuses = fetchedStatuses.filter(
            (status: ProjectStatus) => status.is_active
          );
          setStatuses(activeStatuses);
          hasFetchedStatusesRef.current = true;
        } catch (error) {
          logger.error('[ProjectFilterPanel] Error fetching statuses:', error);
          setStatuses([]);
        } finally {
          setLoadingStatuses(false);
          isFetchingStatusesRef.current = false;
        }
      }
    }
  }, [showStatusList]);

  // Fetch project priorities when priority dropdown is opened
  const handleTogglePriority = useCallback(async () => {
    const nextState = !showPriorityList;
    setShowPriorityList(nextState);

    if (nextState) {
      setShowStatusList(false);

      // Only fetch if not already fetched and not currently fetching
      if (
        !hasFetchedPrioritiesRef.current &&
        !isFetchingPrioritiesRef.current
      ) {
        isFetchingPrioritiesRef.current = true;
        setLoadingPriorities(true);

        try {
          const fetchedPriorities = await fetchProjectPriorities();
          // Filter only active priorities
          const activePriorities = fetchedPriorities.filter(
            (priority: ProjectPriority) => priority.is_active
          );
          setPriorities(activePriorities);
          hasFetchedPrioritiesRef.current = true;
        } catch (error) {
          logger.error(
            '[ProjectFilterPanel] Error fetching priorities:',
            error
          );
          setPriorities([]);
        } finally {
          setLoadingPriorities(false);
          isFetchingPrioritiesRef.current = false;
        }
      }
    }
  }, [showPriorityList]);

  const handleApply = () => {
    onPriorityChange(localPriority);
    onStatusChange(localStatus);
    onClose?.();
  };

  const handleCancel = () => {
    setLocalPriority(priorityFilter);
    setLocalStatus(statusFilter);
    onClose?.();
  };

  return (
    <>
      {/* Header */}
      <Box
        sx={{
          backgroundColor: '#1A165B',
          color: '#fff',
          px: 3,
          py: 2,
          width: '100%',
          position: 'sticky',
          top: 0,
          zIndex: 1,
        }}
      >
        <Typography fontWeight={600} fontSize='1rem'>
          Filters
        </Typography>
      </Box>

      {/* Content */}
      <Box sx={{ px: 3, py: 2 }}>
        {/* Status Filter */}
        <Typography fontSize='0.875rem' fontWeight={500} mb={1}>
          Status
        </Typography>
        <Box sx={{ mb: 2 }}>
          <Button
            fullWidth
            variant='outlined'
            onClick={handleToggleStatus}
            endIcon={<ExpandMoreIcon />}
            sx={{
              justifyContent: 'space-between',
              textTransform: 'none',
              fontSize: '0.75rem',
              backgroundColor: '#F5F5F5',
              borderRadius: 1,
              px: 2,
              py: 1.2,
              color: localStatus === 'All' ? '#9CA3AF' : '#000',
              border: '1px solid #ccc',
              height: 40,
              mb: showStatusList ? 0.5 : 0,
            }}
          >
            {localStatus === 'All' ? 'select status' : localStatus}
          </Button>
          <Collapse in={showStatusList}>
            <Box
              sx={{
                backgroundColor: '#fff',
                border: '1px solid #E5E7EB',
                borderRadius: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                mt: 0.5,
                maxHeight: 200,
              }}
            >
              {loadingStatuses ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                  <CircularProgress size={20} />
                </Box>
              ) : statuses.length === 0 ? (
                <Box sx={{ px: 2, py: 1.5 }}>
                  <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF' }}>
                    No statuses available
                  </Typography>
                </Box>
              ) : (
                statuses.map((status: ProjectStatus) => (
                  <Box
                    key={status.id}
                    onClick={() => {
                      setLocalStatus(status.name);
                      setShowStatusList(false);
                    }}
                    sx={{
                      px: 2,
                      py: 1.5,
                      cursor: 'pointer',
                      backgroundColor:
                        localStatus === status.name ? '#F3F4F6' : '#fff',
                      '&:hover': {
                        backgroundColor: '#F9FAFB',
                      },
                      borderBottom: '1px solid #F3F4F6',
                      '&:last-child': {
                        borderBottom: 'none',
                      },
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '0.75rem',
                        color: '#111827',
                      }}
                    >
                      {status.name}
                    </Typography>
                  </Box>
                ))
              )}
            </Box>
          </Collapse>
        </Box>

        {/* Priority Filter */}
        <Typography fontSize='0.875rem' fontWeight={500} mb={1}>
          Priority
        </Typography>
        <Box sx={{ mb: 2 }}>
          <Button
            fullWidth
            variant='outlined'
            onClick={handleTogglePriority}
            endIcon={<ChevronRightIcon />}
            sx={{
              justifyContent: 'space-between',
              textTransform: 'none',
              fontSize: '0.75rem',
              backgroundColor: '#F5F5F5',
              borderRadius: 1,
              px: 2,
              py: 1.2,
              color: localPriority === 'All' ? '#9CA3AF' : '#000',
              border: '1px solid #ccc',
              height: 40,
              mb: showPriorityList ? 0.5 : 0,
            }}
          >
            {localPriority === 'All' ? 'select priority' : localPriority}
          </Button>
          <Collapse in={showPriorityList}>
            <Box
              sx={{
                backgroundColor: '#fff',
                border: '1px solid #E5E7EB',
                borderRadius: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                mt: 0.5,
                maxHeight: 200,
              }}
            >
              {loadingPriorities ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                  <CircularProgress size={20} />
                </Box>
              ) : priorities.length === 0 ? (
                <Box sx={{ px: 2, py: 1.5 }}>
                  <Typography sx={{ fontSize: '0.75rem', color: '#9CA3AF' }}>
                    No priorities available
                  </Typography>
                </Box>
              ) : (
                priorities.map((priority: ProjectPriority) => (
                  <Box
                    key={priority.id}
                    onClick={() => {
                      setLocalPriority(priority.name);
                      setShowPriorityList(false);
                    }}
                    sx={{
                      px: 2,
                      py: 1.5,
                      cursor: 'pointer',
                      backgroundColor:
                        localPriority === priority.name ? '#F3F4F6' : '#fff',
                      '&:hover': {
                        backgroundColor: '#F9FAFB',
                      },
                      borderBottom: '1px solid #F3F4F6',
                      '&:last-child': {
                        borderBottom: 'none',
                      },
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '0.75rem',
                        color: '#111827',
                      }}
                    >
                      {priority.name}
                    </Typography>
                  </Box>
                ))
              )}
            </Box>
          </Collapse>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Button
            variant='outlined'
            sx={{
              textTransform: 'none',
              borderRadius: 1,
              fontSize: '0.75rem',
              px: 2,
            }}
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button
            variant='contained'
            sx={{
              backgroundColor: '#1A165B',
              color: '#fff',
              textTransform: 'none',
              borderRadius: 1,
              fontSize: '0.75rem',
              px: 3,
              '&:hover': {
                backgroundColor: '#15124A',
              },
            }}
            onClick={handleApply}
          >
            Apply
          </Button>
        </Box>
      </Box>
    </>
  );
};

export default ProjectFilterPanel;
