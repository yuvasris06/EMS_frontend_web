import EditIcon from '@mui/icons-material/Edit';
import HomeIcon from '@mui/icons-material/Home';
import PersonIcon from '@mui/icons-material/Person';
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  CircularProgress,
  LinearProgress,
  Paper,
  Typography,
} from '@mui/material';
import React, {
  useMemo,
  useCallback,
  useEffect,
  useState,
  useRef,
} from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
  getProjectById,
  ProjectViewResponse,
} from '../../../services/projectService';
import { logger } from '../../../utils/logger';
import NotesAndTasksPanel from '../Components/NotesAndTasksPanel';

const ViewProjectPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();

  // API state
  const [project, setProject] = useState<ProjectViewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Ref to prevent duplicate API calls
  const lastFetchedIdRef = useRef<string | null>(null);
  const isFetchingRef = useRef(false);

  // Fetch project data from API
  useEffect(() => {
    const loadProject = async () => {
      if (!projectId) {
        setError('Project ID is required');
        setLoading(false);
        return;
      }

      // If projectId changed, reset the refs to allow fetching
      if (lastFetchedIdRef.current && lastFetchedIdRef.current !== projectId) {
        lastFetchedIdRef.current = null;
        isFetchingRef.current = false;
      }

      // Prevent duplicate calls for the same project ID
      if (lastFetchedIdRef.current === projectId || isFetchingRef.current) {
        return;
      }

      // Mark as fetching and update last fetched ID
      isFetchingRef.current = true;
      lastFetchedIdRef.current = projectId;

      setLoading(true);
      setError(null);

      logger.log('[ViewProjectPage] Calling view API for project:', projectId);

      try {
        const projectData = await getProjectById(projectId);
        logger.log('[ViewProjectPage] API response:', projectData);
        if (projectData) {
          setProject(projectData);
          logger.log('[ViewProjectPage] Project set:', {
            projectName: projectData.projectName,
            clientName: projectData.clientName,
            createdBy: projectData.createdBy,
            createdByName: projectData.createdByName,
            createdByProfilePic: projectData.createdByProfilePic,
            created_at: projectData.created_at,
            teamMembers: projectData.teamMembers?.length || 0,
            teamHeads: projectData.teamHeads?.length || 0,
            projectManagers: projectData.projectManagers?.length || 0,
          });

          // Debug: Check if createdByName is missing
          if (!projectData.createdByName && projectData.createdBy) {
            logger.warn(
              '[ViewProjectPage] ⚠️ WARNING: createdByName is missing but createdBy (UUID) exists:',
              projectData.createdBy
            );
            logger.warn(
              '[ViewProjectPage] This means the backend could not find the employee for user_id/employee_id:',
              projectData.createdBy
            );
            logger.warn(
              '[ViewProjectPage] Check backend logs for lookup attempts'
            );
          } else if (projectData.createdByName) {
            logger.log(
              '[ViewProjectPage] ✅ Created by name found:',
              projectData.createdByName
            );
          }
        } else {
          setError('Project not found');
        }
      } catch (err: any) {
        logger.error('[ViewProjectPage] Error fetching project:', err);
        setError(err?.message || 'Failed to load project');
      } finally {
        setLoading(false);
        isFetchingRef.current = false;
      }
    };

    loadProject();
  }, [projectId]);

  // Helper function to format date
  const formatDate = useCallback((dateString?: string | null): string => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return 'N/A';
    }
  }, []);

  // Helper function to capitalize first letter
  const capitalizeFirst = useCallback((str: string): string => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }, []);

  // Helper function to format status
  const formatStatus = useCallback((status: string): string => {
    const statusMap: Record<string, string> = {
      'on-going': 'On-Going',
      completed: 'Completed',
      'on-hold': 'On-Hold',
      'yet-to-start': 'Yet-to-start',
    };
    return statusMap[status.toLowerCase()] || status;
  }, []);

  // Helper function to get status color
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

  // Transform project data for display
  const projectDetails = useMemo(() => {
    if (!project) return null;

    // Backend returns camelCase fields: projectName, clientName, startDate, endDate, etc.
    // Backend returns teamMembers, teamHeads, projectManagers as arrays of objects: [{ id, name, email, profilePic }]

    // Store full team member objects (with profile pictures)
    const teamMembersData = (project.teamMembers || []).filter(
      (member: any) => member?.name || member?.email
    );

    // Store full team head objects (with profile pictures)
    const teamHeadsData = (project.teamHeads || []).filter(
      (head: any) => head?.name || head?.email
    );

    // Store full project manager objects (with profile pictures)
    const projectManagersData = (project.projectManagers || []).filter(
      (manager: any) => manager?.name || manager?.email
    );

    return {
      client: project.clientName || 'N/A',
      createdOn: formatDate(project.created_at),
      startedOn: formatDate(project.startDate),
      dueDate: formatDate(project.endDate),
      deadline: formatDate(project.deadline),
      priority: capitalizeFirst(project.priority || 'low'),
      status: formatStatus(project.status || 'yet-to-start'),
      description: project.description || 'No description available',
      completion: project.completion || 0,
      teamMembers: teamMembersData, // Array of objects with name, email, profilePic
      teamLeaders: teamHeadsData, // Array of all team heads with profile pictures (not just first one)
      projectManager: projectManagersData[0] || null, // Full object with profile picture
      projectName: project.projectName || 'N/A',
      projectValue: project.projectValue,
      priceType: project.currency || project.currencyDetails?.name,
      // Created by: Prioritize name from backend, but show "Unknown" if only UUID is available (don't show UUID to user)
      createdBy: project.createdByName || 'Unknown',
      createdByProfilePic: project.createdByProfilePic || null, // Profile picture of creator
      createdById: project.createdBy || null, // Keep UUID for reference but don't display
    };
  }, [project, formatDate, capitalizeFirst, formatStatus]);

  // Calculate status colors and completion (only if projectDetails exists)
  const statusColors = projectDetails
    ? getStatusColor(projectDetails.status)
    : { bg: '#E5E7EB', color: '#374151' };
  const completionPercentage = projectDetails?.completion || 0;

  // Loading state
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  // Error state
  if (error || !project || !projectDetails) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
          gap: 2,
        }}
      >
        <Typography variant='h6' color='error'>
          {error || 'Project not found'}
        </Typography>
        <Button variant='outlined' onClick={() => navigate('/projects')}>
          Back to Projects
        </Button>
      </Box>
    );
  }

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
          onClick={() => navigate(`/projects/edit/${projectId}`)}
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
                  Completion: {completionPercentage}%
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
              <Typography fontWeight={600}>
                {projectDetails.projectName}
              </Typography>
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
                <Box
                  sx={{
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 1,
                    fontSize: 12,
                    fontWeight: 500,
                    display: 'inline-block',
                    backgroundColor: statusColors.bg,
                    color: statusColors.color,
                    textAlign: 'center',
                    minWidth: 100,
                  }}
                >
                  {projectDetails.status}
                </Box>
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
                  {projectDetails.teamMembers.map(
                    (member: any, index: number) => {
                      const memberName =
                        member?.name || member?.email || 'Unknown';
                      const memberProfilePic = member?.profilePic || null;
                      return (
                        <Chip
                          key={member?.id || index}
                          avatar={
                            <Avatar
                              src={memberProfilePic || undefined}
                              sx={{
                                width: 24,
                                height: 24,
                                fontSize: 12,
                                bgcolor: '#E5E7EB',
                                color: '#111827',
                              }}
                            >
                              {memberName.charAt(0).toUpperCase()}
                            </Avatar>
                          }
                          label={memberName}
                          sx={{
                            backgroundColor: '#F3F4F6',
                            color: '#111827',
                            fontWeight: 400,
                            fontSize: 12,
                            height: 28,
                            '& .MuiChip-avatar': {
                              marginLeft: 0.5,
                            },
                          }}
                        />
                      );
                    }
                  )}
                </Box>
              </Box>

              {/* Team Leader (Multiple) */}
              <Box>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  sx={{ display: 'block', mb: 1 }}
                >
                  Team Leader
                </Typography>
                {projectDetails.teamLeaders &&
                projectDetails.teamLeaders.length > 0 ? (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {projectDetails.teamLeaders.map(
                      (leader: any, index: number) => {
                        const leaderName =
                          leader?.name || leader?.email || 'Unknown';
                        const leaderProfilePic = leader?.profilePic || null;
                        return (
                          <Chip
                            key={leader?.id || index}
                            avatar={
                              <Avatar
                                src={leaderProfilePic || undefined}
                                sx={{
                                  width: 24,
                                  height: 24,
                                  fontSize: 12,
                                  bgcolor: '#E5E7EB',
                                  color: '#111827',
                                }}
                              >
                                {leaderName.charAt(0).toUpperCase()}
                              </Avatar>
                            }
                            label={leaderName}
                            sx={{
                              backgroundColor: '#F3F4F6',
                              color: '#111827',
                              fontWeight: 400,
                              fontSize: 12,
                              height: 28,
                              '& .MuiChip-avatar': {
                                marginLeft: 0.5,
                              },
                            }}
                          />
                        );
                      }
                    )}
                  </Box>
                ) : (
                  <Typography
                    sx={{ fontSize: 14, color: '#9CA3AF', fontStyle: 'italic' }}
                  >
                    N/A
                  </Typography>
                )}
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
                {projectDetails.projectManager ? (
                  <Chip
                    avatar={
                      <Avatar
                        src={
                          projectDetails.projectManager.profilePic || undefined
                        }
                        sx={{
                          width: 24,
                          height: 24,
                          fontSize: 12,
                          bgcolor: '#E5E7EB',
                          color: '#111827',
                        }}
                      >
                        {(
                          projectDetails.projectManager.name ||
                          projectDetails.projectManager.email ||
                          'U'
                        )
                          .charAt(0)
                          .toUpperCase()}
                      </Avatar>
                    }
                    label={
                      projectDetails.projectManager.name ||
                      projectDetails.projectManager.email ||
                      'N/A'
                    }
                    sx={{
                      backgroundColor: '#F3F4F6',
                      color: '#111827',
                      fontWeight: 400,
                      fontSize: 12,
                      height: 28,
                      '& .MuiChip-avatar': {
                        marginLeft: 0.5,
                      },
                    }}
                  />
                ) : (
                  <Typography
                    sx={{ fontSize: 14, color: '#9CA3AF', fontStyle: 'italic' }}
                  >
                    N/A
                  </Typography>
                )}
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
