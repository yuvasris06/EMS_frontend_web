import React from 'react';
import { Box, Typography } from '@mui/material';

interface DepartmentCardProps {
  name: string;
}

const DepartmentCard: React.FC<DepartmentCardProps> = React.memo(({ name }) => {
  return (
    <Box
      sx={{
        minWidth: 150,
        maxWidth: 180,
        bgcolor: '#1E1B4B', // Dark blue background (like in reference)
        color: '#fff',
        borderRadius: 1.5,
        px: 2,
        py: 1.5,
        textAlign: 'center',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.15)',
        mx: 'auto',
      }}
    >
      <Typography
        sx={{
          fontWeight: 600,
          fontSize: 13,
          color: '#fff',
        }}
      >
        {name}
      </Typography>
    </Box>
  );
});

DepartmentCard.displayName = 'DepartmentCard';

export default DepartmentCard;

