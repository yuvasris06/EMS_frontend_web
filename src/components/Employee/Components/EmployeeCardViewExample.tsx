import React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import EmployeeCardGrid from './EmployeeCardGrid';
import { EmployeeData } from '../../../types/employeeCardTemplate';

/**
 * Example usage of the Employee Card Template System
 * This demonstrates how to use the template-based employee cards
 */
const EmployeeCardViewExample: React.FC<{ employees: EmployeeData[] }> = ({
  employees,
}) => {
  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Employee Card View (Template-Based)
        </Typography>
        <Typography variant="body2" color="text.secondary">
          This view uses the dynamic template system. Admins can configure which
          fields appear and their order.
        </Typography>
      </Paper>

      <EmployeeCardGrid
        employees={employees}
        onCardClick={(employee) => {
          console.log('Clicked employee:', employee);
          // Navigate to employee detail page
        }}
      />
    </Box>
  );
};

export default EmployeeCardViewExample;

