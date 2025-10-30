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

const initialFormState = {
  department: '',
  designation: '',
  role: '',
  workMail: '',
  workLocation: '',
  shift: '',
  joiningDate: '',
  workType: '',
};

interface WorkInfoFormProps {
  values: typeof initialFormState;
  onChange: (data: typeof initialFormState) => void;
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

  // Only keep errors in local state
  const [errors, setErrors] = useState<
    Record<keyof typeof initialFormState, string>
  >(
    Object.keys(initialFormState).reduce(
      (acc, key) => {
        acc[key as keyof typeof initialFormState] = '';
        return acc;
      },
      {} as Record<keyof typeof initialFormState, string>
    )
  );

  const validateField = (
    field: keyof typeof initialFormState,
    value: string
  ) => {
    let error = '';
    const trimmed = value.trim();

    if (!trimmed) {
      error = 'This field is required';
    } else if (field === 'workMail') {
      // Proper email validation
      if (!/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(trimmed)) {
        error = 'Enter a valid email address';
      }
    }
    setErrors(prev => ({ ...prev, [field]: error }));
    return error;
  };

  const handleChange =
    (field: keyof typeof initialFormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      onChange({ ...values, [field]: value });
      validateField(field, value);
    };

  const isFormValid =
    Object.values(errors).every(err => err === '') &&
    Object.values(values).every(val => val.trim() !== '');

  const handleContinueClick = () => {
    let valid = true;
    Object.entries(values).forEach(([key, value]) => {
      const error = validateField(key as keyof typeof initialFormState, value);
      if (error) valid = false;
    });
    if (valid) {
      onContinue();
    }
  };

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
        <TextField
          label='Department'
          select
          fullWidth
          value={values.department}
          onChange={handleChange('department')}
          error={!!errors.department}
          helperText={errors.department}
          sx={fieldStyle}
          disabled={mode === 'view'}
        >
          <MenuItem value=''>Select Department</MenuItem>
          {departmentOptions.map(opt => (
            <MenuItem key={opt} value={opt}>
              {opt}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label='Designation'
          select
          fullWidth
          value={values.designation}
          onChange={handleChange('designation')}
          error={!!errors.designation}
          helperText={errors.designation}
          sx={fieldStyle}
          disabled={mode === 'view'}
        >
          <MenuItem value=''>Select Designation</MenuItem>
          {designationOptions.map(opt => (
            <MenuItem key={opt} value={opt}>
              {opt}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label='Role'
          select
          fullWidth
          value={values.role}
          onChange={handleChange('role')}
          error={!!errors.role}
          helperText={errors.role}
          sx={fieldStyle}
          disabled={mode === 'view'}
        >
          <MenuItem value=''>Select Role</MenuItem>
          {roleOptions.map(opt => (
            <MenuItem key={opt} value={opt}>
              {opt}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label='Work Mail ID'
          fullWidth
          value={values.workMail}
          onChange={handleChange('workMail')}
          error={!!errors.workMail}
          helperText={errors.workMail}
          sx={fieldStyle}
          placeholder='Enter work email'
          disabled={mode === 'view'}
        />
        <TextField
          label='Work Location'
          fullWidth
          value={values.workLocation}
          onChange={handleChange('workLocation')}
          error={!!errors.workLocation}
          helperText={errors.workLocation}
          sx={fieldStyle}
          placeholder='Enter work location'
          disabled={mode === 'view'}
        />
        <TextField
          label='Shift'
          select
          fullWidth
          value={values.shift}
          onChange={handleChange('shift')}
          error={!!errors.shift}
          helperText={errors.shift}
          sx={fieldStyle}
          disabled={mode === 'view'}
        >
          <MenuItem value=''>Select Shift</MenuItem>
          {shiftOptions.map(opt => (
            <MenuItem key={opt} value={opt}>
              {opt}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label='Joining Date'
          type='date'
          fullWidth
          value={values.joiningDate}
          onChange={handleChange('joiningDate')}
          error={!!errors.joiningDate}
          helperText={errors.joiningDate}
          sx={fieldStyle}
          InputLabelProps={{ shrink: true }}
          disabled={mode === 'view'}
        />
        <TextField
          label='Work Type'
          select
          fullWidth
          value={values.workType}
          onChange={handleChange('workType')}
          error={!!errors.workType}
          helperText={errors.workType}
          sx={fieldStyle}
          disabled={mode === 'view'}
        >
          <MenuItem value=''>Select Work Type</MenuItem>
          {workTypeOptions.map(opt => (
            <MenuItem key={opt} value={opt}>
              {opt}
            </MenuItem>
          ))}
        </TextField>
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
            backgroundColor: '#dfdfdfff',
            color: '#000',
            '&:hover': { backgroundColor: '#cfcfcfff', borderColor: '#aaa' },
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
};

/* =================== STYLES =================== */
const fieldStyle = {
  borderRadius: 1,
  '& .MuiInputBase-root': {
    backgroundColor: '#f5f5f5',
    height: 44,
    paddingX: 1.2,
    fontSize: '0.85rem',
    boxShadow: 'none',
  },
  '& .MuiInputBase-root.Mui-focused': {
    boxShadow: 'none',
    backgroundColor: '#f5f5f5',
  },
  '& .MuiInputBase-root.Mui-error': {
    boxShadow: 'none',
    backgroundColor: '#f5f5f5',
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: '#e0e0e0',
  },
  '& .Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#1e1a55',
  },
  '& .Mui-error .MuiOutlinedInput-notchedOutline': {
    borderColor: '#d32f2f',
  },
  '& .MuiInputLabel-root': {
    fontSize: '0.85rem',
    fontWeight: 400,
    color: '#7c7c7cff',
  },
  '& .MuiFormHelperText-root': {
    backgroundColor: 'unset',
    boxShadow: 'none',
    marginTop: '4px',
    fontSize: '0.75rem',
    color: '#d32f2f',
    padding: 0,
  },
};

export default WorkInfoForm;
