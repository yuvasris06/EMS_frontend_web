import HomeIcon from '@mui/icons-material/Home';
import { Box, Breadcrumbs, Paper, Typography } from '@mui/material';
import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import DepartmentSettings from './sections/DepartmentSettings';
import DesignationSettings from './sections/DesignationSettings';
import ForgotPasswordSettings from './sections/ForgotPasswordSettings';
import IdCardSetupSettings from './sections/IDCardSetupSettings';
import PayslipSetupSettings from './sections/PayslipSetupSettings';

type SettingsSection =
  | 'department'
  | 'designation'
  | 'forgotpassword'
  | 'id-card-setup'
  | 'payslip-setup';

const SETTINGS_NAV_ITEMS: { id: SettingsSection; label: string }[] = [
  { id: 'department', label: 'Department' },
  { id: 'designation', label: 'Designation' },
  { id: 'forgotpassword', label: 'Forgotpassword' },
  { id: 'id-card-setup', label: 'ID-Card Setup' },
  { id: 'payslip-setup', label: 'Payslip Setup' },
];

const SettingsPage: React.FC = React.memo(() => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] =
    useState<SettingsSection>('department');

  const handleSectionChange = useCallback((section: SettingsSection) => {
    setActiveSection(section);
  }, []);

  const handleBackToDepartment = useCallback(() => {
    setActiveSection('department');
  }, []);

  const renderSection = useMemo(() => {
    switch (activeSection) {
      case 'department':
        return <DepartmentSettings />;
      case 'designation':
        return <DesignationSettings />;
      case 'forgotpassword':
        return <ForgotPasswordSettings />;
      case 'id-card-setup':
        return <IdCardSetupSettings onBack={handleBackToDepartment} />;
      case 'payslip-setup':
        return <PayslipSetupSettings onBack={handleBackToDepartment} />;
      default:
        return null;
    }
  }, [activeSection, handleBackToDepartment]);

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: '100%',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        overflow: 'hidden',
        marginTop: -2,
      }}
    >
      <Paper
        elevation={4}
        sx={{
          flex: 1,
          width: '100%',
          maxWidth: '100%',
          backgroundColor: '#fff',
          borderRadius: 1,
          px: { xs: 1.5, sm: 2.5, md: 3 },
          py: { xs: 1.5, sm: 2.5, md: 3 },
          boxShadow: '0 6px 18px rgba(15,15,40,0.08)',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            pb: 1.5,
            position: 'sticky',
            top: 0,
            backgroundColor: '#fff',
            zIndex: 5,
          }}
        >
          <Breadcrumbs separator='›' aria-label='breadcrumb'>
            <Typography
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                cursor: 'pointer',
              }}
              onClick={() => navigate('/dashboard')}
            >
              <HomeIcon fontSize='small' />
            </Typography>
            <Typography color='text.primary' sx={{ fontSize: 14 }}>
              Settings
            </Typography>
          </Breadcrumbs>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flex: 1,
            overflow: 'hidden',
            flexDirection: { xs: 'column', md: 'row' },
            gap: { xs: 2, md: 3 },
            pt: 2,
            minHeight: 0,
            alignItems: 'stretch',
          }}
        >
          {activeSection !== 'id-card-setup' &&
            activeSection !== 'payslip-setup' && (
              <SettingsSidebar
                activeSection={activeSection}
                onChange={handleSectionChange}
              />
            )}
          <Box
            sx={{
              flex: 1,
              minHeight: 400,
              minWidth: 0,
              maxWidth: '100%',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: { xs: 'stretch', md: 'flex-start' },
              overflow: 'hidden',
            }}
          >
            {renderSection}
          </Box>
        </Box>
      </Paper>
    </Box>
  );
});

SettingsPage.displayName = 'SettingsPage';

const SettingsSidebar = React.memo(
  ({
    activeSection,
    onChange,
  }: {
    activeSection: SettingsSection;
    onChange: (section: SettingsSection) => void;
  }) => {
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
        {SETTINGS_NAV_ITEMS.map(item => {
          const isActive = item.id === activeSection;
          return (
            <Box
              key={item.id}
              role='button'
              tabIndex={0}
              onClick={() => onChange(item.id)}
              onKeyDown={event => {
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

export default SettingsPage;
