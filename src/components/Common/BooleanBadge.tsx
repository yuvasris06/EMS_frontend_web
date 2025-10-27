import { Box } from '@mui/material';
import React from 'react';

interface Props {
  value: boolean;
}

const BooleanBadge: React.FC<Props> = ({ value }) => {
  return (
    <Box
      sx={{
        px: 2,
        py: 0.5,
        borderRadius: 20,
        fontSize: '0.75rem',
        fontWeight: 500,
        display: 'inline-block',
        color: value ? '#1B5E20' : '#B71C1C',
        textAlign: 'center',
        minWidth: 60,
      }}
    >
      {value ? 'True' : 'False'}
    </Box>
  );
};

export default BooleanBadge;
