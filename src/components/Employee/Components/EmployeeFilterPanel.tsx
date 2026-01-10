import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Box,
  Typography,
  Button,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Collapse,
  FormGroup,
} from '@mui/material';
import React, { useEffect, useState } from 'react';

import { useEmployeeFilterStore } from '../../../store/useEmployeeFilterStore';
import { useRoleStore } from '../../../store/useRoleStore';
import { useWorkspaceMasterStore } from '../../../store/useWorkspaceMasterStore';

type Props = { onClose?: () => void };

const EmployeeFilterPanel: React.FC<Props> = ({ onClose }) => {
  const [showDeptList, setShowDeptList] = useState(false);
  const [showDesigList, setShowDesigList] = useState(false);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedDesignations, setSelectedDesignations] = useState<string[]>(
    []
  );
  const [selectedRole, setSelectedRole] = useState('');

  const [hasFetchedRoles, setHasFetchedRoles] = useState(false);
  const [hasFetchedDepartmentsOnce, setHasFetchedDepartmentsOnce] =
    useState(false);
  const [hasFetchedDesignationsOnce, setHasFetchedDesignationsOnce] =
    useState(false);

  const {
    departments,
    designations,
    isLoadingDepartments,
    isLoadingDesignations,
    fetchWorkspaceDepartments,
    fetchWorkspaceDesignations,
  } = useWorkspaceMasterStore();
  const { roles, fetchRoles } = useRoleStore();
  const {
    departments: activeDepartments,
    designations: activeDesignations,
    roles: activeRoles,
    setFilters,
    triggerFetch,
  } = useEmployeeFilterStore();

  useEffect(() => {
    setSelectedDepartments(activeDepartments.map(id => id.toString()));
  }, [activeDepartments]);

  useEffect(() => {
    setSelectedDesignations(activeDesignations.map(id => id.toString()));
  }, [activeDesignations]);

  useEffect(() => {
    setSelectedRole(activeRoles[0] != null ? activeRoles[0].toString() : '');
  }, [activeRoles]);

  const toggleSelection = (list: string[], value: string) =>
    list.includes(value)
      ? list.filter(item => item !== value)
      : [...list, value];

  const handleToggleDept = () => {
    const nextState = !showDeptList;
    setShowDeptList(nextState);
    if (nextState) {
      setShowDesigList(false);
      const shouldFetch =
        (!hasFetchedDepartmentsOnce || !departments.length) &&
        !isLoadingDepartments;
      if (shouldFetch) {
        if (!hasFetchedDepartmentsOnce) setHasFetchedDepartmentsOnce(true);
        void fetchWorkspaceDepartments({ force: true });
      }
    }
  };

  const handleToggleDesig = () => {
    const nextState = !showDesigList;
    setShowDesigList(nextState);
    if (nextState) {
      setShowDeptList(false);
      const shouldFetch =
        (!hasFetchedDesignationsOnce || !designations.length) &&
        !isLoadingDesignations;
      if (shouldFetch) {
        if (!hasFetchedDesignationsOnce) setHasFetchedDesignationsOnce(true);
        void fetchWorkspaceDesignations({ force: true });
      }
    }
  };

  return (
    <>
      {/* Header */}
      <Box
        sx={{
          backgroundColor: '#1A165B',
          color: '#fff',
          px: 3,
          py: 2,
          width: '100%',
          position: 'sticky',
          top: 0,
          zIndex: 1,
        }}
      >
        <Typography fontWeight={600} fontSize='1rem'>
          Filters
        </Typography>
      </Box>

      {/* Content */}
      <Box sx={{ px: 3, py: 2 }}>
        {/* Department */}
        <Typography fontSize='0.875rem' fontWeight={500} mb={1}>
          Department
        </Typography>
        <Button
          variant='outlined'
          fullWidth
          endIcon={<ExpandMoreIcon />}
          onClick={handleToggleDept}
          sx={{
            justifyContent: 'space-between',
            textTransform: 'none',
            fontSize: '0.75rem',
            backgroundColor: '#F5F5F5',
            borderRadius: 1,
            px: 2,
            py: 1.2,
            mb: 1,
            color: '#000',
            border: '1px solid #ccc',
          }}
        >
          {selectedDepartments.length > 0
            ? departments
                .filter(d => selectedDepartments.includes(d.id))
                .map(d => d.name)
                .join(', ')
            : 'Select department'}
        </Button>
        <Collapse in={showDeptList}>
          <Box
            sx={{
              maxHeight: 160,
              overflowY: 'auto',
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              px: 1.5,
              py: 1,
              mb: 2,
              backgroundColor: '#fff',
            }}
          >
            <FormGroup>
              {isLoadingDepartments && departments.length === 0 && (
                <Typography fontSize='0.75rem' color='text.secondary'>
                  Loading departments…
                </Typography>
              )}
              {departments.map(dept => (
                <FormControlLabel
                  key={dept.id}
                  control={
                    <Checkbox
                      checked={selectedDepartments.includes(dept.id)}
                      onChange={() =>
                        setSelectedDepartments(
                          toggleSelection(selectedDepartments, dept.id)
                        )
                      }
                    />
                  }
                  label={dept.name}
                />
              ))}
            </FormGroup>
          </Box>
        </Collapse>

        {/* Designation */}
        <Typography fontSize='0.875rem' fontWeight={500} mb={1}>
          Designation
        </Typography>
        <Button
          variant='outlined'
          fullWidth
          endIcon={<ExpandMoreIcon />}
          onClick={handleToggleDesig}
          sx={{
            justifyContent: 'space-between',
            textTransform: 'none',
            fontSize: '0.75rem',
            backgroundColor: '#F5F5F5',
            borderRadius: 1,
            px: 2,
            py: 1.2,
            mb: 1,
            color: '#000',
            border: '1px solid #ccc',
          }}
        >
          {selectedDesignations.length > 0
            ? designations
                .filter(d => selectedDesignations.includes(d.id))
                .map(d => d.name)
                .join(', ')
            : 'Select designation'}
        </Button>
        <Collapse in={showDesigList}>
          <Box
            sx={{
              maxHeight: 160,
              overflowY: 'auto',
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              px: 1.5,
              py: 1,
              mb: 2,
              backgroundColor: '#fff',
            }}
          >
            <FormGroup>
              {isLoadingDesignations && designations.length === 0 && (
                <Typography fontSize='0.75rem' color='text.secondary'>
                  Loading designations…
                </Typography>
              )}
              {designations.map(desig => (
                <FormControlLabel
                  key={desig.id}
                  control={
                    <Checkbox
                      checked={selectedDesignations.includes(desig.id)}
                      onChange={() =>
                        setSelectedDesignations(
                          toggleSelection(selectedDesignations, desig.id)
                        )
                      }
                    />
                  }
                  label={desig.name}
                />
              ))}
            </FormGroup>
          </Box>
        </Collapse>

        {/* Role */}
        <Typography fontSize='0.875rem' fontWeight={500} mb={1}>
          Role
        </Typography>
        <Select
          fullWidth
          size='small'
          displayEmpty
          value={selectedRole}
          onChange={e => setSelectedRole(e.target.value)}
          IconComponent={ExpandMoreIcon}
          sx={{
            backgroundColor: '#F5F5F5',
            borderRadius: 1,
            fontSize: '0.75rem',
            px: 2,
            py: 1.2,
            mb: 2,
            color: '#000',
            border: '1px solid #ccc',
            height: 40,
            display: 'flex',
            alignItems: 'center',
          }}
          onOpen={async () => {
            // Ensure only one "drop" open at a time
            setShowDeptList(false);
            setShowDesigList(false);
            // First open → fetch roles
            if (!hasFetchedRoles) {
              await fetchRoles();
              setHasFetchedRoles(true);
            }
          }}
        >
          <MenuItem value=''>Select role</MenuItem>
          {roles.map(r => (
            <MenuItem key={r.id} value={String(r.id)}>
              {r.name}
            </MenuItem>
          ))}
        </Select>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Button
            variant='outlined'
            sx={{
              textTransform: 'none',
              borderRadius: 1,
              fontSize: '0.75rem',
              px: 2,
            }}
            onClick={() => {
              setSelectedDepartments(
                activeDepartments.map(id => id.toString())
              );
              setSelectedDesignations(
                activeDesignations.map(id => id.toString())
              );
              setSelectedRole(
                activeRoles[0] != null ? activeRoles[0].toString() : ''
              );
              setShowDeptList(false);
              setShowDesigList(false);
              onClose?.();
            }}
          >
            Cancel
          </Button>
          <Button
            variant='contained'
            sx={{
              backgroundColor: '#1A165B',
              color: '#fff',
              textTransform: 'none',
              borderRadius: 1,
              fontSize: '0.75rem',
              px: 3,
              '&:hover': {
                backgroundColor: '#15124A',
              },
            }}
            onClick={() => {
              setFilters({
                departments: selectedDepartments.map(Number),
                designations: selectedDesignations.map(Number),
                roles: selectedRole ? [Number(selectedRole)] : [],
              });
              // Explicitly trigger list refresh only on Apply
              triggerFetch();
              setShowDeptList(false);
              setShowDesigList(false);
              onClose?.();
            }}
          >
            Apply
          </Button>
        </Box>
      </Box>
    </>
  );
};

export default EmployeeFilterPanel;
