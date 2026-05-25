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

import { fetchEmployees } from '../../services/employeeService';
import {
  fetchOrgUnits,
  createOrgUnit,
  OrgUnit,
} from '../../services/orgUnitsService';
import { useWorkspaceMasterStore } from '../../store/useWorkspaceMasterStore';
import {
  formatOrgUnitsForDropdownSimple,
  OrgUnitForDropdown,
} from '../../utils/orgUnitTreeUtils';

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
}

const AddDepartmentModal: React.FC<AddDepartmentModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parentDepartmentId: '',
    departmentHeadId: '',
  });
  const [departments, setDepartments] = useState<OrgUnitForDropdown[]>([]);
  const [workspaceDepartments, setWorkspaceDepartments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get workspace departments from store
  const { fetchWorkspaceDepartments, isLoadingDepartments } =
    useWorkspaceMasterStore();

  useEffect(() => {
    if (open) {
      loadData();
      setError(null);
    }
  }, [open]);

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setFormData({
        name: '',
        description: '',
        parentDepartmentId: '',
        departmentHeadId: '',
      });
    }
  }, [open]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Fetch workspace departments for the department name dropdown
      const workspaceDepts = await fetchWorkspaceDepartments({ force: true });
      setWorkspaceDepartments(workspaceDepts || []);

      // Fetch org units and employees from backend
      // IMPORTANT: We use org units (not workspace departments) because:
      // - parent_org_unit_id must reference an existing org_unit.id (UUID)
      // - Workspace departments are different entities with different IDs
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
        // Handle wrapped response structure if API returns { data: { page: [...] } }
        orgUnits = (orgUnitsResponse as any).data.page;
      }

      // Format org units as hierarchical tree for dropdown (removes duplicates, shows hierarchy)
      const formattedDepartments = formatOrgUnitsForDropdownSimple(orgUnits);
      setDepartments(formattedDepartments);

      // Parse employees - response structure: { data: { page: [...], count, ... } }
      let empList: any[] = [];
      if (empsResponse?.data?.page && Array.isArray(empsResponse.data.page)) {
        empList = empsResponse.data.page;
      } else if (empsResponse?.page && Array.isArray(empsResponse.page)) {
        empList = empsResponse.page;
      } else if (Array.isArray(empsResponse)) {
        empList = empsResponse;
      } else if (
        empsResponse?.employees &&
        Array.isArray(empsResponse.employees)
      ) {
        empList = empsResponse.employees;
      }

      // Map employees to consistent format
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

      setUsers(mappedEmployees);
    } catch (error: any) {
      console.error('Error loading data:', error);
      setError(error?.message || 'Failed to load data. Please try again.');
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

    // Note: parentDepartmentId and departmentHeadId are optional for org units
    // We'll create the org unit first, then handle head assignment separately if needed

    setSaving(true);
    setError(null);

    try {
      // Create org unit using backend API
      // Convert empty string to null for parentOrgUnitId (required by API schema)
      const parentOrgUnitId =
        formData.parentDepartmentId && formData.parentDepartmentId.trim() !== ''
          ? formData.parentDepartmentId
          : null;

      const result = await createOrgUnit({
        name: formData.name,
        description: formData.description || undefined,
        parentOrgUnitId: parentOrgUnitId,
      });

      // If result exists (even without orgUnitId), consider it success
      // Backend created the org unit, we just need to refresh the tree
      if (result && result.message) {
        const selectedHead = users.find(
          u => u.id === formData.departmentHeadId
        );
        const deptHeadName = selectedHead?.name || 'Unknown';

        // NOTE: If departmentHeadId is provided, org_unit_head relationship
        // should be created separately via the org_unit_head API endpoint
        onSuccess(
          formData.name,
          formData.departmentHeadId || '',
          deptHeadName,
          undefined,
          formData.description
        );
        handleClose();
      } else {
        setError('Failed to create org unit');
      }
    } catch (error: any) {
      console.error('Error creating org unit:', error);
      setError(
        error?.message || 'Failed to create org unit. Please try again.'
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
              <FormControl fullWidth>
                <Select
                  value={formData.name}
                  onChange={e => handleChange('name', e.target.value)}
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
                    <em>Select a department</em>
                  </MenuItem>
                  {isLoadingDepartments || loading ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      Loading departments...
                    </MenuItem>
                  ) : workspaceDepartments.length === 0 ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      No departments found
                    </MenuItem>
                  ) : (
                    workspaceDepartments.map(dept => (
                      <MenuItem
                        key={dept.id}
                        value={dept.name}
                        sx={{ fontSize: 13 }}
                      >
                        {dept.name}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>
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
                sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 1 }}
              >
                Department under (optional)
              </Typography>
              <FormControl fullWidth>
                <Select
                  value={formData.parentDepartmentId}
                  onChange={e =>
                    handleChange('parentDepartmentId', e.target.value)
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
                    <em>None (root level - top of hierarchy)</em>
                  </MenuItem>
                  {loading ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      Loading departments...
                    </MenuItem>
                  ) : departments.length === 0 ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      No existing departments (this will be the first one)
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

            {/* Department head */}
            <Box>
              <Typography
                sx={{ fontSize: 13, fontWeight: 500, color: '#374151', mb: 1 }}
              >
                Department head (optional)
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
                    <em>None (assign later)</em>
                  </MenuItem>
                  {loading ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      Loading employees...
                    </MenuItem>
                  ) : users.length === 0 ? (
                    <MenuItem disabled sx={{ fontSize: 12, color: '#9CA3AF' }}>
                      No employees found (add employees first)
                    </MenuItem>
                  ) : (
                    users.map(user => (
                      <MenuItem
                        key={user.id}
                        value={user.id}
                        sx={{ fontSize: 13 }}
                      >
                        {user.name}
                        {user.email && ` (${user.email})`}
                        {user.role && ` - ${user.role}`}
                        {user.departmentName && ` [${user.departmentName}]`}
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
              disabled={!formData.name || saving}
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
