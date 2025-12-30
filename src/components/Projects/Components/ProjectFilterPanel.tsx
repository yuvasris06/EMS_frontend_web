import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, Typography, Button, Collapse } from '@mui/material';
import React, { useState } from 'react';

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
            onClick={() => {
              setShowStatusList(!showStatusList);
              setShowPriorityList(false);
            }}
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
                overflow: 'hidden',
                mt: 0.5,
              }}
            >
              {['On-Going', 'Completed', 'On-Hold', 'Yet-to-start'].map(
                status => (
                  <Box
                    key={status}
                    onClick={() => {
                      setLocalStatus(status);
                      setShowStatusList(false);
                    }}
                    sx={{
                      px: 2,
                      py: 1.5,
                      cursor: 'pointer',
                      backgroundColor:
                        localStatus === status ? '#F3F4F6' : '#fff',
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
                      {status}
                    </Typography>
                  </Box>
                )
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
            onClick={() => {
              setShowPriorityList(!showPriorityList);
              setShowStatusList(false);
            }}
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
                overflow: 'hidden',
                mt: 0.5,
              }}
            >
              {['High', 'Medium', 'Low'].map(priority => (
                <Box
                  key={priority}
                  onClick={() => {
                    setLocalPriority(priority);
                    setShowPriorityList(false);
                  }}
                  sx={{
                    px: 2,
                    py: 1.5,
                    cursor: 'pointer',
                    backgroundColor:
                      localPriority === priority ? '#F3F4F6' : '#fff',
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
                    {priority}
                  </Typography>
                </Box>
              ))}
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
