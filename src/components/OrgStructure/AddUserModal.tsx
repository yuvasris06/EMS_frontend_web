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

import {
  fetchOrgUnits,
  OrgUnit,
  addEmployeeToOrgUnit,
} from '../../services/orgUnitsService';
import { fetchEmployees } from '../../services/employeeService';
import {
  formatOrgUnitsForDropdownSimple,
  OrgUnitForDropdown,
} from '../../utils/orgUnitTreeUtils';

interface AddUserModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (
    userId: string,
    userName: string,
    managerId: string,
    department: string
  ) => void;
}

const AddUserModal: React.FC<AddUserModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const [formData, setFormData] = useState({
    departmentId: '',
    managerId: '',
    userId: '',
  });
  const [departments, setDepartments] = useState<OrgUnitForDropdown[]>([]);
  const [managers, setManagers] = useState<any[]>([]);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      loadData();
      setError(null);
    }
  }, [open]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Fetch org units (departments created in organization structure) and employees from backend
      // NOTE: We only show org units here, NOT workspace departments
      // Org units are the departments that were created through the "Add Department" form
      const [orgUnitsResponse, empsResponse] = await Promise.all([
        fetchOrgUnits(0, 1000),
        fetchEmployees(1, 1000),
      ]);

      // Parse org units - response structure: { page: [...], count, limit, offset }
      let orgUnits: any[] = [];
      if (orgUnitsResponse?.page && Array.isArray(orgUnitsResponse.page)) {
        orgUnits = orgUnitsResponse.page;
      } else if (Array.isArray(orgUnitsResponse)) {
        orgUnits = orgUnitsResponse;
      } else if (
        (orgUnitsResponse as any)?.data?.page &&
        Array.isArray((orgUnitsResponse as any).data.page)
      ) {
        orgUnits = (orgUnitsResponse as any).data.page;
      }

      // Format org units as hierarchical tree for dropdown (removes duplicates, shows hierarchy)
      const formattedDepartments = formatOrgUnitsForDropdownSimple(orgUnits);
      setDepartments(formattedDepartments);

      // Parse employees - fetchEmployees returns response.data directly
      // But the actual API response might be wrapped differently
      let empList: any[] = [];

      // fetchEmployees returns response.data, which could be:
      // - Direct array: [...]
      // - Wrapped: { page: [...], count, ... }
      // - Double wrapped: { data: { page: [...] } }

      if (Array.isArray(empsResponse)) {
        // Direct array
        empList = empsResponse;
      } else if (empsResponse?.page && Array.isArray(empsResponse.page)) {
        // Structure: { page: [...], count, ... }
        empList = empsResponse.page;
      } else if (
        empsResponse?.data?.page &&
        Array.isArray(empsResponse.data.page)
      ) {
        // Structure: { data: { page: [...] } }
        empList = empsResponse.data.page;
      } else if (empsResponse?.data && Array.isArray(empsResponse.data)) {
        // Structure: { data: [...] }
        empList = empsResponse.data;
      } else if (
        empsResponse?.employees &&
        Array.isArray(empsResponse.employees)
      ) {
        // Structure: { employees: [...] }
        empList = empsResponse.employees;
      } else if (
        empsResponse?.data?.employees &&
        Array.isArray(empsResponse.data.employees)
      ) {
        // Structure: { data: { employees: [...] } }
        empList = empsResponse.data.employees;
      }

      // Map to consistent format
      const mappedEmployees = empList.map((emp: any) => {
        // Handle nested designation and department objects
        const designation =
          emp.designation?.name || emp.designation || emp.role || 'Employee';
        const department = emp.department?.name || emp.department || '';

        return {
          id:
            emp.id ||
            emp.employee_id ||
            emp.employeeId ||
            emp.user_id ||
            emp.userId,
          name: emp.name || emp.fullName || emp.full_name || 'Unknown',
          email: emp.email || emp.workEmail || '',
          role: designation,
          departmentId: emp.department?.id || emp.departmentId || '',
          departmentName: department,
          managerId: emp.managerId || emp.manager_id || null,
        };
      });

      // All employees can be managers
      setManagers(mappedEmployees);
      // All employees are available
      setAvailableUsers(mappedEmployees);
    } catch (error) {
      console.error('Error loading data:', error);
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
      // formData.departmentId is the org unit ID (from departments created in org structure)
      // Add employee to org unit using backend API
      // ✅ CRITICAL: Include managerId to create employee_reporting relationship
      // This is what builds the org chart hierarchy
      const result = await addEmployeeToOrgUnit(
        formData.departmentId,
        formData.userId,
        false, // isPrimary - set to false for now
        formData.managerId // ✅ Include managerId to create reporting relationship
      );

      const selectedUser = availableUsers.find(u => u.id === formData.userId);
      const userName = selectedUser?.name || 'Unknown User';

      const selectedDept = departments.find(
        d => d.id === formData.departmentId
      );
      const departmentName = selectedDept?.name || 'Unknown Department';

      // NOTE: Manager relationship (employee_reporting table) should be set through
      // the Employee Management page. The employee is assigned to the department here.

      // Call onSuccess to trigger tree refresh
      onSuccess(formData.userId, userName, formData.managerId, departmentName);

      // Close modal after a short delay to show success
      setTimeout(() => {
        handleClose();
      }, 500);
    } catch (error: any) {
      console.error('Error assigning user:', error);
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
                  {loading ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      Loading departments...
                    </MenuItem>
                  ) : departments.length === 0 ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      No departments available. Please add a department first.
                    </MenuItem>
                  ) : (
                    departments.map(dept => (
                      <MenuItem
                        key={dept.id}
                        value={dept.id}
                        sx={{
                          fontSize: 13,
                          pl: 1 + dept.level * 2, // Indent based on level
                        }}
                      >
                        {dept.displayLabel}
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
                      'No users available'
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
