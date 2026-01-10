import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import {
  Avatar,
  Box,
  Chip,
  IconButton,
  Paper,
  Typography,
} from '@mui/material';
import React from 'react';

// Project interface matching backend API response (same as ProjectsPage)
interface Project {
  id: string;
  name: string;
  teamHead: string[]; // Array of team head names from API (not mock)
  team: string[]; // Array of team member names from API (not mock)
  deadline: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'On-Going' | 'Completed' | 'On-Hold' | 'Yet-to-start';
  completion: number;
  rawData?: any; // Store raw backend API response
}

interface KanbanViewProps {
  projects: Project[];
  onProjectClick: (projectId: string) => void;
}

const KanbanView: React.FC<KanbanViewProps> = ({
  projects,
  onProjectClick,
}) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High':
        return { bg: '#FEE2E2', color: '#991B1B', border: '#991B1B' };
      case 'Medium':
        return { bg: '#D1FAE5', color: '#065F46', border: '#065F46' };
      case 'Low':
        return { bg: '#FEF3C7', color: '#92400E', border: '#92400E' };
      default:
        return { bg: '#E5E7EB', color: '#374151', border: '#374151' };
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'Yet-to-start':
        return { color: '#9333EA', label: 'Yet-To-Start' };
      case 'On-Hold':
        return { color: '#3B82F6', label: 'On-Hold' };
      case 'On-Going':
        return { color: '#F97316', label: 'On-Going' };
      case 'Completed':
        return { color: '#10B981', label: 'Completed' };
      default:
        return { color: '#6B7280', label: status };
    }
  };

  const statuses: Array<'Yet-to-start' | 'On-Hold' | 'On-Going' | 'Completed'> =
    ['Yet-to-start', 'On-Hold', 'On-Going', 'Completed'];

  const projectsByStatus = statuses.reduce(
    (acc, status) => {
      acc[status] = projects.filter(p => p.status === status);
      return acc;
    },
    {} as Record<string, Project[]>
  );

  return (
    <Paper
      elevation={0}
      sx={{
        backgroundColor: '#fff',
        borderRadius: 2,
        border: '1px solid #E5E7EB',
        p: 2,
        mx: 2,
        my: 2,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          overflowX: 'auto',
          pb: 2,
          '&::-webkit-scrollbar': {
            height: 8,
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: '#F3F4F6',
            borderRadius: 4,
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#D1D5DB',
            borderRadius: 4,
            '&:hover': {
              backgroundColor: '#9CA3AF',
            },
          },
        }}
      >
        {statuses.map(status => {
          const config = getStatusConfig(status);
          const statusProjects = projectsByStatus[status] || [];
          return (
            <Box
              key={status}
              sx={{
                minWidth: 280,
                maxWidth: 280,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Column Header */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mb: 2,
                }}
              >
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: config.color,
                  }}
                />
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#111827',
                  }}
                >
                  {config.label}
                </Typography>
                <Chip
                  label={statusProjects.length}
                  size='small'
                  sx={{
                    height: 20,
                    fontSize: 11,
                    fontWeight: 500,
                    backgroundColor: '#F3F4F6',
                    color: '#6B7280',
                    ml: 'auto',
                  }}
                />
              </Box>

              {/* Project Cards */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                  flex: 1,
                }}
              >
                {statusProjects.length === 0 ? (
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 2,
                      border: '1px solid #E5E7EB',
                      backgroundColor: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: 120,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 14,
                        fontWeight: 500,
                        color: '#111827',
                      }}
                    >
                      No Task Yet
                    </Typography>
                  </Paper>
                ) : (
                  statusProjects.map(project => {
                    const priorityColors = getPriorityColor(project.priority);
                    return (
                      <Paper
                        key={project.id}
                        elevation={0}
                        onClick={() => onProjectClick(project.id)}
                        sx={{
                          p: 2,
                          borderRadius: 2,
                          border: '1px solid #E5E7EB',
                          backgroundColor: '#fff',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          '&:hover': {
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                            transform: 'translateY(-2px)',
                          },
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            mb: 1.5,
                          }}
                        >
                          <Chip
                            label={project.priority}
                            size='small'
                            sx={{
                              height: 20,
                              fontSize: 10,
                              fontWeight: 500,
                              backgroundColor: priorityColors.bg,
                              color: priorityColors.color,
                              border: `1px solid ${priorityColors.border}`,
                            }}
                          />
                          <IconButton
                            size='small'
                            onClick={e => {
                              e.stopPropagation();
                              // Handle menu
                            }}
                            sx={{
                              padding: 0.5,
                              color: '#6B7280',
                              '&:hover': {
                                backgroundColor: '#F3F4F6',
                              },
                            }}
                          >
                            <MoreVertIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Box>

                        <Typography
                          sx={{
                            fontSize: 14,
                            fontWeight: 600,
                            color: '#111827',
                            mb: 1.5,
                          }}
                        >
                          {project.name}
                        </Typography>

                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            mb: 1.5,
                          }}
                        >
                          <CalendarTodayIcon
                            sx={{
                              fontSize: 14,
                              color: '#6B7280',
                            }}
                          />
                          <Typography
                            sx={{
                              fontSize: 12,
                              color: '#6B7280',
                            }}
                          >
                            Due on: {project.deadline}
                          </Typography>
                        </Box>

                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: -0.5,
                          }}
                        >
                          {project.team.slice(0, 3).map((emoji, index) => (
                            <Avatar
                              key={index}
                              sx={{
                                width: 24,
                                height: 24,
                                fontSize: 12,
                                bgcolor: '#E5E7EB',
                                color: '#111827',
                                border: '2px solid #fff',
                                marginLeft: index > 0 ? '-8px' : 0,
                              }}
                            >
                              {emoji}
                            </Avatar>
                          ))}
                          {project.team.length > 3 && (
                            <Avatar
                              sx={{
                                width: 24,
                                height: 24,
                                fontSize: 10,
                                bgcolor: '#E5E7EB',
                                color: '#111827',
                                border: '2px solid #fff',
                                marginLeft: '-8px',
                              }}
                            >
                              +{project.team.length - 3}
                            </Avatar>
                          )}
                        </Box>
                      </Paper>
                    );
                  })
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
};

export default KanbanView;
