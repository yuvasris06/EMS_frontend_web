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
import React, { useState } from 'react';
import { z, ZodIssue } from 'zod';

import { workInfoSchema } from '../../Schema/employeeFormSchema';
import { WorkInfoData } from '../../Schema/employeeInitialStates';

// STORES
import { useRoleStore } from '../../../store/useRoleStore';
import { useShiftStore } from '../../../store/useShiftStore';
import { useWorkspaceMasterStore } from '../../../store/useWorkspaceMasterStore';

interface WorkInfoFormProps {
  values: WorkInfoData;
  onChange: (data: WorkInfoData) => void;
  onBack: () => void;
  onContinue: () => void;
  mode?: 'create' | 'edit' | 'view';
}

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

  // STORES
  const { shifts, fetchShifts, isLoading: loadingShifts } = useShiftStore();
  const { roles, fetchRoles, isLoading: loadingRoles } = useRoleStore();
  const {
    departments,
    designations,
    isLoadingDepartments: loadingDepartments,
    isLoadingDesignations: loadingDesignations,
    fetchWorkspaceDepartments,
    fetchWorkspaceDesignations,
  } = useWorkspaceMasterStore();

  // ---------- Field validation ----------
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

  const handleChange =
    (field: keyof WorkInfoData) =>
    (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | { value: unknown }
      >
    ) => {
      const value = event.target.value as string;
      onChange({ ...values, [field]: value });
      validateField(field, value);
    };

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
      value={mode === 'view' && !values[field] ? '—' : (values[field] || '')}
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
  ) => (
    <FormControl key={label} fullWidth sx={uniformFieldStyle}>
      <InputLabel>{label}</InputLabel>
      <Select
        value={value}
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
        {options.map(opt => (
          <MenuItem key={opt.id} value={opt.id}>
            {opt.name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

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
          departments.map(d => ({ id: d.id.toString(), name: d.name })),
          async () => {
            await fetchWorkspaceDepartments({ force: true });
          },
          loadingDepartments
        )}

        {renderSelectField(
          'Designation',
          values.designation || '',
          handleChange('designation'),
          designations.map(d => ({ id: d.id.toString(), name: d.name })),
          async () => {
            await fetchWorkspaceDesignations({ force: true });
          },
          loadingDesignations
        )}

        {renderSelectField(
          'Role',
          values.role || '',
          handleChange('role'),
          roles.map(r => ({ id: r.id.toString(), name: r.name })),
          fetchRoles,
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
          fetchShifts,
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
