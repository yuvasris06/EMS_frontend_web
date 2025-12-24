import LockIcon from '@mui/icons-material/Lock';
import { Box, Button, TextField, Typography } from '@mui/material';
import React, { useState, useMemo } from 'react';

const ForgotPasswordSettings: React.FC = () => {
  const [formData, setFormData] = useState({
    userEmail: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<{
    userEmail?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  // Password strength calculation
  const passwordStrength = useMemo(() => {
    if (!formData.newPassword) return null;

    const hasMinLength = formData.newPassword.length >= 8;
    const hasNumber = /\d/.test(formData.newPassword);
    const hasSpecialChar = /[@$!%*?&#+]/.test(formData.newPassword);

    if (!hasMinLength || !hasNumber || !hasSpecialChar) {
      return 'Weak';
    }

    return 'Strong';
  }, [formData.newPassword]);

  // Check if passwords match
  const passwordsMatch = useMemo(() => {
    if (!formData.confirmPassword) return null;
    return formData.newPassword === formData.confirmPassword;
  }, [formData.newPassword, formData.confirmPassword]);

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!formData.userEmail.trim()) {
      newErrors.userEmail = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.userEmail)) {
      newErrors.userEmail = 'Invalid email format';
    }

    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (
      formData.newPassword.length < 8 ||
      !/\d/.test(formData.newPassword) ||
      !/[@$!%*?&#+]/.test(formData.newPassword)
    ) {
      newErrors.newPassword = 'Password must meet requirements';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "Password doesn't match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleResetPassword = () => {
    if (validateForm()) {
      // TODO: Implement reset password functionality
      console.log('Reset password for:', formData.userEmail);
      // Reset form after successful submission
      setFormData({
        userEmail: '',
        newPassword: '',
        confirmPassword: '',
      });
    }
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 800 }}>
      {/* Header */}
      <Box
        sx={{
          backgroundColor: '#1A165B',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2.5,
          py: 1.5,
          borderRadius: '8px 8px 0 0',
          mb: 0,
        }}
      >
        <LockIcon sx={{ fontSize: 20 }} />
        <Typography sx={{ fontSize: 16, fontWeight: 600 }}>
          Forgot Password
        </Typography>
      </Box>

      {/* Form Content */}
      <Box
        sx={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E5E7EB',
          borderTop: 'none',
          borderRadius: '0 0 8px 8px',
          p: 3,
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* User Email Field */}
          <Box>
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 500,
                color: '#374151',
                mb: 0.75,
              }}
            >
              User Email
            </Typography>
            <TextField
              type='email'
              value={formData.userEmail}
              onChange={e => handleChange('userEmail', e.target.value)}
              fullWidth
              error={!!errors.userEmail}
              helperText={errors.userEmail}
              size='small'
              placeholder='radha0678@gmail.com'
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#F3F4F6',
                  '& fieldset': {
                    borderColor: '#D1D5DB',
                  },
                  '&:hover fieldset': {
                    borderColor: '#9CA3AF',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#1A165B',
                  },
                },
                '& .MuiInputBase-input': {
                  fontSize: 13,
                  color: '#111827',
                },
              }}
            />
          </Box>

          {/* New Password Field */}
          <Box>
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 500,
                color: '#374151',
                mb: 0.75,
              }}
            >
              New Password
            </Typography>
            <TextField
              type='password'
              value={formData.newPassword}
              onChange={e => handleChange('newPassword', e.target.value)}
              fullWidth
              error={!!errors.newPassword}
              size='small'
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#F3F4F6',
                  '& fieldset': {
                    borderColor: '#D1D5DB',
                  },
                  '&:hover fieldset': {
                    borderColor: '#9CA3AF',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: '#1A165B',
                  },
                },
                '& .MuiInputBase-input': {
                  fontSize: 13,
                  color: '#111827',
                },
              }}
            />
            {formData.newPassword && (
              <Box sx={{ mt: 1 }}>
                {passwordStrength === 'Weak' && (
                  <>
                    <Typography
                      sx={{
                        fontSize: 13,
                        fontWeight: 500,
                        color: '#DC2626',
                        mb: 0.5,
                      }}
                    >
                      Weak
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 12,
                        color: '#6B7280',
                      }}
                    >
                      Must be at least 8 characters, include a number and
                      special character
                    </Typography>
                  </>
                )}
                {errors.newPassword && (
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: '#DC2626',
                      mt: 0.5,
                    }}
                  >
                    {errors.newPassword}
                  </Typography>
                )}
              </Box>
            )}
          </Box>

          {/* Confirm Password Field */}
          <Box>
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 500,
                color: '#374151',
                mb: 0.75,
              }}
            >
              Confirm Password
            </Typography>
            <TextField
              type='password'
              value={formData.confirmPassword}
              onChange={e => handleChange('confirmPassword', e.target.value)}
              fullWidth
              error={!!errors.confirmPassword || passwordsMatch === false}
              size='small'
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#F3F4F6',
                  '& fieldset': {
                    borderColor:
                      passwordsMatch === false ? '#DC2626' : '#D1D5DB',
                  },
                  '&:hover fieldset': {
                    borderColor: '#9CA3AF',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor:
                      passwordsMatch === false ? '#DC2626' : '#1A165B',
                  },
                },
                '& .MuiInputBase-input': {
                  fontSize: 13,
                  color: '#111827',
                },
              }}
            />
            {passwordsMatch === false && (
              <Typography
                sx={{
                  fontSize: 12,
                  color: '#DC2626',
                  mt: 0.75,
                }}
              >
                Password doesn't match
              </Typography>
            )}
            {errors.confirmPassword && (
              <Typography
                sx={{
                  fontSize: 12,
                  color: '#DC2626',
                  mt: 0.75,
                }}
              >
                {errors.confirmPassword}
              </Typography>
            )}
          </Box>

          {/* Reset Password Button */}
          <Button
            variant='contained'
            onClick={handleResetPassword}
            fullWidth
            sx={{
              mt: 1,
              py: 1.25,
              backgroundColor: '#16A34A',
              '&:hover': {
                backgroundColor: '#15803D',
              },
              textTransform: 'none',
              fontSize: 14,
              fontWeight: 600,
              color: '#FFFFFF',
            }}
          >
            Reset Password
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default ForgotPasswordSettings;
