// src/components/Dashboard/Cards/ProjectsCard.tsx
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Stack,
  CircularProgress,
  Avatar,
} from '@mui/material';
import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import useResponsiveFont from '../../../hooks/useResponsiveFont';
import { fetchProjects } from '../../../services/projectService';

// Local Project interface for dashboard card
interface DashboardProject {
  id: string;
  name: string;
  team: (string | null)[]; // Team member profile pictures (URLs or null)
  status: string; // Formatted status (e.g., "Completed", "On-Going", etc.)
}

// Helper function to format status
const formatStatus = (status: string | null | undefined): string => {
  if (!status) return 'Yet-to-start';
  const normalizedStatus = status.toLowerCase().trim();
  const statusMap: Record<string, string> = {
    'on-going': 'On-Going',
    completed: 'Completed',
    'on-hold': 'On-Hold',
    'yet-to-start': 'Yet-to-start',
    'on going': 'On-Going',
    'yet to start': 'Yet-to-start',
    'on hold': 'On-Hold',
    ongoing: 'On-Going',
    'in progress': 'On-Going',
    complete: 'Completed',
  };
  return statusMap[normalizedStatus] || status;
};

const ProjectsCard = () => {
  const { heading, text, button } = useResponsiveFont();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch recent projects for dashboard
  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetchProjects(1, 5, { sort: 'desc' }); // Fetch first 5 recent projects

      if (response.page && Array.isArray(response.page)) {
        const transformedProjects: DashboardProject[] = response.page.map(
          (proj: any, index: number) => {
            // Get team member profile pictures (limit to first 5 for display)
            // Backend returns: team_member_profile_pics as array of strings (or null)
            const teamMemberProfilePics = Array.isArray(
              proj.team_member_profile_pics
            )
              ? proj.team_member_profile_pics.slice(0, 5)
              : [];

            // Format status
            const statusValue = proj.status || proj.statusDetails?.name || null;
            const formattedStatus = formatStatus(statusValue);

            // Format Project ID as PRO-001, PRO-002, etc. based on index
            const projectIndex = index + 1; // Use map index instead of indexOf
            const formattedId = `PRO-${String(projectIndex).padStart(3, '0')}`;

            return {
              id: formattedId, // Show formatted Project ID (PRO-001, PRO-002, etc.)
              name: proj.project_name || '',
              team: teamMemberProfilePics, // Array of profile picture URLs (or null)
              status: formattedStatus,
            };
          }
        );

        setProjects(transformedProjects);
      }
    } catch (error) {
      console.error('[ProjectsCard] Error fetching projects:', error);
      setProjects([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  return (
    <Card
      sx={{
        flex: {
          xs: '1 1 100%',
          sm: '1 1 calc(50% - 8px)',
          md: '1 1 calc(50% - 8px)',
        },
        height: { xs: 260, sm: 300, md: 360 },
        boxShadow: '0px 2px 6px rgba(0,0,0,0.08)',
        borderRadius: 3,
        bgcolor: '#fff',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        fontFamily: 'Noto Sans',
      }}
    >
      <CardContent
        sx={{
          p: { xs: 2, sm: 2.5, md: 3 },
          flexGrow: 1,
          overflowY: 'auto',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row', // always row, enable scroll instead of wrapping
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1.2,
            pb: 1,
            borderBottom: '1px solid #E0E0E0',
            mb: 1.5,
            overflowX: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            minWidth: 'max-content', // prevents wrapping, allows scrolling
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: heading * 0.65, sm: heading * 0.85, md: heading },
              fontWeight: 700,
              color: '#181818',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              pr: 2,
            }}
          >
            Projects
          </Typography>
          <Button
            variant='contained'
            onClick={() => navigate('/projects')}
            sx={{
              backgroundColor: '#191266',
              color: '#fff',
              textTransform: 'none',
              borderRadius: 1.5,
              fontWeight: 600,
              fontSize: { xs: button * 0.75, sm: button * 0.75, md: button },
              minWidth: 60,
              boxShadow: 'none',
              px: { xs: 1.5, sm: 2, md: 2.3 },
              py: 0.6,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              '&:hover': { backgroundColor: '#191266', boxShadow: 'none' },
            }}
          >
            View All
          </Button>
        </Box>

        {/* Projects Table */}
        <Box
          sx={{
            overflowX: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          <Table size='small' sx={{ minWidth: 500 }}>
            <TableHead>
              <TableRow>
                {['ID#', 'Project Name', 'Team', 'Status'].map(header => (
                  <TableCell
                    key={header}
                    sx={{
                      fontWeight: 600,
                      fontFamily: 'Noto Sans',
                      color: '#181818',
                      fontSize: text,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} align='center' sx={{ py: 3 }}>
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              ) : projects.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    align='center'
                    sx={{
                      py: 2,
                      fontFamily: 'Noto Sans',
                      fontSize: text,
                      color: '#666',
                    }}
                  >
                    No projects found
                  </TableCell>
                </TableRow>
              ) : (
                projects.map((project: DashboardProject) => (
                  <TableRow key={project.id} hover>
                    <TableCell
                      sx={{
                        fontFamily: 'Noto Sans',
                        fontSize: text * 0.85, // Reduced font size (85% of base text size)
                        fontWeight: 700, // Bold
                        color: '#222',
                        letterSpacing: '0.02em', // Minimal, clean spacing
                      }}
                    >
                      {project.id}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontFamily: 'Noto Sans',
                        fontSize: text,
                        color: '#222',
                      }}
                    >
                      {project.name}
                    </TableCell>
                    <TableCell>
                      {project.team.length > 0 ? (
                        <Stack
                          direction='row'
                          spacing={0.5}
                          flexWrap='nowrap'
                          sx={{
                            overflow: 'hidden',
                            flexShrink: 0,
                          }}
                        >
                          {project.team.map(
                            (profilePic: string | null, idx: number) => (
                              <Avatar
                                key={idx}
                                src={profilePic || undefined}
                                sx={{
                                  width: { xs: 28, sm: 32, md: 32 },
                                  height: { xs: 28, sm: 32, md: 32 },
                                  fontSize: {
                                    xs: text * 0.65,
                                    sm: text * 0.7,
                                    md: text * 0.75,
                                  },
                                  bgcolor: '#E5E7EB',
                                  color: '#111827',
                                  border: '1px solid #D1D5DB',
                                  flexShrink: 0,
                                }}
                              >
                                {/* Show initial if no profile picture */}
                                {!profilePic && idx < 3
                                  ? String.fromCharCode(65 + idx)
                                  : ''}
                              </Avatar>
                            )
                          )}
                          {/* Show "+X" indicator if more than 5 members */}
                          {project.team.length > 5 && (
                            <Avatar
                              sx={{
                                width: { xs: 28, sm: 32, md: 32 },
                                height: { xs: 28, sm: 32, md: 32 },
                                fontSize: {
                                  xs: text * 0.65,
                                  sm: text * 0.7,
                                  md: text * 0.75,
                                },
                                bgcolor: '#F3F4F6',
                                color: '#6B7280',
                                border: '1px solid #D1D5DB',
                                flexShrink: 0,
                              }}
                            >
                              +{project.team.length - 5}
                            </Avatar>
                          )}
                        </Stack>
                      ) : (
                        <Typography
                          sx={{
                            fontSize: text * 0.9,
                            fontFamily: 'Noto Sans',
                            color: '#999',
                            fontStyle: 'italic',
                          }}
                        >
                          No team
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Box
                        sx={{
                          px: 1.5,
                          py: 0.5,
                          borderRadius: 1,
                          fontSize: text,
                          fontWeight: 500,
                          display: 'inline-block',
                          backgroundColor:
                            project.status === 'Completed'
                              ? '#D1FAE5'
                              : project.status === 'On-Going'
                                ? '#DBEAFE'
                                : project.status === 'On-Hold'
                                  ? '#FEE2E2'
                                  : '#F3F4F6',
                          color:
                            project.status === 'Completed'
                              ? '#065F46'
                              : project.status === 'On-Going'
                                ? '#1E40AF'
                                : project.status === 'On-Hold'
                                  ? '#DC2626'
                                  : '#374151',
                          textAlign: 'center',
                          minWidth: 100,
                          fontFamily: 'Noto Sans',
                        }}
                      >
                        {project.status}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ProjectsCard;
