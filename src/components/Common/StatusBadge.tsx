import { Box } from '@mui/material';
import React from 'react';

interface Props {
  status: 'Active' | 'Inactive';
}

const StatusBadge: React.FC<Props> = ({ status }) => {
  const isActive = status === 'Active';

  return (
    <Box
      sx={{
        px: 2,
        py: 0.5,
        borderRadius: 2,
        fontSize: '0.75rem',
        fontWeight: 500,
        display: 'inline-block',
        backgroundColor: isActive ? '#afe9b4ff' : '#FDE2E1',
        color: isActive ? '#1B5E20' : '#B71C1C',
        border: `1px solid ${isActive ? '#1B5E20' : '#B71C1C'}`,
        textAlign: 'center',
        minWidth: 80,
      }}
    >
      {status}
    </Box>
  );
};

export default StatusBadge;
