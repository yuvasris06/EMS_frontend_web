import { Box } from '@mui/material';
import React from 'react';

export type SettingsSection =
  | 'department'
  | 'designation'
  | 'forgotpassword'
  | 'id-card-setup'
  | 'payslip-setup';

export const SETTINGS_NAV_ITEMS: { id: SettingsSection; label: string }[] = [
  { id: 'department', label: 'Department' },
  { id: 'designation', label: 'Designation' },
  { id: 'forgotpassword', label: 'Forgotpassword' },
  { id: 'id-card-setup', label: 'ID-Card Setup' },
  { id: 'payslip-setup', label: 'Payslip Setup' },
];

interface SettingsSidebarProps {
  activeSection: SettingsSection;
  onChange: (section: SettingsSection) => void;
}

export const SettingsSidebar: React.FC<SettingsSidebarProps> = React.memo(
  ({ activeSection, onChange }) => {
    return (
      <Box
        sx={{
          width: { xs: '100%', md: 260 },
          backgroundColor: '#1A165B',
          borderRadius: 2,
          p: { xs: 1.5, md: 2 },
          display: 'flex',
          flexDirection: { xs: 'row', md: 'column' },
          gap: 1,
          color: '#fff',
          overflowX: { xs: 'auto', md: 'visible' },
          scrollbarWidth: 'none',
          flexShrink: 0,
          alignSelf: 'stretch',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {SETTINGS_NAV_ITEMS.map((item) => {
          const isActive = item.id === activeSection;
          return (
            <Box
              key={item.id}
              role='button'
              tabIndex={0}
              onClick={() => onChange(item.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onChange(item.id);
                }
              }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                borderRadius: 1.5,
                px: { xs: 2, md: 2.5 },
                py: { xs: 1, md: 1.4 },
                cursor: 'pointer',
                backgroundColor: isActive ? '#FFFFFF' : 'transparent',
                color: isActive ? '#1A165B' : '#D7D5F5',
                fontWeight: isActive ? 600 : 500,
                fontSize: 14,
                minWidth: { xs: 180, md: 'auto' },
                flex: { xs: '0 0 auto', md: 'initial' },
                transition: 'background-color 0.2s ease',
                boxShadow: isActive ? '0 12px 30px rgba(0,0,0,0.18)' : 'none',
                '&:hover': {
                  backgroundColor: isActive
                    ? '#F4F4FF'
                    : 'rgba(255,255,255,0.08)',
                },
              }}
            >
              {item.label}
            </Box>
          );
        })}
      </Box>
    );
  }
);

SettingsSidebar.displayName = 'SettingsSidebar';
