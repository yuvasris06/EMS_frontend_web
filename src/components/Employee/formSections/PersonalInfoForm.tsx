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

import { employeeSchema } from '../../Schema/employeeFormSchema';
import { initialPersonalInfo } from '../../Schema/employeeInitialStates';
import AvatarUploader from '../Components/AvatarUpload';

// ✅ Extract type from schema
type PersonalInfoData = z.infer<typeof employeeSchema>['personal'];

interface PersonalInfoFormProps {
  values: PersonalInfoData;
  onChange: (data: PersonalInfoData) => void;
  onContinue: () => void;
  onCancel?: () => void;
  mode?: 'create' | 'edit' | 'view';
}

const PersonalInfoForm: React.FC<PersonalInfoFormProps> = ({
  values,
  onChange,
  onContinue,
  onCancel,
  mode = 'create',
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [errors, setErrors] = useState<
    Partial<Record<keyof PersonalInfoData, string>>
  >({});

  // ✅ Schema for validation
  const personalSchema = employeeSchema.shape.personal;

  // ✅ Field validation
  const validateField = (field: keyof PersonalInfoData, value: string) => {
    const result = personalSchema.safeParse({ ...values, [field]: value });

    if (!result.success) {
      const err = result.error.issues.find(
        (e: ZodIssue) => e.path[0] === field
      );
      setErrors(prev => ({ ...prev, [field]: err?.message || '' }));
    } else {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // ✅ Handle change
  const handleChange =
    (field: keyof PersonalInfoData) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      onChange({ ...values, [field]: value });
      validateField(field, value);
    };

  // ✅ Continue button click
  const handleContinueClick = () => {
    const result = personalSchema.safeParse(values);

    if (result.success) {
      setErrors({});
      onContinue();
    } else {
      const fieldErrors: Partial<Record<keyof PersonalInfoData, string>> = {};
      result.error.issues.forEach((err: ZodIssue) => {
        const key = err.path[0] as keyof PersonalInfoData;
        fieldErrors[key] = err.message;
      });
      setErrors(fieldErrors);
    }
  };

  // ✅ Cancel click
  const handleCancelClick = () => {
    if (onCancel) onCancel();
    else {
      onChange(initialPersonalInfo);
      setErrors({});
    }
  };

  const isFormValid = personalSchema.safeParse(values).success;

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
        '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      {/* ================= PROFILE IMAGE ================= */}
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
          {renderTextField('dob', 'Date of Birth', 'date')}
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
          {renderTextField('mobile', 'Mobile Number', 'tel')}
          {renderTextField('emergency', 'Emergency Contact', 'tel')}
          {renderTextField('permanentAddress', 'Permanent Address')}
          {renderTextField('currentAddress', 'Current Address')}
          {renderTextField('pincode', 'Pincode', 'tel')}
        </ResponsiveGrid>
      </Section>

      {/* ================= BANK DETAILS ================= */}
      <Section title='Bank Details'>
        <ResponsiveGrid>
          {renderTextField('bankName', 'Bank Name')}
          {renderTextField('branchName', 'Branch Name')}
          {renderTextField('accountNo', 'Account No', 'tel')}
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
              backgroundColor: '#dfdfdf',
              color: '#000',
              '&:hover': { backgroundColor: '#cfcfcf', borderColor: '#aaa' },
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

  // ---------- Input Helpers ----------
  function renderTextField(
    field: keyof PersonalInfoData,
    label: string,
    type: string = 'text'
  ) {
    return (
      <TextField
        label={label}
        placeholder={`Enter ${label}`}
        fullWidth
        type={type}
        value={values[field] || ''}
        onChange={handleChange(field)}
        error={!!errors[field]}
        helperText={errors[field]}
        sx={fieldStyle}
        disabled={mode === 'view'}
        inputProps={
          type === 'tel'
            ? { inputMode: 'numeric', pattern: '\\d*', maxLength: 10 }
            : undefined
        }
        InputLabelProps={type === 'date' ? { shrink: true } : undefined}
      />
    );
  }

  function renderSelectField(
    field: keyof PersonalInfoData,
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

/* ---------- Reusable Layout ---------- */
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

export default PersonalInfoForm;
