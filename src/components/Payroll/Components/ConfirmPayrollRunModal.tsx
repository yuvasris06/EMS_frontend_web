import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Box, Button, Modal, Typography } from '@mui/material';
import React from 'react';

interface ConfirmPayrollRunModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  employeeCount: number;
}

const ConfirmPayrollRunModal: React.FC<ConfirmPayrollRunModalProps> = ({
  open,
  onClose,
  onConfirm,
  employeeCount,
}) => {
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
          width: { xs: '90%', sm: 400 },
          backgroundColor: '#fff',
          borderRadius: 2,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          p: 4,
        }}
      >
        {/* Success Icon */}
        <Box
          sx={{
            mb: 2,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <CheckCircleIcon
            sx={{
              fontSize: 64,
              color: '#16A34A',
            }}
          />
        </Box>

        {/* Title */}
        <Typography
          sx={{
            fontSize: 20,
            fontWeight: 700,
            color: '#111827',
            mb: 1,
            textAlign: 'center',
          }}
        >
          Confirm Payroll Run
        </Typography>

        {/* Message */}
        <Typography
          sx={{
            fontSize: 14,
            color: '#6B7280',
            mb: 3,
            textAlign: 'center',
            lineHeight: 1.6,
          }}
        >
          This will finalize payroll for {employeeCount} employees. Proceed?
        </Typography>

        {/* Buttons */}
        <Box
          sx={{
            display: 'flex',
            gap: 1.5,
            width: '100%',
          }}
        >
          <Button
            onClick={onClose}
            variant="outlined"
            fullWidth
            sx={{
              textTransform: 'none',
              color: '#6B7280',
              borderColor: '#D1D5DB',
              '&:hover': {
                borderColor: '#9CA3AF',
                backgroundColor: '#F9FAFB',
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            variant="contained"
            fullWidth
            sx={{
              textTransform: 'none',
              backgroundColor: '#16A34A',
              '&:hover': { backgroundColor: '#15803D' },
            }}
          >
            Confirm & Run
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default ConfirmPayrollRunModal;

