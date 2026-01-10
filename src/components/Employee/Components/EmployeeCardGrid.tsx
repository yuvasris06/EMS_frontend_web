import { Box, CircularProgress, Typography } from '@mui/material';
import React from 'react';

import {
  EmployeeData,
  EmployeeCardTemplate as TemplateType,
} from '../../../types/employeeCardTemplate';

import EmployeeCardTemplate from './EmployeeCardTemplate';

interface EmployeeCardGridProps {
  employees: EmployeeData[];
  template?: TemplateType;
  loading?: boolean;
  onCardClick?: (employee: EmployeeData) => void;
  emptyMessage?: string;
}

const EmployeeCardGrid: React.FC<EmployeeCardGridProps> = ({
  employees,
  template,
  loading = false,
  onCardClick,
  emptyMessage = 'No employees found',
}) => {
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 400,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (employees.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 400,
        }}
      >
        <Typography color='text.secondary'>{emptyMessage}</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(3, 1fr)',
          lg: 'repeat(4, 1fr)',
        },
        gap: 2,
      }}
    >
      {employees.map(employee => (
        <Box key={employee.id}>
          <EmployeeCardTemplate
            employee={employee}
            template={template}
            onClick={() => onCardClick?.(employee)}
          />
        </Box>
      ))}
    </Box>
  );
};

export default EmployeeCardGrid;
