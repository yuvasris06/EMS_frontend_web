import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  TextField,
} from '@mui/material';
import React, { useState } from 'react';

export interface AddDeductionFormValues {
  employeeName: string;
  penaltyType: string;
  reason: string;
  paymentType: string;
  amount: string;
  installmentCycle: string;
  months: string;
  applicableFrom: string;
  perMonthAmount: string;
}

interface Props {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onSave: (values: AddDeductionFormValues) => void;
}

const AddDeductionDialog: React.FC<Props> = ({ open, onClose, onSave }) => {
  const [form, setForm] = useState<AddDeductionFormValues>({
    employeeName: '',
    penaltyType: '',
    reason: '',
    paymentType: 'One time',
    amount: '',
    installmentCycle: '',
    months: '',
    applicableFrom: '',
    perMonthAmount: '',
  });

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    onSave(form);
    onClose();
    setForm({
      employeeName: '',
      penaltyType: '',
      reason: '',
      paymentType: 'One time',
      amount: '',
      installmentCycle: '',
      months: '',
      applicableFrom: '',
      perMonthAmount: '',
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          overflow: 'hidden',
          maxWidth: 550,
          mx: 'auto',
        },
      }}
    >
      <DialogTitle
        sx={{
          m: 0,
          px: 2.5,
          py: 1.2,
          backgroundColor: '#1A165B',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 16,
          fontWeight: 600,
        }}
      >
        Add Deduction
        <IconButton onClick={onClose} size="small" sx={{ color: '#FFFFFF' }}>
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          px: 2.5,
          pt: 2.5,
          pb: 2,
          backgroundColor: '#F9F8FF',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            select
            fullWidth
            size="small"
            label="Employee name"
            name="employeeName"
            value={form.employeeName}
            onChange={handleChange}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          >
            <MenuItem value="Ajith Kumar">Ajith Kumar</MenuItem>
            <MenuItem value="Arvind Swamy">Arvind Swamy</MenuItem>
            <MenuItem value="Gopika">Gopika</MenuItem>
          </TextField>

          <TextField
            select
            fullWidth
            size="small"
            label="Type"
            name="penaltyType"
            value={form.penaltyType}
            onChange={handleChange}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          >
            <MenuItem value="Late coming">Late coming</MenuItem>
            <MenuItem value="Loan EMI">Loan EMI</MenuItem>
            <MenuItem value="Advance salary">Advance salary</MenuItem>
          </TextField>

          <TextField
            fullWidth
            size="small"
            label="Reason"
            name="reason"
            value={form.reason}
            onChange={handleChange}
            multiline
            minRows={3}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2,
            }}
          >
            <TextField
              select
              fullWidth
              size="small"
              label="Payment type"
              name="paymentType"
              value={form.paymentType}
              onChange={handleChange}
              InputLabelProps={{ sx: { fontSize: 12 } }}
              sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
            >
              <MenuItem value="One time">One time</MenuItem>
              <MenuItem value="Installment">Installment</MenuItem>
            </TextField>

            <TextField
              fullWidth
              size="small"
              label="Amount"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              type="number"
              InputLabelProps={{ sx: { fontSize: 12 } }}
              sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
            />
          </Box>

          {form.paymentType === 'Installment' ? (
            <>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 2,
                }}
              >
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="Installment cycle"
                  name="installmentCycle"
                  value={form.installmentCycle}
                  onChange={handleChange}
                  InputLabelProps={{ sx: { fontSize: 12 } }}
                  sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
                >
                  <MenuItem value="Monthly">Monthly</MenuItem>
                  <MenuItem value="Quarterly">Quarterly</MenuItem>
                </TextField>

                <TextField
                  fullWidth
                  size="small"
                  label="Number of months"
                  name="months"
                  value={form.months}
                  onChange={handleChange}
                  type="number"
                  InputLabelProps={{ sx: { fontSize: 12 } }}
                  sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
                />
              </Box>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 2,
                }}
              >
                <TextField
                  fullWidth
                  size="small"
                  label="Applicable from"
                  name="applicableFrom"
                  type="date"
                  value={form.applicableFrom}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true, sx: { fontSize: 12 } }}
                  sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
                />

                <TextField
                  fullWidth
                  size="small"
                  label="Amount deducted per month"
                  name="perMonthAmount"
                  value={form.perMonthAmount}
                  onChange={handleChange}
                  type="number"
                  InputLabelProps={{ sx: { fontSize: 12 } }}
                  sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
                />
              </Box>
            </>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr' },
                gap: 2,
              }}
            >
              <TextField
                fullWidth
                size="small"
                label="Applicable from"
                name="applicableFrom"
                type="date"
                value={form.applicableFrom}
                onChange={handleChange}
                InputLabelProps={{ shrink: true, sx: { fontSize: 12 } }}
                sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
              />
            </Box>
          )}
        </Box>
      </DialogContent>

      <Box
        sx={{
          px: 2.5,
          pt: 1.5,
          pb: 2.5,
          borderTop: '1px solid #E3E2F5',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 1.5,
        }}
      >
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{
            textTransform: 'none',
            borderRadius: 1.5,
            px: 3,
            py: 0.8,
            fontSize: 14,
          }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          sx={{
            textTransform: 'none',
            borderRadius: 1.5,
            px: 3,
            py: 0.8,
            fontSize: 14,
            fontWeight: 600,
            backgroundColor: '#1A165B',
            '&:hover': { backgroundColor: '#130F3B' },
          }}
        >
          Save
        </Button>
      </Box>
    </Dialog>
  );
};

export default AddDeductionDialog;


