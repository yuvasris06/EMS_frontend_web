import AutorenewIcon from '@mui/icons-material/Autorenew';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import LockIcon from '@mui/icons-material/Lock';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import {
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  InputAdornment,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { ZodIssue } from 'zod';

import { passwordSchema } from '../../Schema/employeeFormSchema';
import {
  PasswordInfo,
  initialPasswordInfo,
} from '../../Schema/employeeInitialStates';

interface PasswordSetupProps {
  values: PasswordInfo;
  onChange: (values: PasswordInfo) => void;
  onBack: () => void;
  onContinue: () => void;
  mode?: 'create' | 'edit' | 'view';
}

const PasswordSetup: React.FC<PasswordSetupProps> = ({
  values,
  onChange,
  onBack,
  onContinue,
  mode = 'create',
}) => {
  const theme = useTheme();
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [passwordMode, setPasswordMode] = useState<'google' | 'manual'>(
    'google'
  );
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [validation, setValidation] = useState({
    length: false,
    number: false,
    special: false,
    upper: false,
    lower: false,
  });
  const [errors, setErrors] = useState<{
    password?: string;
    confirmPassword?: string;
  }>({});

  // Strong password generator (keeps your original style)
  const generateStrongPassword = () => {
    const chars =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*!';
    let result = 'EMP@';
    for (let i = 0; i < 8; i++)
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    result += '#A!';
    return result;
  };

  // Initialize with strong password on mount (keeps your original behaviour)
  useEffect(() => {
    const strongPass = generateStrongPassword();
    onChange({ password: strongPass, confirmPassword: strongPass });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live password change handler
  const handlePasswordChange = (value: string) => {
    // keep parent state in sync
    onChange({ ...values, password: value });

    if (passwordMode === 'manual') {
      // show live validation only in manual mode
      setShowValidation(value.length > 0);

      const newValidation = {
        length: value.length >= 8,
        number: /\d/.test(value),
        special: /[@$!%*?&#+]/.test(value),
        upper: /[A-Z]/.test(value),
        lower: /[a-z]/.test(value),
      };
      setValidation(newValidation);

      // quick confirm-password mismatch handling
      if (values.confirmPassword && values.confirmPassword !== value) {
        setErrors(prev => ({
          ...prev,
          confirmPassword: "Passwords don't match",
        }));
      } else {
        setErrors(prev => ({ ...prev, confirmPassword: undefined }));
      }
    } else {
      // google mode keeps confirm equal to password
      onChange({ password: value, confirmPassword: value });
      setErrors({});
    }
  };

  // Confirm field change - update parent and verify match
  const handleConfirmChange = (value: string) => {
    onChange({ ...values, confirmPassword: value });

    if (values.password !== value) {
      setErrors(prev => ({
        ...prev,
        confirmPassword: "Passwords don't match",
      }));
    } else {
      setErrors(prev => ({ ...prev, confirmPassword: undefined }));
    }
  };

  // Choose own password
  const handleChooseOwn = () => {
    onChange({ password: '', confirmPassword: '' });
    setPasswordMode('manual');
    setValidation({
      length: false,
      number: false,
      special: false,
      upper: false,
      lower: false,
    });
    setShowValidation(false);
    setErrors({});
  };

  // Generate and use strong password
  const handleGenerateStrongPassword = () => {
    const newPass = generateStrongPassword();
    onChange({ password: newPass, confirmPassword: newPass });
    setPasswordMode('google');
    setErrors({});
  };

  // Reset password to empty (manual)
  const handleResetPassword = () => {
    onChange({ password: '', confirmPassword: '' });
    setPasswordMode('manual');
    setValidation({
      length: false,
      number: false,
      special: false,
      upper: false,
      lower: false,
    });
    setShowValidation(false);
    setErrors({});
  };

  // Client-side + Zod validation before calling parent's onContinue
  const validateAndContinue = () => {
    // run zod validation on current values
    const parsed = passwordSchema.safeParse(values);
    if (parsed.success) {
      setErrors({});
      onContinue(); // parent handles navigation/toast
    } else {
      // Map zod issues to field-level errors (safe)
      const errMap: { password?: string; confirmPassword?: string } = {};
      parsed.error.issues.forEach((issue: ZodIssue) => {
        const pathKey = String(issue.path[0] ?? '');
        if (pathKey === 'password') errMap.password = issue.message;
        if (pathKey === 'confirmPassword')
          errMap.confirmPassword = issue.message;
        // If it's a refine mismatch message, ensure it shows under confirmPassword
        if (issue.message?.toLowerCase().includes("passwords don't match")) {
          errMap.confirmPassword = issue.message;
        }
      });
      setErrors(errMap);
    }
  };

  // Whether Save should be enabled (reflects zod schema)
  const isPasswordValid = passwordSchema.safeParse(values).success;

  // Keep UI exactly as original — only logic changed
  return (
    <Box
      sx={{
        backgroundColor: '#fff',
        borderRadius: 2,
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        width: '100%',
        maxWidth: 750,
        overflow: 'hidden',
        mx: 'auto',
      }}
    >
      {/* HEADER */}
      <Box
        sx={{
          backgroundColor: '#1A165B',
          color: '#fff',
          py: 1.5,
          px: isMobile ? 2 : 3,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          justifyContent: isMobile ? 'center' : 'flex-start',
          textAlign: isMobile ? 'center' : 'left',
        }}
      >
        <LockIcon sx={{ fontSize: isMobile ? 20 : 22 }} />
        <Typography
          variant={isMobile ? 'subtitle2' : 'subtitle1'}
          sx={{ fontWeight: 600 }}
        >
          Create Password
        </Typography>
      </Box>

      {/* BODY */}
      <Box
        sx={{
          p: isMobile ? 2 : isTablet ? 3 : 4,
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
        }}
      >
        {/* CREATE PASSWORD FIELD */}
        <Box>
          <Typography
            variant='subtitle2'
            sx={{
              fontWeight: 600,
              mb: 0.8,
              color: '#1A165B',
              fontSize: isMobile ? 13.5 : 15,
            }}
          >
            Create new password
          </Typography>

          <TextField
            fullWidth
            type={showPassword ? 'text' : 'password'}
            placeholder='Enter new password'
            value={values.password}
            onChange={e => handlePasswordChange(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': { borderRadius: 2 },
              '& input': { fontSize: isMobile ? 13 : 15 },
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton onClick={() => setShowPassword(prev => !prev)}>
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            disabled={mode === 'view'}
          />
          {/* show zod error for password if any */}
          {errors.password && (
            <Typography color='error' sx={{ mt: 0.5, fontSize: 13 }}>
              {errors.password}
            </Typography>
          )}

          {/* GOOGLE PASSWORD POPUP */}
          {passwordMode === 'google' && mode !== 'view' && (
            <Box
              sx={{
                mt: 1.5,
                backgroundColor: '#F9F9FF',
                border: '1px solid #E0E0FF',
                borderRadius: 2,
                p: isMobile ? 1.5 : 2,
              }}
            >
              <Typography
                variant='body2'
                sx={{
                  color: '#1A165B',
                  fontWeight: 500,
                  mb: 1,
                  fontSize: isMobile ? 13 : 14,
                }}
              >
                Google Password Manager created a strong password for this
                employee.
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  flexDirection: isMobile ? 'column' : 'row',
                  gap: 1,
                }}
              >
                <Button
                  variant='contained'
                  color='primary'
                  size='small'
                  startIcon={<ContentCopyIcon />}
                  onClick={handleGenerateStrongPassword}
                  sx={{
                    backgroundColor: '#1A165B',
                    textTransform: 'none',
                    '&:hover': { backgroundColor: '#120E44' },
                  }}
                >
                  Use strong password
                </Button>

                <Button
                  variant='outlined'
                  startIcon={<AutorenewIcon />}
                  size='small'
                  onClick={handleChooseOwn}
                  sx={{
                    borderColor: '#1A165B',
                    color: '#1A165B',
                    textTransform: 'none',
                    '&:hover': {
                      borderColor: '#120E44',
                      backgroundColor: '#F4F4FF',
                    },
                  }}
                >
                  Choose your own
                </Button>
              </Box>
            </Box>
          )}

          {/* LIVE VALIDATION */}
          {passwordMode === 'manual' && showValidation && mode !== 'view' && (
            <Box sx={{ mt: 1.5, pl: 1 }}>
              <Typography
                variant='body2'
                sx={{
                  color: '#1A165B',
                  fontWeight: 600,
                  mb: 0.5,
                  fontSize: isMobile ? 13 : 14,
                }}
              >
                Password must include:
              </Typography>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: '20px',
                  color: '#333',
                  fontSize: isMobile ? '13px' : '14px',
                }}
              >
                <li style={{ color: validation.length ? 'green' : '#c00' }}>
                  At least 8 characters
                </li>
                <li style={{ color: validation.number ? 'green' : '#c00' }}>
                  At least one number
                </li>
                <li style={{ color: validation.special ? 'green' : '#c00' }}>
                  At least one special character
                </li>
                <li style={{ color: validation.upper ? 'green' : '#c00' }}>
                  One uppercase letter
                </li>
                <li style={{ color: validation.lower ? 'green' : '#c00' }}>
                  One lowercase letter
                </li>
              </ul>
            </Box>
          )}
        </Box>

        {/* CONFIRM PASSWORD FIELD */}
        <Box>
          <Typography
            variant='subtitle2'
            sx={{
              fontWeight: 600,
              mb: 0.8,
              color: '#1A165B',
              fontSize: isMobile ? 13.5 : 15,
            }}
          >
            Confirm Password
          </Typography>

          <TextField
            fullWidth
            type={showConfirm ? 'text' : 'password'}
            placeholder='Re-enter password'
            value={values.confirmPassword}
            onChange={e => handleConfirmChange(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': { borderRadius: 2 },
              '& input': { fontSize: isMobile ? 13 : 15 },
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton onClick={() => setShowConfirm(prev => !prev)}>
                    {showConfirm ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
            disabled={mode === 'view'}
          />
          {errors.confirmPassword && (
            <Typography color='error' sx={{ mt: 0.5, fontSize: 13 }}>
              {errors.confirmPassword}
            </Typography>
          )}
        </Box>

        {/* RESET PASSWORD */}
        {mode !== 'view' && (
          <Button
            fullWidth
            variant='contained'
            onClick={handleResetPassword}
            sx={{
              backgroundColor: '#2E7D32',
              '&:hover': { backgroundColor: '#1B5E20' },
              py: isMobile ? 1 : 1.3,
              fontWeight: 600,
              fontSize: isMobile ? 13 : 15,
              textTransform: 'none',
            }}
          >
            Reset Password
          </Button>
        )}

        {/* FOOTER BUTTONS */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: isMobile ? 'column-reverse' : 'row',
            justifyContent: 'flex-end',
            alignItems: isMobile ? 'stretch' : 'center',
            gap: 1.5,
            mt: 1,
          }}
        >
          <Button
            variant='outlined'
            onClick={onBack}
            sx={{
              borderColor: '#BDBDBD',
              color: '#5F5F5F',
              textTransform: 'none',
              px: isMobile ? 2 : 3,
              fontSize: isMobile ? 13 : 15,
              '&:hover': {
                borderColor: '#999',
                backgroundColor: '#F4F4F4',
              },
            }}
          >
            Back
          </Button>

          {mode !== 'view' && (
            <Button
              variant='contained'
              onClick={validateAndContinue}
              disabled={!isPasswordValid}
              sx={{
                backgroundColor: '#1A165B',
                '&:hover': { backgroundColor: '#120E44' },
                textTransform: 'none',
                px: isMobile ? 2 : 4,
                fontSize: isMobile ? 13 : 15,
              }}
            >
              Save
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default PasswordSetup;
