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

import { useGenderStore } from '../../../store/useGenderStore';
import { employeeSchema } from '../../Schema/employeeFormSchema';
import { initialPersonalInfo } from '../../Schema/employeeInitialStates';
import AvatarUploader from '../Components/AvatarUpload';

// Type for form props
type PersonalInfoFormProps = {
  values: typeof initialPersonalInfo;
  onChange: (data: typeof initialPersonalInfo) => void;
  onContinue: () => void;
  onCancel?: () => void;
  mode?: 'create' | 'edit' | 'view';
};

// Component
const PersonalInfoForm: React.FC<PersonalInfoFormProps> = React.memo(
  ({ values, onChange, onContinue, onCancel, mode = 'create' }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [errors, setErrors] = useState<
      Partial<Record<keyof typeof initialPersonalInfo, string>>
    >({});

    // Define field order for sequential unlocking (only in create mode)
    const fieldOrder: (keyof typeof initialPersonalInfo)[] = [
      'employeeId',
      'name',
      'gender',
      'dob',
      'nationality',
      'bloodGroup',
      'maritalStatus',
      'religion',
      'email',
      'mobile',
      'emergency',
      'permanentAddress',
      'currentAddress',
      'pincode',
      'bankName',
      'branchName',
      'accountNo',
      'ifsc',
    ];

    // Track which field the user is currently focused on
    const focusedFieldRef = useRef<keyof typeof initialPersonalInfo | null>(
      null
    );

    // Track the last unlocked field index - use ref to avoid dependency on values
    const getLastUnlockedFieldIndex = useCallback(() => {
      if (mode !== 'create') return fieldOrder.length; // All fields unlocked in edit/view mode

      // Use ref to get latest values without creating dependency
      const currentValues = valuesRef.current;

      // Find the last field that has a COMPLETE value (not just started typing)
      // A field is considered complete if it has a value AND the user has moved to the next field
      let lastIndex = -1;
      for (let i = 0; i < fieldOrder.length; i++) {
        const field = fieldOrder[i];
        const value = currentValues[field];
        const hasValue = value && value.toString().trim() !== '';

        if (hasValue) {
          // If this field has a value and user has moved past it (not currently focused), it's complete
          const isCurrentlyFocused = focusedFieldRef.current === field;
          if (!isCurrentlyFocused) {
            lastIndex = i;
          } else {
            // User is still typing in this field, so unlock the next one
            lastIndex = i;
            break;
          }
        } else {
          break; // Stop at first empty field
        }
      }

      // Return the next field index (so user can fill it)
      return lastIndex + 1;
    }, [mode]); // Only depend on mode, use ref for values

    // Check if a field should be disabled - memoize to prevent infinite loops
    const isFieldDisabled = useCallback(
      (field: keyof typeof initialPersonalInfo) => {
        if (mode === 'view') return true; // Always disabled in view mode
        if (mode === 'edit') return false; // All fields enabled in edit mode

        // In create mode, disable fields that haven't been unlocked yet
        const fieldIndex = fieldOrder.indexOf(field);
        const lastUnlockedIndex = getLastUnlockedFieldIndex();

        // Never disable the currently focused field
        if (focusedFieldRef.current === field) {
          return false;
        }

        return fieldIndex > lastUnlockedIndex;
      },
      [mode, getLastUnlockedFieldIndex]
    );

    // Use memoized version that doesn't cause re-renders
    const getFieldDisabled = useCallback(
      (field: keyof typeof initialPersonalInfo) => {
        return isFieldDisabled(field);
      },
      [isFieldDisabled]
    );

    const { genders, fetchGenders, isLoading } = useGenderStore();

    // Use refs to store latest values and callbacks to avoid dependencies in callbacks
    const valuesRef = useRef(values);
    const onChangeRef = useRef(onChange);

    // CRITICAL: Update refs synchronously on every render to prevent stale values
    // This ensures valuesRef.current is always up-to-date when used in callbacks
    // This prevents infinite loops caused by reading stale ref values
    valuesRef.current = values;
    onChangeRef.current = onChange;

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
    // CRITICAL: Update these synchronously on every render to prevent stale values
    onChangeRef.current = onChange;
    validateFieldRef.current = validateField;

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

    // Handlers for focus events to track which field is active
    const handleFieldFocus = useCallback(
      (field: keyof typeof initialPersonalInfo) => {
        focusedFieldRef.current = field;
      },
      []
    );

    const handleFieldBlur = useCallback(
      (field: keyof typeof initialPersonalInfo) => {
        // Only clear focus if moving to a different field
        // This allows the field to stay "unlocked" after user finishes typing
        setTimeout(() => {
          if (focusedFieldRef.current === field) {
            focusedFieldRef.current = null;
          }
        }, 100);
      },
      []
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
      const handlers: Record<
        string,
        (e: React.ChangeEvent<HTMLInputElement>) => void
      > = {};
      // Include all possible fields from initialPersonalInfo
      const fields: (keyof typeof initialPersonalInfo)[] = [
        'employeeId',
        'name',
        'email',
        'mobile',
        'emergency',
        'dob',
        'nationality',
        'bloodGroup',
        'maritalStatus',
        'religion',
        'permanentAddress',
        'currentAddress',
        'pincode',
        'bankName',
        'branchName',
        'accountNo',
        'ifsc',
      ];
      fields.forEach(field => {
        handlers[field] = (e: React.ChangeEvent<HTMLInputElement>) => {
          const value = e.target.value;
          const currentValues = valuesRef.current;
          const currentOnChange = onChangeRef.current;
          const currentValidateField = validateFieldRef.current;

          // Only update if value actually changed (strict comparison)
          const currentValue = currentValues[field];
          if (
            currentValue === value ||
            String(currentValue) === String(value)
          ) {
            return;
          }

          // Use refs to get latest callbacks without depending on them
          if (currentOnChange && currentValidateField) {
            const newValues = { ...currentValues, [field]: value };
            // Only call onChange if values actually changed
            const hasChanged =
              JSON.stringify(currentValues) !== JSON.stringify(newValues);
            if (hasChanged) {
              currentOnChange(newValues);
              currentValidateField(field, value);
            }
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
      const rawValue = values[field];
      // Convert to string, but preserve the original value for empty check
      const fieldValue =
        rawValue != null && rawValue !== '' ? String(rawValue) : '';

      // Check if field is currently focused FIRST - this prevents it from being disabled while typing
      // This check happens on every render to ensure the field stays enabled while user is typing
      const isCurrentlyFocused = focusedFieldRef.current === field;
      const fieldDisabled = isCurrentlyFocused
        ? false
        : getFieldDisabled(field);

      // In view mode, show '—' for empty values (like WorkInfoForm)
      // Only show '—' if the value is truly empty (null, undefined, or empty string)
      // Check rawValue first to avoid issues with string conversion
      const isEmpty =
        !rawValue ||
        rawValue === '' ||
        (typeof rawValue === 'string' && rawValue.trim() === '');
      const displayValue = mode === 'view' && isEmpty ? '—' : fieldValue;

      return (
        <TextField
          key={`${field}-${mode}`}
          label={label}
          fullWidth
          type={type}
          value={displayValue}
          onChange={handler}
          onFocus={() => {
            // Set focus immediately and synchronously
            focusedFieldRef.current = field;
            handleFieldFocus(field);
          }}
          onBlur={() => handleFieldBlur(field)}
          error={!!errors[field]}
          helperText={errors[field]}
          sx={fieldStyle}
          disabled={fieldDisabled}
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
      const fieldDisabled = getFieldDisabled(field);

      // Create a wrapper handler for Select component
      const selectHandler = (e: any) => {
        // Convert Select event to the format expected by fieldHandlers
        const syntheticEvent = {
          target: {
            value: e.target.value,
            name: field,
          },
        } as React.ChangeEvent<HTMLInputElement>;
        handler(syntheticEvent);
        // After selection, clear focus to allow field to be "completed"
        setTimeout(() => {
          if (focusedFieldRef.current === field) {
            focusedFieldRef.current = null;
          }
        }, 100);
      };

      // Get the actual value from the form
      const rawValue = values[field];
      const hasValue = rawValue != null && rawValue !== '';

      // In view mode, if value exists, use it; otherwise show empty string (not '—' for selects)
      // Select components can't have '—' as a value since it's not in the options
      // We'll handle empty state display differently for selects
      const selectValue = hasValue ? String(rawValue) : '';

      return (
        <FormControl
          key={field}
          fullWidth
          sx={fieldStyle}
          disabled={fieldDisabled}
        >
          <InputLabel>{label}</InputLabel>
          <Select
            value={selectValue}
            label={label}
            onChange={selectHandler}
            onOpen={() => handleFieldFocus(field)}
            onClose={() => handleFieldBlur(field)}
            disabled={fieldDisabled}
            displayEmpty
            renderValue={selected => {
              if (!selected || selected === '') {
                // Only show dash in view mode, show empty in create/edit mode
                return mode === 'view' ? (
                  <span style={{ color: '#999' }}>—</span>
                ) : (
                  ''
                );
              }
              return selected;
            }}
            sx={{
              height: 44,
              '& .MuiSelect-select': {
                display: 'flex',
                alignItems: 'center',
                padding: '0 12px',
              },
            }}
          >
            <MenuItem value=''>
              {mode === 'view' ? <span style={{ color: '#999' }}>—</span> : ''}
            </MenuItem>
            {options.map(opt => (
              <MenuItem key={opt} value={opt}>
                {opt}
              </MenuItem>
            ))}
          </Select>
          {errors[field] && (
            <Typography
              variant='caption'
              color='error'
              sx={{ mt: 0.5, ml: 1.75 }}
            >
              {errors[field]}
            </Typography>
          )}
        </FormControl>
      );
    };

    const renderGenderField = () => {
      const fieldDisabled = getFieldDisabled('gender');

      if (mode === 'view') {
        // In view mode, backend response provides the display name; show as read-only text
        // Show '—' for empty values (like WorkInfoForm)
        const displayValue = values.gender || '—';
        return (
          <TextField
            label='Gender'
            fullWidth
            value={displayValue}
            disabled
            sx={fieldStyle}
          />
        );
      }
      return (
        <FormControl fullWidth sx={fieldStyle} disabled={fieldDisabled}>
          <InputLabel id='gender-label'>Gender</InputLabel>
          <Select
            labelId='gender-label'
            value={values.gender || ''}
            label='Gender'
            onChange={e => {
              handleGenderChange(e);
              // After selection, clear focus to allow field to be "completed"
              setTimeout(() => {
                if (focusedFieldRef.current === 'gender') {
                  focusedFieldRef.current = null;
                }
              }, 100);
            }}
            onOpen={() => {
              handleGenderOpen();
              handleFieldFocus('gender');
            }}
            onClose={() => handleFieldBlur('gender')}
            disabled={fieldDisabled}
            sx={{
              height: 44,
              '& .MuiSelect-select': {
                display: 'flex',
                alignItems: 'center',
                padding: '0 12px',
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
            <Typography
              variant='caption'
              color='error'
              sx={{ mt: 0.5, ml: 1.75 }}
            >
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
        <Box sx={{ mt: 4 }}>
          <Typography variant='h6' fontWeight={700} mb={2}>
            Personal Information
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
            {renderTextField('employeeId', 'Employee ID')}
            {renderTextField('name', 'Full Name')}
            {renderGenderField()}
            {renderTextField('dob', 'Date of Birth', 'date')}
            {renderSelectField('nationality', 'Nationality', [
              'Indian',
              'Other',
            ])}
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
          </Box>
        </Box>

        {/* Contact Info */}
        <Box sx={{ mt: 4 }}>
          <Typography variant='h6' fontWeight={700} mb={2}>
            Contact Information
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
            {renderTextField('email', 'Email')}
            {renderTextField('mobile', 'Mobile Number', 'tel')}
            {renderTextField('emergency', 'Emergency Contact', 'tel')}
            {renderTextField('permanentAddress', 'Permanent Address')}
            {renderTextField('currentAddress', 'Current Address')}
            {renderTextField('pincode', 'Pincode', 'tel')}
          </Box>
        </Box>

        {/* Bank Details */}
        <Box sx={{ mt: 4 }}>
          <Typography variant='h6' fontWeight={700} mb={2}>
            Bank Details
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
            {renderTextField('bankName', 'Bank Name')}
            {renderTextField('branchName', 'Branch Name')}
            {renderTextField('accountNo', 'Account No', 'tel')}
            {renderTextField('ifsc', 'IFSC Code')}
          </Box>
        </Box>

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
                  '&:hover': {
                    backgroundColor: '#cfcfcf',
                    borderColor: '#aaa',
                  },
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
  }
);

PersonalInfoForm.displayName = 'PersonalInfoForm';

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
// Match the exact styling from WorkInfoForm for consistency
const fieldStyle = {
  '& .MuiInputBase-root': {
    height: 44,
    backgroundColor: '#f5f5f5',
    fontSize: '0.85rem',
    borderRadius: 1,
  },
  '& .MuiInputLabel-root': {
    fontSize: '0.85rem',
    color: '#7c7c7cff',
  },
  '& .MuiFormHelperText-root': {
    fontSize: '0.75rem',
    marginTop: '4px',
    color: '#d32f2f',
  },
  '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e0e0e0' },
  '& .Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#1e1a55' },
};
