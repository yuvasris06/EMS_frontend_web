import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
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

interface DeductionItem {
  id: string;
  type: string;
  amount: number;
  description: string;
}

interface AddDeductionModalProps {
  open: boolean;
  onClose: () => void;
  employee: {
    id: string;
    employeeId: string;
    employeeName: string;
  };
}

const AddDeductionModal: React.FC<AddDeductionModalProps> = ({
  open,
  onClose,
  employee,
}) => {
  const [deductions, setDeductions] = useState<DeductionItem[]>([
    {
      id: '1',
      type: 'Damage of asset',
      amount: 1000,
      description: 'Recovery of cost for lost or damaged company property.',
    },
  ]);
  const [newDeduction, setNewDeduction] = useState({
    type: 'Late Coming Penalty',
    amount: '1000',
    description: 'Deduction for habitual late arrivals.',
  });

  const totalDeductions = deductions.reduce((sum, d) => sum + d.amount, 0);

  const handleAddDeduction = () => {
    const deduction: DeductionItem = {
      id: String(Date.now()),
      type: newDeduction.type,
      amount: Number(newDeduction.amount),
      description: newDeduction.description,
    };
    setDeductions([...deductions, deduction]);
    setNewDeduction({
      type: '',
      amount: '',
      description: '',
    });
  };

  const handleDeleteDeduction = (id: string) => {
    setDeductions(deductions.filter(d => d.id !== id));
  };

  const handleSave = () => {
    // TODO: Save deductions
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
            Add Deductions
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
                {totalDeductions.toLocaleString('en-IN')} INR
              </Typography>
            </Box>
          </Box>

          {/* Existing Deductions */}
          <Box sx={{ mb: 3 }}>
            <Typography
              sx={{
                fontSize: 14,
                fontWeight: 600,
                color: '#111827',
                mb: 1.5,
              }}
            >
              Deductions
            </Typography>
            {deductions.map(deduction => (
              <Box
                key={deduction.id}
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
                    {deduction.type} -{' '}
                    {deduction.amount.toLocaleString('en-IN')} INR
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: '#6B7280',
                    }}
                  >
                    {deduction.description}
                  </Typography>
                </Box>
                <IconButton
                  size='small'
                  onClick={() => handleDeleteDeduction(deduction.id)}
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

          {/* Add New Deduction */}
          <Box sx={{ mb: 2 }}>
            <Typography
              sx={{
                fontSize: 14,
                fontWeight: 600,
                color: '#111827',
                mb: 1.5,
              }}
            >
              Add New Deduction
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label='Type'
                value={newDeduction.type}
                onChange={e =>
                  setNewDeduction({ ...newDeduction, type: e.target.value })
                }
                size='small'
                fullWidth
              />
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  label='Amount'
                  type='number'
                  value={newDeduction.amount}
                  onChange={e =>
                    setNewDeduction({ ...newDeduction, amount: e.target.value })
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
                value={newDeduction.description}
                onChange={e =>
                  setNewDeduction({
                    ...newDeduction,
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
            onClick={handleAddDeduction}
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

export default AddDeductionModal;
