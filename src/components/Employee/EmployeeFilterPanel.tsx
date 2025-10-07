import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Divider,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Collapse,
  FormGroup,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

const departments = ['Developing', 'Marketing', 'UI/UX', 'Developer', 'Finance', 'IT Support'];
const designations = ['Manager', 'Team Lead', 'Executive'];

const EmployeeFilterPanel = () => {
  const [showDeptList, setShowDeptList] = useState(false);
  const [showDesigList, setShowDesigList] = useState(false);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedDesignations, setSelectedDesignations] = useState<string[]>([]);
  const [selectedRole, setSelectedRole] = useState('');

  const toggleSelection = (list: string[], value: string) =>
    list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value];

  return (
    <>
      {/* Header */}
      <Box
  sx={{
    backgroundColor: '#1A165B',
    color: '#fff',
    padding: '16px',
    margin: 0,
    width: '100%',
    position: 'sticky',
    top: 0,
    zIndex: 1,
  }}
>
  <Typography fontWeight={600} fontSize="1rem">
    Filters
  </Typography>
</Box>


      {/* Content */}
      <Box sx={{ px: 3, py: 2 }}>
        {/* Department */}
        <Typography fontSize="0.875rem" fontWeight={500} mb={1}>
          Department
        </Typography>
        <Button
          variant="outlined"
          fullWidth
          endIcon={<ExpandMoreIcon />}
          onClick={() => setShowDeptList(!showDeptList)}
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
            ? selectedDepartments.join(', ')
            : 'Select department'}
        </Button>
        <Collapse in={showDeptList}>
          <FormGroup sx={{ mb: 2 }}>
            {departments.map((dept) => (
              <FormControlLabel
                key={dept}
                control={
                  <Checkbox
                    checked={selectedDepartments.includes(dept)}
                    onChange={() =>
                      setSelectedDepartments(toggleSelection(selectedDepartments, dept))
                    }
                  />
                }
                label={dept}
              />
            ))}
          </FormGroup>
        </Collapse>

        {/* Designation */}
        <Typography fontSize="0.875rem" fontWeight={500} mb={1}>
          Designation
        </Typography>
        <Button
          variant="outlined"
          fullWidth
          endIcon={<ExpandMoreIcon />}
          onClick={() => setShowDesigList(!showDesigList)}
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
            ? selectedDesignations.join(', ')
            : 'Select designation'}
        </Button>
        <Collapse in={showDesigList}>
          <FormGroup sx={{ mb: 2 }}>
            {designations.map((desig) => (
              <FormControlLabel
                key={desig}
                control={
                  <Checkbox
                    checked={selectedDesignations.includes(desig)}
                    onChange={() =>
                      setSelectedDesignations(toggleSelection(selectedDesignations, desig))
                    }
                  />
                }
                label={desig}
              />
            ))}
          </FormGroup>
        </Collapse>

        {/* Role */}
        <Typography fontSize="0.875rem" fontWeight={500} mb={1}>
          Role
        </Typography>
     <Select
  fullWidth
  size="small"
  displayEmpty
  value={selectedRole}
  onChange={(e) => setSelectedRole(e.target.value)}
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
    height: 40, // matches button height
    display: 'flex',
    alignItems: 'center',
  }}
>
  <MenuItem value="">Select role</MenuItem>
  <MenuItem value="Admin">Admin</MenuItem>
  <MenuItem value="HR">HR</MenuItem>
  <MenuItem value="Employee">Employee</MenuItem>
</Select>



    

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
          <Button
            variant="outlined"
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
            variant="contained"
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
