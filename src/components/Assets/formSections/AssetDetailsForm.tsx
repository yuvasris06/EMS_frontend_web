import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Box,
  Button,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
  CircularProgress,
  Alert,
} from '@mui/material';
import React, { useRef, useState, useCallback, useEffect } from 'react';
import { ZodIssue } from 'zod';

import { assetFormSchema } from '../../../components/Schema/assetFormSchema';
import { fetchEmployees, fetchUsers } from '../../../services/employeeService';
import { useFileStore } from '../../../store/useFileUploadStore';

import {
  AssetFieldGrid,
  AssetFormSection,
  fieldStyle,
} from './AssetFormLayout';

export interface AssetImage {
  id: string;
  name: string;
  preview: string;
  file?: File; // Store the original File object for upload
  fileURL?: string; // Store the uploaded URL
  uploadKey?: string; // Store the key used in file store
  isUploading?: boolean; // Track upload status
  uploadError?: string; // Track upload errors
}

export interface AssetDetailsFormState {
  assetName: string;
  modelName: string;
  category: string;
  assetType: string;
  uniqueId: string;
  assignedFrom: string;
  amount: string;
  identificationName: string;
  identificationType: string;
  assignedTo: string;
  maintainedBy: string;
  assignedBy: string;
  remark: string;
  images: AssetImage[];
}

interface AssetDetailsFormProps {
  values: AssetDetailsFormState & {
    minimalEmployeeOptions?: Array<{
      id: string;
      name: string;
      userId?: string;
    }>;
    minimalUserOptions?: Array<{ id: string; name: string; email?: string }>;
  };
  onChange: (values: AssetDetailsFormState) => void;
  onSubmit: () => void;
  onCancel: () => void;
  disabled?: boolean;
  onValidationError?: (errors: Record<string, string>) => void;
  preloadEmployees?: boolean; // If true, load employees on mount (for edit mode)
}

const categoryOptions = [
  'IT Equipment',
  'Laptop',
  'Desktop',
  'Monitor',
  'Keyboard',
  'Mouse',
  'Printer',
  'Scanner',
  'Projector',
  'Network Equipment',
  'Router',
  'Switch',
  'Access Point',
  'Phone',
  'Mobile Device',
  'Tablet',
  'Server',
  'Storage Device',
  'Furniture',
  'Chair',
  'Desk',
  'Cabinet',
  'Vehicle',
  'Tools',
  'Software License',
  'Other',
];

interface EmployeeOption {
  id: string; // Employee ID (for display)
  userId: string; // User ID from auth.users (for API)
  name: string;
  employeeCode?: string;
  email?: string; // Email for matching assignedBy values
}

interface UserOption {
  id: string; // User ID from auth.users
  email: string; // User email
  name?: string; // User name (if available from employee association)
}

