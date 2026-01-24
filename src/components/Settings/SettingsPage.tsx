import HomeIcon from '@mui/icons-material/Home';
import { Box, Breadcrumbs, Paper, Typography } from '@mui/material';
import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import DepartmentSettings from './sections/DepartmentSettings';
import DesignationSettings from './sections/DesignationSettings';
import ForgotPasswordSettings from './sections/ForgotPasswordSettings';
import IdCardSetupSettings from './sections/IDCardSetupSettings';
import PayslipSetupSettings from './sections/PayslipSetupSettings';
import { SettingsSidebar, SettingsSection } from './components/SettingsSidebar';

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

export default SettingsPage;
