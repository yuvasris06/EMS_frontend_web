import { Box, ThemeProvider } from '@mui/material';
import React, { useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { useAuthStore } from '../../store/authStore';
import SignupStepper from '../Common/SignupStepper';
import theme from '../Common/WorkspaceformStyle';

import WorkspaceForm, { WorkspaceFormData } from './WorkspaceForm';
import WorkspacePreview from './WorkspacePreview';

/* -------------------------------------------------------------------------- */
/*  STEP CONFIG - Single Source of Truth for Steps + Routes */
/* -------------------------------------------------------------------------- */
export const SIGNUP_STEPS = [
  { path: '/signup/workspace', label: 'Workspace Setup' },
  { path: '/signup/department', label: 'Department Setup' },
  { path: '/signup/designation', label: 'Designation Setup' },
  { path: '/signup/shift', label: 'Shift Setup' },
];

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

/* -------------------------------------------------------------------------- */
/*  MAIN COMPONENT */
/* -------------------------------------------------------------------------- */
const WorkspaceSetup: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setData } = useAuthStore();

  /* ---------- Derive current step dynamically from SIGNUP_STEPS ---------- */
  const currentStep = SIGNUP_STEPS.findIndex(
    step => step.path === location.pathname
  );

  // Optional: show stepper even for the first step (0) for better orientation
  const showStepper = currentStep >= 0;

  /* ---------------------------- Submit Handler ---------------------------- */
  const onSubmit = useCallback(
    async (formData: WorkspaceFormData) => {
      try {
        const updatedData = {
          ...formData,
          workspaceLogo: formData.workspaceLogoUrl, // already uploaded in form
        };

        setData(updatedData);
        navigate('/signup/department');
      } catch (error) {
        console.error('Error submitting workspace data:', error);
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
          {/* ---------------------------- Signup Stepper ---------------------------- */}
          <Box sx={{ width: '100%', maxWidth: 900, mx: 'auto', mt: 1, mb: 1 }}>
            {false && (
              <SignupStepper
                activeStep={currentStep}
                steps={SIGNUP_STEPS.map(s => s.label)} // derived labels
              />
            )}
          </Box>

          {/* ---------------------------- Workspace Form Area ---------------------------- */}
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
              <WorkspaceForm
                mode='create' // reusable mode prop for future edit/view
                initialValues={{}} // placeholder for future data prefill
                onSubmit={onSubmit}
              />
            </Box>
          </Box>
        </Box>
      </WorkspaceLayout>
    </ThemeProvider>
  );
};

export default WorkspaceSetup;
