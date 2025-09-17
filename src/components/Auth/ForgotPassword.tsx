import { Email } from '@mui/icons-material';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Divider,
  InputAdornment,
  Link,
  CircularProgress,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useForgotPasswordValidation } from '../../hooks/useForgotPasswordValidation';
import { useAuthStore } from '../../store/authStore';
import * as styles from '../Common/ForgotPassword.styles';

const ForgotPassword: React.FC = () => {
  const authStore = useAuthStore();
  const { email, error, onEmailChange, validateEmail } =
    useForgotPasswordValidation();
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const handleSendReset = async () => {
    if (!validateEmail(email)) return;

    setIsLoading(true);

    try {
      const success = await authStore.sendForgotPasswordEmail(email);

      if (success) {
        enqueueSnackbar('Password reset link sent! Please check your email.', {
          variant: 'success',
        });

        // Wait 2 seconds before redirect
        setTimeout(() => navigate('/login'), 2000);
      } else {
        enqueueSnackbar('User not found! Please check your email.', {
          variant: 'error',
        });
      }
    } catch (err: any) {
      enqueueSnackbar(err.message || 'Something went wrong!', {
        variant: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box sx={styles.containerStyles}>
      <Paper sx={styles.paperStyles} elevation={12}>
        {/* Left */}
        <Box sx={styles.leftSectionStyles}>
          <Box
            component='img'
            src='/assets/forgotpage.png'
            alt='Forgot Password'
            loading='lazy'
            sx={styles.imageStyles}
          />
          <Typography sx={styles.headingStyles}>Forgot Password?</Typography>
          <Typography sx={styles.descriptionStyles}>
            Enter your email and we'll send a reset link.
          </Typography>
        </Box>

        <Divider
          orientation='vertical'
          flexItem
          sx={{
            display: { xs: 'none', md: 'block' },
            backgroundColor: 'rgba(0,0,0,0.08)',
          }}
        />

        {/* Right */}
        <Box sx={styles.rightSectionStyles}>
          <Typography sx={styles.rightHeadingStyles}>Reset Password</Typography>
          <TextField
            label='Email Address'
            placeholder='Enter your email'
            value={email}
            onChange={e => onEmailChange(e.target.value)}
            error={Boolean(error)}
            helperText={error}
            fullWidth
            required
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <Email sx={{ color: '#3F51B5' }} />
                </InputAdornment>
              ),
            }}
            sx={styles.textFieldStyles}
          />
          <Button
            disabled={!email || Boolean(error) || isLoading}
            onClick={handleSendReset}
            fullWidth
            variant='contained'
            sx={styles.buttonStyles(!!email && !error)}
          >
            {isLoading ? <CircularProgress size={24} /> : 'Send Reset Link'}
          </Button>

          <Typography sx={styles.footerTextStyles}>
            Remember your password?{' '}
            <Link
              component='button'
              onClick={() => navigate('/login')}
              underline='hover'
              sx={{ fontWeight: 700 }}
            >
              Sign In
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default ForgotPassword;
