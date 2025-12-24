import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import PersonIcon from '@mui/icons-material/Person';
import {
  Avatar,
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';
import AddTaskModal from './AddTaskModal';
import AddNoteModal from './AddNoteModal';

interface Note {
  id: string;
  date: string;
  title: string;
  description: string;
}

interface Task {
  id: string;
  title: string;
  status: 'On-Hold' | 'On-Going' | 'Completed' | 'Yet-to-start';
  assignees: string[];
}

interface NotesAndTasksPanelProps {
  projectId: string;
}

const NotesAndTasksPanel: React.FC<NotesAndTasksPanelProps> = ({
  projectId,
}) => {
  const [openTaskModal, setOpenTaskModal] = useState(false);
  const [openNoteModal, setOpenNoteModal] = useState(false);

  // Mock data - replace with actual API calls
  const [notes, setNotes] = useState<Note[]>([
    {
      id: '1',
      date: '20 Apr 2025',
      title: 'Desing the Home Page',
      description:
        'A brief elaboration on the headline, highlighting key benefits or unique selling points.',
    },
    {
      id: '2',
      date: '20 Apr 2025',
      title: 'Desing the Home Page',
      description:
        'A brief elaboration on the headline, highlighting key benefits or unique selling points.',
    },
    {
      id: '3',
      date: '20 Apr 2025',
      title: 'Desing the Home Page',
      description:
        'A brief elaboration on the headline, highlighting key benefits or unique selling points.',
    },
  ]);

  const [tasks, setTasks] = useState<Task[]>([
    {
      id: '1',
      title: 'Design Employee Registration Form UI',
      status: 'On-Hold',
      assignees: ['user1', 'user2', 'user3'],
    },
    {
      id: '2',
      title: 'Implement User Role-Based Access Control',
      status: 'On-Going',
      assignees: ['user1', 'user2', 'user3'],
    },
    {
      id: '3',
      title: 'Integrate Employee Profile Image Upload',
      status: 'Completed',
      assignees: ['user1', 'user2', 'user3'],
    },
    {
      id: '4',
      title: 'Design Employee Registration Form UI',
      status: 'On-Hold',
      assignees: ['user1', 'user2', 'user3'],
    },
    {
      id: '5',
      title: 'Implement User Role-Based Access Control',
      status: 'Completed',
      assignees: ['user1', 'user2', 'user3'],
    },
    {
      id: '6',
      title: 'Develop Login and JWT Authentication',
      status: 'Yet-to-start',
      assignees: ['user1', 'user2', 'user3'],
    },
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'On-Going':
        return { bg: '#DBEAFE', color: '#1E40AF' };
      case 'Completed':
        return { bg: '#D1FAE5', color: '#065F46' };
      case 'On-Hold':
        return { bg: '#FEE2E2', color: '#DC2626' };
      case 'Yet-to-start':
        return { bg: '#FEF3C7', color: '#92400E' };
      default:
        return { bg: '#E5E7EB', color: '#374151' };
    }
  };

  const handleAddNote = (title: string, description: string) => {
    const newNote: Note = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      title: title.trim(),
      description: description.trim() || '',
    };
    setNotes([newNote, ...notes]);
    setOpenNoteModal(false);
  };

  const handleAddTask = (taskData: {
    title: string;
    assignee: string;
    estimatedHr: string;
    actualHr: string;
    status: string;
    priority: string;
    description: string;
  }) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title: taskData.title.trim(),
      status: taskData.status as Task['status'],
      assignees: [taskData.assignee],
    };
    setTasks([newTask, ...tasks]);
    setOpenTaskModal(false);
  };

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', lg: 'row' },
          gap: 3,
        }}
      >
        {/* Notes Panel */}
        <Paper
          elevation={0}
          sx={{
            flex: 1,
            borderRadius: 2,
            overflow: 'hidden',
            border: '1px solid #E1E1F0',
            backgroundColor: '#fff',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '600px',
          }}
        >
          <Box
            sx={{
              backgroundColor: '#1A165B',
              color: '#fff',
              px: 3,
              py: 1.5,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Typography fontWeight={600}>Notes</Typography>
            <Button
              variant='outlined'
              startIcon={<AddIcon sx={{ fontSize: 16 }} />}
              onClick={() => setOpenNoteModal(true)}
              sx={{
                textTransform: 'none',
                fontSize: 12,
                borderColor: '#fff',
                color: '#fff',
                '&:hover': {
                  borderColor: '#fff',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              Add New
            </Button>
          </Box>
          <Box
            sx={{
              flex: 1,
              overflow: 'auto',
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            {notes.map(note => (
              <Paper
                key={note.id}
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  border: '1px solid #E5E7EB',
                  backgroundColor: '#fff',
                  position: 'relative',
                }}
              >
                <IconButton
                  size='small'
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    color: '#6B7280',
                  }}
                >
                  <MoreVertIcon sx={{ fontSize: 18 }} />
                </IconButton>
                <Typography
                  variant='caption'
                  sx={{
                    color: '#6B7280',
                    fontSize: 12,
                    display: 'block',
                    mb: 1,
                  }}
                >
                  {note.date}
                </Typography>
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#111827',
                    mb: 1,
                  }}
                >
                  {note.title}
                </Typography>
                {note.description && (
                  <Typography
                    sx={{
                      fontSize: 13,
                      color: '#6B7280',
                      lineHeight: 1.6,
                    }}
                  >
                    {note.description}
                  </Typography>
                )}
              </Paper>
            ))}
          </Box>
        </Paper>

        {/* Tasks Panel */}
        <Paper
          elevation={0}
          sx={{
            flex: 1,
            borderRadius: 2,
            overflow: 'hidden',
            border: '1px solid #E1E1F0',
            backgroundColor: '#fff',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '600px',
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
            <Typography fontWeight={600}>Tasks</Typography>
          </Box>
          <Box
            sx={{
              flex: 1,
              overflow: 'auto',
              p: 2,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {tasks.map(task => {
              const statusColors = getStatusColor(task.status);
              return (
                <Box
                  key={task.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    p: 2,
                    borderBottom: '1px solid #E5E7EB',
                    '&:last-child': {
                      borderBottom: 'none',
                    },
                  }}
                >
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: 14,
                        fontWeight: 500,
                        color: '#111827',
                        mb: 1,
                      }}
                    >
                      {task.title}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        flexWrap: 'wrap',
                      }}
                    >
                      <Chip
                        label={task.status}
                        sx={{
                          backgroundColor: statusColors.bg,
                          color: statusColors.color,
                          fontWeight: 500,
                          fontSize: 11,
                          height: 22,
                        }}
                      />
                      <Box sx={{ display: 'flex', gap: -0.5 }}>
                        {task.assignees.map((assignee, index) => (
                          <Avatar
                            key={index}
                            sx={{
                              width: 24,
                              height: 24,
                              fontSize: 11,
                              bgcolor: '#E5E7EB',
                              color: '#111827',
                              border: '2px solid #fff',
                              marginLeft: index > 0 ? '-8px' : 0,
                            }}
                          >
                            {assignee ? assignee.charAt(0).toUpperCase() : '?'}
                          </Avatar>
                        ))}
                      </Box>
                    </Box>
                  </Box>
                  <IconButton
                    size='small'
                    sx={{
                      color: '#6B7280',
                      flexShrink: 0,
                    }}
                  >
                    <MoreVertIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Box>
              );
            })}
            <Box sx={{ p: 2, borderTop: '1px solid #E5E7EB' }}>
              <Button
                variant='outlined'
                startIcon={<AddIcon sx={{ fontSize: 16 }} />}
                onClick={() => setOpenTaskModal(true)}
                fullWidth
                sx={{
                  textTransform: 'none',
                  fontSize: 12,
                  borderColor: '#1A165B',
                  color: '#1A165B',
                  '&:hover': {
                    borderColor: '#130F3B',
                    backgroundColor: '#F3F0FF',
                  },
                }}
              >
                Add New
              </Button>
            </Box>
          </Box>
        </Paper>
      </Box>

      <AddTaskModal
        open={openTaskModal}
        onClose={() => setOpenTaskModal(false)}
        onSave={handleAddTask}
      />
      <AddNoteModal
        open={openNoteModal}
        onClose={() => setOpenNoteModal(false)}
        onAdd={handleAddNote}
      />
    </>
  );
};

export default NotesAndTasksPanel;
