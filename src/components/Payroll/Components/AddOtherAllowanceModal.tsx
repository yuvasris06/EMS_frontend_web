import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Avatar,
  Box,
  Button,
  IconButton,
  Modal,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';

interface AllowanceItem {
  id: string;
  type: string;
  amount: number;
  description: string;
}

interface AddOtherAllowanceModalProps {
  open: boolean;
  onClose: () => void;
  employee: {
    id: string;
    employeeId: string;
    employeeName: string;
  };
}

const AddOtherAllowanceModal: React.FC<AddOtherAllowanceModalProps> = ({
  open,
  onClose,
  employee,
}) => {
  const [allowances, setAllowances] = useState<AllowanceItem[]>([
    {
      id: '1',
      type: 'Overtime Allowance',
      amount: 1000,
      description: 'Extra pay for working beyond regular hours.',
    },
  ]);
  const [newAllowance, setNewAllowance] = useState({
    type: 'Transport allowance',
    amount: '1000',
    description: 'Monthly support for travel or commute expenses.',
  });

  const totalAllowances = allowances.reduce((sum, a) => sum + a.amount, 0);

  const handleAddAllowance = () => {
    const allowance: AllowanceItem = {
      id: String(Date.now()),
      type: newAllowance.type,
      amount: Number(newAllowance.amount),
      description: newAllowance.description,
    };
    setAllowances([...allowances, allowance]);
    setNewAllowance({
      type: '',
      amount: '',
      description: '',
    });
  };

  const handleDeleteAllowance = (id: string) => {
    setAllowances(allowances.filter(a => a.id !== id));
  };

  const handleSave = () => {
    // TODO: Save allowances
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Box
        sx={{
          width: { xs: '90%', sm: 600 },
          maxHeight: '90vh',
          backgroundColor: '#fff',
          borderRadius: 2,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            backgroundColor: '#1A165B',
            color: '#fff',
            px: 3,
            py: 2,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography sx={{ fontSize: 18, fontWeight: 700 }}>
            Add Other Allowance
          </Typography>
          <IconButton
            onClick={onClose}
            sx={{
              color: '#fff',
              '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' },
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflow: 'auto', p: 3 }}>
          {/* Employee Info */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 3,
              pb: 2,
              borderBottom: '1px solid #E5E7EB',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar
                sx={{
                  width: 40,
                  height: 40,
                  bgcolor: '#E5E7EB',
                  color: '#111827',
                }}
              >
                {employee.employeeName.charAt(0)}
              </Avatar>
              <Box>
                <Typography
                  sx={{ fontSize: 15, fontWeight: 600, color: '#111827' }}
                >
                  {employee.employeeName}
                </Typography>
                <Typography sx={{ fontSize: 13, color: '#6B7280' }}>
                  {employee.employeeId}
                </Typography>
              </Box>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography sx={{ fontSize: 13, color: '#6B7280', mb: 0.5 }}>
                Total
              </Typography>
              <Typography
                sx={{ fontSize: 16, fontWeight: 700, color: '#111827' }}
              >
                {totalAllowances.toLocaleString('en-IN')} INR
              </Typography>
            </Box>
          </Box>

          {/* Existing Allowances */}
          <Box sx={{ mb: 3 }}>
            <Typography
              sx={{
                fontSize: 14,
                fontWeight: 600,
                color: '#111827',
                mb: 1.5,
              }}
            >
              Extra payments
            </Typography>
            {allowances.map(allowance => (
              <Box
                key={allowance.id}
                sx={{
                  p: 2,
                  mb: 1.5,
                  border: '1px solid #E5E7EB',
                  borderRadius: 1,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                }}
              >
                <Box sx={{ flex: 1 }}>
                  <Typography
                    sx={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: '#111827',
                      mb: 0.5,
                    }}
                  >
                    {allowance.type} -{' '}
                    {allowance.amount.toLocaleString('en-IN')} INR
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: '#6B7280',
                    }}
                  >
                    {allowance.description}
                  </Typography>
                </Box>
                <IconButton
                  size='small'
                  onClick={() => handleDeleteAllowance(allowance.id)}
                  sx={{
                    color: '#DC2626',
                    '&:hover': { backgroundColor: '#FEE2E2' },
                  }}
                >
                  <DeleteOutlineIcon fontSize='small' />
                </IconButton>
              </Box>
            ))}
          </Box>

          {/* Add New Allowance */}
          <Box sx={{ mb: 2 }}>
            <Typography
              sx={{
                fontSize: 14,
                fontWeight: 600,
                color: '#111827',
                mb: 1.5,
              }}
            >
              Add New Allowance
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label='Type'
                value={newAllowance.type}
                onChange={e =>
                  setNewAllowance({ ...newAllowance, type: e.target.value })
                }
                size='small'
                fullWidth
              />
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  label='Amount'
                  type='number'
                  value={newAllowance.amount}
                  onChange={e =>
                    setNewAllowance({ ...newAllowance, amount: e.target.value })
                  }
                  size='small'
                  sx={{ flex: 1 }}
                />
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    px: 2,
                    bgcolor: '#F3F4F6',
                    borderRadius: 1,
                    border: '1px solid #D1D5DB',
                  }}
                >
                  <Typography sx={{ fontSize: 13, color: '#6B7280' }}>
                    INR
                  </Typography>
                </Box>
              </Box>
              <TextField
                label='Description'
                value={newAllowance.description}
                onChange={e =>
                  setNewAllowance({
                    ...newAllowance,
                    description: e.target.value,
                  })
                }
                multiline
                rows={2}
                size='small'
                fullWidth
              />
            </Box>
          </Box>

          <Button
            startIcon={<AddIcon />}
            onClick={handleAddAllowance}
            sx={{
              textTransform: 'none',
              color: '#1A165B',
              borderColor: '#1A165B',
              mb: 2,
            }}
            variant='outlined'
          >
            Add another
          </Button>
        </Box>

        {/* Footer */}
        <Box
          sx={{
            px: 3,
            py: 2,
            borderTop: '1px solid #E5E7EB',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 1.5,
          }}
        >
          <Button
            onClick={onClose}
            sx={{
              textTransform: 'none',
              color: '#6B7280',
              borderColor: '#D1D5DB',
            }}
            variant='outlined'
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant='contained'
            sx={{
              textTransform: 'none',
              backgroundColor: '#1A165B',
              '&:hover': { backgroundColor: '#130F3B' },
            }}
          >
            Save
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default AddOtherAllowanceModal;
