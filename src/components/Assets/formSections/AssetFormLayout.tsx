import { Box, Typography } from '@mui/material';
import React from 'react';

export const fieldStyle = {
  borderRadius: 1,
  '& .MuiInputBase-root': {
    backgroundColor: '#F8F7FA',
    height: 46,
    paddingX: 1.4,
    fontSize: '0.9rem',
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: '#E0E0E0',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#1A165B',
  },
  '& .MuiInputLabel-root': {
    fontSize: '0.85rem',
    color: '#7C7C7C',
  },
  '& .MuiFormHelperText-root': {
    mt: 0.5,
    fontSize: '0.75rem',
  },
};

interface AssetSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

export const AssetFormSection: React.FC<AssetSectionProps> = ({
  title,
  description,
  children,
}) => (
  <Box sx={{ mt: 3 }}>
    <Typography variant='subtitle1' fontWeight={700} mb={0.5}>
      {title}
    </Typography>
    {description && (
      <Typography variant='body2' color='text.secondary' mb={2}>
        {description}
      </Typography>
    )}
    {children}
  </Box>
);

interface AssetFieldGridProps {
  children: React.ReactNode;
  columns?: {
    xs?: number;
    sm?: number;
    md?: number;
  };
}

export const AssetFieldGrid: React.FC<AssetFieldGridProps> = ({
  children,
  columns = { xs: 1, sm: 2, md: 3 },
}) => (
  <Box
    sx={{
      display: 'grid',
      gap: 2,
      gridTemplateColumns: {
        xs: `repeat(${columns.xs ?? 1}, minmax(0, 1fr))`,
        sm: `repeat(${columns.sm ?? columns.xs ?? 1}, minmax(0, 1fr))`,
        md: `repeat(${columns.md ?? columns.sm ?? columns.xs ?? 1}, minmax(0, 1fr))`,
      },
    }}
  >
    {children}
  </Box>
);
 
