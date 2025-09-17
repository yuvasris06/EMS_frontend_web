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
import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuthStore } from '../../store/authStore';
import {
  COMMON_STYLES,
  getButtonStyles,
  LOADING_STYLES,
  ERROR_STYLES,
  LAYOUT_STYLES,
} from '../Common/SignupFormStyle';
import SignupStepper from '../Common/SignupStepper';

const PRIMARY_COLOR = '#3F51B5';

const SignUpForm: React.FC = () => {
  const navigate = useNavigate();
  const { setData, verifyEmail, isLoading, error, clearError, reset } =
    useAuthStore();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const emailInputRef = useRef<HTMLDivElement>(null);

  // Email validation can be refactored to a utility if desired
  const isEmailValid = useMemo(() => /\S+@\S+\.\S+/.test(email), [email]);

  useEffect(() => {
    reset();
  }, [reset]);

  useEffect(() => {
    if (email && !isEmailValid) {
      setEmailError('Please enter a valid work email (e.g., name@company.com)');
    } else {
      setEmailError('');
    }
  }, [email, isEmailValid]);

  useEffect(() => {
    if (error && email) {
      clearError();
      setEmailError('');
    }
  }, [email, error, clearError]);

  const handleCreateAccount = useCallback(async () => {
    if (!isEmailValid) {
      setEmailError('Please enter a valid email address');
      emailInputRef.current?.querySelector('input')?.focus();
      return;
    }

    setEmailError('');

    try {
      const success = await verifyEmail(email.trim());
      if (success) {
        setData({ email: email.trim() }); // store email
        navigate('/signup/workspace');
      } else {
        setEmailError('Email already exists. Please use another.');
      }
    } catch {
      setEmailError('Network error. Please try again.');
    }
  }, [isEmailValid, email, verifyEmail, setData, navigate]);

  return (
    <Box
      sx={{
        ...LAYOUT_STYLES.container,
        backgroundImage: `url('/assets/bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <Paper elevation={10} sx={LAYOUT_STYLES.paper}>
        {/* Left Section */}
        <Box sx={LAYOUT_STYLES.leftSection}>
          <Box
            component='img'
            src='/assets/signup.png'
            alt='Sign Up Illustration'
            loading='lazy'
            sx={LAYOUT_STYLES.illustration}
          />
          <Typography sx={LAYOUT_STYLES.title}>
            Start your journey with us.
          </Typography>
          <Typography sx={LAYOUT_STYLES.subtitle}>
            Create your account in just a few guided steps to set up your
            workspace.
          </Typography>
        </Box>

        <Divider
          orientation='vertical'
          flexItem
          sx={{ display: { xs: 'none', md: 'block' } }}
        />

        {/* Right Section */}
        <Box sx={LAYOUT_STYLES.rightSection}>
          <Box sx={{ display: 'none' }}>
            <SignupStepper activeStep={0} />
          </Box>

          <Typography variant='h5' sx={LAYOUT_STYLES.formTitle}>
            Sign Up
          </Typography>
          <Typography sx={LAYOUT_STYLES.formSubtitle}>
            Enter a valid email to start. We'll verify it's available before
            continuing.
          </Typography>

          <Box ref={emailInputRef} sx={{ width: '100%', mt: 2 }}>
            <TextField
              id='email-input'
              fullWidth
              label='Work Email Address'
              placeholder='name@company.com'
              value={email}
              onChange={e => setEmail(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <Email sx={{ color: PRIMARY_COLOR }} />
                  </InputAdornment>
                ),
              }}
              error={Boolean(emailError)}
              disabled={isLoading}
            />
            {emailError && (
              <Typography sx={ERROR_STYLES.text}>{emailError}</Typography>
            )}
          </Box>

          <Button
            type='button'
            fullWidth
            variant='contained'
            onClick={handleCreateAccount}
            disabled={isLoading || !email.trim() || !isEmailValid}
            sx={{
              mt: 3,
              ...getButtonStyles(isEmailValid, !!email.trim(), isLoading),
            }}
          >
            {isLoading ? (
              <Box sx={LOADING_STYLES.container}>
                <CircularProgress size={20} sx={LOADING_STYLES.spinner} />
                <Typography sx={LOADING_STYLES.text}>Verifying...</Typography>
              </Box>
            ) : (
              'Verify Email & Continue'
            )}
          </Button>

          <Typography variant='body1' sx={LAYOUT_STYLES.loginLink}>
            Already registered?{' '}
            <Link
              component='button'
              onClick={() => navigate('/login')}
              underline='hover'
            >
              Sign In
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default React.memo(SignUpForm);
