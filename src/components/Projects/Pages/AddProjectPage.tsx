import HomeIcon from '@mui/icons-material/Home';
import CloseIcon from '@mui/icons-material/Close';
import {
  Box,
  Breadcrumbs,
  Button,
  Chip,
  InputAdornment,
  MenuItem,
  Paper,
  TextField,
  Typography,
  SxProps,
  Theme,
} from '@mui/material';
import dayjs, { Dayjs } from 'dayjs';
import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

interface ProjectFormData {
  projectName: string;
  clientName: string;
  projectValue: string;
  priceType: string;
  startDate: Dayjs | null;
  endDate: Dayjs | null;
  status: string;
  priority: string;
  teamMembers: string[];
  teamHead: string[];
  projectManager: string[];
  description: string;
}

const INITIAL_FORM_STATE: ProjectFormData = {
  projectName: '',
  clientName: '',
  projectValue: '',
  priceType: '$',
  startDate: dayjs('2024-12-01'),
  endDate: dayjs('2025-06-01'),
  status: 'yet-to-start',
  priority: 'high',
  teamMembers: [],
  teamHead: [],
  projectManager: [],
  description: '',
};

const FormSection: React.FC<{
  title: string;
  description?: string;
  children: React.ReactNode;
}> = ({ title, description, children }) => (
  <Box sx={{ mt: 3 }}>
    <Typography variant='subtitle1' fontWeight={700} mb={0.5}>
      {title}
    </Typography>
    {description && (
      <Typography variant='body2' color='text.secondary' mb={2}>
        {description}
      </Typography>
    )}
    {children}
  </Box>
);

const FieldGrid: React.FC<{
  children: React.ReactNode;
  columns?: { xs?: number; sm?: number; md?: number };
  sx?: SxProps<Theme>;
}> = ({ children, columns = { xs: 1, sm: 2, md: 3 }, sx }) => (
  <Box
    sx={[
      {
        display: 'grid',
        gap: 2,
        gridTemplateColumns: {
          xs: `repeat(${columns.xs ?? 1}, minmax(0, 1fr))`,
          sm: `repeat(${columns.sm ?? columns.xs ?? 1}, minmax(0, 1fr))`,
          md: `repeat(${columns.md ?? columns.sm ?? columns.xs ?? 1}, minmax(0, 1fr))`,
        },
      },
      ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
    ]}
  >
    {children}
  </Box>
);

const AddProjectPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ProjectFormData>(INITIAL_FORM_STATE);
  const [newTeamMember, setNewTeamMember] = useState('');
  const [newTeamHead, setNewTeamHead] = useState('');
  const [newProjectManager, setNewProjectManager] = useState('');
  const teamMemberInputRef = useRef<HTMLInputElement>(null);
  const teamHeadInputRef = useRef<HTMLInputElement>(null);
  const projectManagerInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = useCallback(
    (field: keyof ProjectFormData, value: any) => {
      setFormData(prev => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleAddTeamMember = () => {
    if (
      newTeamMember.trim() &&
      !formData.teamMembers.includes(newTeamMember.trim())
    ) {
      handleInputChange('teamMembers', [
        ...formData.teamMembers,
        newTeamMember.trim(),
      ]);
      setNewTeamMember('');
      setTimeout(() => {
        if (teamMemberInputRef.current) {
          teamMemberInputRef.current.focus();
        }
      }, 10);
    }
  };

  const handleRemoveTeamMember = (member: string) => {
    handleInputChange(
      'teamMembers',
      formData.teamMembers.filter(m => m !== member)
    );
  };

  const handleAddTeamHead = () => {
    if (newTeamHead.trim() && !formData.teamHead.includes(newTeamHead.trim())) {
      handleInputChange('teamHead', [...formData.teamHead, newTeamHead.trim()]);
      setNewTeamHead('');
      requestAnimationFrame(() => {
        if (teamHeadInputRef.current) {
          teamHeadInputRef.current.focus();
        }
      });
    }
  };

  const handleRemoveTeamHead = (head: string) => {
    handleInputChange(
      'teamHead',
      formData.teamHead.filter(h => h !== head)
    );
  };

  const handleAddProjectManager = () => {
    if (
      newProjectManager.trim() &&
      !formData.projectManager.includes(newProjectManager.trim())
    ) {
      handleInputChange('projectManager', [
        ...formData.projectManager,
        newProjectManager.trim(),
      ]);
      setNewProjectManager('');
      requestAnimationFrame(() => {
        if (projectManagerInputRef.current) {
          projectManagerInputRef.current.focus();
        }
      });
    }
  };

  const handleRemoveProjectManager = (manager: string) => {
    handleInputChange(
      'projectManager',
      formData.projectManager.filter(m => m !== manager)
    );
  };

  const handleCancel = useCallback(() => {
    Swal.fire({
      title: 'Discard project draft?',
      text: 'Your unsaved changes will be lost.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Discard',
      cancelButtonText: 'Keep editing',
    }).then(result => {
      if (result.isConfirmed) {
        setFormData(INITIAL_FORM_STATE);
        navigate('/projects');
      }
    });
  }, [navigate]);

  const handleSubmit = useCallback(() => {
    Swal.fire({
      icon: 'success',
      title: 'Project created!',
      text: 'The project has been added successfully.',
      confirmButtonText: 'Go to projects',
    }).then(() => navigate('/projects'));
  }, [navigate]);

  const fieldStyle = {
    borderRadius: 1,
    '& .MuiInputBase-root': {
      backgroundColor: '#F8F7FA',
      height: 46,
      paddingX: 1.4,
      fontSize: '0.9rem',
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: '#E0E0E0',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: '#1A165B',
    },
    '& .MuiInputLabel-root': {
      fontSize: '0.85rem',
      color: '#7C7C7C',
    },
    '& .MuiFormHelperText-root': {
      mt: 0.5,
      fontSize: '0.75rem',
    },
  };

  return (
    <Paper
      elevation={4}
      sx={{
        width: '100%',
        height: '100vh',
        backgroundColor: '#fff',
        padding: 2,
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        marginTop: -2,
      }}
    >
      <Box sx={{ padding: 2, backgroundColor: '#fff' }}>
        <Breadcrumbs separator='›'>
          <Typography
            onClick={() => navigate('/dashboard')}
            sx={{
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              fontSize: 14,
            }}
          >
            <HomeIcon fontSize='small' />
          </Typography>
          <Typography
            onClick={() => navigate('/projects')}
            sx={{ cursor: 'pointer', fontSize: 14 }}
          >
            Projects
          </Typography>
          <Typography color='text.primary' sx={{ fontSize: 14 }}>
            Add Project
          </Typography>
        </Breadcrumbs>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flex: 1,
          overflow: 'hidden',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            height: 'calc(100vh - 120px)',
            padding: 2,
            backgroundColor: '#fff',
            borderRadius: 1,
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          <Paper
            elevation={0}
            component='div'
            sx={{
              p: { xs: 2, md: 3 },
              borderRadius: 2,
              backgroundColor: '#fff',
            }}
          >
            <FormSection title='Project Details'>
              <FieldGrid columns={{ xs: 1, sm: 2, md: 4 }}>
                <TextField
                  label='Project Name'
                  fullWidth
                  value={formData.projectName}
                  onChange={event =>
                    handleInputChange('projectName', event.target.value)
                  }
                  sx={fieldStyle}
                />
                <TextField
                  label='Client Name'
                  fullWidth
                  value={formData.clientName}
                  onChange={event =>
                    handleInputChange('clientName', event.target.value)
                  }
                  sx={fieldStyle}
                />
                <TextField
                  label='Project Value'
                  fullWidth
                  value={formData.projectValue}
                  onChange={event =>
                    handleInputChange('projectValue', event.target.value)
                  }
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position='start'>$</InputAdornment>
                    ),
                  }}
                  sx={fieldStyle}
                />
                <TextField
                  label='Price Type'
                  fullWidth
                  value={formData.priceType}
                  onChange={event =>
                    handleInputChange('priceType', event.target.value)
                  }
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position='start'>$</InputAdornment>
                    ),
                  }}
                  sx={fieldStyle}
                />
              </FieldGrid>
              <FieldGrid columns={{ xs: 1, sm: 2, md: 4 }} sx={{ mt: 2 }}>
                <TextField
                  label='Start Date'
                  type='date'
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={
                    formData.startDate
                      ? formData.startDate.format('YYYY-MM-DD')
                      : ''
                  }
                  onChange={event =>
                    handleInputChange(
                      'startDate',
                      event.target.value ? dayjs(event.target.value) : null
                    )
                  }
                  sx={fieldStyle}
                />
                <TextField
                  label='End Date'
                  type='date'
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={
                    formData.endDate
                      ? formData.endDate.format('YYYY-MM-DD')
                      : ''
                  }
                  onChange={event =>
                    handleInputChange(
                      'endDate',
                      event.target.value ? dayjs(event.target.value) : null
                    )
                  }
                  sx={fieldStyle}
                />
                <TextField
                  select
                  label='Status'
                  fullWidth
                  value={formData.status}
                  onChange={event =>
                    handleInputChange('status', event.target.value)
                  }
                  sx={fieldStyle}
                >
                  <MenuItem value='yet-to-start'>Yet-to-start</MenuItem>
                  <MenuItem value='on-going'>On-Going</MenuItem>
                  <MenuItem value='completed'>Completed</MenuItem>
                  <MenuItem value='on-hold'>On-Hold</MenuItem>
                </TextField>
                <TextField
                  select
                  label='Priority'
                  fullWidth
                  value={formData.priority}
                  onChange={event =>
                    handleInputChange('priority', event.target.value)
                  }
                  sx={fieldStyle}
                >
                  <MenuItem value='high'>High</MenuItem>
                  <MenuItem value='medium'>Medium</MenuItem>
                  <MenuItem value='low'>Low</MenuItem>
                </TextField>
              </FieldGrid>
            </FormSection>

            <FormSection title='Team & Assignment'>
              <FieldGrid columns={{ xs: 1, sm: 2 }}>
                <Box>
                  <Typography
                    variant='body2'
                    color='text.secondary'
                    mb={1}
                    sx={{ fontSize: '0.85rem', color: '#7C7C7C' }}
                  >
                    Team Members
                  </Typography>
                  <Box
                    sx={{
                      border: '1px solid #E0E0E0',
                      borderRadius: 1,
                      p: 1.5,
                      minHeight: 56,
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 1,
                      alignItems: 'center',
                      backgroundColor: '#F8F7FA',
                      '&:hover': {
                        borderColor: '#9CA3AF',
                      },
                      '&:focus-within': {
                        borderColor: '#1A165B',
                        borderWidth: 2,
                      },
                    }}
                  >
                    {formData.teamMembers.map(member => (
                      <Chip
                        key={member}
                        label={member}
                        onDelete={() => handleRemoveTeamMember(member)}
                        deleteIcon={<CloseIcon sx={{ fontSize: 16 }} />}
                        sx={{
                          height: 28,
                          fontSize: 13,
                          backgroundColor: '#E5E7EB',
                          color: '#111827',
                          '& .MuiChip-deleteIcon': {
                            color: '#6B7280',
                            '&:hover': {
                              color: '#111827',
                            },
                          },
                        }}
                      />
                    ))}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        flex: 1,
                        minWidth: 120,
                      }}
                      data-chip-input
                    >
                      <TextField
                        inputRef={teamMemberInputRef}
                        placeholder='Add new'
                        value={newTeamMember}
                        onChange={e => setNewTeamMember(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            e.stopPropagation();
                            handleAddTeamMember();
                          }
                        }}
                        autoComplete='off'
                        size='small'
                        InputProps={{
                          disableUnderline: true,
                          sx: {
                            fontSize: 13,
                            '& input': {
                              padding: 0,
                            },
                          },
                        }}
                        sx={{
                          flex: 1,
                          '& .MuiInputBase-root': {
                            border: 'none',
                            backgroundColor: 'transparent',
                          },
                        }}
                      />
                    </Box>
                  </Box>
                </Box>
                <Box>
                  <Typography
                    variant='body2'
                    color='text.secondary'
                    mb={1}
                    sx={{ fontSize: '0.85rem', color: '#7C7C7C' }}
                  >
                    Team Head
                  </Typography>
                  <Box
                    sx={{
                      border: '1px solid #E0E0E0',
                      borderRadius: 1,
                      p: 1.5,
                      minHeight: 56,
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 1,
                      alignItems: 'center',
                      backgroundColor: '#F8F7FA',
                      '&:hover': {
                        borderColor: '#9CA3AF',
                      },
                      '&:focus-within': {
                        borderColor: '#1A165B',
                        borderWidth: 2,
                      },
                    }}
                  >
                    {formData.teamHead.map(head => (
                      <Chip
                        key={head}
                        label={head}
                        onDelete={() => handleRemoveTeamHead(head)}
                        deleteIcon={<CloseIcon sx={{ fontSize: 16 }} />}
                        sx={{
                          height: 28,
                          fontSize: 13,
                          backgroundColor: '#E5E7EB',
                          color: '#111827',
                          '& .MuiChip-deleteIcon': {
                            color: '#6B7280',
                            '&:hover': {
                              color: '#111827',
                            },
                          },
                        }}
                      />
                    ))}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        flex: 1,
                        minWidth: 120,
                      }}
                    >
                      <TextField
                        inputRef={teamHeadInputRef}
                        placeholder='Add new'
                        value={newTeamHead}
                        onChange={event => setNewTeamHead(event.target.value)}
                        onKeyDown={event => {
                          if (event.key === 'Enter') {
                            event.preventDefault();
                            handleAddTeamHead();
                          }
                        }}
                        size='small'
                        InputProps={{
                          disableUnderline: true,
                          sx: {
                            fontSize: 13,
                            '& input': {
                              padding: 0,
                            },
                          },
                        }}
                        sx={{
                          flex: 1,
                          '& .MuiInputBase-root': {
                            border: 'none',
                            backgroundColor: 'transparent',
                          },
                        }}
                      />
                    </Box>
                  </Box>
                </Box>
              </FieldGrid>
              <FieldGrid columns={{ xs: 1, sm: 2 }} sx={{ mt: 2 }}>
                <Box>
                  <Typography
                    variant='body2'
                    color='text.secondary'
                    mb={1}
                    sx={{ fontSize: '0.85rem', color: '#7C7C7C' }}
                  >
                    Project Manager
                  </Typography>
                  <Box
                    sx={{
                      border: '1px solid #E0E0E0',
                      borderRadius: 1,
                      p: 1.5,
                      minHeight: 56,
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 1,
                      alignItems: 'center',
                      backgroundColor: '#F8F7FA',
                      '&:hover': {
                        borderColor: '#9CA3AF',
                      },
                      '&:focus-within': {
                        borderColor: '#1A165B',
                        borderWidth: 2,
                      },
                    }}
                  >
                    {formData.projectManager.map(manager => (
                      <Chip
                        key={manager}
                        label={manager}
                        onDelete={() => handleRemoveProjectManager(manager)}
                        deleteIcon={<CloseIcon sx={{ fontSize: 16 }} />}
                        sx={{
                          height: 28,
                          fontSize: 13,
                          backgroundColor: '#E5E7EB',
                          color: '#111827',
                          '& .MuiChip-deleteIcon': {
                            color: '#6B7280',
                            '&:hover': {
                              color: '#111827',
                            },
                          },
                        }}
                      />
                    ))}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        flex: 1,
                        minWidth: 120,
                      }}
                    >
                      <TextField
                        inputRef={projectManagerInputRef}
                        placeholder='Add new'
                        value={newProjectManager}
                        onChange={event =>
                          setNewProjectManager(event.target.value)
                        }
                        onKeyDown={event => {
                          if (event.key === 'Enter') {
                            event.preventDefault();
                            handleAddProjectManager();
                          }
                        }}
                        size='small'
                        InputProps={{
                          disableUnderline: true,
                          sx: {
                            fontSize: 13,
                            '& input': {
                              padding: 0,
                            },
                          },
                        }}
                        sx={{
                          flex: 1,
                          '& .MuiInputBase-root': {
                            border: 'none',
                            backgroundColor: 'transparent',
                          },
                        }}
                      />
                    </Box>
                  </Box>
                </Box>
              </FieldGrid>
              <Box sx={{ mt: 2 }}>
                <Typography
                  variant='body2'
                  color='text.secondary'
                  mb={1}
                  sx={{ fontSize: '0.85rem', color: '#7C7C7C' }}
                >
                  Description
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  minRows={4}
                  placeholder='Description'
                  value={formData.description}
                  onChange={e =>
                    handleInputChange('description', e.target.value)
                  }
                  sx={{
                    ...fieldStyle,
                    '& .MuiInputBase-root': {
                      ...fieldStyle['& .MuiInputBase-root'],
                      minHeight: 'auto',
                      height: 'auto',
                    },
                  }}
                />
              </Box>
            </FormSection>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 2,
                mt: 4,
                flexWrap: { xs: 'wrap', sm: 'nowrap' },
              }}
            >
              <Button
                variant='outlined'
                onClick={handleCancel}
                sx={{
                  textTransform: 'none',
                  borderColor: '#bbb',
                  color: '#333',
                  minWidth: 130,
                }}
              >
                Cancel
              </Button>
              <Button
                variant='contained'
                onClick={handleSubmit}
                sx={{
                  textTransform: 'none',
                  backgroundColor: '#1A165B',
                  minWidth: 130,
                  '&:hover': { backgroundColor: '#120F3A' },
                }}
              >
                Add Project
              </Button>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Paper>
  );
};

export default AddProjectPage;
