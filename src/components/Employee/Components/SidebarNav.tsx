import CheckIcon from '@mui/icons-material/Check';
import { Box, Typography, useTheme } from '@mui/material';
import React, { KeyboardEvent } from 'react';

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
  /** Optional: disable navigation to steps out of order */
  disableRandomAccess?: boolean;
}

const SidebarNav: React.FC<SidebarNavProps> = React.memo(
  ({ active, completedSteps, onSectionClick, disableRandomAccess = false }) => {
    const theme = useTheme();

    const handleKeyDown = (
      event: KeyboardEvent<HTMLDivElement>,
      key: SectionKey
    ) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onSectionClick?.(key);
      }
    };

    return (
      <Box
        sx={{
          backgroundColor: '#1A165B',
          display: 'flex',
          flexDirection: {
            xs: 'row',
            sm: 'row',
            md: 'column',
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
          '&::-webkit-scrollbar': { height: 6 },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#888',
            borderRadius: 4,
          },
        }}
      >
        {sections.map((section, index) => {
          const isActive = section.key === active;
          const isCompleted = completedSteps.includes(section.key);
          const isClickable =
            !disableRandomAccess || isCompleted || section.key === active;

          return (
            <Box
              key={section.key}
              role='button'
              aria-current={isActive ? 'step' : undefined}
              tabIndex={isClickable ? 0 : -1}
              onClick={() =>
                isClickable && onSectionClick?.(section.key as SectionKey)
              }
              onKeyDown={e =>
                isClickable && handleKeyDown(e, section.key as SectionKey)
              }
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.2,
                backgroundColor: isActive ? '#ffffff' : 'transparent',
                color: isActive
                  ? '#1A165B'
                  : isCompleted
                    ? '#ffffff'
                    : '#d3d3d3',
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
                cursor: isClickable ? 'pointer' : 'not-allowed',
                transition: 'background-color 0.3s',
                outline: 'none',
                '&:hover': {
                  backgroundColor: isClickable
                    ? isActive
                      ? '#f0f0f0'
                      : '#2A2570'
                    : 'transparent',
                },
                '&:focus-visible': {
                  outline: '2px solid #FFD700',
                  outlineOffset: '2px',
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
  }
);

SidebarNav.displayName = 'SidebarNav';

export default SidebarNav;
