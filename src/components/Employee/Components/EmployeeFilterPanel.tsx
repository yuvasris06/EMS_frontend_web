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
import React, { useState } from 'react';

import { useDepartmentStore } from '../../../store/useDepartmentStore';
import { useDesignationStore } from '../../../store/useDesignationStore';

const EmployeeFilterPanel = () => {
  const [showDeptList, setShowDeptList] = useState(false);
  const [showDesigList, setShowDesigList] = useState(false);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedDesignations, setSelectedDesignations] = useState<string[]>(
    []
  );
  const [selectedRole, setSelectedRole] = useState('');

  const [hasFetchedDepartments, setHasFetchedDepartments] = useState(false);
  const [hasFetchedDesignations, setHasFetchedDesignations] = useState(false);

  const { departments, fetchDepartments } = useDepartmentStore();
  const { designations, fetchDesignations } = useDesignationStore();

  const toggleSelection = (list: string[], value: string) =>
    list.includes(value)
      ? list.filter(item => item !== value)
      : [...list, value];

  const handleToggleDept = async () => {
    setShowDeptList(prev => {
      const newState = !prev;
      if (newState) setShowDesigList(false);
      return newState;
    });
    if (!hasFetchedDepartments) {
      await fetchDepartments({ offset: 0, limit: 100 });
      setHasFetchedDepartments(true);
    }
  };

  const handleToggleDesig = async () => {
    setShowDesigList(prev => {
      const newState = !prev;
      if (newState) setShowDeptList(false);
      return newState;
    });
    if (!hasFetchedDesignations) {
      await fetchDesignations({ offset: 0, limit: 100 });
      setHasFetchedDesignations(true);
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
        >
          <MenuItem value=''>Select role</MenuItem>
          <MenuItem value='Admin'>Admin</MenuItem>
          <MenuItem value='HR'>HR</MenuItem>
          <MenuItem value='Employee'>Employee</MenuItem>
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
              setSelectedDepartments([]);
              setSelectedDesignations([]);
              setSelectedRole('');
              setShowDeptList(false);
              setShowDesigList(false);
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
              console.log('Apply filters:', {
                departments: selectedDepartments,
                designations: selectedDesignations,
                role: selectedRole,
              });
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
