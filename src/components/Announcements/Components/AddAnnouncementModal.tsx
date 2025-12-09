import CloseIcon from '@mui/icons-material/Close';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DescriptionIcon from '@mui/icons-material/Description';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  TextField,
  Button,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  InputAdornment,
} from '@mui/material';
import React, { useState } from 'react';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';

interface AddAnnouncementModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    title: string;
    description: string;
    scheduledDate: string;
    announcementType: string;
    employeeId?: string;
    files?: File[];
  }) => void;
}

const AddAnnouncementModal: React.FC<AddAnnouncementModalProps> = ({
  open,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    scheduledDate: null as Dayjs | null,
    announcementType: '',
    employeeId: '',
  });
  const [files, setFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileSelect = (selectedFiles: FileList | null) => {
    if (selectedFiles) {
      const fileArray = Array.from(selectedFiles);
      setFiles(prev => [...prev, ...fileArray]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const handleSave = () => {
    if (!formData.title || !formData.description || !formData.announcementType) {
      return;
    }
    onSave({
      title: formData.title,
      description: formData.description,
      scheduledDate: formData.scheduledDate
        ? formData.scheduledDate.format('DD/MM/YY')
        : '',
      announcementType: formData.announcementType,
      employeeId: formData.employeeId || undefined,
      files: files.length > 0 ? files : undefined,
    });
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      scheduledDate: null,
      announcementType: '',
      employeeId: '',
    });
    setFiles([]);
    onClose();
  };

  // Mock employees list
  const employees = [
    { id: '1', name: 'Ajith Kumar' },
    { id: '2', name: 'Angelin' },
    { id: '3', name: 'Santhosh' },
    { id: '4', name: 'Gopika' },
  ];

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth='sm'
      PaperProps={{
        sx: {
          borderRadius: 2,
          maxHeight: '90vh',
          overflow: 'hidden',
          width: 500,
          maxWidth: '90vw',
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          bgcolor: '#1E1B4B',
          color: '#fff',
          px: 3,
          py: 2,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography variant='h6' sx={{ fontWeight: 600, fontSize: 16 }}>
          Create New Announcement
        </Typography>
        <IconButton
          onClick={handleClose}
          sx={{
            color: '#fff',
            bgcolor: 'rgba(255, 255, 255, 0.1)',
            '&:hover': {
              bgcolor: 'rgba(255, 255, 255, 0.2)',
            },
          }}
        >
          <CloseIcon fontSize='small' />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 3, backgroundColor: '#F9FAFB' }}>
        {/* Basic Details Section */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <DescriptionIcon sx={{ fontSize: 20, color: '#1E1B4B' }} />
            <Typography variant='subtitle1' sx={{ fontWeight: 600, fontSize: 14 }}>
              Basic Details
            </Typography>
          </Box>

          <TextField
            label='Title'
            fullWidth
            value={formData.title}
            onChange={e => handleChange('title', e.target.value)}
            sx={{ mb: 2 }}
            size='small'
          />

          <TextField
            label='Description'
            fullWidth
            multiline
            rows={4}
            value={formData.description}
            onChange={e => handleChange('description', e.target.value)}
            placeholder='Briefly describe the announcement'
            size='small'
          />
        </Box>

        {/* Scheduled Date Section */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <CalendarTodayIcon sx={{ fontSize: 20, color: '#1E1B4B' }} />
            <Typography variant='subtitle1' sx={{ fontWeight: 600, fontSize: 14 }}>
              Scheduled Date
            </Typography>
          </Box>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              value={formData.scheduledDate}
              onChange={date => handleChange('scheduledDate', date)}
              slotProps={{
                textField: {
                  size: 'small',
                  fullWidth: true,
                  InputProps: {
                    startAdornment: (
                      <InputAdornment position='start'>
                        <CalendarTodayIcon sx={{ fontSize: 18, color: '#8C8AA0' }} />
                      </InputAdornment>
                    ),
                  },
                },
              }}
              format='DD/MM/YY'
            />
          </LocalizationProvider>
        </Box>

        {/* File Upload Section */}
        <Box sx={{ mb: 3 }}>
          <Box
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            sx={{
              border: '2px dashed #D1D5DB',
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              backgroundColor: dragActive ? '#F3F4F6' : '#fff',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <Typography
              variant='body2'
              sx={{ mb: 2, color: '#6B7280', fontSize: 13 }}
            >
              Drag and drop your file here
            </Typography>
            <Typography
              variant='body2'
              sx={{ mb: 2, color: '#9CA3AF', fontSize: 12 }}
            >
              --OR--
            </Typography>
            <input
              type='file'
              id='file-upload'
              multiple
              style={{ display: 'none' }}
              onChange={e => handleFileSelect(e.target.files)}
            />
            <label htmlFor='file-upload'>
              <Button
                component='span'
                variant='contained'
                startIcon={<UploadFileIcon />}
                sx={{
                  bgcolor: '#1E1B4B',
                  color: '#fff',
                  textTransform: 'none',
                  '&:hover': {
                    bgcolor: '#2D2A5B',
                  },
                }}
              >
                Upload File
              </Button>
            </label>
          </Box>
        </Box>

        {/* Announcement Type Section */}
        <Box sx={{ mb: 3 }}>
          <Typography variant='subtitle1' sx={{ fontWeight: 600, fontSize: 14, mb: 2 }}>
            Announcement Type
          </Typography>
          <FormControl fullWidth size='small'>
            <InputLabel>Announcement Type</InputLabel>
            <Select
              value={formData.announcementType}
              label='Announcement Type'
              onChange={e => handleChange('announcementType', e.target.value)}
            >
              <MenuItem value='all'>All Departments</MenuItem>
              <MenuItem value='employee'>Employee</MenuItem>
              <MenuItem value='department'>Department</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Select Employee (conditional) */}
        {formData.announcementType === 'employee' && (
          <Box sx={{ mb: 3 }}>
            <Typography variant='subtitle1' sx={{ fontWeight: 600, fontSize: 14, mb: 2 }}>
              Select Employee
            </Typography>
            <FormControl fullWidth size='small'>
              <InputLabel>Select Employee</InputLabel>
              <Select
                value={formData.employeeId}
                label='Select Employee'
                onChange={e => handleChange('employeeId', e.target.value)}
              >
                {employees.map(emp => (
                  <MenuItem key={emp.id} value={emp.id}>
                    {emp.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        )}

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
          <Button
            onClick={handleClose}
            sx={{
              textTransform: 'none',
              color: '#6B7280',
              borderColor: '#D1D5DB',
              '&:hover': {
                borderColor: '#9CA3AF',
                bgcolor: '#F9FAFB',
              },
            }}
            variant='outlined'
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            variant='contained'
            sx={{
              bgcolor: '#1E1B4B',
              color: '#fff',
              textTransform: 'none',
              '&:hover': {
                bgcolor: '#2D2A5B',
              },
            }}
            disabled={!formData.title || !formData.description || !formData.announcementType}
          >
            Save
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default AddAnnouncementModal;

