import HomeIcon from '@mui/icons-material/Home';
import CloseIcon from '@mui/icons-material/Close';
import {
  Autocomplete,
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
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { fetchEmployees } from '../../../services/employeeService';

interface Employee {
  id: string;
  name: string;
  employeeCode?: string;
  roleId?: number;
}

interface ProjectFormData {
  projectName: string;
  clientName: string;
  projectValue: string;
  priceType: string;
  startDate: Dayjs | null;
  endDate: Dayjs | null;
  status: string;
  priority: string;
  teamMembers: string[]; // Employee IDs
  teamHead: string[]; // Employee IDs
  projectManager: string[]; // Employee IDs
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

// High-level role IDs: Super Admin (1), Admin (2), HR (3), Manager (5), Team Lead (6)
const HIGH_LEVEL_ROLE_IDS = [1, 2, 3, 5, 6];

const AddProjectPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ProjectFormData>(INITIAL_FORM_STATE);
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);
  const [highLevelEmployees, setHighLevelEmployees] = useState<Employee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [teamMemberInput, setTeamMemberInput] = useState('');
  const [teamHeadInput, setTeamHeadInput] = useState('');
  const [projectManagerInput, setProjectManagerInput] = useState('');

  // Fetch employees on component mount
  useEffect(() => {
    const loadEmployees = async () => {
      setLoadingEmployees(true);
      try {
        const response = await fetchEmployees(1, 1000);
        const employees = response?.page || response?.data?.page || [];
        
        const mappedEmployees: Employee[] = employees.map((emp: any) => ({
          id: emp.id || emp.employee_id,
          name: emp.name || 'Unknown',
          employeeCode: emp.employeeCode || emp.employee_code,
          roleId: emp.roleId || emp.role?.id || emp.role_id,
        }));

        setAllEmployees(mappedEmployees);
        
        // Filter high-level employees for project manager
        const highLevel = mappedEmployees.filter((emp: Employee) => 
          emp.roleId && HIGH_LEVEL_ROLE_IDS.includes(emp.roleId)
        );
        setHighLevelEmployees(highLevel);
      } catch (error) {
        console.error('Error fetching employees:', error);
      } finally {
        setLoadingEmployees(false);
      }
    };

    loadEmployees();
  }, []);

  const handleInputChange = useCallback(
    (field: keyof ProjectFormData, value: any) => {
      setFormData(prev => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleRemoveTeamMember = (memberId: string) => {
    handleInputChange(
      'teamMembers',
      formData.teamMembers.filter(m => m !== memberId)
    );
  };

  const handleRemoveTeamHead = (headId: string) => {
    handleInputChange(
      'teamHead',
      formData.teamHead.filter(h => h !== headId)
    );
  };

  const handleRemoveProjectManager = (managerId: string) => {
    handleInputChange(
      'projectManager',
      formData.projectManager.filter(m => m !== managerId)
    );
  };

  const getEmployeeName = (employeeId: string, employees: Employee[]): string => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee?.name || 'Unknown';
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
                  <Autocomplete
                    multiple
                    options={allEmployees.filter(
                      emp => !formData.teamMembers.includes(emp.id)
                    )}
                    getOptionLabel={(option) => option.name}
                    value={allEmployees.filter(emp =>
                      formData.teamMembers.includes(emp.id)
                    )}
                    onChange={(_, newValue) => {
                      handleInputChange(
                        'teamMembers',
                        newValue.map(emp => emp.id)
                      );
                    }}
                    inputValue={teamMemberInput}
                    onInputChange={(_, newInputValue) => {
                      setTeamMemberInput(newInputValue);
                    }}
                    loading={loadingEmployees}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder='Select employees'
                        sx={fieldStyle}
                      />
                    )}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          {...getTagProps({ index })}
                          key={option.id}
                          label={option.name}
                          onDelete={() => handleRemoveTeamMember(option.id)}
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
                      ))
                    }
                  />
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
                  <Autocomplete
                    multiple
                    options={allEmployees.filter(
                      emp => !formData.teamHead.includes(emp.id)
                    )}
                    getOptionLabel={(option) => option.name}
                    value={allEmployees.filter(emp =>
                      formData.teamHead.includes(emp.id)
                    )}
                    onChange={(_, newValue) => {
                      handleInputChange(
                        'teamHead',
                        newValue.map(emp => emp.id)
                      );
                    }}
                    inputValue={teamHeadInput}
                    onInputChange={(_, newInputValue) => {
                      setTeamHeadInput(newInputValue);
                    }}
                    loading={loadingEmployees}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder='Select team head'
                        sx={fieldStyle}
                      />
                    )}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          {...getTagProps({ index })}
                          key={option.id}
                          label={option.name}
                          onDelete={() => handleRemoveTeamHead(option.id)}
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
                      ))
                    }
                  />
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
                    Project Manager (High Level Only)
                  </Typography>
                  <Autocomplete
                    multiple
                    options={highLevelEmployees.filter(
                      emp => !formData.projectManager.includes(emp.id)
                    )}
                    getOptionLabel={(option) => option.name}
                    value={highLevelEmployees.filter(emp =>
                      formData.projectManager.includes(emp.id)
                    )}
                    onChange={(_, newValue) => {
                      handleInputChange(
                        'projectManager',
                        newValue.map(emp => emp.id)
                      );
                    }}
                    inputValue={projectManagerInput}
                    onInputChange={(_, newInputValue) => {
                      setProjectManagerInput(newInputValue);
                    }}
                    loading={loadingEmployees}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder='Select project manager'
                        helperText='Only high-level employees (Admin, Manager, HR, Team Lead)'
                        sx={fieldStyle}
                      />
                    )}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          {...getTagProps({ index })}
                          key={option.id}
                          label={option.name}
                          onDelete={() => handleRemoveProjectManager(option.id)}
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
                      ))
                    }
                  />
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
