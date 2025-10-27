import CheckIcon from '@mui/icons-material/Check';
import { Box, Typography, useTheme } from '@mui/material';
import React from 'react';

const sections = [
  { key: 'personal', label: 'Personal Information' },
  { key: 'work', label: 'Work Information' },
  { key: 'salary', label: 'Salary Details' },
  { key: 'documents', label: 'Documents' },
  { key: 'password', label: 'Password Setup' },
];

type SectionKey = 'personal' | 'work' | 'salary' | 'documents' | 'password';

interface SidebarNavProps {
  active: SectionKey;
  completedSteps: string[];
  onSectionClick?: (key: SectionKey) => void;
}

const SidebarNav: React.FC<SidebarNavProps> = ({
  active,
  completedSteps,
  onSectionClick,
}) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        backgroundColor: '#1A165B',
        display: 'flex',
        flexDirection: {
          xs: 'row', // mobile
          sm: 'row', // tablet
          md: 'column', // desktop
        },
        overflowX: {
          xs: 'auto',
          sm: 'auto',
          md: 'visible',
        },
        py: 2,
        px: 1.5,
        gap: 1,
        borderRadius: 2,
        width: {
          xs: '100%',
          sm: '100%',
          md: 260,
        },
        scrollbarWidth: 'thin',
        '&::-webkit-scrollbar': {
          height: 6,
        },
        '&::-webkit-scrollbar-thumb': {
          backgroundColor: '#888',
          borderRadius: 4,
        },
      }}
    >
      {sections.map((section, index) => {
        const isActive = section.key === active;
        const isCompleted = completedSteps.includes(section.key);

        return (
          <Box
            key={section.key}
            onClick={() => onSectionClick?.(section.key as SectionKey)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.2,
              backgroundColor: isActive ? '#ffffff' : 'transparent',
              color: isActive ? '#1A165B' : isCompleted ? '#ffffff' : '#d3d3d3',
              fontWeight: isActive ? 600 : 400,
              borderRadius: 1,
              px: 2.5,
              py: 1.8,
              flexShrink: 0,
              flex: '0 0 auto',
              minWidth: {
                xs: 200,
                sm: 200,
                md: 'auto',
              },
              cursor: 'pointer',
              transition: 'background-color 0.3s',
              '&:hover': {
                backgroundColor: isActive ? '#f0f0f0' : '#2A2570',
              },
            }}
          >
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: 1,
                backgroundColor: isCompleted
                  ? '#4caf50'
                  : isActive
                    ? '#1A165B'
                    : '#ffffff',
                color: isCompleted
                  ? '#ffffff'
                  : isActive
                    ? '#ffffff'
                    : '#1A165B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                fontWeight: 600,
              }}
            >
              {isCompleted ? <CheckIcon sx={{ fontSize: 16 }} /> : index + 1}
            </Box>
            <Typography variant='body2'>{section.label}</Typography>
          </Box>
        );
      })}
    </Box>
  );
};

export default SidebarNav;
