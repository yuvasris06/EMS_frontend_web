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
  IconButton,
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
  Divider,
  Checkbox,
} from '@mui/material';
import React, { useEffect, useState, useMemo } from 'react';
import { toast } from 'react-toastify';

import { API_ENDPOINTS } from '../../../constants/api';
import { apiService } from '../../../services/api';

interface MasterDesignation {
  id: number;
  name: string;
  description: string;
}

interface PaginatedResponse {
  page: MasterDesignation[];
  count: number;
  limit: number;
  offset: number;
  totalPages: number;
  totalCount: number;
  currentPage: number;
  nextPage: number | null;
  previousPage: number | null;
}

interface AddDesignationModalProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void; // Callback to refresh the list
}

type TabValue = 'select' | 'create';

const AddDesignationModal: React.FC<AddDesignationModalProps> = ({
  open,
  onClose,
  onSave,
}) => {
  const [activeTab, setActiveTab] = useState<TabValue>('select');
  const [masterDesignations, setMasterDesignations] = useState<
    MasterDesignation[]
  >([]);
  const [selectedDesignationIds, setSelectedDesignationIds] = useState<
    number[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const limit = 20;

  // Create new designation state
  const [newDesignation, setNewDesignation] = useState({
    name: '',
    description: '',
  });
  const [creating, setCreating] = useState(false);

  // Fetch master designations when modal opens and tab is 'select'
  useEffect(() => {
    if (open && activeTab === 'select') {
      fetchMasterDesignations();
    }
  }, [open, activeTab, currentPage, searchTerm]);

  const fetchMasterDesignations = async () => {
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
        `${API_ENDPOINTS.MASTER_DATA.DESIGNATIONS}?${params.toString()}`
      );

      if (response.success && response.data) {
        setMasterDesignations(response.data.page || []);
        setTotalPages(response.data.totalPages || 1);
        setTotalCount(response.data.totalCount || 0);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to fetch designations');
      setMasterDesignations([]);
    } finally {
      setFetching(false);
    }
  };

  const handleToggleDesignation = (designationId: number) => {
    setSelectedDesignationIds((prev: number[]) =>
      prev.includes(designationId)
        ? prev.filter((id: number) => id !== designationId)
        : [...prev, designationId]
    );
  };

  const handleSelectAll = () => {
    if (selectedDesignationIds.length === filteredDesignations.length) {
      setSelectedDesignationIds([]);
    } else {
      setSelectedDesignationIds(
        filteredDesignations.map((desig: MasterDesignation) => desig.id)
      );
    }
  };

  const handleBulkAddDesignations = async () => {
    if (selectedDesignationIds.length === 0) {
      toast.error('Please select at least one designation');
      return;
    }

    try {
      setLoading(true);
      const workspaceId = localStorage.getItem('workspaceId');

      console.log('➕ Bulk adding designations:', selectedDesignationIds);
      console.log(
        '➕ API Endpoint:',
        API_ENDPOINTS.SETTINGS.DESIGNATION.CREATE
      );
      console.log('➕ Workspace ID:', workspaceId);

      // Add designations one by one (we'll optimize this with a bulk endpoint later)
      const results = await Promise.allSettled(
        selectedDesignationIds.map((designationId: number) =>
          apiService.post(
            API_ENDPOINTS.SETTINGS.DESIGNATION.CREATE,
            { designationId },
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
          `${successCount} designation(s) added successfully${failCount > 0 ? ` (${failCount} failed)` : ''}`
        );
        setSelectedDesignationIds([]);
        onSave();
        onClose();
      } else {
        toast.error('Failed to add designations. Please try again.');
      }
    } catch (error: any) {
      console.error('❌ Error bulk adding designations:', error);
      toast.error(error.message || 'Failed to add designations');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAndAdd = async () => {
    if (!newDesignation.name.trim()) {
      toast.error('Designation name is required');
      return;
    }

    try {
      setCreating(true);

      // Create and add to workspace in one API call
      const workspaceId = localStorage.getItem('workspaceId');
      const payload = {
        name: newDesignation.name.trim(),
        description: newDesignation.description.trim() || undefined,
      };

      console.log('➕ Creating designation with payload:', payload);
      console.log(
        '➕ API Endpoint:',
        API_ENDPOINTS.SETTINGS.DESIGNATION.CREATE
      );
      console.log('➕ Workspace ID:', workspaceId);

      const createResponse = await apiService.post<MasterDesignation>(
        API_ENDPOINTS.SETTINGS.DESIGNATION.CREATE,
        payload,
        {
          headers: workspaceId ? { 'x-workspace-id': workspaceId } : undefined,
        }
      );

      console.log('➕ Create API Response:', createResponse);

      if (createResponse.success) {
        toast.success('Designation created and added successfully');
        setNewDesignation({ name: '', description: '' });
        onSave(); // Refresh the list
        onClose();
      } else {
        toast.error(createResponse.message || 'Failed to create designation');
      }
    } catch (error: any) {
      console.error('❌ Error creating designation:', error);
      toast.error(error.message || 'Failed to create designation');
    } finally {
      setCreating(false);
    }
  };

  const handleClose = () => {
    setSelectedDesignationIds([]);
    setNewDesignation({ name: '', description: '' });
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

  const filteredDesignations = useMemo(() => {
    if (!searchTerm.trim()) return masterDesignations;
    const normalized = searchTerm.toLowerCase();
    return masterDesignations.filter(
      desg =>
        desg.name.toLowerCase().includes(normalized) ||
        (desg.description &&
          desg.description.toLowerCase().includes(normalized))
    );
  }, [masterDesignations, searchTerm]);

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
        Add Designation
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
            setSelectedDesignationIds([]);
            setNewDesignation({ name: '', description: '' });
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
              placeholder='Search designations...'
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
            ) : filteredDesignations.length === 0 ? (
              <Typography
                color='text.secondary'
                sx={{ textAlign: 'center', py: 4 }}
              >
                No designations found.
              </Typography>
            ) : (
              <>
                {/* Select All Button */}
                {filteredDesignations.length > 0 && (
                  <Box
                    sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}
                  >
                    <Button
                      size='small'
                      onClick={handleSelectAll}
                      sx={{
                        textTransform: 'none',
                        fontSize: 12,
                        color: '#1A165B',
                        '&:hover': {
                          backgroundColor: 'transparent',
                        },
                      }}
                    >
                      {selectedDesignationIds.length ===
                      filteredDesignations.length
                        ? 'Deselect All'
                        : 'Select All'}
                    </Button>
                  </Box>
                )}

                {/* Designation List */}
                <Paper
                  variant='outlined'
                  sx={{ maxHeight: 300, overflow: 'auto' }}
                >
                  <List dense>
                    {filteredDesignations.map((desg, index) => (
                      <React.Fragment key={desg.id}>
                        <ListItem disablePadding>
                          <ListItemButton
                            onClick={() => handleToggleDesignation(desg.id)}
                            sx={{
                              '&:hover': {
                                backgroundColor: '#F5F5F5',
                              },
                            }}
                          >
                            <Checkbox
                              edge='start'
                              checked={selectedDesignationIds.includes(desg.id)}
                              tabIndex={-1}
                              disableRipple
                              sx={{
                                padding: '4px 8px',
                                color: '#1A165B',
                                '&.Mui-checked': {
                                  color: '#1A165B',
                                },
                              }}
                            />
                            <ListItemText
                              primary={
                                <Typography variant='body2' fontWeight={500}>
                                  {desg.name}
                                </Typography>
                              }
                              secondary={
                                desg.description ? (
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
                                    {desg.description}
                                  </Typography>
                                ) : null
                              }
                            />
                          </ListItemButton>
                        </ListItem>
                        {index < filteredDesignations.length - 1 && <Divider />}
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
                  Showing {filteredDesignations.length} of {totalCount}{' '}
                  designations
                  {selectedDesignationIds.length > 0 && (
                    <> • {selectedDesignationIds.length} selected</>
                  )}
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
                onClick={handleBulkAddDesignations}
                disabled={
                  loading || selectedDesignationIds.length === 0 || fetching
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
                  `Add Selected ${selectedDesignationIds.length > 0 ? `(${selectedDesignationIds.length})` : ''}`
                )}
              </Button>
            </Box>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              fullWidth
              size='small'
              label='Designation Name'
              placeholder='Enter designation name'
              value={newDesignation.name}
              onChange={e =>
                setNewDesignation({ ...newDesignation, name: e.target.value })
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
              value={newDesignation.description}
              onChange={e =>
                setNewDesignation({
                  ...newDesignation,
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
                disabled={creating || !newDesignation.name.trim()}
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

export default AddDesignationModal;
