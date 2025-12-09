import React, {
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  useTheme,
  useMediaQuery,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  SelectChangeEvent,
} from '@mui/material';
import { z, ZodIssue } from 'zod';
import { employeeSchema } from '../../Schema/employeeFormSchema';
import { initialPersonalInfo } from '../../Schema/employeeInitialStates';
import AvatarUploader from '../Components/AvatarUpload';
import { useGenderStore } from '../../../store/useGenderStore';

// Type for form props
type PersonalInfoFormProps = {
  values: typeof initialPersonalInfo;
  onChange: (data: typeof initialPersonalInfo) => void;
  onContinue: () => void;
  onCancel?: () => void;
  mode?: 'create' | 'edit' | 'view';
};

// Component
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
    Partial<Record<keyof typeof initialPersonalInfo, string>>
  >({});

  // Debug: Log values when they change
  useEffect(() => {
    console.log('📋 PersonalInfoForm received values:', { mode, values });
  }, [values, mode]);

  const { genders, fetchGenders, isLoading } = useGenderStore();

  // Use refs to store latest values and callbacks to avoid dependencies in callbacks
  const valuesRef = useRef(values);
  const onChangeRef = useRef(onChange);
  
  // Update refs when props change
  useEffect(() => {
    valuesRef.current = values;
    onChangeRef.current = onChange;
    console.log('📋 PersonalInfoForm values updated:', { mode, values });
  }, [values, onChange, mode]);

  // ---------- Field Validation ----------
  const personalSchema = employeeSchema.shape.personal;

  const validateField = useCallback(
    (field: keyof typeof initialPersonalInfo, value: string) => {
      const currentValues = valuesRef.current;
      const result = personalSchema.safeParse({
        ...currentValues,
        [field]: value,
      });
      if (!result.success) {
        const err = result.error.issues.find(
          (e: ZodIssue) => e.path[0] === field
        );
        setErrors(prev => ({ ...prev, [field]: err?.message || '' }));
      } else {
        setErrors(prev => ({ ...prev, [field]: '' }));
      }
    },
    []
  );

  const validateFieldRef = useRef(validateField);
  
  // Initialize refs immediately (synchronously) to avoid conditional updates
  onChangeRef.current = onChange;
  validateFieldRef.current = validateField;
  
  // Update refs when values or callbacks change
  useEffect(() => {
    valuesRef.current = values;
    onChangeRef.current = onChange;
    validateFieldRef.current = validateField;
  }, [values, onChange, validateField]);

  // ---------- Handlers ----------
  const handleGenderChange = useCallback(
    (e: SelectChangeEvent<string>) => {
      const value = e.target.value;
      const currentValues = valuesRef.current;
      const currentOnChange = onChangeRef.current;
      const currentValidateField = validateFieldRef.current;
      
      // Only update if value actually changed
      if (currentValues.gender === value) {
        return;
      }
      
      if (currentOnChange && currentValidateField) {
        currentOnChange({ ...currentValues, gender: value });
        currentValidateField('gender', value);
      }
    },
    [] // Empty deps - use refs instead
  );

  const handleGenderOpen = async () => {
    if (!isLoading && genders.length === 0) {
      await fetchGenders();
    }
  };

  // Do not auto-fetch genders in view mode; we display the name from response

  const handleAvatarUpload = useCallback(
    (url: string) => {
      const currentValues = valuesRef.current;
      const currentOnChange = onChangeRef.current;
      
      // Only update if value actually changed
      if (currentValues.profilePic === url) {
        return;
      }
      
      if (currentOnChange) {
        currentOnChange({ ...currentValues, profilePic: url });
      }
    },
    [] // Empty deps - use refs instead
  );

  const handleCancelClick = () => {
    if (onCancel) onCancel();
    else {
      onChange(initialPersonalInfo);
      setErrors({});
    }
  };

  const handleContinueClick = () => {
    const result = personalSchema.safeParse(values);
    if (result.success) {
      setErrors({});
      onContinue();
    } else {
      const fieldErrors: Partial<
        Record<keyof typeof initialPersonalInfo, string>
      > = {};
      result.error.issues.forEach(err => {
        const key = err.path[0] as keyof typeof initialPersonalInfo;
        fieldErrors[key] = err.message;
      });
      setErrors(fieldErrors);
    }
  };

  const isFormValid = personalSchema.safeParse(values).success;

  // Create stable field-specific handlers that never change
  // Using refs ensures handlers are stable even if onChange/validateField change
  const fieldHandlers = useMemo(() => {
    const handlers: Record<string, (e: React.ChangeEvent<HTMLInputElement>) => void> = {};
    // Include all possible fields from initialPersonalInfo
    const fields: (keyof typeof initialPersonalInfo)[] = [
      'employeeId', 'name', 'email', 'mobile', 'emergency', 'dob', 'nationality', 
      'bloodGroup', 'maritalStatus', 'religion', 'permanentAddress', 
      'currentAddress', 'pincode', 'bankName', 'branchName', 'accountNo', 'ifsc'
    ];
    fields.forEach(field => {
      handlers[field] = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        const currentValues = valuesRef.current;
        const currentOnChange = onChangeRef.current;
        const currentValidateField = validateFieldRef.current;
        
        // Only update if value actually changed
        if (currentValues[field] === value) {
          return;
        }
        
        // Use refs to get latest callbacks without depending on them
        if (currentOnChange && currentValidateField) {
          const newValues = { ...currentValues, [field]: value };
          currentOnChange(newValues);
          currentValidateField(field, value);
        }
      };
    });
    return handlers;
    // Empty deps - handlers are created once and never change
    // They use refs to access latest callbacks
  }, []);

  // ---------- Render helpers ----------
  // Render function - handlers are stable, so onChange won't cause re-renders
  const renderTextField = (
    field: keyof typeof initialPersonalInfo,
    label: string,
    type: string = 'text'
  ) => {
    const handler = fieldHandlers[field];
    const fieldValue = values[field] || '';
    // Debug log for specific fields - log every render to see if values are updating
    if (field === 'name' || field === 'employeeId' || field === 'mobile') {
      console.log(`🔍 renderTextField ${field}:`, { 
        fieldValue, 
        hasValue: !!fieldValue,
        type: typeof fieldValue,
        valuesObject: values,
        mode
      });
    }
    return (
      <TextField
        key={`${field}-${fieldValue || 'empty'}-${mode}`}
        label={label}
        placeholder={`Enter ${label}`}
        fullWidth
        type={type}
        value={String(fieldValue)}
        onChange={handler}
        error={!!errors[field]}
        helperText={errors[field]}
        sx={fieldStyle}
        disabled={mode === 'view'}
        InputLabelProps={type === 'date' ? { shrink: true } : undefined}
      />
    );
  };

  // Render function - handlers are stable, so onChange won't cause re-renders
  const renderSelectField = (
    field: keyof typeof initialPersonalInfo,
    label: string,
    options: string[]
  ) => {
    const handler = fieldHandlers[field];
    return (
      <TextField
        key={field}
        label={label}
        select
        fullWidth
        value={values[field] || ''}
        onChange={handler}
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
  };

  const renderGenderField = () => {
    if (mode === 'view') {
      // In view mode, backend response provides the display name; show as read-only text
      return (
        <TextField
          label='Gender'
          fullWidth
          value={values.gender || ''}
          disabled
          sx={fieldStyle}
        />
      );
    }
    return (
      <FormControl fullWidth sx={fieldStyle}>
        <InputLabel id='gender-label' sx={{ fontSize: '0.85rem', top: '-2px' }}>
          Gender
        </InputLabel>
        <Select
          labelId='gender-label'
          value={values.gender || ''}
          onChange={handleGenderChange}
          onOpen={handleGenderOpen}
          disabled={false}
          sx={{
            height: 44,
            fontSize: '0.85rem',
            '& .MuiSelect-select': {
              display: 'flex',
              alignItems: 'center',
              paddingX: 1.2,
            },
            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e0e0e0' },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: '#1e1a55',
            },
          }}
        >
          <MenuItem value=''>Select Gender</MenuItem>
          {isLoading ? (
            <MenuItem disabled>
              <CircularProgress size={16} sx={{ mr: 1 }} /> Loading...
            </MenuItem>
          ) : (
            genders.map(g => (
              <MenuItem key={g.id} value={String(g.id)}>
                {g.name}
              </MenuItem>
            ))
          )}
        </Select>
        {errors.gender && (
          <Typography variant='caption' color='error' sx={{ mt: 0.5 }}>
            {errors.gender}
          </Typography>
        )}
      </FormControl>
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
      }}
    >
      {/* Profile Avatar */}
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
          <AvatarUploader
            onUpload={handleAvatarUpload}
            initialUrl={values.profilePic}
          />
        </Box>
      </Box>

      {/* Personal Info Section */}
      <Section title='Personal Information'>
        <ResponsiveGrid>
          {renderTextField('employeeId', 'Employee ID')}
          {renderTextField('name', 'Full Name')}
          {renderGenderField()}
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

      {/* Contact Info */}
      <Section title='Contact Information'>
        <ResponsiveGrid>
          {renderTextField('email', 'Email')}
          {renderTextField('mobile', 'Mobile Number', 'tel')}
          {renderTextField('emergency', 'Emergency Contact', 'tel')}
          {renderTextField('permanentAddress', 'Permanent Address')}
          {renderTextField('currentAddress', 'Current Address')}
          {renderTextField('pincode', 'Pincode', 'tel')}
        </ResponsiveGrid>
      </Section>

      {/* Bank Details */}
      <Section title='Bank Details'>
        <ResponsiveGrid>
          {renderTextField('bankName', 'Bank Name')}
          {renderTextField('branchName', 'Branch Name')}
          {renderTextField('accountNo', 'Account No', 'tel')}
          {renderTextField('ifsc', 'IFSC Code')}
        </ResponsiveGrid>
      </Section>

      {/* Action Buttons */}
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
          <>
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
              {mode === 'edit' ? 'Save' : 'Continue'}
            </Button>
          </>
        )}
      </Box>
    </Box>
  );
};

export default PersonalInfoForm;

// ---------- Helper Components ----------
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

// ---------- Field Styles ----------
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
