import HomeIcon from '@mui/icons-material/Home';
import EditIcon from '@mui/icons-material/Edit';
import PersonIcon from '@mui/icons-material/Person';
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  LinearProgress,
  Paper,
  Typography,
} from '@mui/material';
import React, { useMemo, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { projects, Project } from '../../../constants/mockProjects';
import NotesAndTasksPanel from '../Components/NotesAndTasksPanel';

const ViewProjectPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  const project = useMemo(
    () => projects.find(item => item.id === projectId),
    [projectId]
  );

  if (!project) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
        }}
      >
        <Typography variant='h6' color='text.secondary'>
          Project not found.
        </Typography>
      </Box>
    );
  }

  // Mock data for project details (extend Project interface as needed)
  const projectDetails = {
    client: 'Jacob',
    createdOn: '14 Nov 2024',
    startedOn: '20 Nov 2024',
    dueDate: '10 Jan 2025',
    priority: 'Medium',
    createdBy: 'Renjith',
    tasksDone: 40,
    totalTasks: 100,
    status: 'On-Hold',
    teamMembers: ['Santhosh', 'Ashanthini', 'Yuvasri'],
    teamLeader: 'Ajith Kumar',
    projectManager: 'Renjith',
    deadline: '10 Jan 2025',
    description:
      'A brief elaboration on the headline, highlighting key benefits or unique selling points.',
  };

  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'On-Going':
        return { bg: '#DBEAFE', color: '#1E40AF' };
      case 'Completed':
        return { bg: '#D1FAE5', color: '#065F46' };
      case 'On-Hold':
        return { bg: '#FEE2E2', color: '#DC2626' };
      case 'Yet-to-start':
        return { bg: '#F3F4F6', color: '#374151' };
      default:
        return { bg: '#E5E7EB', color: '#374151' };
    }
  }, []);

  const statusColors = getStatusColor(projectDetails.status);
  const completionPercentage = Math.round(
    (projectDetails.tasksDone / projectDetails.totalTasks) * 100
  );

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        bgcolor: '#F7F7FB',
        borderRadius: 2,
        minHeight: '100vh',
      }}
    >
      {/* Header with Breadcrumbs and Edit Button */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Breadcrumbs separator='›'>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              color: 'text.secondary',
            }}
            onClick={() => navigate('/dashboard')}
          >
            <HomeIcon fontSize='small' />
          </Box>
          <Typography
            sx={{ cursor: 'pointer', fontSize: 14 }}
            onClick={() => navigate('/projects')}
          >
            Projects
          </Typography>
          <Typography
            color='text.primary'
            sx={{ fontSize: 14, fontWeight: 600 }}
          >
            View Projects
          </Typography>
        </Breadcrumbs>
        <Button
          variant='contained'
          startIcon={<EditIcon fontSize='small' />}
          sx={{
            textTransform: 'none',
            backgroundColor: '#1A165B',
            '&:hover': { backgroundColor: '#130F3B' },
          }}
        >
          Edit
        </Button>
      </Box>

      {/* Main Content - Two Column Layout */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          gap: 3,
          flex: 1,
          alignItems: 'stretch',
        }}
      >
        {/* Left Column - Project Details with Tasks Details inside */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 2,
              overflow: 'hidden',
              border: '1px solid #E1E1F0',
              backgroundColor: '#fff',
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
            }}
          >
            <Box
              sx={{
                backgroundColor: '#1A165B',
                color: '#fff',
                px: 3,
                py: 1.5,
              }}
            >
              <Typography fontWeight={600}>Project Details</Typography>
            </Box>
            <Box
              sx={{
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                flex: 1,
              }}
            >
              <DetailRow label='Client' value={projectDetails.client} />
              <DetailRow label='Created on' value={projectDetails.createdOn} />
              <DetailRow label='Started on' value={projectDetails.startedOn} />
              <DetailRow label='Due Date' value={projectDetails.dueDate} />
              <DetailRow label='Priority' value={projectDetails.priority} />
              <DetailRow label='Created by' value={projectDetails.createdBy} />

              {/* Tasks Details inside Project Details */}
              <Box
                sx={{
                  mt: 2,
                  pt: 2,
                  borderTop: '1px solid #E5E7EB',
                }}
              >
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#111827',
                    mb: 1.5,
                  }}
                >
                  Tasks Details
                </Typography>
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: '#111827',
                    mb: 1,
                  }}
                >
                  Tasks Done: {projectDetails.tasksDone}/
                  {projectDetails.totalTasks}
                </Typography>
                <LinearProgress
                  variant='determinate'
                  value={completionPercentage}
                  sx={{
                    height: 8,
                    borderRadius: 1,
                    backgroundColor: '#E5E7EB',
                    mb: 1,
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: '#F97316',
                    },
                  }}
                />
                <Typography
                  sx={{ fontSize: 14, fontWeight: 500, color: '#111827' }}
                >
                  {completionPercentage}% Completed
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Box>

        {/* Right Column - Project Name Section */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 2,
              overflow: 'hidden',
              border: '1px solid #E1E1F0',
              backgroundColor: '#fff',
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
            }}
          >
            <Box
              sx={{
                backgroundColor: '#1A165B',
                color: '#fff',
                px: 3,
                py: 1.5,
              }}
            >
              <Typography fontWeight={600}>{project.name}</Typography>
            </Box>
            <Box
              sx={{
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                gap: 2.5,
                flex: 1,
              }}
            >
              {/* Status */}
              <Box>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  sx={{ display: 'block', mb: 0.5 }}
                >
                  Status
                </Typography>
                <Chip
                  label={projectDetails.status}
                  sx={{
                    backgroundColor: statusColors.bg,
                    color: statusColors.color,
                    fontWeight: 500,
                    fontSize: 12,
                    height: 24,
                  }}
                />
              </Box>

              {/* Team */}
              <Box>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  sx={{ display: 'block', mb: 1 }}
                >
                  Team
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {projectDetails.teamMembers.map((member, index) => (
                    <Chip
                      key={index}
                      icon={
                        <PersonIcon sx={{ fontSize: 16, color: '#6B7280' }} />
                      }
                      label={member}
                      sx={{
                        backgroundColor: '#F3F4F6',
                        color: '#111827',
                        fontWeight: 400,
                        fontSize: 12,
                        height: 28,
                      }}
                    />
                  ))}
                </Box>
              </Box>

              {/* Team Leader */}
              <Box>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  sx={{ display: 'block', mb: 1 }}
                >
                  Team Leader
                </Typography>
                <Chip
                  icon={<PersonIcon sx={{ fontSize: 16, color: '#6B7280' }} />}
                  label={projectDetails.teamLeader}
                  sx={{
                    backgroundColor: '#F3F4F6',
                    color: '#111827',
                    fontWeight: 400,
                    fontSize: 12,
                    height: 28,
                  }}
                />
              </Box>

              {/* Project Manager */}
              <Box>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  sx={{ display: 'block', mb: 1 }}
                >
                  Project Manager
                </Typography>
                <Chip
                  icon={<PersonIcon sx={{ fontSize: 16, color: '#6B7280' }} />}
                  label={projectDetails.projectManager}
                  sx={{
                    backgroundColor: '#F3F4F6',
                    color: '#111827',
                    fontWeight: 400,
                    fontSize: 12,
                    height: 28,
                  }}
                />
              </Box>

              {/* Deadline */}
              <DetailRow label='Deadline' value={projectDetails.deadline} />

              {/* Description */}
              <Box>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  sx={{ display: 'block', mb: 1 }}
                >
                  Description
                </Typography>
                <Typography
                  sx={{ fontSize: 14, color: '#6B7280', lineHeight: 1.6 }}
                >
                  {projectDetails.description}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Box>

      {/* Notes and Tasks Panel */}
      <NotesAndTasksPanel projectId={projectId || ''} />
    </Box>
  );
};

const DetailRow = ({ label, value }: { label: string; value: string }) => (
  <Box>
    <Typography
      variant='caption'
      color='text.secondary'
      sx={{ display: 'block', mb: 0.5 }}
    >
      {label}
    </Typography>
    <Typography fontWeight={600} sx={{ fontSize: 14 }}>
      {value}
    </Typography>
  </Box>
);

export default ViewProjectPage;
