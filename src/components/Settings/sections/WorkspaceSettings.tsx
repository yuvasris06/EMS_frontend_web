import SaveIcon from '@mui/icons-material/Save';
import { Box, Button, Paper, TextField, Typography } from '@mui/material';
import React, { useState } from 'react';

const WorkspaceSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    workspaceName: 'My Workspace',
    workspaceEmail: 'workspace@example.com',
    workspacePhone: '+91 9876543210',
    address: '123 Main Street',
    city: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    pincode: '600042',
  });

  const handleChange = (field: string, value: string) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log('Saving workspace settings:', settings);
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 800 }}>
      <Typography variant='h6' fontWeight={700} mb={3}>
        Workspace Settings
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
          Workspace Information
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <TextField
            label='Workspace Name'
            value={settings.workspaceName}
            onChange={e => handleChange('workspaceName', e.target.value)}
            fullWidth
            size='small'
          />

          <Box
            sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}
          >
            <TextField
              label='Email'
              type='email'
              value={settings.workspaceEmail}
              onChange={e => handleChange('workspaceEmail', e.target.value)}
              fullWidth
              size='small'
            />

            <TextField
              label='Phone'
              value={settings.workspacePhone}
              onChange={e => handleChange('workspacePhone', e.target.value)}
              fullWidth
              size='small'
            />
          </Box>

          <TextField
            label='Address'
            value={settings.address}
            onChange={e => handleChange('address', e.target.value)}
            fullWidth
            size='small'
            multiline
            rows={2}
          />

          <Box
            sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}
          >
            <TextField
              label='City'
              value={settings.city}
              onChange={e => handleChange('city', e.target.value)}
              fullWidth
              size='small'
            />

            <TextField
              label='State'
              value={settings.state}
              onChange={e => handleChange('state', e.target.value)}
              fullWidth
              size='small'
            />
          </Box>

          <Box
            sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}
          >
            <TextField
              label='Country'
              value={settings.country}
              onChange={e => handleChange('country', e.target.value)}
              fullWidth
              size='small'
            />

            <TextField
              label='Pincode'
              value={settings.pincode}
              onChange={e => handleChange('pincode', e.target.value)}
              fullWidth
              size='small'
            />
          </Box>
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

export default WorkspaceSettings;
