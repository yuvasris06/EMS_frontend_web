import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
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
  assignUserToOrgInMock,
  getAvailableManagers,
  getUnassignedUsers,
} from '../../services/mockOrgStructureService';

interface AddUserModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (
    userId: string,
    userName: string,
    managerId: string,
    department: string
  ) => void;
  isDemoMode?: boolean;
}

const AddUserModal: React.FC<AddUserModalProps> = ({
  open,
  onClose,
  onSuccess,
  isDemoMode = false,
}) => {
  const [formData, setFormData] = useState({
    departmentId: '',
    managerId: '',
    userId: '',
  });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [managers, setManagers] = useState<User[]>([]);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      loadData();
      setError(null);
    }
  }, [open, isDemoMode]);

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

        // Managers are users already assigned to org
        const assignedManagers = getAvailableManagers(allUsers);
        setManagers(assignedManagers);

        // Available users are those not yet assigned
        const unassigned = getUnassignedUsers(allUsers);
        setAvailableUsers(unassigned);

        console.log('📊 Available Managers:', assignedManagers);
        console.log('📊 Unassigned Users:', unassigned);
      } else {
        // Real API mode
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

        setManagers(mappedEmployees);
        setAvailableUsers(mappedEmployees);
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
    if (!formData.userId || !formData.managerId || !formData.departmentId) {
      setError('Please fill all required fields');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      if (isDemoMode) {
        // Use mock API
        const result = await assignUserToOrgInMock({
          userId: formData.userId,
          managerId: formData.managerId,
          departmentId: formData.departmentId,
        });

        if (result.success) {
          const selectedUser = availableUsers.find(
            u => u.id === formData.userId
          );
          const userName = selectedUser?.name || 'Unknown User';

          const selectedDept = departments.find(
            d => d.id === formData.departmentId
          );
          const departmentName = selectedDept?.name || 'Unknown Department';

          console.log('✅ User assigned successfully!', result.data);
          onSuccess(
            formData.userId,
            userName,
            formData.managerId,
            departmentName
          );
          handleClose();
        } else {
          setError(result.message || 'Failed to assign user');
        }
      } else {
        // Real API mode
        const { assignEmployeeToManager } = await import(
          '../../services/employeeService'
        );

        const result = await assignEmployeeToManager(
          formData.userId,
          formData.managerId,
          formData.departmentId
        );

        if (result.success) {
          const selectedUser = availableUsers.find(
            u => u.id === formData.userId
          );
          const userName = selectedUser?.name || 'Unknown User';

          console.log('✅ User assigned successfully!');
          onSuccess(
            formData.userId,
            userName,
            formData.managerId,
            formData.departmentId
          );
          handleClose();
        } else {
          setError(result.message || 'Failed to assign user');
        }
      }
    } catch (error: any) {
      console.error('❌ Error assigning user:', error);
      setError(error?.message || 'Failed to assign user. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleClose = () => {
    setFormData({
      departmentId: '',
      managerId: '',
      userId: '',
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
          Add User to Organization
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

            {/* Department under */}
            <Box>
              <Typography
                sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 1 }}
              >
                Department *
              </Typography>
              <FormControl fullWidth>
                <Select
                  value={formData.departmentId}
                  onChange={e => handleChange('departmentId', e.target.value)}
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
                    <em>Select department</em>
                  </MenuItem>
                  {departments.length === 0 ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      No departments available
                    </MenuItem>
                  ) : (
                    departments.map(dept => (
                      <MenuItem
                        key={dept.id}
                        value={dept.id}
                        sx={{ fontSize: 13 }}
                      >
                        {dept.name}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
            </Box>

            {/* Reporting to */}
            <Box>
              <Typography
                sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 1 }}
              >
                Reporting to *
              </Typography>
              <FormControl fullWidth>
                <Select
                  value={formData.managerId}
                  onChange={e => handleChange('managerId', e.target.value)}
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
                    <em>Select manager</em>
                  </MenuItem>
                  {managers.length === 0 ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      No managers available
                    </MenuItem>
                  ) : (
                    managers.map(manager => (
                      <MenuItem
                        key={manager.id}
                        value={manager.id}
                        sx={{ fontSize: 13 }}
                      >
                        {manager.name} - {manager.role}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
            </Box>

            {/* Select user */}
            <Box>
              <Typography
                sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 1 }}
              >
                Select user *
              </Typography>
              <FormControl fullWidth>
                <Select
                  value={formData.userId}
                  onChange={e => handleChange('userId', e.target.value)}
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
                    <em>Select user to add</em>
                  </MenuItem>
                  {availableUsers.length === 0 ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      {isDemoMode
                        ? 'No unassigned users available'
                        : 'No users available'}
                    </MenuItem>
                  ) : (
                    availableUsers.map(user => (
                      <MenuItem
                        key={user.id}
                        value={user.id}
                        sx={{ fontSize: 13 }}
                      >
                        {user.name} - {user.email}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
              {isDemoMode && availableUsers.length === 0 && (
                <Typography
                  sx={{
                    fontSize: 11,
                    color: '#9CA3AF',
                    mt: 0.5,
                    fontStyle: 'italic',
                  }}
                >
                  All users have been assigned to the organization
                </Typography>
              )}
            </Box>

            {/* Save Button */}
            <Button
              fullWidth
              variant='contained'
              onClick={handleSave}
              disabled={
                !formData.userId ||
                !formData.managerId ||
                !formData.departmentId ||
                saving
              }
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
                'Add to Organization'
              )}
            </Button>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AddUserModal;
