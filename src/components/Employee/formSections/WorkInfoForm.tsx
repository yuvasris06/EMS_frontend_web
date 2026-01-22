import {
  Box,
  TextField,
  MenuItem,
  Button,
  Typography,
  useTheme,
  useMediaQuery,
  FormControl,
  InputLabel,
  Select,
} from '@mui/material';
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { z, ZodIssue } from 'zod';

// STORES
import { useRoleStore } from '../../../store/useRoleStore';
import { useShiftStore } from '../../../store/useShiftStore';
import { useWorkspaceMasterStore } from '../../../store/useWorkspaceMasterStore';
import { workInfoSchema } from '../../Schema/employeeFormSchema';
import { WorkInfoData } from '../../Schema/employeeInitialStates';

interface WorkInfoFormProps {
  values: WorkInfoData;
  onChange: (data: WorkInfoData) => void;
  onBack: () => void;
  onContinue: () => void;
  mode?: 'create' | 'edit' | 'view';
}

const WorkInfoFormComponent: React.FC<WorkInfoFormProps> = ({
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

  // STORES
  const { shifts, fetchShifts, isLoading: loadingShifts } = useShiftStore();
  const { roles, fetchRoles, isLoading: loadingRoles } = useRoleStore();
  const {
    departments,
    designations,
    masterDepartments,
    masterDesignations,
    isLoadingDepartments: loadingDepartments,
    isLoadingDesignations: loadingDesignations,
    fetchWorkspaceDepartments,
    fetchWorkspaceDesignations,
    fetchMasterDepartments,
    fetchMasterDesignations,
    getAllDepartments,
    getAllDesignations,
  } = useWorkspaceMasterStore();

  // Memoize merged options to prevent unnecessary recalculations
  // Include both workspace and master data in dependencies
  const allDepartments = React.useMemo(
    () => getAllDepartments(),
    [departments.length, masterDepartments.length, getAllDepartments]
  );
  const allDesignations = React.useMemo(
    () => getAllDesignations(),
    [designations.length, masterDesignations.length, getAllDesignations]
  );

  // Use ref to store latest values to avoid dependency on values in callbacks
  const valuesRef = useRef(values);
  useEffect(() => {
    valuesRef.current = values;
  }, [values]);

  // Refs to track fetch attempts and prevent infinite loops
  const fetchAttemptsRef = useRef({ department: false, designation: false });
  const lastDepartmentValueRef = useRef<string>('');
  const lastDesignationValueRef = useRef<string>('');
  const lastAllDepartmentsLengthRef = useRef<number>(0);
  const lastAllDesignationsLengthRef = useRef<number>(0);

  // Fetch departments and designations on mount, especially in view mode
  // This ensures the dropdowns have options to match against the values
  useEffect(() => {
    if (mode === 'view' || mode === 'edit') {
      // Reset fetch attempts when values change
      if (values.department !== lastDepartmentValueRef.current) {
        fetchAttemptsRef.current.department = false;
        lastDepartmentValueRef.current = values.department || '';
      }
      if (values.designation !== lastDesignationValueRef.current) {
        fetchAttemptsRef.current.designation = false;
        lastDesignationValueRef.current = values.designation || '';
      }

      // Fetch departments if value exists but not in merged options
      if (values.department) {
        // Get latest merged data (not memoized value, which might be stale)
        const currentAllDepartments = getAllDepartments();
        // Check in merged data (workspace + master)
        const hasDepartment = currentAllDepartments.some(
          d => String(d.id) === String(values.department)
        );
        // Only fetch if:
        // 1. Value not found in merged data
        // 2. Not currently loading
        // 3. Haven't already attempted to fetch for this value
        // 4. The merged data length hasn't changed (to prevent re-triggering after fetch)
        const lengthChanged =
          currentAllDepartments.length !== lastAllDepartmentsLengthRef.current;
        const shouldFetch =
          !hasDepartment &&
          !loadingDepartments &&
          !fetchAttemptsRef.current.department &&
          !lengthChanged;

        if (shouldFetch) {
          lastAllDepartmentsLengthRef.current = currentAllDepartments.length;
          fetchAttemptsRef.current.department = true;

          // Fetch from workspace first, then check if value is found
          fetchWorkspaceDepartments({ force: true })
            .then(async () => {
              // Update length ref after fetch
              const updatedAllDepartments = getAllDepartments();
              lastAllDepartmentsLengthRef.current =
                updatedAllDepartments.length;

              // Check again after fetch using merged data
              const foundAfterFetch = updatedAllDepartments.some(
                d => String(d.id) === String(values.department)
              );
              if (!foundAfterFetch) {
                // Fetch from master data and merge
                try {
                  await fetchMasterDepartments();
                  const finalAllDepartments = getAllDepartments();
                  lastAllDepartmentsLengthRef.current =
                    finalAllDepartments.length;
                } catch (err) {
                  // Silently handle error - will retry on next render if needed
                }
              }
            })
            .catch(() => {
              fetchAttemptsRef.current.department = false; // Reset on error to allow retry
            });
        }
      }

      // Fetch designations if value exists but not in merged options
      if (values.designation) {
        // Get latest merged data (not memoized value, which might be stale)
        const currentAllDesignations = getAllDesignations();
        // Check in merged data (workspace + master)
        const hasDesignation = currentAllDesignations.some(
          d => String(d.id) === String(values.designation)
        );
        // Only fetch if:
        // 1. Value not found in merged data
        // 2. Not currently loading
        // 3. Haven't already attempted to fetch for this value
        // 4. The merged data length hasn't changed (to prevent re-triggering after fetch)
        const lengthChanged =
          currentAllDesignations.length !==
          lastAllDesignationsLengthRef.current;
        const shouldFetch =
          !hasDesignation &&
          !loadingDesignations &&
          !fetchAttemptsRef.current.designation &&
          !lengthChanged;

        if (shouldFetch) {
          lastAllDesignationsLengthRef.current = currentAllDesignations.length;
          fetchAttemptsRef.current.designation = true;

          // Fetch from workspace first, then check if value is found
          fetchWorkspaceDesignations({ force: true })
            .then(async () => {
              // Update length ref after fetch
              const updatedAllDesignations = getAllDesignations();
              lastAllDesignationsLengthRef.current =
                updatedAllDesignations.length;

              // Check again after fetch using merged data
              const foundAfterFetch = updatedAllDesignations.some(
                d => String(d.id) === String(values.designation)
              );
              if (!foundAfterFetch) {
                // Fetch from master data and merge
                try {
                  await fetchMasterDesignations();
                  const finalAllDesignations = getAllDesignations();
                  lastAllDesignationsLengthRef.current =
                    finalAllDesignations.length;
                } catch (err) {
                  // Silently handle error - will retry on next render if needed
                }
              }
            })
            .catch(() => {
              fetchAttemptsRef.current.designation = false; // Reset on error to allow retry
            });
        }
      }
    } else {
      // Reset fetch attempts when switching to create mode
      fetchAttemptsRef.current = { department: false, designation: false };
      lastDepartmentValueRef.current = '';
      lastDesignationValueRef.current = '';
      lastAllDepartmentsLengthRef.current = 0;
      lastAllDesignationsLengthRef.current = 0;
    }
  }, [
    mode,
    values.department,
    values.designation,
    // Only include stable dependencies
    // Don't include allDepartments/allDesignations as they change after fetch
    // The refs track length changes to prevent duplicate fetches
    loadingDepartments,
    loadingDesignations,
    fetchWorkspaceDepartments,
    fetchWorkspaceDesignations,
    fetchMasterDepartments,
    fetchMasterDesignations,
    getAllDepartments,
    getAllDesignations,
  ]);

  // ---------- Field validation ----------
  const validateField = useCallback(
    (field: keyof WorkInfoData, value: string) => {
      const currentValues = valuesRef.current;
      const result = workInfoSchema.safeParse({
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

  const handleChange = useCallback(
    (field: keyof WorkInfoData) =>
      (
        event: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | { value: unknown }
        >
      ) => {
        const value = event.target.value as string;
        const currentValues = valuesRef.current;
        onChange({ ...currentValues, [field]: value });
        validateField(field, value);
      },
    [onChange, validateField]
  );

  const handleContinueClick = useCallback(() => {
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
  }, [values, onContinue]);

  const isFormValid = workInfoSchema.safeParse(values).success;

  // ---------- Render Functions ----------
  const renderTextField = (
    field: keyof WorkInfoData,
    label: string,
    type = 'text'
  ) => (
    <TextField
      key={field}
      label={label}
      fullWidth
      type={type}
      value={mode === 'view' && !values[field] ? '—' : values[field] || ''}
      onChange={handleChange(field)}
      error={!!errors[field]}
      helperText={errors[field]}
      sx={uniformFieldStyle}
      disabled={mode === 'view'}
      InputLabelProps={type === 'date' ? { shrink: true } : undefined}
    />
  );

  const renderSelectField = (
    label: string,
    value: string,
    onChange: (event: any) => void,
    options: { id: string; name: string }[],
    onOpen: () => void,
    loading: boolean
  ) => {
    // Check if value exists in options
    const valueInOptions = options.some(o => String(o.id) === String(value));

    // In view mode, if value exists but not in options yet, add a temporary option
    // Material-UI Select requires value to be in options, so we add it if missing
    // This allows the Select to display the value even if options haven't loaded yet
    const displayOptions =
      value && !valueInOptions && mode === 'view' && !loading
        ? [...options, { id: value, name: `Loading... (ID: ${value})` }] // Temporary option
        : options;

    // Use the value if it matches an option, or if in view mode (we'll add a temp option)
    // Material-UI Select requires the value to be in the options list
    const selectValue =
      value && (valueInOptions || (mode === 'view' && !loading)) ? value : '';

    return (
      <FormControl
        key={`${label}-${value || 'empty'}-${options.length}`}
        fullWidth
        sx={uniformFieldStyle}
      >
        <InputLabel>{label}</InputLabel>
        <Select
          value={selectValue}
          label={label}
          onChange={onChange}
          onOpen={onOpen}
          disabled={mode === 'view' || loading}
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
            {loading ? `Loading ${label}...` : `Select ${label}`}
          </MenuItem>
          {displayOptions.map(opt => (
            <MenuItem key={opt.id} value={opt.id}>
              {opt.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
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
        {renderSelectField(
          'Department',
          values.department || '',
          handleChange('department'),
          allDepartments.map(d => ({ id: String(d.id), name: d.name })),
          async () => {
            // Only fetch if not already loading and if data is empty or we need fresh data
            if (
              !loadingDepartments &&
              (allDepartments.length === 0 || mode === 'create')
            ) {
              await fetchWorkspaceDepartments({ force: mode === 'create' });
            }
          },
          loadingDepartments
        )}

        {renderSelectField(
          'Designation',
          values.designation || '',
          handleChange('designation'),
          allDesignations.map(d => ({ id: String(d.id), name: d.name })),
          async () => {
            // Only fetch if not already loading and if data is empty or we need fresh data
            if (
              !loadingDesignations &&
              (allDesignations.length === 0 || mode === 'create')
            ) {
              await fetchWorkspaceDesignations({ force: mode === 'create' });
            }
          },
          loadingDesignations
        )}

        {renderSelectField(
          'Role',
          values.role || '',
          handleChange('role'),
          roles.map(r => ({ id: r.id.toString(), name: r.name })),
          async () => {
            // Only fetch if not already loading and if roles list is empty
            if (!loadingRoles && roles.length === 0) {
              await fetchRoles();
            }
          },
          loadingRoles
        )}

        {renderSelectField(
          'Shift',
          values.shift || '',
          handleChange('shift'),
          shifts.map(s => ({
            id: s.id.toString(),
            name: `${s.name} (${s.start_time} - ${s.end_time})`,
          })),
          async () => {
            // Only fetch if not already loading and if shifts list is empty
            if (!loadingShifts && shifts.length === 0) {
              await fetchShifts();
            }
          },
          loadingShifts
        )}
        {renderTextField('workLocation', 'Work Location')}
        {renderTextField('joiningDate', 'Joining Date', 'date')}
        {renderTextField('workType', 'Work Type')}
      </Box>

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
            {mode === 'edit' ? 'Save' : 'Continue'}
          </Button>
        )}
      </Box>
    </Box>
  );
};

const WorkInfoForm = React.memo(WorkInfoFormComponent);
WorkInfoForm.displayName = 'WorkInfoForm';

/* ---------------- Uniform Field Style ---------------- */
const uniformFieldStyle = {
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

export default WorkInfoForm;
