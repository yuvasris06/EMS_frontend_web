import SaveIcon from '@mui/icons-material/Save';
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  MenuItem,
  Paper,
  Select,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';

const GeneralSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    language: 'en',
    timezone: 'Asia/Kolkata',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
    currency: 'INR',
    enableNotifications: true,
    autoSave: true,
  });

  const handleChange = (field: string, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log('Saving general settings:', settings);
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 800 }}>
      <Typography variant='h6' fontWeight={700} mb={3}>
        General Settings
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
        <Typography variant='subtitle1' fontWeight={600} mb={2}>
          Localization
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <FormControl fullWidth>
            <Typography variant='body2' fontWeight={500} mb={1}>
              Language
            </Typography>
            <Select
              value={settings.language}
              onChange={e => handleChange('language', e.target.value)}
              size='small'
            >
              <MenuItem value='en'>English</MenuItem>
              <MenuItem value='hi'>Hindi</MenuItem>
              <MenuItem value='ta'>Tamil</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <Typography variant='body2' fontWeight={500} mb={1}>
              Timezone
            </Typography>
            <Select
              value={settings.timezone}
              onChange={e => handleChange('timezone', e.target.value)}
              size='small'
            >
              <MenuItem value='Asia/Kolkata'>Asia/Kolkata (IST)</MenuItem>
              <MenuItem value='UTC'>UTC</MenuItem>
              <MenuItem value='America/New_York'>
                America/New_York (EST)
              </MenuItem>
            </Select>
          </FormControl>

          <Box
            sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}
          >
            <FormControl fullWidth>
              <Typography variant='body2' fontWeight={500} mb={1}>
                Date Format
              </Typography>
              <Select
                value={settings.dateFormat}
                onChange={e => handleChange('dateFormat', e.target.value)}
                size='small'
              >
                <MenuItem value='DD/MM/YYYY'>DD/MM/YYYY</MenuItem>
                <MenuItem value='MM/DD/YYYY'>MM/DD/YYYY</MenuItem>
                <MenuItem value='YYYY-MM-DD'>YYYY-MM-DD</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <Typography variant='body2' fontWeight={500} mb={1}>
                Time Format
              </Typography>
              <Select
                value={settings.timeFormat}
                onChange={e => handleChange('timeFormat', e.target.value)}
                size='small'
              >
                <MenuItem value='24h'>24 Hour</MenuItem>
                <MenuItem value='12h'>12 Hour</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <FormControl fullWidth>
            <Typography variant='body2' fontWeight={500} mb={1}>
              Currency
            </Typography>
            <Select
              value={settings.currency}
              onChange={e => handleChange('currency', e.target.value)}
              size='small'
            >
              <MenuItem value='INR'>INR (₹)</MenuItem>
              <MenuItem value='USD'>USD ($)</MenuItem>
              <MenuItem value='EUR'>EUR (€)</MenuItem>
            </Select>
          </FormControl>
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
          Preferences
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <FormControlLabel
            control={
              <Switch
                checked={settings.enableNotifications}
                onChange={e =>
                  handleChange('enableNotifications', e.target.checked)
                }
              />
            }
            label='Enable Notifications'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.autoSave}
                onChange={e => handleChange('autoSave', e.target.checked)}
              />
            }
            label='Auto Save'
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

export default GeneralSettings;
