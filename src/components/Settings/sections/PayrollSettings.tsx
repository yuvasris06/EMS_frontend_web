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

const PayrollSettings: React.FC = () => {
  const [settings, setSettings] = useState({
    defaultPaymentCycle: 'Monthly',
    payrollProcessingDay: 25,
    autoApprove: false,
    requireApproval: true,
    taxEnabled: true,
    pfEnabled: true,
    esiEnabled: false,
    overtimeRate: 200,
    leaveDeductionEnabled: true,
  });

  const handleChange = (field: string, value: any) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log('Saving payroll settings:', settings);
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 800 }}>
      <Typography variant='h6' fontWeight={700} mb={3}>
        Payroll Settings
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
          Payroll Configuration
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <FormControl fullWidth>
            <Typography variant='body2' fontWeight={500} mb={1}>
              Default Payment Cycle
            </Typography>
            <Select
              value={settings.defaultPaymentCycle}
              onChange={e =>
                handleChange('defaultPaymentCycle', e.target.value)
              }
              size='small'
            >
              <MenuItem value='Monthly'>Monthly</MenuItem>
              <MenuItem value='Weekly'>Weekly</MenuItem>
              <MenuItem value='Bi-weekly'>Bi-weekly</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label='Payroll Processing Day (1-28)'
            type='number'
            value={settings.payrollProcessingDay}
            onChange={e =>
              handleChange('payrollProcessingDay', parseInt(e.target.value))
            }
            fullWidth
            size='small'
            inputProps={{ min: 1, max: 28 }}
          />

          <TextField
            label='Overtime Rate (per hour)'
            type='number'
            value={settings.overtimeRate}
            onChange={e =>
              handleChange('overtimeRate', parseFloat(e.target.value))
            }
            fullWidth
            size='small'
            inputProps={{ min: 0, step: 0.01 }}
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
          Approval & Processing
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <FormControlLabel
            control={
              <Switch
                checked={settings.requireApproval}
                onChange={e =>
                  handleChange('requireApproval', e.target.checked)
                }
              />
            }
            label='Require Approval Before Payment'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.autoApprove}
                onChange={e => handleChange('autoApprove', e.target.checked)}
              />
            }
            label='Auto Approve Payroll'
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
          Deductions & Benefits
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <FormControlLabel
            control={
              <Switch
                checked={settings.taxEnabled}
                onChange={e => handleChange('taxEnabled', e.target.checked)}
              />
            }
            label='Enable Tax Deduction'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.pfEnabled}
                onChange={e => handleChange('pfEnabled', e.target.checked)}
              />
            }
            label='Enable Provident Fund (PF)'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.esiEnabled}
                onChange={e => handleChange('esiEnabled', e.target.checked)}
              />
            }
            label='Enable Employee State Insurance (ESI)'
          />

          <FormControlLabel
            control={
              <Switch
                checked={settings.leaveDeductionEnabled}
                onChange={e =>
                  handleChange('leaveDeductionEnabled', e.target.checked)
                }
              />
            }
            label='Deduct Salary for Absent Days'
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

export default PayrollSettings;
