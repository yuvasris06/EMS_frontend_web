import SaveIcon from '@mui/icons-material/Save';
import {
  Box,
  Button,
  FormControlLabel,
  Paper,
  Switch,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';

const NotificationSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    announcementNotifications: true,
    payrollNotifications: true,
    leaveRequestNotifications: true,
    attendanceNotifications: false,
    deductionNotifications: true,
  });

  const handleChange = (field: string, value: boolean) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log('Saving notification settings:', settings);
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 800 }}>
      <Typography variant='h6' fontWeight={700} mb={3}>
        Notification Settings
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
          Notification Channels
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <FormControlLabel
            control={
              <Switch
                checked={settings.emailNotifications}
                onChange={e =>
                  handleChange('emailNotifications', e.target.checked)
                }
              />
            }
            label='Email Notifications'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.smsNotifications}
                onChange={e =>
                  handleChange('smsNotifications', e.target.checked)
                }
              />
            }
            label='SMS Notifications'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.pushNotifications}
                onChange={e =>
                  handleChange('pushNotifications', e.target.checked)
                }
              />
            }
            label='Push Notifications'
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
          Notification Types
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <FormControlLabel
            control={
              <Switch
                checked={settings.announcementNotifications}
                onChange={e =>
                  handleChange('announcementNotifications', e.target.checked)
                }
              />
            }
            label='Announcements'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.payrollNotifications}
                onChange={e =>
                  handleChange('payrollNotifications', e.target.checked)
                }
              />
            }
            label='Payroll Updates'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.leaveRequestNotifications}
                onChange={e =>
                  handleChange('leaveRequestNotifications', e.target.checked)
                }
              />
            }
            label='Leave Requests'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.attendanceNotifications}
                onChange={e =>
                  handleChange('attendanceNotifications', e.target.checked)
                }
              />
            }
            label='Attendance Alerts'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.deductionNotifications}
                onChange={e =>
                  handleChange('deductionNotifications', e.target.checked)
                }
              />
            }
            label='Deduction Updates'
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

export default NotificationSettings;