const AssetDetailsForm: React.FC<AssetDetailsFormProps> = ({
  values,
  onChange,
  onSubmit,
  onCancel,
  disabled = false,
  onValidationError,
  preloadEmployees = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { uploadFileAction, removeFile } = useFileStore();
  const [employeeOptions, setEmployeeOptions] = useState<EmployeeOption[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [employeesLoaded, setEmployeesLoaded] = useState(false);
  const loadingRef = useRef(false); // Ref to prevent multiple simultaneous API calls

  // Separate state for users (for "Assigned By" dropdown)
  const [userOptions, setUserOptions] = useState<UserOption[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const loadingUsersRef = useRef(false); // Ref to prevent multiple simultaneous API calls

  // Initialize options from minimal options passed from EditAssetPage (for display without API calls)
  // This runs whenever minimal options are provided, ensuring dropdowns can display values immediately
  useEffect(() => {
    if (
      values.minimalEmployeeOptions &&
      values.minimalEmployeeOptions.length > 0
    ) {
      const minimalOptions: EmployeeOption[] =
        values.minimalEmployeeOptions.map(opt => ({
          id: opt.id,
          userId: opt.userId || opt.id, // Use id as userId fallback
          name: opt.name,
        }));
      // Only set if we don't have options yet, or merge with existing
      if (employeeOptions.length === 0) {
        setEmployeeOptions(minimalOptions);
      } else {
        // Merge to avoid duplicates
        const merged = [...minimalOptions, ...employeeOptions];
        const unique = Array.from(
          new Map(merged.map(opt => [opt.id, opt])).values()
        );
        setEmployeeOptions(unique);
      }
    }
    if (values.minimalUserOptions && values.minimalUserOptions.length > 0) {
      const minimalOptions: UserOption[] = values.minimalUserOptions.map(
        opt => ({
          id: opt.id,
          email: opt.email || opt.id, // Use id as email fallback
          name: opt.name || opt.email || 'Unknown User',
        })
      );
      // Only set if we don't have options yet, or merge with existing
      if (userOptions.length === 0) {
        setUserOptions(minimalOptions);
      } else {
        // Merge to avoid duplicates
        const merged = [...minimalOptions, ...userOptions];
        const unique = Array.from(
          new Map(merged.map(opt => [opt.id, opt])).values()
        );
        setUserOptions(unique);
      }
    }
  }, [
    values.minimalEmployeeOptions,
    values.minimalUserOptions,
    values.assignedTo,
    values.maintainedBy,
    values.assignedBy,
  ]);

  const [errors, setErrors] = useState<
    Partial<Record<keyof AssetDetailsFormState, string>>
  >({});

  // Lazy load employees - fetch when dropdown is opened
  // Using useCallback to memoize and prevent multiple simultaneous calls
  const loadEmployees = useCallback(async () => {
    // If already loaded, don't fetch again (use cached data)
    if (employeesLoaded) {
      return;
    }

    // If currently loading, don't start another request (wait for current one)
    if (loadingRef.current || loadingEmployees) {
      return;
    }

    loadingRef.current = true;
    setLoadingEmployees(true);
    try {
      // Fetch all employees (with a high limit to get all)
      const response = await fetchEmployees(1, 1000);

      // Parse the response - handle different response formats
      let employees: any[] = [];
      if (Array.isArray(response)) {
        employees = response;
      } else if (response?.page) {
        employees = response.page;
      } else if (response?.employees) {
        employees = response.employees;
      } else if (response?.data) {
        employees = Array.isArray(response.data) ? response.data : [];
      }

      // Map employees to dropdown options
      // Note: Backend expects user_id (from auth.users) for assignedTo/maintainedBy
      // The employee API now returns user_id in the response
      const mappedEmployees: EmployeeOption[] = employees
        .map((emp: any) => {
          // Get user_id from response (backend now includes it)
          const userId = emp.userId || emp.user_id || emp.user?.id || null;

          return {
            id: emp.id || emp.employeeId || emp.employee_id || '',
            userId: userId || '', // User ID from auth.users (required for asset assignment)
            name: emp.name || emp.fullName || emp.full_name || 'Unknown',
            employeeCode:
              emp.employeeCode ||
              emp.employee_code ||
              emp.displayId ||
              undefined,
            email:
              emp.email ||
              emp.workEmail ||
              emp.emailId ||
              emp.email_id ||
              emp.userEmail ||
              undefined, // Add email for matching assignedBy (workEmail is mapped from email in backend)
          };
        })
        .filter((emp: EmployeeOption) => {
          // Only include employees that have both id and userId
          const hasValidIds = emp.id && emp.userId;
          return hasValidIds && emp.name !== 'Unknown';
        });

      // Merge with minimal options if they exist (for immediate display)
      const existingMinimal = values.minimalEmployeeOptions || [];
      const mergedOptions = [
        ...existingMinimal.map(opt => ({
          id: opt.id,
          userId: opt.userId || opt.id,
          name: opt.name,
          employeeCode: undefined,
          email: undefined,
        })),
        ...mappedEmployees,
      ];
      // Remove duplicates by ID
      const uniqueOptions = Array.from(
        new Map(mergedOptions.map(opt => [opt.id, opt])).values()
      );
      setEmployeeOptions(uniqueOptions);
      setEmployeesLoaded(true);
    } catch (error) {
      // Keep empty array on error
      setEmployeeOptions([]);
    } finally {
      setLoadingEmployees(false);
      loadingRef.current = false;
    }
  }, [employeesLoaded, loadingEmployees]);

  // Load users for "Assigned By" dropdown (separate from employees)
  const loadUsers = useCallback(async () => {
    // If already loaded, don't fetch again (use cached data)
    if (usersLoaded) {
      return;
    }

    // If currently loading, don't start another request (wait for current one)
    if (loadingUsersRef.current || loadingUsers) {
      return;
    }

    loadingUsersRef.current = true;
    setLoadingUsers(true);
    try {
      // Fetch all users (with a high limit to get all)
      const response = await fetchUsers(1, 1000);

      // Parse the response - backend returns { page: [...], totalCount: ..., ... }
      let users: any[] = [];
      if (Array.isArray(response)) {
        users = response;
      } else if (response?.page && Array.isArray(response.page)) {
        users = response.page;
      } else if (response?.users && Array.isArray(response.users)) {
        users = response.users;
      } else if (response?.data) {
        if (Array.isArray(response.data)) {
          users = response.data;
        } else if (response.data?.page && Array.isArray(response.data.page)) {
          users = response.data.page;
        }
      }

      // Map users to dropdown options
      // For "Assigned By", we need user IDs from auth.users
      const mappedUsers: UserOption[] = users
        .map((user: any) => {
          // Backend returns: { id, email, email_id, name }
          // name comes from associated employee if available, otherwise email
          const name =
            user.name || user.email_id || user.email || 'Unknown User';
          const email = user.email_id || user.email || '';

          return {
            id: user.id || '',
            email: email,
            name: name,
          };
        })
        .filter((user: UserOption) => {
          // Only include users that have both id and email
          const hasValidData = user.id && user.email;
          return hasValidData;
        });

      // Merge with minimal options if they exist (for immediate display)
      const existingMinimal = values.minimalUserOptions || [];
      const mergedOptions = [
        ...existingMinimal.map(opt => ({
          id: opt.id,
          email: opt.email || opt.id,
          name: opt.name || opt.email || 'Unknown User',
        })),
        ...mappedUsers,
      ];
      // Remove duplicates by ID
      const uniqueOptions = Array.from(
        new Map(mergedOptions.map(opt => [opt.id, opt])).values()
      );
      setUserOptions(uniqueOptions);
      setUsersLoaded(true);
    } catch (error: any) {
      // Keep empty array on error - will fall back to employees
      setUserOptions([]);
      // Still mark as loaded to prevent infinite retries
      setUsersLoaded(true);
    } finally {
      setLoadingUsers(false);
      loadingUsersRef.current = false;
    }
  }, [usersLoaded, loadingUsers]);

  // Pre-load employees and users if in edit mode (when preloadEmployees is true)
  // Note: Backend now returns IDs directly, so preloading is only needed for backward compatibility
  // If backend always returns IDs, we can set preloadEmployees={false} to avoid API calls
  useEffect(() => {
    if (
      preloadEmployees &&
      !employeesLoaded &&
      !loadingEmployees &&
      !loadingRef.current
    ) {
      loadEmployees();
    }
    if (
      preloadEmployees &&
      !usersLoaded &&
      !loadingUsers &&
      !loadingUsersRef.current
    ) {
      loadUsers();
    }
  }, [
    preloadEmployees,
    employeesLoaded,
    loadingEmployees,
    loadEmployees,
    usersLoaded,
    loadingUsers,
    loadUsers,
  ]);

  // Map dropdown values from names/emails to IDs after employees/users are loaded
  // This handles the case when EditAssetPage passes names/emails instead of IDs
  // Works both when preloadEmployees is true (edit mode) and when dropdowns are opened (lazy loading)
  useEffect(() => {
    // Don't map if values are already UUIDs (already mapped)
    if (!values.assignedTo && !values.maintainedBy && !values.assignedBy)
      return;

    // Check if values need mapping (they're names/emails, not UUIDs)
    const needsMapping = {
      assignedTo:
        values.assignedTo &&
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          values.assignedTo
        ),
      maintainedBy:
        values.maintainedBy &&
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          values.maintainedBy
        ),
      assignedBy:
        values.assignedBy &&
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          values.assignedBy
        ),
    };

    // Map assignedTo and maintainedBy from employee names to IDs
    if (
      employeesLoaded &&
      employeeOptions.length > 0 &&
      (needsMapping.assignedTo || needsMapping.maintainedBy)
    ) {
      const updates: Partial<AssetDetailsFormState> = {};

      if (needsMapping.assignedTo && values.assignedTo) {
        const assignedEmployee = employeeOptions.find(
          emp =>
            emp.name === values.assignedTo ||
            emp.name?.toUpperCase() === values.assignedTo?.toUpperCase()
        );
        if (assignedEmployee) {
          updates.assignedTo = assignedEmployee.id;
        }
      }

      if (needsMapping.maintainedBy && values.maintainedBy) {
        const maintainedEmployee = employeeOptions.find(
          emp =>
            emp.name === values.maintainedBy ||
            emp.name?.toUpperCase() === values.maintainedBy?.toUpperCase()
        );
        if (maintainedEmployee) {
          updates.maintainedBy = maintainedEmployee.id;
        }
      }

      if (Object.keys(updates).length > 0) {
        onChange({ ...values, ...updates });
      }
    }

    // Map assignedBy from name/email to user ID
    // Backend now returns name for assignedBy, but we also support email for backward compatibility
    // Priority: Try userOptions first (since that's what the dropdown uses), then fall back to employeeOptions
    if (needsMapping.assignedBy && values.assignedBy) {
      let mappedUserId: string | null = null;
      const assignedByValue = values.assignedBy.toLowerCase();

      // First, try to find in userOptions (users from auth.users API)
      if (usersLoaded && userOptions.length > 0) {
        const matchingUser = userOptions.find(user => {
          const userName = user.name?.toLowerCase() || '';
          const userEmail = user.email?.toLowerCase() || '';
          // Try matching by name first (backend returns name), then by email (backward compatibility)
          return userName === assignedByValue || userEmail === assignedByValue;
        });
        if (matchingUser) {
          mappedUserId = matchingUser.id;
        }
      }

      // If not found in userOptions, try employeeOptions as fallback
      if (!mappedUserId && employeesLoaded && employeeOptions.length > 0) {
        const assignedByEmployee = employeeOptions.find(emp => {
          const empName = emp.name?.toLowerCase() || '';
          const empEmail = emp.email?.toLowerCase() || '';
          // Try matching by name first (backend returns name), then by email (backward compatibility)
          return empName === assignedByValue || empEmail === assignedByValue;
        });
        if (assignedByEmployee && assignedByEmployee.userId) {
          mappedUserId = assignedByEmployee.userId;
        }
      }

      // Update the value if mapping was successful
      if (mappedUserId) {
        onChange({ ...values, assignedBy: mappedUserId });
      }
    }
  }, [
    employeesLoaded,
    employeeOptions,
    usersLoaded,
    userOptions,
    values,
    onChange,
  ]);

  // Field validation
  const validateField = (field: keyof AssetDetailsFormState, value: string) => {
    const result = assetFormSchema.safeParse({ ...values, [field]: value });
    if (!result.success) {
      const err = result.error.issues.find(
        (e: ZodIssue) => e.path[0] === field
      );
      setErrors(prev => ({ ...prev, [field]: err?.message || '' }));
    } else {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleFieldChange = (
    field: keyof AssetDetailsFormState,
    value: string
  ) => {
    onChange({ ...values, [field]: value });
    validateField(field, value);
  };

  const handleImagesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    // Create image objects with local previews first
    const newImages: AssetImage[] = Array.from(files).map(file => ({
      id: `${file.name}-${Date.now()}-${crypto.randomUUID()}`,
      name: file.name,
      preview: URL.createObjectURL(file),
      file: file,
      isUploading: true,
    }));

    // Add images to form state immediately (for preview)
    let currentImages = [...values.images, ...newImages];
    onChange({ ...values, images: currentImages });

    // Upload each image immediately
    for (let i = 0; i < newImages.length; i++) {
      const image = newImages[i];
      if (image.file) {
        try {
          const uploadKey = `asset-image-${image.id}`;
          const uploadResult = await uploadFileAction(image.file!, uploadKey);

          if (uploadResult?.fileURL) {
            // Update the image with uploaded URL
            currentImages = currentImages.map(img =>
              img.id === image.id
                ? {
                    ...img,
                    fileURL: uploadResult.fileURL,
                    uploadKey,
                    isUploading: false,
                    uploadError: undefined,
                  }
                : img
            );
            onChange({ ...values, images: currentImages });
          } else {
            // Upload failed
            currentImages = currentImages.map(img =>
              img.id === image.id
                ? {
                    ...img,
                    isUploading: false,
                    uploadError: 'Upload failed. Please try again.',
                  }
                : img
            );
            onChange({ ...values, images: currentImages });
          }
        } catch (error: any) {
          currentImages = currentImages.map(img =>
            img.id === image.id
              ? {
                  ...img,
                  isUploading: false,
                  uploadError: error?.message || 'Upload failed',
                }
              : img
          );
          onChange({ ...values, images: currentImages });
        }
      }
    }
  };

  const handleRemoveImage = (id: string) => {
    const removed = values.images.find(img => img.id === id);
    if (removed) {
      // Revoke local preview URL
      if (removed.preview && !removed.fileURL) {
        URL.revokeObjectURL(removed.preview);
      }
      // Remove from file store if uploaded
      if (removed.uploadKey) {
        removeFile(removed.uploadKey);
      }
    }
    onChange({ ...values, images: values.images.filter(img => img.id !== id) });
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, md: 3 },
        borderRadius: 2,
        border: '1px solid #ECEFF3',
        backgroundColor: '#fff',
      }}
    >
      <input
        type='file'
        accept='image/*'
        multiple
        hidden
        ref={fileInputRef}
        onChange={event => {
          handleImagesSelected(event.target.files);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }}
      />

      <AssetFormSection
        title='Asset Photos'
        description='Upload multiple images or documents that identify this asset.'
      >
        <Box
          sx={{
            border: '1px dashed #BEBED1',
            borderRadius: 2,
            p: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Stack direction='row' spacing={2} alignItems='center'>
            <CloudUploadIcon sx={{ color: '#1A165B', fontSize: 28 }} />
            <Box>
              <Typography fontWeight={600}>Drag & drop files here</Typography>
              <Typography variant='body2' color='text.secondary'>
                Supported formats: JPG, PNG, PDF (max 10MB each)
              </Typography>
            </Box>
          </Stack>
          <Button
            variant='contained'
            onClick={() => fileInputRef.current?.click()}
            sx={{
              textTransform: 'none',
              backgroundColor: '#1A165B',
              px: 3,
              '&:hover': { backgroundColor: '#120F3A' },
            }}
          >
            Select files
          </Button>
        </Box>

        {values.images.length > 0 && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(auto-fit, minmax(90px, 1fr))',
                sm: 'repeat(auto-fit, minmax(110px, 1fr))',
                md: 'repeat(auto-fit, minmax(120px, 1fr))',
              },
              gap: 1,
              mt: 2,
              width: '100%',
            }}
          >
            {values.images.map(image => (
              <Box
                key={image.id}
                sx={{
                  border: '1px solid #E5E5F0',
                  borderRadius: 2,
                  p: 1,
                  position: 'relative',
                  backgroundColor: '#F8F7FA',
                  cursor: 'pointer',
                }}
                onClick={() => {
                  const url = image.fileURL || image.preview;
                  if (url) window.open(url, '_blank');
                }}
              >
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    height: 90,
                    borderRadius: 1,
                    overflow: 'hidden',
                    backgroundColor: '#f0f0f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {image.isUploading ? (
                    <CircularProgress size={24} />
                  ) : image.uploadError ? (
                    <Alert severity='error' sx={{ p: 0.5, fontSize: '0.7rem' }}>
                      Error
                    </Alert>
                  ) : (
                    <Box
                      component='img'
                      src={image.fileURL || image.preview}
                      alt={image.name}
                      sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  )}
                </Box>
                <Typography
                  variant='caption'
                  sx={{
                    display: 'block',
                    mt: 0.5,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    color: image.uploadError ? 'error.main' : 'text.primary',
                  }}
                >
                  {image.name}
                </Typography>
                {image.uploadError && (
                  <Typography
                    variant='caption'
                    sx={{
                      display: 'block',
                      fontSize: '0.65rem',
                      color: 'error.main',
                      mt: 0.25,
                    }}
                  >
                    {image.uploadError}
                  </Typography>
                )}
                <IconButton
                  size='small'
                  color='error'
                  onClick={e => {
                    e.stopPropagation();
                    handleRemoveImage(image.id);
                  }}
                  sx={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    bgcolor: '#fff',
                  }}
                  disabled={image.isUploading}
                >
                  <DeleteOutlineIcon fontSize='small' />
                </IconButton>
              </Box>
            ))}
          </Box>
        )}
      </AssetFormSection>

      <AssetFormSection title='Asset Details'>
        <AssetFieldGrid columns={{ xs: 1, sm: 2, md: 3 }}>
          <TextField
            label='Asset Name'
            fullWidth
            value={values.assetName}
            onChange={event =>
              handleFieldChange('assetName', event.target.value)
            }
            error={!!errors.assetName}
            helperText={errors.assetName}
            sx={fieldStyle}
          />
          <TextField
            label='Model Name'
            fullWidth
            value={values.modelName}
            onChange={event =>
              handleFieldChange('modelName', event.target.value)
            }
            error={!!errors.modelName}
            helperText={errors.modelName}
            sx={fieldStyle}
          />
          <TextField
            select
            label='Category'
            fullWidth
            value={values.category}
            onChange={event =>
              handleFieldChange('category', event.target.value)
            }
            error={!!errors.category}
            helperText={errors.category}
            sx={fieldStyle}
          >
            {categoryOptions.map(option => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label='Type'
            fullWidth
            value={values.assetType}
            onChange={event =>
              handleFieldChange('assetType', event.target.value)
            }
            error={!!errors.assetType}
            helperText={errors.assetType}
            sx={fieldStyle}
          />
          <TextField
            label='Unique ID'
            fullWidth
            value={values.uniqueId}
            onChange={event =>
              handleFieldChange('uniqueId', event.target.value)
            }
            error={!!errors.uniqueId}
            helperText={errors.uniqueId}
            sx={fieldStyle}
          />
          <TextField
            label='Assigned From'
            type='date'
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={values.assignedFrom}
            onChange={event =>
              handleFieldChange('assignedFrom', event.target.value)
            }
            error={!!errors.assignedFrom}
            helperText={errors.assignedFrom}
            sx={fieldStyle}
          />
          <TextField
            label='Amount (₹)'
            fullWidth
            value={values.amount}
            onChange={event => handleFieldChange('amount', event.target.value)}
            error={!!errors.amount}
            helperText={errors.amount}
            sx={fieldStyle}
          />
        </AssetFieldGrid>
      </AssetFormSection>

      <AssetFormSection title='Identification & Assignment'>
        <AssetFieldGrid columns={{ xs: 1, sm: 2, md: 3 }}>
          <TextField
            label='Identification Name'
            fullWidth
            value={values.identificationName}
            onChange={event =>
              handleFieldChange('identificationName', event.target.value)
            }
            error={!!errors.identificationName}
            helperText={errors.identificationName}
            sx={fieldStyle}
          />
          <TextField
            label='Identification Type'
            fullWidth
            value={values.identificationType}
            onChange={event =>
              handleFieldChange('identificationType', event.target.value)
            }
            error={!!errors.identificationType}
            helperText={errors.identificationType}
            sx={fieldStyle}
          />
          <TextField
            select
            label='Assigned To'
            fullWidth
            value={values.assignedTo}
            onChange={event =>
              handleFieldChange('assignedTo', event.target.value)
            }
            SelectProps={{
              onOpen: () => {
                loadEmployees();
              },
            }}
            disabled={disabled}
            error={!!errors.assignedTo}
            helperText={
              errors.assignedTo ||
              (loadingEmployees ? 'Loading employees...' : '')
            }
            sx={fieldStyle}
          >
            {loadingEmployees && (
              <MenuItem disabled value=''>
                Loading employees...
              </MenuItem>
            )}
            {!loadingEmployees &&
              employeeOptions.length === 0 &&
              !values.assignedTo && (
                <MenuItem disabled value=''>
                  No employees available
                </MenuItem>
              )}
            {/* Show current value even if not in options list (for immediate display) */}
            {values.assignedTo &&
              !employeeOptions.find(opt => opt.id === values.assignedTo) && (
                <MenuItem disabled value={values.assignedTo}>
                  {values.minimalEmployeeOptions?.find(
                    opt => opt.id === values.assignedTo
                  )?.name || values.assignedTo}
                </MenuItem>
              )}
            {employeeOptions.map(employee => (
              <MenuItem key={employee.id} value={employee.id}>
                {employee.name}{' '}
                {employee.employeeCode ? `(${employee.employeeCode})` : ''}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label='Maintained By'
            fullWidth
            value={values.maintainedBy}
            onChange={event =>
              handleFieldChange('maintainedBy', event.target.value)
            }
            SelectProps={{
              onOpen: () => {
                loadEmployees();
              },
            }}
            disabled={disabled}
            error={!!errors.maintainedBy}
            helperText={
              errors.maintainedBy ||
              (loadingEmployees ? 'Loading employees...' : '')
            }
            sx={fieldStyle}
          >
            {loadingEmployees && (
              <MenuItem disabled value=''>
                Loading employees...
              </MenuItem>
            )}
            {!loadingEmployees &&
              employeeOptions.length === 0 &&
              !values.maintainedBy && (
                <MenuItem disabled value=''>
                  No employees available
                </MenuItem>
              )}
            {/* Show current value even if not in options list (for immediate display) */}
            {values.maintainedBy &&
              !employeeOptions.find(opt => opt.id === values.maintainedBy) && (
                <MenuItem disabled value={values.maintainedBy}>
                  {values.minimalEmployeeOptions?.find(
                    opt => opt.id === values.maintainedBy
                  )?.name || values.maintainedBy}
                </MenuItem>
              )}
            {employeeOptions.map(employee => (
              <MenuItem key={employee.id} value={employee.id}>
                {employee.name}{' '}
                {employee.employeeCode ? `(${employee.employeeCode})` : ''}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label='Assigned By'
            fullWidth
            value={values.assignedBy}
            onChange={event =>
              handleFieldChange('assignedBy', event.target.value)
            }
            SelectProps={{
              onOpen: () => {
                loadUsers();
              },
            }}
            disabled={disabled}
            error={!!errors.assignedBy}
            helperText={
              errors.assignedBy || (loadingUsers ? 'Loading users...' : '')
            }
            sx={fieldStyle}
          >
            {loadingUsers && (
              <MenuItem disabled value=''>
                Loading users...
              </MenuItem>
            )}
            {!loadingUsers &&
              userOptions.length === 0 &&
              usersLoaded &&
              !values.assignedBy && (
                <MenuItem
                  disabled
                  value=''
                  sx={{ fontStyle: 'italic', fontSize: '0.85rem' }}
                >
                  Users API not available - using employees
                </MenuItem>
              )}
            {/* Show current value even if not in options list (for immediate display) */}
            {values.assignedBy &&
              !userOptions.find(opt => opt.id === values.assignedBy) && (
                <MenuItem disabled value={values.assignedBy}>
                  {values.minimalUserOptions?.find(
                    opt => opt.id === values.assignedBy
                  )?.name || values.assignedBy}
                </MenuItem>
              )}
            {/* Show users if available */}
            {userOptions.length > 0 &&
              userOptions.map(user => (
                <MenuItem key={user.id} value={user.id}>
                  {user.name || user.email}
                </MenuItem>
              ))}
            {/* Fallback: If no users from API, show employees as fallback */}
            {!loadingUsers &&
              userOptions.length === 0 &&
              usersLoaded &&
              employeeOptions.length > 0 &&
              employeeOptions.map(employee => (
                <MenuItem
                  key={`fallback-${employee.id}`}
                  value={employee.userId}
                >
                  {employee.name}{' '}
                  {employee.employeeCode ? `(${employee.employeeCode})` : ''}
                </MenuItem>
              ))}
          </TextField>
        </AssetFieldGrid>
      </AssetFormSection>

      <AssetFormSection title='Remarks'>
        <TextField
          label='Remark'
          fullWidth
          multiline
          minRows={2}
          value={values.remark}
          onChange={event => handleFieldChange('remark', event.target.value)}
          InputLabelProps={{
            shrink: !!values.remark,
          }}
          error={!!errors.remark}
          helperText={errors.remark}
          sx={{
            ...fieldStyle,
            '& .MuiInputBase-root': {
              ...fieldStyle['& .MuiInputBase-root'],
              height: 'auto', // Remove fixed height for multiline
              paddingY: 1.4, // Add vertical padding for multiline
              alignItems: 'flex-start', // Align text to top
            },
            '& .MuiInputBase-input': {
              paddingTop: '14px', // Ensure text starts below label when shrunk
              paddingBottom: '14px',
            },
          }}
        />
      </AssetFormSection>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 2,
          mt: 4,
          flexWrap: { xs: 'wrap', sm: 'nowrap' },
        }}
      >
        <Button
          variant='outlined'
          onClick={onCancel}
          disabled={disabled}
          sx={{
            textTransform: 'none',
            borderColor: '#bbb',
            color: '#333',
            minWidth: 130,
          }}
        >
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={() => {
            // Validate all fields before submitting
            const validationResult = assetFormSchema.safeParse(values);
            if (!validationResult.success) {
              // Set all field errors
              const fieldErrors: Partial<
                Record<keyof AssetDetailsFormState, string>
              > = {};
              validationResult.error.issues.forEach((err: ZodIssue) => {
                const key = err.path[0] as keyof AssetDetailsFormState;
                fieldErrors[key] = err.message;
              });
              setErrors(fieldErrors);
              // Call validation error callback if provided
              if (onValidationError) {
                onValidationError(fieldErrors as Record<string, string>);
              }
              return;
            }
            // Clear errors if validation passes
            setErrors({});
            onSubmit();
          }}
          disabled={disabled}
          sx={{
            textTransform: 'none',
            backgroundColor: '#1A165B',
            minWidth: 130,
            '&:hover': { backgroundColor: '#120F3A' },
            '&:disabled': { backgroundColor: '#ccc' },
          }}
        >
          {disabled ? 'Saving...' : 'Save Asset'}
        </Button>
      </Box>
    </Paper>
  );
};

export default AssetDetailsForm;
