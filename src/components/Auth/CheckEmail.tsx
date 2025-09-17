import { Visibility, VisibilityOff } from '@mui/icons-material';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Divider,
  IconButton,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { useAuthStore } from '../../store/authStore';

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { enqueueSnackbar } = useSnackbar();

  const token = new URLSearchParams(location.search).get('token'); // get from reset link
  const authStore = useAuthStore();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!password || !confirmPassword) {
      enqueueSnackbar('All fields are required', { variant: 'error' });
      return;
    }
    if (password !== confirmPassword) {
      enqueueSnackbar("Passwords don't match", { variant: 'error' });
      return;
    }
    if (!token) {
      enqueueSnackbar(
        'Invalid or missing token. Please use the link from your email.',
        { variant: 'error' }
      );
      return;
    }

    setLoading(true);
    try {
      const success = await authStore.resetPassword(password, token);
      setLoading(false);

      if (success) {
        enqueueSnackbar(
          'Password has been reset successfully! Redirecting to login...',
          { variant: 'success', autoHideDuration: 3000 }
        );

        // Redirect after 3 seconds
        setTimeout(() => navigate('/login'), 3000);
      }
    } catch (err: any) {
      setLoading(false);
      enqueueSnackbar(err?.message || 'Failed to reset password', {
        variant: 'error',
      });
    }
  };

  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundImage: 'url("/assets/bg.jpg")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <Paper
        elevation={12}
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          width: { xs: '90%', md: '70%' },
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        {/* Left */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: 4,
            textAlign: 'center',
            backgroundColor: '#fff',
          }}
        >
          <Box
            component='img'
            src='/assets/ResetPassword.png'
            alt='Reset Password Illustration'
            sx={{ width: '250px', mb: 2 }}
            loading='lazy'
          />
          <Typography variant='h6' fontWeight={700} gutterBottom>
            Create a New Password
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            Your new password must be different from previously used passwords.
          </Typography>
        </Box>

        <Divider
          orientation='vertical'
          flexItem
          sx={{ display: { xs: 'none', md: 'block' } }}
        />

        {/* Right */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            p: 4,
          }}
        >
          <Typography variant='h6' fontWeight={700} gutterBottom>
            Reset Password
          </Typography>

          <TextField
            label='New Password'
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            fullWidth
            margin='normal'
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label='Confirm Password'
            type={showConfirm ? 'text' : 'password'}
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            fullWidth
            margin='normal'
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  <IconButton onClick={() => setShowConfirm(!showConfirm)}>
                    {showConfirm ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            variant='contained'
            fullWidth
            sx={{ mt: 3, py: 1.2, fontWeight: 600, backgroundColor: '#3F51B5' }}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? <CircularProgress size={24} /> : 'Submit'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default ResetPassword;
