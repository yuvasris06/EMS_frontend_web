import BusinessIcon from '@mui/icons-material/Business';
import LockIcon from '@mui/icons-material/Lock';
import PersonIcon from '@mui/icons-material/Person';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  MenuItem,
  Button,
} from '@mui/material';
import React, { ChangeEvent, FormEvent, useEffect } from 'react';

import { FILE_RULES } from '../../constants/fileRules';
import { ROLE_OPTIONS, RoleKey } from '../../constants/roles';
import { useWorkspaceValidation } from '../../hooks/useWorkspaceValidation';
import { useFileUploadStore } from '../../store/fileUploadStore';
import FileUploadField from '../Common/FileUploadField';

/* -------------------------------------------------------------------------- */
/* ✅ TYPES */
/* -------------------------------------------------------------------------- */
export interface WorkspaceFormData {
  workspaceName: string;
  name: string;
  password: string;
  confirmPassword: string;
  role: RoleKey;
  logo: File | null;
  workspaceLogoUrl?: string;
}

export interface WorkspaceFormProps {
  onSubmit: (formData: WorkspaceFormData) => void;
  onCancel?: () => void;
  mode?: 'create' | 'edit' | 'view';
  initialValues?: Partial<WorkspaceFormData>;
}

/* -------------------------------------------------------------------------- */
/* 🧩 COMPONENT */
/* -------------------------------------------------------------------------- */
const WorkspaceForm: React.FC<WorkspaceFormProps> = ({
  onSubmit,
  onCancel,
  mode = 'create',
  initialValues = {},
}) => {
  const {
    form,
    setForm,
    errors,
    setErrors,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    validateField,
    validate,
  } = useWorkspaceValidation({
    workspaceName: initialValues.workspaceName ?? '',
    name: initialValues.name ?? '',
    password: initialValues.password ?? '',
    confirmPassword: initialValues.confirmPassword ?? '',
    role: initialValues.role ?? 'Admin',
    logo: initialValues.logo ?? null,
    workspaceLogoUrl: initialValues.workspaceLogoUrl,
  });

  const { uploadWorkspaceLogo } = useFileUploadStore();

  /* -------------------------- Prefill on edit/view ------------------------- */
  useEffect(() => {
    if (initialValues && Object.keys(initialValues).length > 0) {
      setForm(prev => ({ ...prev, ...initialValues }));
    }
  }, [initialValues, setForm]);

  /* ---------------------------- Input Handlers ----------------------------- */
  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const fieldName = name as keyof typeof form;

    setForm(prev => ({ ...prev, [fieldName]: value }));
    setErrors(prev => ({
      ...prev,
      [fieldName]: validateField(fieldName, value),
    }));

    if (fieldName === 'password' && form.confirmPassword) {
      setErrors(prev => ({
        ...prev,
        confirmPassword: validateField('confirmPassword', form.confirmPassword),
      }));
    }
  };

  const handleRoleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value as RoleKey;
    setForm(prev => ({ ...prev, role: value }));
    setErrors(prev => ({ ...prev, role: validateField('role', value) }));
  };

  const handleLogoChange = async (info: { file: File | null } | null) => {
    const file = info?.file ?? null;
    if (!file || file === form.logo) return;

    setForm(prev => ({ ...prev, logo: file }));
    setErrors(prev => ({ ...prev, logo: undefined }));

    try {
      const uploadedUrl = await uploadWorkspaceLogo(file);
      if (uploadedUrl)
        setForm(prev => ({ ...prev, workspaceLogoUrl: uploadedUrl }));
    } catch {
      setErrors(prev => ({ ...prev, logo: 'Failed to upload logo' }));
    }
  };

  /* ---------------------------- Form Submit ---------------------------- */
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (mode === 'view') return; // no submission in view mode
    if (!validate()) return;

    let logoUrl = form.workspaceLogoUrl;

    if (form.logo && !logoUrl) {
      try {
        const uploadedUrl = await uploadWorkspaceLogo(form.logo);
        if (!uploadedUrl) {
          setErrors(prev => ({ ...prev, logo: 'Failed to upload logo' }));
          return;
        }
        logoUrl = uploadedUrl;
        setForm(prev => ({ ...prev, workspaceLogoUrl: uploadedUrl }));
      } catch {
        setErrors(prev => ({ ...prev, logo: 'Failed to upload logo' }));
        return;
      }
    }

    onSubmit({ ...form, workspaceLogoUrl: logoUrl });
  };

  const isView = mode === 'view';

  /* -------------------------------------------------------------------------- */
  /* 🧱 UI SECTION */
  /* -------------------------------------------------------------------------- */
  return (
    <Box
      component='form'
      onSubmit={handleSubmit}
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
        gap: 3,
        alignItems: 'start',
      }}
      noValidate
      autoComplete='off'
    >
      <Box
        sx={{
          gridColumn: '1 / -1',
          mb: { xs: 1, md: 2 },
          textAlign: { xs: 'center', md: 'left' },
        }}
      >
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: { xs: 20, sm: 22, md: 24 },
            color: '#000',
          }}
        >
          {mode === 'edit'
            ? 'Edit Workspace'
            : mode === 'view'
              ? 'View Workspace'
              : 'Setup Your Workspace'}
        </Typography>
        <Typography
          sx={{ color: '#7e7e7e', fontSize: { xs: 13, sm: 15, md: 16 }, mt: 1 }}
        >
          {mode === 'edit'
            ? 'Update your workspace details.'
            : mode === 'view'
              ? 'Workspace details are displayed below.'
              : 'Complete your profile to get started.'}
        </Typography>
      </Box>

      {/* Workspace Name */}
      <TextField
        name='workspaceName'
        label='Workspace Name *'
        value={form.workspaceName}
        onChange={handleInputChange}
        error={!!errors.workspaceName}
        helperText={errors.workspaceName}
        fullWidth
        required
        disabled={isView}
        InputProps={{
          startAdornment: (
            <InputAdornment position='start'>
              <BusinessIcon sx={{ color: '#3855b3' }} />
            </InputAdornment>
          ),
        }}
      />

      {/* Name */}
      <TextField
        name='name'
        label='Name *'
        value={form.name}
        onChange={handleInputChange}
        error={!!errors.name}
        helperText={errors.name}
        fullWidth
        required
        disabled={isView}
        InputProps={{
          startAdornment: (
            <InputAdornment position='start'>
              <PersonIcon sx={{ color: '#3855b3' }} />
            </InputAdornment>
          ),
        }}
      />

      {/* Password */}
      <TextField
        name='password'
        label='Password *'
        type={showPassword ? 'text' : 'password'}
        value={form.password}
        onChange={handleInputChange}
        error={!!errors.password}
        helperText={errors.password}
        fullWidth
        required
        disabled={isView}
        InputProps={{
          startAdornment: (
            <InputAdornment position='start'>
              <LockIcon sx={{ color: '#3855b3' }} />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position='end'>
              {!isView && (
                <IconButton
                  size='small'
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              )}
            </InputAdornment>
          ),
        }}
      />

      {/* Confirm Password */}
      <TextField
        name='confirmPassword'
        label='Confirm Password *'
        type={showConfirmPassword ? 'text' : 'password'}
        value={form.confirmPassword}
        onChange={handleInputChange}
        error={!!errors.confirmPassword}
        helperText={errors.confirmPassword}
        fullWidth
        required
        disabled={isView}
        InputProps={{
          startAdornment: (
            <InputAdornment position='start'>
              <LockIcon sx={{ color: '#3855b3' }} />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position='end'>
              {!isView && (
                <IconButton
                  size='small'
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              )}
            </InputAdornment>
          ),
        }}
      />

      {/* Role */}
      <TextField
        select
        label='Select Your Role'
        name='role'
        value={form.role}
        onChange={handleRoleChange}
        error={!!errors.role}
        helperText={errors.role}
        fullWidth
        required
        disabled={isView}
      >
        {ROLE_OPTIONS.map(role => (
          <MenuItem key={role} value={role} disabled={role !== 'Admin'}>
            {role}
          </MenuItem>
        ))}
      </TextField>

      {/* Logo */}
      <Box sx={{ width: '100%' }}>
        <FileUploadField
          label='Upload Logo'
          accept='image/png,image/jpeg,image/gif,image/webp'
          rules={FILE_RULES.workspaceLogo}
          helperWhenEmpty='JPG, PNG, GIF, or WEBP only, max 2MB, size 64–1024px'
          onChange={isView ? undefined : handleLogoChange}
        />
        {errors.logo && (
          <Typography color='error' variant='caption'>
            {errors.logo}
          </Typography>
        )}
      </Box>

      {/* Actions */}
      {!isView && (
        <Box
          sx={{
            gridColumn: '1 / -1',
            mt: 4,
            display: 'flex',
            justifyContent: { xs: 'center', md: 'flex-start' },
            gap: 2,
          }}
        >
          <Button
            variant='contained'
            type='submit'
            sx={{
              height: 52,
              width: { xs: '100%', md: '48%' },
              bgcolor: '#3855b3',
              fontWeight: 700,
              fontSize: 18,
              textTransform: 'none',
              borderRadius: 1.5,
              '&:hover': { bgcolor: '#2d4493' },
            }}
          >
            {mode === 'edit' ? 'Save Changes' : 'Next'}
          </Button>

          {onCancel && (
            <Button
              variant='outlined'
              onClick={onCancel}
              sx={{
                height: 52,
                width: { xs: '100%', md: '48%' },
                fontWeight: 600,
                fontSize: 18,
                textTransform: 'none',
                borderRadius: 1.5,
              }}
            >
              Cancel
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
};

export default WorkspaceForm;
