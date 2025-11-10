import { Stepper, Step, StepLabel, useTheme } from '@mui/material';
import React, { useMemo } from 'react';

const DEFAULT_STEPS = [
  'Email Verification',
  'Workspace Setup',
  'Department Setup',
  'Designation Setup',
  'Shift Setup',
  'Complete',
];

interface SignupStepperProps {
  activeStep: number;
  steps?: string[];
  renderLabel?: (label: string, index: number) => React.ReactNode;
}

const SignupStepper: React.FC<SignupStepperProps> = ({
  activeStep,
  steps = DEFAULT_STEPS,
  renderLabel,
}) => {
  const theme = useTheme();

  // Memoized sx to prevent reallocation on every render
  const stepperSx = useMemo(
    () => ({
      mb: { xs: 3, md: 5 },
      width: '100%',
      maxWidth: 900,
      mx: 'auto',
      px: { xs: 1, md: 2 },
      '& .MuiStepLabel-root': {
        fontSize: { xs: 12, md: 15 },
        color: theme.palette.text.secondary, // Moved from hard-coded #828282
        '&.Mui-active': {
          color: theme.palette.primary.main, // Moved from #3855b3
          fontWeight: 700,
        },
        '&.Mui-completed': {
          color: theme.palette.success.main, // Moved from #0c852f
          fontWeight: 600,
        },
        '& .MuiStepLabel-label': {
          fontWeight: 600,
          transition: 'color 0.3s',
        },
      },
      '& .MuiStepConnector-line': {
        borderColor: theme.palette.grey[400], // Moved from #b9b9b9
        borderTopWidth: 3,
      },
    }),
    [theme]
  );

  return (
    <Stepper activeStep={activeStep} alternativeLabel sx={stepperSx}>
      {steps.map((label, index) => (
        <Step key={label}>
          <StepLabel>
            {renderLabel ? renderLabel(label, index) : label}
          </StepLabel>
        </Step>
      ))}
    </Stepper>
  );
};

export default SignupStepper;
