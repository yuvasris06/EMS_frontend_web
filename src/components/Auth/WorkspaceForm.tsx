// src/components/Auth/WorkspaceForm.tsx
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
import React, { ChangeEvent, FormEvent } from 'react';

import { FILE_RULES } from '../../constants/fileRules';
import { ROLE_OPTIONS, RoleKey } from '../../constants/roles';
import { useWorkspaceValidation } from '../../hooks/useWorkspaceValidation';
import { useFileUploadStore } from '../../store/fileUploadStore';
import FileUploadField from '../Common/FileUploadField';

// ✅ Export the interface properly
export interface WorkspaceFormData {
  workspaceName: string;
  name: string;
  password: string;
  confirmPassword: string;
  role: RoleKey;
  logo: File | null;
  workspaceLogoUrl?: string;
}

interface WorkspaceFormProps {
  onSubmit: (formData: WorkspaceFormData) => void;
}

const WorkspaceForm: React.FC<WorkspaceFormProps> = ({ onSubmit }) => {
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
    workspaceName: '',
    name: '',
    password: '',
    confirmPassword: '',
    role: 'Admin', // RoleKey type
    logo: null,
    workspaceLogoUrl: undefined,
  });

  const { uploadWorkspaceLogo } = useFileUploadStore();

  // Handle input fields including workspaceName, name, password, confirmPassword
  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    const fieldName = name as keyof typeof form; // type cast safely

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

  // Handle role selection
  const handleRoleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value as RoleKey;
    setForm(prev => ({ ...prev, role: value }));
    setErrors(prev => ({ ...prev, role: validateField('role', value) }));
  };

  // Handle logo upload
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

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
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
          Setup Your Workspace
        </Typography>
        <Typography
          sx={{ color: '#7e7e7e', fontSize: { xs: 13, sm: 15, md: 16 }, mt: 1 }}
        >
          Complete your profile to get started.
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
        InputProps={{
          startAdornment: (
            <InputAdornment position='start'>
              <LockIcon sx={{ color: '#3855b3' }} />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position='end'>
              <IconButton
                size='small'
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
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
        InputProps={{
          startAdornment: (
            <InputAdornment position='start'>
              <LockIcon sx={{ color: '#3855b3' }} />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position='end'>
              <IconButton
                size='small'
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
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
          onChange={handleLogoChange}
        />
        {errors.logo && (
          <Typography color='error' variant='caption'>
            {errors.logo}
          </Typography>
        )}
      </Box>

      {/* Submit */}
      <Box
        sx={{
          gridColumn: '1 / -1',
          mt: 4,
          display: 'flex',
          justifyContent: { xs: 'center', md: 'flex-start' },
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
          Next
        </Button>
      </Box>
    </Box>
  );
};

export default WorkspaceForm;
