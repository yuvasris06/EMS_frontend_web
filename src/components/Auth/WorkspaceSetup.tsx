import { Box, ThemeProvider } from '@mui/material';
import React, { useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { useAuthStore } from '../../store/authStore';
import SignupStepper from '../Common/SignupStepper';
import theme from '../Common/WorkspaceformStyle';

import WorkspaceForm, { WorkspaceFormData } from './WorkspaceForm';
import WorkspacePreview from './WorkspacePreview';

const WorkspaceLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <Box
    sx={{
      minHeight: '100vh',
      backgroundImage: "url('/assets/bg.jpg')",
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      p: 2,
    }}
  >
    <Box
      sx={{
        maxWidth: 1000,
        width: '100%',
        bgcolor: '#fff',
        borderRadius: 2,
        boxShadow: 4,
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        overflow: 'hidden',
      }}
    >
      {children}
    </Box>
  </Box>
);

const WorkspaceSetup: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setData } = useAuthStore();

  const stepMap: Record<string, number> = {
    '/signup/workspace': 0,
    '/signup/department': 1,
    '/signup/designation': 2,
    '/signup/shift': 3,
  };

  const currentStep = stepMap[location.pathname] ?? 0;
  const showStepper = currentStep > 0;

  const onSubmit = useCallback(
    async (formData: WorkspaceFormData) => {
      try {
        const updatedData = {
          ...formData,
          workspaceLogo: formData.workspaceLogoUrl, // already uploaded in form
        };

        setData(updatedData);
        console.log('Signup store updated with workspace data:', updatedData);

        navigate('/signup/department');
      } catch (error) {
        console.error('Error during workspace form submission:', error);
      }
    },
    [setData, navigate]
  );

  return (
    <ThemeProvider theme={theme}>
      <WorkspaceLayout>
        <Box
          sx={{
            flex: 1,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box sx={{ width: '100%', maxWidth: 900, mx: 'auto', mt: 1, mb: 1 }}>
            {showStepper && <SignupStepper activeStep={currentStep} />}
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              flex: 1,
            }}
          >
            <Box sx={{ flexShrink: 0 }}>
              <WorkspacePreview />
            </Box>
            <Box sx={{ flex: 1, p: { xs: 2, md: 4 } }}>
              <WorkspaceForm onSubmit={onSubmit} />
            </Box>
          </Box>
        </Box>
      </WorkspaceLayout>
    </ThemeProvider>
  );
};

export default WorkspaceSetup;
