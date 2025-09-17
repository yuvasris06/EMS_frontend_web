import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import {
  Box,
  Typography,
  Button,
  Modal,
  Paper,
  TextField,
  IconButton,
  Chip,
  Alert,
  Stack,
  Divider,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import dayjs, { Dayjs } from 'dayjs';
import React, { useEffect, useState } from 'react';

import { SignupPayload } from '../../store/authStore';
import ClockPopover from '../Common/ClockPopover';

// UI-only Shift type
export type Shift = {
  name: string;
  inTime: Dayjs | null;
  outTime: Dayjs | null;
  desc: string;
};

type ShiftSelectorProps = {
  open: boolean;
  onClose: () => void;
  onSave: (selected: SignupPayload['shifts']) => void;
  selectedShifts: SignupPayload['shifts'];
};

const PRIMARY_BLUE = '#355ad5';
const ACTION_GREEN = '#169f54';

const ShiftSelector: React.FC<ShiftSelectorProps> = ({
  open,
  onClose,
  onSave,
  selectedShifts,
}) => {
  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down('sm'));
  const isMd = useMediaQuery(theme.breakpoints.down('md'));
  const maxModalWidth = isSm ? '92vw' : isMd ? 380 : 440;

  const [added, setAdded] = useState<Shift[]>([]);
  const [newShift, setNewShift] = useState<Shift>({
    name: '',
    inTime: null,
    outTime: null,
    desc: '',
  });
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (open) {
      // Convert backend format → UI format
      const converted = (selectedShifts || []).map(s => ({
        name: s.name,
        inTime: s.startTime ? dayjs(s.startTime, 'HH:mm') : null,
        outTime: s.endTime ? dayjs(s.endTime, 'HH:mm') : null,
        desc: s.description || '',
      }));
      setAdded(converted);
      setNewShift({ name: '', inTime: null, outTime: null, desc: '' });
      setError('');
    }
  }, [open, selectedShifts]);

  const validateShift = (shift: Shift) => {
    if (!shift.name.trim()) return 'Please enter shift name.';
    if (!shift.inTime || !shift.outTime)
      return 'Please select both In-Time and Out-Time.';
    if (
      added.some(
        s => s.name.trim().toLowerCase() === shift.name.trim().toLowerCase()
      )
    )
      return 'This shift already exists.';
    if (shift.inTime.isSame(shift.outTime))
      return 'In-Time and Out-Time cannot be the same.';
    return '';
  };

  const handleAdd = () => {
    const errorMsg = validateShift(newShift);
    if (errorMsg) {
      setError(errorMsg);
      return;
    }
    setAdded(prev => [...prev, { ...newShift }]);
    setNewShift({ name: '', inTime: null, outTime: null, desc: '' });
    setError('');
  };

  const handleChipDelete = (name: string) =>
    setAdded(prev => prev.filter(item => item.name !== name));

  const handleCancel = () => {
    setError('');
    onClose();
  };

  const handleSave = () => {
    if (added.length === 0) {
      setError('Please add at least one shift before saving.');
      return;
    }
    // Convert UI format → backend format
    const converted = added.map(s => ({
      name: s.name,
      startTime: s.inTime ? s.inTime.format('HH:mm') : '',
      endTime: s.outTime ? s.outTime.format('HH:mm') : '',
      description: s.desc,
    }));

    setError('');
    onSave(converted);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleCancel}
      aria-labelledby='shift-modal-title'
      BackdropProps={{
        sx: { bgcolor: 'rgba(30,41,80,0.28)', backdropFilter: 'blur(7px)' },
      }}
    >
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 2,
        }}
      >
        <Paper
          elevation={16}
          sx={{
            width: '100%',
            maxWidth: maxModalWidth,
            maxHeight: '90vh',
            overflowY: 'auto',
            borderRadius: 2,
            boxShadow: '0 12px 42px #223caa32',
            pb: 3,
            position: 'relative',
          }}
        >
          {/* Header */}
          <Box
            sx={{
              bgcolor: PRIMARY_BLUE,
              color: '#fff',
              px: 3,
              py: 2,
              borderTopLeftRadius: 8,
              borderTopRightRadius: 8,
              borderBottom: '3px solid #5084f1',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              position: 'sticky',
              top: 0,
              zIndex: 2,
            }}
          >
            <Typography fontWeight={700} fontSize={18}>
              Setup Shifts
            </Typography>
            <IconButton
              size='small'
              onClick={handleCancel}
              sx={{ color: '#fff' }}
            >
              <CloseIcon />
            </IconButton>
          </Box>

          {/* Add Shift Form */}
          <Box sx={{ px: 3, pt: 3, pb: 2, bgcolor: '#f8fafd' }}>
            <Box
              sx={{
                borderRadius: 2,
                border: '1px solid #dbe4f2',
                p: 2,
                mb: 2,
              }}
            >
              <Typography fontWeight={700} fontSize={16} pb={2}>
                Add Shift
              </Typography>
              <Box mb={2}>
                <TextField
                  placeholder='Enter your shift name'
                  label='Shift Name'
                  value={newShift.name}
                  onChange={e =>
                    setNewShift(p => ({ ...p, name: e.target.value }))
                  }
                  size='small'
                  fullWidth
                />
              </Box>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                mb={2}
                width='100%'
              >
                <ClockPopover
                  label='In-Time'
                  value={newShift.inTime}
                  onChange={val => setNewShift(p => ({ ...p, inTime: val }))}
                />
                <ClockPopover
                  label='Out-Time'
                  value={newShift.outTime}
                  onChange={val => setNewShift(p => ({ ...p, outTime: val }))}
                />
              </Stack>
              <Box mb={2}>
                <TextField
                  label='Description'
                  placeholder='Description (Optional)'
                  value={newShift.desc}
                  onChange={e =>
                    setNewShift(p => ({ ...p, desc: e.target.value }))
                  }
                  size='small'
                  multiline
                  minRows={2}
                  fullWidth
                />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  onClick={handleAdd}
                  variant='contained'
                  sx={{
                    bgcolor: ACTION_GREEN,
                    fontWeight: 600,
                    px: 4,
                    borderRadius: 1,
                    '&:hover': { bgcolor: '#0c8f4f' },
                  }}
                >
                  <AddIcon sx={{ mr: 1 }} />
                  Add
                </Button>
              </Box>
              {error && (
                <Alert severity='error' sx={{ mx: 0, mt: 2 }}>
                  {error}
                </Alert>
              )}
            </Box>
          </Box>

          <Divider sx={{ mx: 2, mb: 2 }} />

          {/* Selected Shifts */}
          <Box
            sx={{
              minHeight: 50,
              mx: 2,
              px: 1,
              pb: 1,
              border: '1px solid #dadada',
              borderRadius: 2,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1,
              alignItems: 'center',
              bgcolor: '#fff',
            }}
          >
            {added.length === 0 ? (
              <Typography sx={{ color: '#b5b8c5', fontSize: 15 }}>
                No shift added yet.
              </Typography>
            ) : (
              added.map(shift => (
                <Chip
                  key={shift.name}
                  label={shift.name}
                  onDelete={() => handleChipDelete(shift.name)}
                  deleteIcon={<CloseIcon fontSize='small' />}
                  sx={{ fontWeight: 500, fontSize: 14, height: 32 }}
                />
              ))
            )}
          </Box>

          {/* Save / Cancel */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 2,
              mt: 3,
              px: 3,
            }}
          >
            <Button
              onClick={handleCancel}
              variant='outlined'
              sx={{
                minWidth: 110,
                fontSize: { xs: 14, sm: 15 },
                fontWeight: 600,
                borderRadius: 1,
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              variant='contained'
              sx={{
                minWidth: 110,
                fontSize: { xs: 14, sm: 15 },
                fontWeight: 600,
                borderRadius: 1,
                bgcolor: ACTION_GREEN,
                color: '#fff',
                '&:hover': { bgcolor: '#0c8f4f' },
              }}
            >
              Save
            </Button>
          </Box>
        </Paper>
      </Box>
    </Modal>
  );
};

export default ShiftSelector;
