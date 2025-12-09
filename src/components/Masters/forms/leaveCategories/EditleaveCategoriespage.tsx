import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  TextField,
} from '@mui/material';
import React, { useEffect, useState } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  record:
    | {
        title: string;
        description: string;
        daysPerYear?: string | number;
        perYear?: string;
        enableCarryOver?: boolean;
        notApplicableAfter?: boolean;
      }
    | null;
}

const EditLeaveCategoriesPage: React.FC<Props> = ({ open, onClose, record }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    daysPerYear: '',
    perYear: 'Calendar',
    enableCarryOver: false,
    notApplicableAfter: false,
    carryOverDays: '',
    carryOverDeadline: '',
  });

  useEffect(() => {
    if (record) {
      setFormData({
        title: record.title,
        description: record.description,
        daysPerYear: record.daysPerYear?.toString() ?? '',
        perYear: record.perYear ?? 'Calendar',
        enableCarryOver: record.enableCarryOver ?? false,
        notApplicableAfter: record.notApplicableAfter ?? false,
        carryOverDays: '',
        carryOverDeadline: '',
      });
    }
  }, [record]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = event.target;
    setFormData(prev => ({ ...prev, [name]: checked }));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          overflow: 'hidden',
          maxWidth: 480,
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
        Edit Leave Category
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
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2}}>
          <TextField
            fullWidth
            size="small"
            label="Title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />

          <TextField
            fullWidth
            size="small"
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            multiline
            minRows={3}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />

          <TextField
            fullWidth
            size="small"
            label="No of Days / Year"
            name="daysPerYear"
            value={formData.daysPerYear}
            onChange={handleChange}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />

          <TextField
            fullWidth
            size="small"
            label="Per Year"
            name="perYear"
            value={formData.perYear}
            onChange={handleChange}
            InputLabelProps={{ sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />

          <FormControlLabel
            control={
              <Checkbox
                name="enableCarryOver"
                checked={formData.enableCarryOver}
                onChange={handleCheckboxChange}
                size="small"
              />
            }
            sx={{ m: 0, '& .MuiFormControlLabel-label': { fontSize: 12 } }}
            label="Enable Leave Carry Over"
          />

          {formData.enableCarryOver && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 2,
              }}
            >
              <TextField
                fullWidth
                size="small"
                label="No of Days"
                name="carryOverDays"
                value={formData.carryOverDays}
                onChange={handleChange}
                InputLabelProps={{ sx: { fontSize: 12 } }}
                sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
              />

              <TextField
                fullWidth
                size="small"
                label="Deadline for carry over"
                name="carryOverDeadline"
                value={formData.carryOverDeadline}
                onChange={handleChange}
                InputLabelProps={{ sx: { fontSize: 12 } }}
                sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
              />
            </Box>
          )}

          <FormControlLabel
            control={
              <Checkbox
                name="notApplicableAfter"
                checked={formData.notApplicableAfter}
                onChange={handleCheckboxChange}
                size="small"
              />
            }
            sx={{ m: 0, '& .MuiFormControlLabel-label': { fontSize: 12 } }}
            label="Not Applicable after Leave Days Date Passed"
          />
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
          onClick={onClose}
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
          Update
        </Button>
      </Box>
    </Dialog>
  );
};

export default EditLeaveCategoriesPage;
