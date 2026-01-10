import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CloseIcon from '@mui/icons-material/Close';
import DescriptionIcon from '@mui/icons-material/Description';
import UploadFileIcon from '@mui/icons-material/UploadFile';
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
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs, { Dayjs } from 'dayjs';
import React, { useState, useEffect } from 'react';

import {
  fetchEmployees,
  uploadFile,
  UploadResponse,
} from '../../../services/employeeService';
import { useWorkspaceMasterStore } from '../../../store/useWorkspaceMasterStore';

interface AddAnnouncementModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    title: string;
    description: string;
    scheduledDate: string;
    announcementType: string;
    employeeIds?: string[];
    departmentIds?: string[];
    attachments?: {
      documentUrl: string;
      fileName?: string;
      fileSize?: number;
      fileType?: string;
      metaData?: object;
    }[];
  }) => Promise<{ success: boolean; message?: string }>;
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
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileSelect = async (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) return;

    const file = selectedFiles[0]; // Only handle single file for now
    setSelectedFile(file);
    setError(null);
    setUploadingFile(true);

    try {
      const uploadResponse = await uploadFile(file, progress => {
        console.log('Upload progress:', progress);
      });

      if (uploadResponse?.fileURL) {
        setUploadedFile(uploadResponse);
      } else {
        throw new Error('File upload failed - no URL returned');
      }
    } catch (err: any) {
      console.error('Error uploading file:', err);
      setError(err?.message || 'Failed to upload file. Please try again.');
      setSelectedFile(null);
      setUploadedFile(null);
    } finally {
      setUploadingFile(false);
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

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await handleFileSelect(e.dataTransfer.files);
    }
  };

  const handleSave = async () => {
    setError(null);

    // Basic validation
    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }
    if (!formData.description.trim()) {
      setError('Description is required');
      return;
    }
    if (!formData.scheduledDate) {
      setError('Date and time is required');
      return;
    }
    if (!formData.announcementType) {
      setError('Please select an announcement type');
      return;
    }

    // Validate target selection
    if (
      formData.announcementType === 'department' &&
      selectedDepartmentIds.length === 0
    ) {
      setError('Please select at least one department');
      return;
    }
    if (
      formData.announcementType === 'employee' &&
      selectedEmployeeIds.length === 0
    ) {
      setError('Please select at least one employee');
      return;
    }

    // If file was selected but not uploaded yet, upload it now
    if (selectedFile && !uploadedFile) {
      setLoading(true);
      try {
        const uploadResponse = await uploadFile(selectedFile);
        if (uploadResponse?.fileURL) {
          setUploadedFile(uploadResponse);
        } else {
          setError('File upload failed. Please try again.');
          setLoading(false);
          return;
        }
      } catch (err: any) {
        setError(err?.message || 'Failed to upload file. Please try again.');
        setLoading(false);
        return;
      }
      setLoading(false);
    }

    // Prepare attachments array if file was uploaded
    const attachments = uploadedFile
      ? [
          {
            documentUrl: uploadedFile.fileURL,
            fileName: uploadedFile.fileName,
            fileSize: selectedFile?.size,
            fileType: selectedFile?.type,
            metaData: {},
          },
        ]
      : undefined;

    setLoading(true);
    try {
      const result = await onSave({
        title: formData.title.trim(),
        description: formData.description.trim(),
        scheduledDate: formData.scheduledDate.toISOString(),
        announcementType: formData.announcementType,
        employeeIds:
          formData.announcementType === 'employee'
            ? selectedEmployeeIds
            : undefined,
        departmentIds:
          formData.announcementType === 'department'
            ? selectedDepartmentIds
            : undefined,
        attachments,
      });

      if (result.success) {
        // Close modal only on success
        handleClose();
      } else {
        // Show error if save failed
        setError(
          result.message || 'Failed to create announcement. Please try again.'
        );
      }
    } catch (err: any) {
      setError(
        err?.message || 'Failed to create announcement. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      title: '',
      description: '',
      scheduledDate: null,
      announcementType: '',
    });
    setSelectedDepartmentIds([]);
    setSelectedEmployeeIds([]);
    setSelectedFile(null);
    setUploadedFile(null);
    setError(null);
    setLoading(false);
    onClose();
  };

  const { fetchWorkspaceDepartments, departments: workspaceDepartments } =
    useWorkspaceMasterStore();
  const [employees, setEmployees] = useState<{ id: string; name: string }[]>(
    []
  );
  const [selectedDepartmentIds, setSelectedDepartmentIds] = useState<string[]>(
    []
  );
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<UploadResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Lazy load departments only when user selects department type
  useEffect(() => {
    if (
      open &&
      formData.announcementType === 'department' &&
      workspaceDepartments.length === 0
    ) {
      const fetchDepts = async () => {
        setLoadingDepartments(true);
        try {
          await fetchWorkspaceDepartments({ force: true });
        } catch (err) {
          console.error('Error fetching departments:', err);
          setError('Failed to load departments. Please try again.');
        } finally {
          setLoadingDepartments(false);
        }
      };
      fetchDepts();
    }
  }, [
    open,
    formData.announcementType,
    workspaceDepartments.length,
    fetchWorkspaceDepartments,
  ]);

  // Lazy load employees only when user selects employee type
  useEffect(() => {
    if (
      open &&
      formData.announcementType === 'employee' &&
      employees.length === 0
    ) {
      const fetchEmps = async () => {
        setLoadingEmployees(true);
        try {
          const empResponse = await fetchEmployees(1, 1000);

          // Parse employees - handle different response structures
          let empList: any[] = [];
          if (Array.isArray(empResponse)) {
            empList = empResponse;
          } else if (empResponse?.data?.page) {
            empList = empResponse.data.page;
          } else if (empResponse?.page) {
            empList = empResponse.page;
          }

          // Map to consistent format
          const mappedEmployees = empList.map((e: any) => ({
            id: e.id || e.employee_id,
            name: e.name || e.employee_name || 'Unknown',
          }));

          setEmployees(mappedEmployees);
        } catch (err) {
          console.error('Error fetching employees:', err);
          setError('Failed to load employees. Please try again.');
        } finally {
          setLoadingEmployees(false);
        }
      };
      fetchEmps();
    }
  }, [open, formData.announcementType, employees.length]);

  // Map workspace departments to the format needed
  // Use workspaceDepartmentId (UUID) for announcements, as that's what the API expects
  const departments = workspaceDepartments.map((dept: any) => ({
    id: dept.workspaceDepartmentId || dept.workspace_department_id || dept.id, // UUID for announcements
    name: dept.name || dept.department_name,
  }));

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
        {error && (
          <Box
            sx={{
              mb: 2,
              p: 2,
              backgroundColor: '#FEE2E2',
              border: '1px solid #FCA5A5',
              borderRadius: 1,
              color: '#DC2626',
            }}
          >
            <Typography sx={{ fontSize: 13 }}>{error}</Typography>
          </Box>
        )}

        {/* Basic Details Section */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <DescriptionIcon sx={{ fontSize: 20, color: '#1E1B4B' }} />
            <Typography
              variant='subtitle1'
              sx={{ fontWeight: 600, fontSize: 14 }}
            >
              Basic Details
            </Typography>
          </Box>

          <TextField
            label='Title *'
            fullWidth
            required
            value={formData.title}
            onChange={e => handleChange('title', e.target.value)}
            sx={{ mb: 2 }}
            size='small'
          />

          <TextField
            label='Description *'
            fullWidth
            required
            multiline
            rows={4}
            value={formData.description}
            onChange={e => handleChange('description', e.target.value)}
            placeholder='Briefly describe the announcement'
            size='small'
          />
        </Box>

        {/* Scheduled Date & Time Section */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <CalendarTodayIcon sx={{ fontSize: 20, color: '#1E1B4B' }} />
            <Typography
              variant='subtitle1'
              sx={{ fontWeight: 600, fontSize: 14 }}
            >
              Scheduled Date & Time *
            </Typography>
          </Box>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateTimePicker
              value={formData.scheduledDate}
              onChange={date => handleChange('scheduledDate', date)}
              slotProps={{
                textField: {
                  size: 'small',
                  fullWidth: true,
                  required: true,
                  InputProps: {
                    startAdornment: (
                      <InputAdornment position='start'>
                        <CalendarTodayIcon
                          sx={{ fontSize: 18, color: '#8C8AA0' }}
                        />
                      </InputAdornment>
                    ),
                  },
                },
              }}
              format='DD/MM/YYYY HH:mm'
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
              cursor: uploadingFile ? 'wait' : 'pointer',
              transition: 'all 0.2s',
              opacity: uploadingFile ? 0.6 : 1,
            }}
          >
            {uploadingFile ? (
              <Typography
                variant='body2'
                sx={{ color: '#6B7280', fontSize: 13 }}
              >
                Uploading file...
              </Typography>
            ) : uploadedFile ? (
              <>
                <Typography
                  variant='body2'
                  sx={{
                    mb: 1,
                    color: '#10B981',
                    fontSize: 13,
                    fontWeight: 500,
                  }}
                >
                  ✓ File uploaded successfully
                </Typography>
                <Typography
                  variant='body2'
                  sx={{ mb: 2, color: '#6B7280', fontSize: 12 }}
                >
                  {uploadedFile.fileName}
                </Typography>
                <Button
                  variant='outlined'
                  size='small'
                  onClick={() => {
                    setSelectedFile(null);
                    setUploadedFile(null);
                  }}
                  sx={{
                    textTransform: 'none',
                    borderColor: '#DC2626',
                    color: '#DC2626',
                    '&:hover': {
                      borderColor: '#B91C1C',
                      bgcolor: '#FEE2E2',
                    },
                  }}
                >
                  Remove File
                </Button>
              </>
            ) : (
              <>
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
                  style={{ display: 'none' }}
                  onChange={e => handleFileSelect(e.target.files)}
                  disabled={uploadingFile}
                />
                <label htmlFor='file-upload'>
                  <Button
                    component='span'
                    variant='contained'
                    startIcon={<UploadFileIcon />}
                    disabled={uploadingFile}
                    sx={{
                      bgcolor: '#1E1B4B',
                      color: '#fff',
                      textTransform: 'none',
                      '&:hover': {
                        bgcolor: '#2D2A5B',
                      },
                      '&:disabled': {
                        bgcolor: '#9CA3AF',
                      },
                    }}
                  >
                    Upload File
                  </Button>
                </label>
              </>
            )}
          </Box>
        </Box>

        {/* Announcement Type Section */}
        <Box sx={{ mb: 3 }}>
          <Typography
            variant='subtitle1'
            sx={{ fontWeight: 600, fontSize: 14, mb: 2 }}
          >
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

        {/* Select Department (conditional) */}
        {formData.announcementType === 'department' && (
          <Box sx={{ mb: 3 }}>
            <Typography
              variant='subtitle1'
              sx={{ fontWeight: 600, fontSize: 14, mb: 2 }}
            >
              Select Department(s)
            </Typography>
            <FormControl fullWidth size='small'>
              <InputLabel>Select Department(s)</InputLabel>
              <Select
                multiple
                value={selectedDepartmentIds}
                label='Select Department(s)'
                onChange={e =>
                  setSelectedDepartmentIds(e.target.value as string[])
                }
                disabled={loadingDepartments}
                renderValue={selected =>
                  loadingDepartments
                    ? 'Loading departments...'
                    : (selected as string[])
                        .map(id => departments.find(d => d.id === id)?.name)
                        .filter(Boolean)
                        .join(', ')
                }
              >
                {loadingDepartments ? (
                  <MenuItem disabled>Loading departments...</MenuItem>
                ) : (
                  departments.map(dept => (
                    <MenuItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </MenuItem>
                  ))
                )}
              </Select>
            </FormControl>
          </Box>
        )}

        {/* Select Employee(s) (conditional) */}
        {formData.announcementType === 'employee' && (
          <Box sx={{ mb: 3 }}>
            <Typography
              variant='subtitle1'
              sx={{ fontWeight: 600, fontSize: 14, mb: 2 }}
            >
              Select Employee(s)
            </Typography>
            <FormControl fullWidth size='small'>
              <InputLabel>Select Employee(s)</InputLabel>
              <Select
                multiple
                value={selectedEmployeeIds}
                label='Select Employee(s)'
                onChange={e =>
                  setSelectedEmployeeIds(e.target.value as string[])
                }
                disabled={loadingEmployees}
                renderValue={selected =>
                  loadingEmployees
                    ? 'Loading employees...'
                    : (selected as string[])
                        .map(id => employees.find(e => e.id === id)?.name)
                        .filter(Boolean)
                        .join(', ')
                }
              >
                {loadingEmployees ? (
                  <MenuItem disabled>Loading employees...</MenuItem>
                ) : (
                  employees.map(emp => (
                    <MenuItem key={emp.id} value={emp.id}>
                      {emp.name}
                    </MenuItem>
                  ))
                )}
              </Select>
            </FormControl>
          </Box>
        )}

        {/* Action Buttons */}
        <Box
          sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}
        >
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
            disabled={
              loading ||
              uploadingFile ||
              !formData.title ||
              !formData.description ||
              !formData.scheduledDate ||
              !formData.announcementType
            }
          >
            {loading || uploadingFile ? 'Saving...' : 'Save'}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default AddAnnouncementModal;
