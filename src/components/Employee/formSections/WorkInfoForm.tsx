import {
  Box,
  TextField,
  MenuItem,
  Button,
  Typography,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import React, { useState } from 'react';
import { z, ZodIssue } from 'zod';

import { workInfoSchema } from '../../Schema/employeeFormSchema';
import { WorkInfoData } from '../../Schema/employeeInitialStates';

interface WorkInfoFormProps {
  values: WorkInfoData;
  onChange: (data: WorkInfoData) => void;
  onBack: () => void;
  onContinue: () => void;
  mode?: 'create' | 'edit' | 'view';
}

const departmentOptions = ['HR', 'Engineering', 'Sales', 'Marketing'];
const designationOptions = ['Manager', 'Developer', 'Analyst', 'Executive'];
const roleOptions = ['Admin', 'Employee', 'Manager'];
const shiftOptions = ['Morning', 'Evening', 'Night'];
const workTypeOptions = ['Full Time', 'Part Time', 'Contract'];

const WorkInfoForm: React.FC<WorkInfoFormProps> = ({
  values,
  onChange,
  onBack,
  onContinue,
  mode = 'create',
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [errors, setErrors] = useState<
    Partial<Record<keyof WorkInfoData, string>>
  >({});

  // ✅ Validate one field
  const validateField = (field: keyof WorkInfoData, value: string) => {
    const result = workInfoSchema.safeParse({ ...values, [field]: value });

    if (!result.success) {
      const err = result.error.issues.find(
        (e: ZodIssue) => e.path[0] === field
      );
      setErrors(prev => ({ ...prev, [field]: err?.message || '' }));
    } else {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // ✅ Handle input changes
  const handleChange =
    (field: keyof WorkInfoData) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      onChange({ ...values, [field]: value });
      validateField(field, value);
    };

  // ✅ Validate entire form before continuing
  const handleContinueClick = () => {
    const result = workInfoSchema.safeParse(values);

    if (result.success) {
      setErrors({});
      onContinue();
    } else {
      const fieldErrors: Partial<Record<keyof WorkInfoData, string>> = {};
      result.error.issues.forEach((err: ZodIssue) => {
        const key = err.path[0] as keyof WorkInfoData;
        fieldErrors[key] = err.message;
      });
      setErrors(fieldErrors);
    }
  };

  const isFormValid = workInfoSchema.safeParse(values).success;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        maxWidth: 900,
        margin: '0 auto',
        paddingBottom: 2,
      }}
    >
      <Typography variant='h6' fontWeight={700} mb={2}>
        Work Information
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gap: 2.5,
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
          },
        }}
      >
        {renderSelectField('department', 'Department', departmentOptions)}
        {renderSelectField('designation', 'Designation', designationOptions)}
        {renderSelectField('role', 'Role', roleOptions)}
        {renderTextField('workMail', 'Work Mail ID')}
        {renderTextField('workLocation', 'Work Location')}
        {renderSelectField('shift', 'Shift', shiftOptions)}
        {renderTextField('joiningDate', 'Joining Date', 'date')}
        {renderSelectField('workType', 'Work Type', workTypeOptions)}
      </Box>

      {/* ACTION BUTTONS */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 2,
          mt: 5,
          flexWrap: isMobile ? 'wrap' : 'nowrap',
        }}
      >
        <Button
          variant='outlined'
          onClick={onBack}
          sx={{
            minWidth: 120,
            textTransform: 'none',
            borderColor: '#bbb',
            backgroundColor: '#dfdfdf',
            color: '#000',
            '&:hover': { backgroundColor: '#cfcfcf', borderColor: '#aaa' },
          }}
        >
          Back
        </Button>
        {mode !== 'view' && (
          <Button
            variant='contained'
            onClick={handleContinueClick}
            disabled={!isFormValid}
            sx={{
              minWidth: 120,
              textTransform: 'none',
              backgroundColor: '#1e1a55',
              '&:hover': { backgroundColor: '#14113d' },
            }}
          >
            Continue
          </Button>
        )}
      </Box>
    </Box>
  );

  /* ---------- Field Renderers ---------- */
  function renderTextField(
    field: keyof WorkInfoData,
    label: string,
    type: string = 'text'
  ) {
    return (
      <TextField
        label={label}
        fullWidth
        type={type}
        value={values[field] || ''}
        onChange={handleChange(field)}
        error={!!errors[field]}
        helperText={errors[field]}
        sx={fieldStyle}
        disabled={mode === 'view'}
        InputLabelProps={type === 'date' ? { shrink: true } : undefined}
      />
    );
  }

  function renderSelectField(
    field: keyof WorkInfoData,
    label: string,
    options: string[]
  ) {
    return (
      <TextField
        label={label}
        select
        fullWidth
        value={values[field] || ''}
        onChange={handleChange(field)}
        error={!!errors[field]}
        helperText={errors[field]}
        sx={fieldStyle}
        disabled={mode === 'view'}
      >
        <MenuItem value=''>Select {label}</MenuItem>
        {options.map(opt => (
          <MenuItem key={opt} value={opt}>
            {opt}
          </MenuItem>
        ))}
      </TextField>
    );
  }
};

/* ---------- Styles ---------- */
const fieldStyle = {
  borderRadius: 1,
  '& .MuiInputBase-root': {
    backgroundColor: '#f5f5f5',
    height: 44,
    paddingX: 1.2,
    fontSize: '0.85rem',
  },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e0e0e0' },
  '& .Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#1e1a55' },
  '& .MuiInputLabel-root': { fontSize: '0.85rem', color: '#7c7c7cff' },
  '& .MuiFormHelperText-root': {
    fontSize: '0.75rem',
    color: '#d32f2f',
    marginTop: '4px',
  },
};

export default WorkInfoForm;
