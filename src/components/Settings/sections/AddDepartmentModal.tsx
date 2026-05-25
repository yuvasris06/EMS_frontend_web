import AddIcon from '@mui/icons-material/Add';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  Typography,
  TextField,
  Tabs,
  Tab,
  Pagination,
  InputAdornment,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  ListItemIcon,
  Checkbox,
  Divider,
} from '@mui/material';
import React, { useEffect, useState, useMemo } from 'react';
import { toast } from 'react-toastify';

import { API_ENDPOINTS } from '../../../constants/api';
import { apiService } from '../../../services/api';

interface MasterDepartment {
  id: number;
  name: string;
  description: string;
}

interface PaginatedResponse {
  page: MasterDepartment[];
  count: number;
  limit: number;
  offset: number;
  totalPages: number;
  totalCount: number;
  currentPage: number;
  nextPage: number | null;
  previousPage: number | null;
}

interface AddDepartmentModalProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void; // Callback to refresh the list
}

type TabValue = 'select' | 'create';

const AddDepartmentModal: React.FC<AddDepartmentModalProps> = ({
  open,
  onClose,
  onSave,
}) => {
  const [activeTab, setActiveTab] = useState<TabValue>('select');
  const [masterDepartments, setMasterDepartments] = useState<
    MasterDepartment[]
  >([]);
  const [selectedDepartmentIds, setSelectedDepartmentIds] = useState<number[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const limit = 20;

  // Create new department state
  const [newDepartment, setNewDepartment] = useState({
    name: '',
    description: '',
  });
  const [creating, setCreating] = useState(false);

  // Fetch master departments when modal opens and tab is 'select'
  useEffect(() => {
    if (open && activeTab === 'select') {
      fetchMasterDepartments();
    }
  }, [open, activeTab, currentPage, searchTerm]);

  const fetchMasterDepartments = async () => {
    try {
      setFetching(true);
      const offset = (currentPage - 1) * limit;
      const params = new URLSearchParams({
        offset: offset.toString(),
        limit: limit.toString(),
      });
      if (searchTerm.trim()) {
        params.append('search', searchTerm.trim());
      }

      const response = await apiService.get<PaginatedResponse>(
        `${API_ENDPOINTS.MASTER_DATA.DEPARTMENTS}?${params.toString()}`
      );

      if (response.success && response.data) {
        setMasterDepartments(response.data.page || []);
        setTotalPages(response.data.totalPages || 1);
        setTotalCount(response.data.totalCount || 0);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch departments');
      setMasterDepartments([]);
    } finally {
      setFetching(false);
    }
  };

  const handleToggleDepartment = (departmentId: number) => {
    setSelectedDepartmentIds((prev: number[]) =>
      prev.includes(departmentId)
        ? prev.filter((id: number) => id !== departmentId)
        : [...prev, departmentId]
    );
  };

  const handleSelectAll = () => {
    if (selectedDepartmentIds.length === filteredDepartments.length) {
      setSelectedDepartmentIds([]);
    } else {
      setSelectedDepartmentIds(
        filteredDepartments.map((dept: MasterDepartment) => dept.id)
      );
    }
  };

  const handleBulkAddDepartments = async () => {
    if (selectedDepartmentIds.length === 0) {
      toast.error('Please select at least one department');
      return;
    }

    try {
      setLoading(true);
      const workspaceId = localStorage.getItem('workspaceId');

      console.log('➕ Bulk adding departments:', selectedDepartmentIds);
      console.log('➕ API Endpoint:', API_ENDPOINTS.SETTINGS.DEPARTMENT.CREATE);
      console.log('➕ Workspace ID:', workspaceId);

      // Add departments one by one (we'll optimize this with a bulk endpoint later)
      const results = await Promise.allSettled(
        selectedDepartmentIds.map((departmentId: number) =>
          apiService.post(
            API_ENDPOINTS.SETTINGS.DEPARTMENT.CREATE,
            { departmentId },
            {
              headers: workspaceId
                ? { 'x-workspace-id': workspaceId }
                : undefined,
            }
          )
        )
      );

      const successCount = results.filter(
        (r: PromiseSettledResult<any>) =>
          r.status === 'fulfilled' && r.value.success
      ).length;
      const failCount = results.length - successCount;

      console.log('➕ Bulk add results:', {
        successCount,
        failCount,
        total: results.length,
      });

      if (successCount > 0) {
        toast.success(
          `${successCount} department(s) added successfully${failCount > 0 ? ` (${failCount} failed)` : ''}`
        );
        setSelectedDepartmentIds([]);
        onSave();
        onClose();
      } else {
        toast.error('Failed to add departments. Please try again.');
      }
    } catch (error: any) {
      console.error('❌ Error bulk adding departments:', error);
      toast.error(error.message || 'Failed to add departments');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAndAdd = async () => {
    if (!newDepartment.name.trim()) {
      toast.error('Department name is required');
      return;
    }

    try {
      setCreating(true);

      // Create and add to workspace in one API call
      const workspaceId = localStorage.getItem('workspaceId');
      const payload = {
        name: newDepartment.name.trim(),
        description: newDepartment.description.trim() || undefined,
      };

      console.log('➕ Creating department with payload:', payload);
      console.log('➕ API Endpoint:', API_ENDPOINTS.SETTINGS.DEPARTMENT.CREATE);
      console.log('➕ Workspace ID:', workspaceId);

      const response = await apiService.post(
        API_ENDPOINTS.SETTINGS.DEPARTMENT.CREATE,
        payload,
        {
          headers: workspaceId ? { 'x-workspace-id': workspaceId } : undefined,
        }
      );

      console.log('➕ Create API Response:', response);

      if (response.success) {
        toast.success('Department created and added successfully');
        setNewDepartment({ name: '', description: '' });
        onSave();
        onClose();
      } else {
        toast.error(response.message || 'Failed to create department');
      }
    } catch (error: any) {
      console.error('❌ Error creating department:', error);
      toast.error(error.message || 'Failed to create department');
    } finally {
      setCreating(false);
    }
  };

  const handleClose = () => {
    setSelectedDepartmentIds([]);
    setNewDepartment({ name: '', description: '' });
    setActiveTab('select');
    setCurrentPage(1);
    setSearchTerm('');
    onClose();
  };

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setCurrentPage(value);
    // Keep selections when changing pages (user might want to select from multiple pages)
  };

  const filteredDepartments = useMemo(() => {
    if (!searchTerm.trim()) return masterDepartments;
    const normalized = searchTerm.toLowerCase();
    return masterDepartments.filter(
      dept =>
        dept.name.toLowerCase().includes(normalized) ||
        (dept.description &&
          dept.description.toLowerCase().includes(normalized))
    );
  }, [masterDepartments, searchTerm]);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth='md'
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          overflow: 'hidden',
          maxWidth: 600,
          mx: 'auto',
        },
      }}
    >
      <DialogTitle
        sx={{
          m: 0,
          px: 2.5,
          py: 1.5,
          backgroundColor: '#1A165B',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 16,
          fontWeight: 600,
        }}
      >
        Add Department
        <IconButton
          onClick={handleClose}
          size='small'
          sx={{ color: '#FFFFFF' }}
        >
          <CloseRoundedIcon fontSize='small' />
        </IconButton>
      </DialogTitle>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => {
            setActiveTab(newValue);
            setSelectedDepartmentIds([]);
            setNewDepartment({ name: '', description: '' });
          }}
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontSize: 14,
              fontWeight: 500,
            },
          }}
        >
          <Tab label='Select Existing' value='select' />
          <Tab label='Create New' value='create' />
        </Tabs>
      </Box>

      <DialogContent
        sx={{
          px: { xs: 2, md: 2.5 },
          pt: 3,
          pb: 2.5,
          backgroundColor: '#FFFFFF',
          minHeight: 400,
        }}
      >
        {activeTab === 'select' ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {/* Search */}
            <TextField
              fullWidth
              size='small'
              placeholder='Search departments...'
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <SearchIcon
                      fontSize='small'
                      sx={{ color: 'text.secondary' }}
                    />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiInputBase-input': {
                  fontSize: 13,
                },
              }}
            />

            {/* Loading State */}
            {fetching ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress size={32} />
              </Box>
            ) : filteredDepartments.length === 0 ? (
              <Typography
                color='text.secondary'
                sx={{ textAlign: 'center', py: 4 }}
              >
                No departments found.
              </Typography>
            ) : (
              <>
                {/* Select All / Deselect All */}
                {filteredDepartments.length > 0 && (
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      px: 1,
                      py: 0.5,
                      backgroundColor: '#F9FAFB',
                      borderRadius: 1,
                      mb: 1,
                    }}
                  >
                    <Button
                      size='small'
                      onClick={handleSelectAll}
                      sx={{
                        textTransform: 'none',
                        fontSize: 12,
                        color: '#1A165B',
                        fontWeight: 500,
                        minWidth: 'auto',
                      }}
                    >
                      {selectedDepartmentIds.length ===
                      filteredDepartments.length
                        ? 'Deselect All'
                        : 'Select All'}
                    </Button>
                    <Typography variant='caption' color='text.secondary'>
                      {selectedDepartmentIds.length} of{' '}
                      {filteredDepartments.length} selected
                    </Typography>
                  </Box>
                )}

                {/* Department List */}
                <Paper
                  variant='outlined'
                  sx={{ maxHeight: 300, overflow: 'auto' }}
                >
                  <List dense>
                    {filteredDepartments.map((dept, index) => (
                      <React.Fragment key={dept.id}>
                        <ListItem disablePadding>
                          <ListItemButton
                            onClick={() => handleToggleDepartment(dept.id)}
                            sx={{
                              '&:hover': {
                                backgroundColor: '#F5F5F5',
                              },
                            }}
                          >
                            <ListItemIcon sx={{ minWidth: 40 }}>
                              <Checkbox
                                edge='start'
                                checked={selectedDepartmentIds.includes(
                                  dept.id
                                )}
                                tabIndex={-1}
                                disableRipple
                                size='small'
                                sx={{
                                  color: '#9CA3AF',
                                  '&.Mui-checked': {
                                    color: '#1A165B',
                                  },
                                }}
                              />
                            </ListItemIcon>
                            <ListItemText
                              primary={
                                <Typography variant='body2' fontWeight={500}>
                                  {dept.name}
                                </Typography>
                              }
                              secondary={
                                dept.description ? (
                                  <Typography
                                    variant='caption'
                                    color='text.secondary'
                                    sx={{
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      display: '-webkit-box',
                                      WebkitLineClamp: 2,
                                      WebkitBoxOrient: 'vertical',
                                    }}
                                  >
                                    {dept.description}
                                  </Typography>
                                ) : null
                              }
                            />
                          </ListItemButton>
                        </ListItem>
                        {index < filteredDepartments.length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                </Paper>

                {/* Pagination */}
                {totalPages > 1 && (
                  <Box
                    sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}
                  >
                    <Pagination
                      count={totalPages}
                      page={currentPage}
                      onChange={handlePageChange}
                      color='primary'
                      size='small'
                    />
                  </Box>
                )}

                <Typography
                  variant='caption'
                  color='text.secondary'
                  sx={{ textAlign: 'center' }}
                >
                  Showing {filteredDepartments.length} of {totalCount}{' '}
                  departments
                </Typography>
              </>
            )}

            {/* Action Buttons */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 2,
                mt: 2,
              }}
            >
              <Button
                variant='outlined'
                onClick={handleClose}
                disabled={loading}
                sx={{
                  textTransform: 'none',
                  borderRadius: 1,
                  px: 3,
                  py: 0.75,
                  fontSize: 13,
                  fontWeight: 500,
                  borderColor: '#D1D5DB',
                  color: '#374151',
                  '&:hover': {
                    borderColor: '#9CA3AF',
                    backgroundColor: '#F9FAFB',
                  },
                }}
              >
                Cancel
              </Button>
              <Button
                variant='contained'
                onClick={handleBulkAddDepartments}
                disabled={
                  loading || selectedDepartmentIds.length === 0 || fetching
                }
                sx={{
                  textTransform: 'none',
                  borderRadius: 1,
                  px: 3,
                  py: 0.75,
                  fontSize: 13,
                  fontWeight: 600,
                  backgroundColor: '#1A165B',
                  '&:hover': {
                    backgroundColor: '#130F3B',
                  },
                }}
              >
                {loading ? (
                  <CircularProgress size={20} color='inherit' />
                ) : (
                  `Add Selected (${selectedDepartmentIds.length})`
                )}
              </Button>
            </Box>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              fullWidth
              size='small'
              label='Department Name'
              placeholder='Enter department name'
              value={newDepartment.name}
              onChange={e =>
                setNewDepartment({ ...newDepartment, name: e.target.value })
              }
              required
              InputLabelProps={{
                sx: { fontSize: 13, fontWeight: 500 },
              }}
              sx={{
                '& .MuiInputBase-input': { fontSize: 13 },
              }}
            />

            <TextField
              fullWidth
              size='small'
              label='Description (Optional)'
              placeholder='Enter description'
              value={newDepartment.description}
              onChange={e =>
                setNewDepartment({
                  ...newDepartment,
                  description: e.target.value,
                })
              }
              multiline
              rows={4}
              InputLabelProps={{
                sx: { fontSize: 13, fontWeight: 500 },
              }}
              sx={{
                '& .MuiInputBase-input': { fontSize: 13 },
              }}
            />

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 2,
                mt: 2,
              }}
            >
              <Button
                variant='outlined'
                onClick={handleClose}
                disabled={creating}
                sx={{
                  textTransform: 'none',
                  borderRadius: 1,
                  px: 3,
                  py: 0.75,
                  fontSize: 13,
                  fontWeight: 500,
                  borderColor: '#D1D5DB',
                  color: '#374151',
                  '&:hover': {
                    borderColor: '#9CA3AF',
                    backgroundColor: '#F9FAFB',
                  },
                }}
              >
                Cancel
              </Button>
              <Button
                variant='contained'
                onClick={handleCreateAndAdd}
                disabled={creating || !newDepartment.name.trim()}
                startIcon={
                  creating ? (
                    <CircularProgress size={16} color='inherit' />
                  ) : (
                    <AddIcon />
                  )
                }
                sx={{
                  textTransform: 'none',
                  borderRadius: 1,
                  px: 3,
                  py: 0.75,
                  fontSize: 13,
                  fontWeight: 600,
                  backgroundColor: '#1A165B',
                  '&:hover': {
                    backgroundColor: '#130F3B',
                  },
                }}
              >
                Create & Add
              </Button>
            </Box>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AddDepartmentModal;
