import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  CircularProgress,
  Alert,
} from '@mui/material';
import React, { useState, useEffect } from 'react';

import type { Department, User } from '../../services/mockApi';
import {
  fetchDepartmentsFromMock,
  fetchUsersFromMock,
  createDepartmentInMock,
  getAvailableManagers,
} from '../../services/mockOrgStructureService';

interface AddDepartmentModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (
    deptName: string,
    deptHeadId: string,
    deptHeadName: string,
    parentDeptHead?: string,
    description?: string
  ) => void;
  isDemoMode?: boolean;
}

const AddDepartmentModal: React.FC<AddDepartmentModalProps> = ({
  open,
  onClose,
  onSuccess,
  isDemoMode = false,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parentDepartmentId: '',
    departmentHeadId: '',
  });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      loadData();
      setError(null);
    }
  }, [open, isDemoMode]);

  // Auto-select Team Leader (Technology) as default parent to keep tree connected
  useEffect(() => {
    if (!open) return;
    if (!formData.parentDepartmentId && departments.length > 0) {
      const preferredNames = ['Technology', 'Operations', 'Executive'];
      const defaultDept =
        departments.find(dept => preferredNames.includes(dept.name)) ||
        departments[0];
      if (defaultDept) {
        setFormData(prev => ({ ...prev, parentDepartmentId: defaultDept.id }));
      }
    }
  }, [departments, open, formData.parentDepartmentId]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (isDemoMode) {
        // Use mock API
        const [depts, allUsers] = await Promise.all([
          fetchDepartmentsFromMock(),
          fetchUsersFromMock(),
        ]);

        console.log('📊 Mock Departments:', depts);
        console.log('📊 Mock Users:', allUsers);

        setDepartments(depts);
        // Only show users who can be department heads (all users in demo mode)
        setUsers(allUsers);
      } else {
        // Real API mode - use existing service
        const { fetchDepartments, fetchEmployees } = await import(
          '../../services/employeeService'
        );
        const [depts, empsResponse] = await Promise.all([
          fetchDepartments(),
          fetchEmployees(1, 1000),
        ]);

        console.log('📊 API Departments:', depts);
        console.log('📊 API Employees:', empsResponse);

        // Parse departments
        const deptsAny = depts as any;
        const deptList = Array.isArray(deptsAny)
          ? deptsAny
          : deptsAny?.departments || [];
        setDepartments(deptList);

        // Parse employees
        let empList: any[] = [];
        if (Array.isArray(empsResponse)) {
          empList = empsResponse;
        } else if (empsResponse?.employees) {
          empList = empsResponse.employees;
        } else if (empsResponse?.data?.employees) {
          empList = empsResponse.data.employees;
        } else if (empsResponse?.data) {
          empList = Array.isArray(empsResponse.data) ? empsResponse.data : [];
        }

        // Map to consistent format
        const mappedEmployees = empList.map((emp: any) => ({
          id: emp.id || emp.employee_id || emp.employeeId,
          name: emp.name || emp.fullName || emp.full_name || 'Unknown',
          email: emp.email || '',
          role: emp.role || emp.designation || 'Employee',
          departmentId: emp.departmentId || '',
          managerId: emp.managerId || null,
          isAssignedToOrg: true,
          createdAt: emp.createdAt || new Date().toISOString(),
        }));

        setUsers(mappedEmployees);
      }
    } catch (error) {
      console.error('❌ Error loading data:', error);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!formData.name) {
      setError('Department name is required');
      return;
    }

    if (!formData.parentDepartmentId) {
      setError(
        'Please choose who this department reports under so it appears in the tree'
      );
      return;
    }

    if (!formData.departmentHeadId) {
      setError('Please select a department head');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (isDemoMode) {
        // Use mock API
        const result = await createDepartmentInMock({
          name: formData.name,
          description: formData.description,
          parentDepartmentId: formData.parentDepartmentId || undefined,
          departmentHeadId: formData.departmentHeadId,
        });

        if (result.success) {
          const selectedHead = users.find(
            u => u.id === formData.departmentHeadId
          );
          const deptHeadName = selectedHead?.name || 'Unknown';

          console.log('✅ Department created successfully!', result.data);
          onSuccess(
            formData.name,
            formData.departmentHeadId,
            deptHeadName,
            undefined,
            formData.description
          );
          handleClose();
        } else {
          setError(result.message || 'Failed to create department');
        }
      } else {
        // Real API mode
        const { apiService } = await import('../../services/api');
        const { API_ENDPOINTS, AUTH_CONFIG } = await import(
          '../../constants/api'
        );

        const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
        const workspaceId = localStorage.getItem('workspaceId') ?? '';

        const { success, message } = await apiService.post<any>(
          API_ENDPOINTS.MASTER_DATA.DEPARTMENTS,
          {
            name: formData.name,
            description: formData.description,
            parent_department_id: formData.parentDepartmentId || null,
            department_head_id: formData.departmentHeadId || null,
            is_active: true,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'x-workspace-id': workspaceId,
            },
          }
        );

        if (success) {
          const selectedHead = users.find(
            u => u.id === formData.departmentHeadId
          );
          const deptHeadName = selectedHead?.name || 'Unknown';

          console.log('✅ Department created successfully!');
          onSuccess(formData.name, formData.departmentHeadId, deptHeadName);
          handleClose();
        } else {
          setError(message || 'Failed to create department');
        }
      }
    } catch (error: any) {
      console.error('❌ Error creating department:', error);
      setError(
        error?.message || 'Failed to create department. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setFormData({
      name: '',
      description: '',
      parentDepartmentId: '',
      departmentHeadId: '',
    });
    setError(null);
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
          width: 450,
          maxWidth: '90vw',
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15)',
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          bgcolor: '#1E1B4B',
          color: '#fff',
          px: 3,
          py: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography sx={{ fontWeight: 600, fontSize: 16 }}>
          Add Department
        </Typography>
        <IconButton
          onClick={handleClose}
          size='small'
          sx={{
            color: '#fff',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
          }}
        >
          <CloseIcon fontSize='small' />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={32} />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* Error Alert */}
            {error && (
              <Alert
                severity='error'
                onClose={() => setError(null)}
                sx={{ mb: 1 }}
              >
                {error}
              </Alert>
            )}

            {/* Department name */}
            <Box>
              <Typography
                sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 1 }}
              >
                Department name
              </Typography>
              <TextField
                fullWidth
                placeholder='DevOps engineering'
                value={formData.name}
                onChange={e => handleChange('name', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#F3F4F6',
                    borderRadius: 1.5,
                    '& fieldset': { border: 'none' },
                  },
                  '& input': { fontSize: 13, py: 1.5 },
                }}
                InputProps={{
                  endAdornment: <ChevronRightIcon sx={{ color: '#9CA3AF' }} />,
                }}
              />
            </Box>

            {/* Description */}
            <Box>
              <Typography
                sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 1 }}
              >
                Description
              </Typography>
              <TextField
                fullWidth
                placeholder='Add description'
                multiline
                rows={3}
                value={formData.description}
                onChange={e => handleChange('description', e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: '#F3F4F6',
                    borderRadius: 1.5,
                    '& fieldset': { border: 'none' },
                  },
                  '& textarea': { fontSize: 13 },
                }}
              />
            </Box>

            {/* Department under */}
            <Box>
              <Typography
                sx={{ fontSize: 13, fontWeight: 600, color: '#374151', mb: 1 }}
              >
                Department under *
              </Typography>
              <FormControl fullWidth>
                <Select
                  value={formData.parentDepartmentId}
                  onChange={e =>
                    handleChange('parentDepartmentId', e.target.value)
                  }
                  sx={{
                    bgcolor: '#F3F4F6',
                    borderRadius: 1.5,
                    fontSize: 13,
                    '& fieldset': { border: 'none' },
                    '& .MuiSelect-select': { py: 1.5 },
                  }}
                  IconComponent={ChevronRightIcon}
                >
                  {departments.length === 0 ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      No departments available
                    </MenuItem>
                  ) : (
                    departments.map(dept => {
                      const deptHead = users.find(
                        user => user.id === dept.departmentHeadId
                      );
                      const labelParts: string[] = [dept.name];
                      if (deptHead) {
                        labelParts.push(
                          `— ${deptHead.name}${deptHead.role ? ` (${deptHead.role})` : ''}`
                        );
                      }
                      return (
                        <MenuItem
                          key={dept.id}
                          value={dept.id}
                          sx={{ fontSize: 13 }}
                        >
                          {labelParts.join(' ')}
                        </MenuItem>
                      );
                    })
                  )}
                </Select>
              </FormControl>
            </Box>

            {/* Department head */}
            <Box>
              <Typography
                sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 1 }}
              >
                Department head *
              </Typography>
              <FormControl fullWidth>
                <Select
                  value={formData.departmentHeadId}
                  onChange={e =>
                    handleChange('departmentHeadId', e.target.value)
                  }
                  displayEmpty
                  sx={{
                    bgcolor: '#F3F4F6',
                    borderRadius: 1.5,
                    fontSize: 13,
                    '& fieldset': { border: 'none' },
                    '& .MuiSelect-select': { py: 1.5 },
                  }}
                  IconComponent={ChevronRightIcon}
                >
                  <MenuItem value='' sx={{ fontSize: 13 }}>
                    <em>Select department head</em>
                  </MenuItem>
                  {users.length === 0 ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      No users available
                    </MenuItem>
                  ) : (
                    users.map(user => (
                      <MenuItem
                        key={user.id}
                        value={user.id}
                        sx={{ fontSize: 13 }}
                      >
                        {user.name} - {user.role}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
            </Box>

            {/* Save Button */}
            <Button
              fullWidth
              variant='contained'
              onClick={handleSave}
              disabled={!formData.name || !formData.departmentHeadId || saving}
              sx={{
                bgcolor: '#1E1B4B',
                color: '#fff',
                textTransform: 'none',
                fontWeight: 600,
                fontSize: 14,
                py: 1.5,
                borderRadius: 1.5,
                mt: 1,
                '&:hover': {
                  bgcolor: '#2D2A5B',
                },
                '&:disabled': {
                  bgcolor: '#D1D5DB',
                  color: '#9CA3AF',
                },
              }}
            >
              {saving ? (
                <CircularProgress size={20} sx={{ color: '#fff' }} />
              ) : (
                'Save'
              )}
            </Button>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AddDepartmentModal;
