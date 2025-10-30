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

import AvatarUploader from '../Components/AvatarUpload';

const initialFormState = {
  employeeId: '',
  fullName: '',
  gender: '',
  dob: '',
  nationality: '',
  bloodGroup: '',
  maritalStatus: '',
  religion: '',
  mobile: '',
  emergency: '',
  permanentAddress: '',
  currentAddress: '',
  pincode: '',
  bankName: '',
  branchName: '',
  accountNo: '',
  ifsc: '',
};

interface PersonalInfoFormProps {
  values: typeof initialFormState;
  onChange: (data: typeof initialFormState) => void;
  onContinue: () => void;
  mode?: 'create' | 'edit' | 'view';
}

const PersonalInfoForm: React.FC<PersonalInfoFormProps> = ({
  values,
  onChange,
  onContinue,
  mode = 'create',
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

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
    } else {
      switch (field) {
        case 'employeeId':
          if (trimmed.length < 3)
            error = 'Employee ID must be at least 3 characters';
          break;
        case 'mobile':
        case 'emergency':
          if (!/^\d{10}$/.test(trimmed))
            error = 'Must be a valid 10-digit number';
          break;
        case 'pincode':
          if (!/^\d{6}$/.test(trimmed))
            error = 'Must be a valid 6-digit pincode';
          break;
        case 'accountNo':
          if (!/^\d{6,}$/.test(trimmed))
            error = 'Account number must be at least 6 digits';
          break;
        case 'ifsc':
          if (!/^[A-Za-z]{4}\d{7}$/.test(trimmed))
            error = 'Invalid IFSC format';
          break;
        default:
          break;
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

  const handleCancelClick = () => {
    onChange(initialFormState);
    setErrors(
      Object.keys(initialFormState).reduce(
        (acc, key) => {
          acc[key as keyof typeof initialFormState] = '';
          return acc;
        },
        {} as Record<keyof typeof initialFormState, string>
      )
    );
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        maxWidth: 1200,
        margin: '0 auto',
        paddingBottom: 2,
        overflowY: 'auto',
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': {
          display: 'none',
        },
      }}
    >
      {/* ================= TOP SECTION ================= */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 3,
          mb: 4,
          flexWrap: isMobile ? 'wrap' : 'nowrap',
        }}
      >
        <Box sx={{ width: 120, height: 120 }}>
          <AvatarUploader />
        </Box>
      </Box>

      {/* ================= PERSONAL INFO ================= */}
      <Section title='Personal Information'>
        <ResponsiveGrid>
          {renderTextField('employeeId', 'Employee ID')}
          {renderTextField('fullName', 'Full Name')}
          {renderSelectField('gender', 'Gender', ['Male', 'Female'])}
          <TextField
            label='Date of Birth'
            type='date'
            fullWidth
            value={values.dob}
            onChange={handleChange('dob')}
            error={!!errors.dob}
            helperText={errors.dob}
            sx={{
              ...fieldStyle,
              '& input': {
                fontSize: '0.85rem',
                color: '#7c7c7cff',
                cursor: 'pointer',
              },
            }}
            InputLabelProps={{ shrink: true }}
            disabled={mode === 'view'}
          />
          {renderSelectField('nationality', 'Nationality', ['Indian', 'Other'])}
          {renderSelectField('bloodGroup', 'Blood Group', [
            'O+',
            'A+',
            'B+',
            'AB+',
            'O-',
          ])}
          {renderSelectField('maritalStatus', 'Marital Status', [
            'Single',
            'Married',
          ])}
          {renderTextField('religion', 'Religion')}
        </ResponsiveGrid>
      </Section>

      {/* ================= CONTACT INFO ================= */}
      <Section title='Contact Information'>
        <ResponsiveGrid>
          {renderTextField('mobile', 'Mobile Number')}
          {renderTextField('emergency', 'Emergency Contact')}
          {renderTextField('permanentAddress', 'Permanent Address')}
          {renderTextField('currentAddress', 'Current Address')}
          {renderTextField('pincode', 'Pincode')}
        </ResponsiveGrid>
      </Section>

      {/* ================= BANK DETAILS ================= */}
      <Section title='Bank Details'>
        <ResponsiveGrid>
          {renderTextField('bankName', 'Bank Name')}
          {renderTextField('branchName', 'Branch Name')}
          {renderTextField('accountNo', 'Account No')}
          {renderTextField('ifsc', 'IFSC Code')}
        </ResponsiveGrid>
      </Section>

      {/* ================= ACTION BUTTONS ================= */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 2,
          mt: 5,
          flexWrap: isMobile ? 'wrap' : 'nowrap',
        }}
      >
        {mode !== 'view' && (
          <Button
            variant='outlined'
            onClick={handleCancelClick}
            sx={{
              minWidth: 120,
              textTransform: 'none',
              borderColor: '#bbb',
              backgroundColor: '#dfdfdfff',
              color: '#000',
              '&:hover': { backgroundColor: '#cfcfcfff', borderColor: '#aaa' },
            }}
          >
            Cancel
          </Button>
        )}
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

  function renderTextField(
    field: keyof typeof initialFormState,
    label: string
  ) {
    return (
      <TextField
        label={label}
        placeholder={`Enter ${label}`}
        fullWidth
        value={values[field]}
        onChange={handleChange(field)}
        error={!!errors[field]}
        helperText={errors[field]}
        sx={fieldStyle}
        disabled={mode === 'view'}
      />
    );
  }

  function renderSelectField(
    field: keyof typeof initialFormState,
    label: string,
    options: string[]
  ) {
    return (
      <TextField
        label={label}
        select
        fullWidth
        value={values[field]}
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

/* =================== REUSABLE COMPONENTS =================== */

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <Box sx={{ mt: 4 }}>
    <Typography variant='subtitle1' fontWeight={700} mb={2}>
      {title}
    </Typography>
    {children}
  </Box>
);

const ResponsiveGrid = ({ children }: { children: React.ReactNode }) => (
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
    {children}
  </Box>
);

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

export default PersonalInfoForm;
