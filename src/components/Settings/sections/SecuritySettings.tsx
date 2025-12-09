import SaveIcon from '@mui/icons-material/Save';
import LockIcon from '@mui/icons-material/Lock';
import {
  Box,
  Button,
  FormControlLabel,
  Paper,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';

const SecuritySettings: React.FC = () => {
  const [settings, setSettings] = useState({
    passwordMinLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    sessionTimeout: 30,
    twoFactorAuth: false,
    loginAttempts: 5,
  });

  const handleChange = (field: string, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log('Saving security settings:', settings);
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 800 }}>
      <Typography variant='h6' fontWeight={700} mb={3}>
        Security Settings
      </Typography>

      <Paper
        elevation={0}
        sx={{
          p: 3,
          border: '1px solid #E5E7EB',
          borderRadius: 2,
          mb: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <LockIcon sx={{ color: '#1A165B' }} />
          <Typography variant='subtitle1' fontWeight={600}>
            Password Policy
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <TextField
            label='Minimum Password Length'
            type='number'
            value={settings.passwordMinLength}
            onChange={e =>
              handleChange('passwordMinLength', parseInt(e.target.value))
            }
            fullWidth
            size='small'
            inputProps={{ min: 6, max: 20 }}
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.requireUppercase}
                onChange={e =>
                  handleChange('requireUppercase', e.target.checked)
                }
              />
            }
            label='Require Uppercase Letters'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.requireLowercase}
                onChange={e =>
                  handleChange('requireLowercase', e.target.checked)
                }
              />
            }
            label='Require Lowercase Letters'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.requireNumbers}
                onChange={e => handleChange('requireNumbers', e.target.checked)}
              />
            }
            label='Require Numbers'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.requireSpecialChars}
                onChange={e =>
                  handleChange('requireSpecialChars', e.target.checked)
                }
              />
            }
            label='Require Special Characters'
          />
        </Box>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          p: 3,
          border: '1px solid #E5E7EB',
          borderRadius: 2,
          mb: 3,
        }}
      >
        <Typography variant='subtitle1' fontWeight={600} mb={2}>
          Session & Authentication
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <TextField
            label='Session Timeout (minutes)'
            type='number'
            value={settings.sessionTimeout}
            onChange={e =>
              handleChange('sessionTimeout', parseInt(e.target.value))
            }
            fullWidth
            size='small'
            inputProps={{ min: 5, max: 120 }}
          />

          <TextField
            label='Maximum Login Attempts'
            type='number'
            value={settings.loginAttempts}
            onChange={e =>
              handleChange('loginAttempts', parseInt(e.target.value))
            }
            fullWidth
            size='small'
            inputProps={{ min: 3, max: 10 }}
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.twoFactorAuth}
                onChange={e => handleChange('twoFactorAuth', e.target.checked)}
              />
            }
            label='Enable Two-Factor Authentication'
          />
        </Box>
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant='outlined' onClick={() => {}}>
          Cancel
        </Button>
        <Button
          variant='contained'
          startIcon={<SaveIcon />}
          onClick={handleSave}
          sx={{
            backgroundColor: '#1A165B',
            '&:hover': { backgroundColor: '#130F3B' },
          }}
        >
          Save Changes
        </Button>
      </Box>
    </Box>
  );
};

export default SecuritySettings;

