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
import { Announcement } from '../../../types/announcement';

interface EditAnnouncementModalProps {
  open: boolean;
  onClose: () => void;
  announcement: Announcement | null;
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

const EditAnnouncementModal: React.FC<EditAnnouncementModalProps> = ({
  open,
  onClose,
  announcement,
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
  const [existingAttachments, setExistingAttachments] = useState<
    {
      documentUrl: string;
      fileName?: string;
      fileSize?: number;
      fileType?: string;
      metaData?: object;
    }[]
  >([]);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Store original values to detect changes
  const [originalData, setOriginalData] = useState<{
    title: string;
    description: string;
    scheduledDate: string | null;
    announcementType: string;
    departmentIds: string[];
    employeeIds: string[];
    attachments: {
      documentUrl: string;
      fileName?: string;
      fileSize?: number;
      fileType?: string;
      metaData?: object;
    }[];
  } | null>(null);

  // Pre-fill form when announcement is provided - NO API CALLS HERE, just use existing data
  useEffect(() => {
    if (open && announcement) {
      setIsInitialLoad(true);

      // Store original values for change detection
      const originalScheduledDate = announcement.scheduledDate
        ? announcement.scheduledDate
        : announcement.createdAt
          ? announcement.createdAt
          : null;

      const originalDeptIds =
        announcement.targetType === 'department'
          ? announcement.targetIds || []
          : [];
      const originalEmpIds =
        announcement.targetType === 'employee'
          ? announcement.targetIds || []
          : [];

      setOriginalData({
        title: announcement.title || announcement.announcementName || '',
        description: announcement.description || '',
        scheduledDate: originalScheduledDate,
        announcementType: announcement.targetType || 'all',
        departmentIds: originalDeptIds,
        employeeIds: originalEmpIds,
        attachments: announcement.attachments || [],
      });

      // Reset all state first
      setFormData({
        title: announcement.title || announcement.announcementName || '',
        description: announcement.description || '',
        scheduledDate: announcement.scheduledDate
          ? dayjs(announcement.scheduledDate)
          : announcement.createdAt
            ? dayjs(announcement.createdAt)
            : null,
        announcementType: announcement.targetType || 'all',
      });
      // Set target IDs based on type
      if (announcement.targetType === 'department') {
        setSelectedDepartmentIds(announcement.targetIds || []);
      } else if (announcement.targetType === 'employee') {
        setSelectedEmployeeIds(announcement.targetIds || []);
      } else {
        setSelectedDepartmentIds([]);
        setSelectedEmployeeIds([]);
      }
      setExistingAttachments(announcement.attachments || []);
      setSelectedFile(null);
      setUploadedFile(null);
      setError(null);
      setLoading(false);
      // Keep isInitialLoad as true - it will be set to false only when user changes announcementType
    } else if (!open) {
      // Reset form when modal closes
      setIsInitialLoad(true);
      setOriginalData(null);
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
      setExistingAttachments([]);
      setError(null);
      setLoading(false);
    }
  }, [open, announcement]);

  const handleChange = (field: string, value: any) => {
    // Mark that user has made a change (no longer initial load)
    if (isInitialLoad && field === 'announcementType') {
      setIsInitialLoad(false);
    }
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileSelect = async (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) return;

    const file = selectedFiles[0];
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

  // Helper function to check if any changes were made
  const hasChanges = (): boolean => {
    if (!originalData) return true; // If no original data, allow save (shouldn't happen)

    // Compare title
    if (formData.title.trim() !== originalData.title.trim()) return true;

    // Compare description
    if (formData.description.trim() !== originalData.description.trim())
      return true;

    // Compare scheduled date
    const currentScheduledDate = formData.scheduledDate
      ? formData.scheduledDate.toISOString()
      : null;
    if (currentScheduledDate !== originalData.scheduledDate) return true;

    // Compare announcement type
    if (formData.announcementType !== originalData.announcementType)
      return true;

    // Compare department IDs (sort arrays for comparison)
    const currentDeptIds = [...selectedDepartmentIds].sort().join(',');
    const originalDeptIds = [...originalData.departmentIds].sort().join(',');
    if (currentDeptIds !== originalDeptIds) return true;

    // Compare employee IDs (sort arrays for comparison)
    const currentEmpIds = [...selectedEmployeeIds].sort().join(',');
    const originalEmpIds = [...originalData.employeeIds].sort().join(',');
    if (currentEmpIds !== originalEmpIds) return true;

    // Compare attachments - check if new file was uploaded
    if (uploadedFile) return true;

    // Compare existing attachments count
    if (existingAttachments.length !== originalData.attachments.length)
      return true;

    return false;
  };

  const handleSave = async () => {
    setError(null);

    // Check if any changes were made - if not, don't call API
    if (!hasChanges()) {
      setError('No changes detected. Please make changes before updating.');
      return;
    }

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

    // Prepare attachments array - include existing attachments plus new upload
    const attachments = [
      ...existingAttachments,
      ...(uploadedFile
        ? [
            {
              documentUrl: uploadedFile.fileURL,
              fileName: uploadedFile.fileName,
              fileSize: selectedFile?.size,
              fileType: selectedFile?.type,
              metaData: {},
            },
          ]
        : []),
    ];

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
        attachments: attachments.length > 0 ? attachments : undefined,
      });

      if (result.success) {
        handleClose();
      } else {
        setError(
          result.message || 'Failed to update announcement. Please try again.'
        );
      }
    } catch (err: any) {
      setError(
        err?.message || 'Failed to update announcement. Please try again.'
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
    setExistingAttachments([]);
    setError(null);
    setLoading(false);
    onClose();
  };

  // Load departments when modal opens if announcement type is department (needed for dropdown to show selected values)
  useEffect(() => {
    if (
      open &&
      announcement &&
      announcement.targetType === 'department' &&
      workspaceDepartments.length === 0
    ) {
      const fetchDepts = async () => {
        setLoadingDepartments(true);
        try {
          await fetchWorkspaceDepartments({ force: true });
        } catch (err) {
          console.error('Error fetching departments:', err);
        } finally {
          setLoadingDepartments(false);
        }
      };
      fetchDepts();
    }
  }, [
    open,
    announcement?.targetType,
    workspaceDepartments.length,
    fetchWorkspaceDepartments,
  ]);

  // Load departments when user CHANGES announcement type to department
  useEffect(() => {
    if (isInitialLoad) return;

    if (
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
    formData.announcementType,
    workspaceDepartments.length,
    fetchWorkspaceDepartments,
    isInitialLoad,
  ]);

  // Load employees when modal opens if announcement type is employee (needed for dropdown to show selected values)
  useEffect(() => {
    if (
      open &&
      announcement &&
      announcement.targetType === 'employee' &&
      employees.length === 0
    ) {
      const fetchEmps = async () => {
        setLoadingEmployees(true);
        try {
          const empResponse = await fetchEmployees(1, 1000);

          let empList: any[] = [];
          if (Array.isArray(empResponse)) {
            empList = empResponse;
          } else if (empResponse?.data?.page) {
            empList = empResponse.data.page;
          } else if (empResponse?.page) {
            empList = empResponse.page;
          }

          const mappedEmployees = empList.map((e: any) => ({
            id: e.id || e.employee_id,
            name: e.name || e.employee_name || 'Unknown',
          }));

          setEmployees(mappedEmployees);
        } catch (err) {
          console.error('Error fetching employees:', err);
        } finally {
          setLoadingEmployees(false);
        }
      };
      fetchEmps();
    }
  }, [open, announcement?.targetType, employees.length]);

  // Load employees when user CHANGES announcement type to employee
  useEffect(() => {
    if (isInitialLoad) return;

    if (formData.announcementType === 'employee' && employees.length === 0) {
      const fetchEmps = async () => {
        setLoadingEmployees(true);
        try {
          const empResponse = await fetchEmployees(1, 1000);

          let empList: any[] = [];
          if (Array.isArray(empResponse)) {
            empList = empResponse;
          } else if (empResponse?.data?.page) {
            empList = empResponse.data.page;
          } else if (empResponse?.page) {
            empList = empResponse.page;
          }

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
  }, [formData.announcementType, employees.length, isInitialLoad]);

  // Map workspace departments to the format needed
  // Use workspaceDepartmentId (UUID) for announcements, as that's what the API expects
  const departments = workspaceDepartments.map((dept: any) => ({
    id: dept.workspaceDepartmentId || dept.workspace_department_id || dept.id, // UUID for announcements
    name: dept.name || dept.department_name,
  }));

  if (!announcement) return null;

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
          Edit Announcement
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
          {existingAttachments.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <Typography
                variant='body2'
                sx={{ mb: 1, fontSize: 13, fontWeight: 500 }}
              >
                Existing Attachments:
              </Typography>
              {existingAttachments.map((att, idx) => (
                <Box
                  key={idx}
                  sx={{
                    mb: 1,
                    p: 1,
                    bgcolor: '#fff',
                    borderRadius: 1,
                    border: '1px solid #E5E7EB',
                  }}
                >
                  <Typography
                    variant='body2'
                    sx={{ fontSize: 12, color: '#6B7280' }}
                  >
                    {att.fileName || 'Attachment'}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}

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
                  id='file-upload-edit'
                  style={{ display: 'none' }}
                  onChange={e => handleFileSelect(e.target.files)}
                  disabled={uploadingFile}
                />
                <label htmlFor='file-upload-edit'>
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
            {loading || uploadingFile ? 'Updating...' : 'Update'}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default EditAnnouncementModal;
