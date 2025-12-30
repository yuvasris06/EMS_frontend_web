import HomeIcon from '@mui/icons-material/Home';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import GridViewIcon from '@mui/icons-material/GridView';
import ViewListIcon from '@mui/icons-material/ViewList';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  CircularProgress,
  Drawer,
  IconButton,
  InputAdornment,
  Paper,
  TablePagination,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import React, { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import CommonTable, { Column } from '../../Common/Table';
import ExportDropdown from '../../Employee/Components/ExportDropdown';
import { Project } from '../../../constants/mockProjects';
import KanbanView from '../Components/KanbanView';
import ProjectFilterPanel from '../Components/ProjectFilterPanel';
import { fetchProjects } from '../../../services/projectService';

const ProjectsPage: React.FC = React.memo(() => {
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilter, setShowFilter] = useState(false);
  
  // API state
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  
  // Refs to prevent duplicate API calls
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastApiCallRef = useRef<{ page: number; search: string; sort: string } | null>(null);
  const isInitialMountRef = useRef(true);
  const previousPageRef = useRef(page);
  const previousSearchRef = useRef(searchQuery);
  const isResettingPageRef = useRef(false);

  // Fetch projects from API with debounced search
  useEffect(() => {
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = null;
    }

    const makeApiCall = async (searchValue: string, currentPage: number) => {
      const currentSearch = searchValue || '';
      const currentSort = 'desc';
      
      // Prevent duplicate API calls with the same parameters
      if (
        lastApiCallRef.current &&
        lastApiCallRef.current.page === currentPage &&
        lastApiCallRef.current.search === currentSearch &&
        lastApiCallRef.current.sort === currentSort
      ) {
        return; // Skip duplicate call
      }

      // Update last API call parameters
      lastApiCallRef.current = { 
        page: currentPage, 
        search: currentSearch,
        sort: currentSort 
      };

      setLoading(true);
      setError(null);
      
      try {
        // Always use server-side pagination (filters are applied client-side)
        const response = await fetchProjects(currentPage + 1, rowsPerPage, {
          search: currentSearch || undefined,
          sort: currentSort,
        });

        if (response.page && Array.isArray(response.page)) {
          // Transform backend data to frontend format
          const transformedProjects: Project[] = response.page.map((proj: any) => ({
            id: proj.id,
            name: proj.project_name || '',
            teamHead: proj.team_head_names?.[0] || 'N/A',
            team: proj.team_member_names || [],
            deadline: proj.deadline
              ? new Date(proj.deadline).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                })
              : 'N/A',
            priority: capitalizeFirst(proj.priority || 'low') as 'High' | 'Medium' | 'Low',
            status: formatStatus(proj.status || 'yet-to-start'),
            completion: proj.completion || 0,
            // Store raw data for table rendering
            rawData: proj,
          }));

          setProjects(transformedProjects);
          setTotalCount(response.totalCount || 0);
        } else {
          setProjects([]);
          setTotalCount(0);
        }
      } catch (err: any) {
        console.error('Error fetching projects:', err);
        setError(err?.message || 'Failed to load projects');
        setProjects([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    };

    // Determine if this is a page change or search change
    const isPageChange = previousPageRef.current !== page;
    const isSearchChange = previousSearchRef.current !== searchQuery;

    // Skip if we're resetting page due to search change
    if (isResettingPageRef.current && isPageChange && page === 0) {
      isResettingPageRef.current = false;
      previousPageRef.current = page;
      return; // Don't make API call, wait for search debounce
    }

    // On initial mount, call immediately without debounce
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      previousPageRef.current = page;
      previousSearchRef.current = searchQuery;
      makeApiCall(searchQuery, page);
    } else if (isPageChange && !isResettingPageRef.current) {
      // Page change - call immediately (no debounce)
      previousPageRef.current = page;
      makeApiCall(searchQuery, page);
    } else if (isSearchChange) {
      // Search change - debounce the call and reset to page 0
      previousSearchRef.current = searchQuery;
      // Reset page immediately (before debounce) to avoid double call
      if (page !== 0) {
        isResettingPageRef.current = true;
        setPage(0);
      }
      searchTimeoutRef.current = setTimeout(() => {
        makeApiCall(searchQuery, 0); // Always use page 0 for new search
        isResettingPageRef.current = false;
      }, 500);
    }

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
        searchTimeoutRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rowsPerPage, searchQuery]);

  // Helper function to capitalize first letter
  const capitalizeFirst = (str: string): string => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  // Helper function to format status
  const formatStatus = (status: string): 'On-Going' | 'Completed' | 'On-Hold' | 'Yet-to-start' => {
    const statusMap: Record<string, 'On-Going' | 'Completed' | 'On-Hold' | 'Yet-to-start'> = {
      'on-going': 'On-Going',
      'completed': 'Completed',
      'on-hold': 'On-Hold',
      'yet-to-start': 'Yet-to-start',
    };
    return statusMap[status.toLowerCase()] || 'Yet-to-start';
  };

  // Client-side filtering for priority and status (since backend filter may not be fully implemented)
  const filteredProjects = useMemo(() => {
    let filtered = projects;

    // Priority filter
    if (priorityFilter !== 'All') {
      filtered = filtered.filter(
        project => project.priority === priorityFilter
      );
    }

    // Status filter
    if (statusFilter !== 'All') {
      filtered = filtered.filter(project => project.status === statusFilter);
    }

    return filtered;
  }, [projects, priorityFilter, statusFilter]);

  const paginatedProjects = useMemo(
    () =>
      filteredProjects.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
      ),
    [filteredProjects, page, rowsPerPage]
  );

  const handleChangePage = useCallback((_event: unknown, newPage: number) => {
    setPage(newPage);
  }, []);

  const handleExportPdf = useCallback(() => {
    // TODO: Implement PDF export
  }, []);

  const handleExportExcel = useCallback(() => {
    // TODO: Implement Excel export
  }, []);

  const handleAddProject = useCallback(() => {
    navigate('/projects/add');
  }, [navigate]);

  const getPriorityColor = useCallback((priority: string) => {
    switch (priority) {
      case 'High':
        return { bg: '#FEE2E2', color: '#991B1B', border: '#991B1B' };
      case 'Medium':
        return { bg: '#FEF3C7', color: '#92400E', border: '#92400E' };
      case 'Low':
        return { bg: '#D1FAE5', color: '#065F46', border: '#065F46' };
      default:
        return { bg: '#E5E7EB', color: '#374151', border: '#374151' };
    }
  }, []);

  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'On-Going':
        return { bg: '#DBEAFE', color: '#1E40AF' };
      case 'Completed':
        return { bg: '#D1FAE5', color: '#065F46' };
      case 'On-Hold':
        return { bg: '#FEF3C7', color: '#92400E' };
      case 'Yet-to-start':
        return { bg: '#F3F4F6', color: '#374151' };
      default:
        return { bg: '#E5E7EB', color: '#374151' };
    }
  }, []);

  const columns: Column<Project>[] = useMemo(
    () => [
      {
        header: 'S.No',
        accessor: 'id',
        minWidth: 80,
        align: 'center',
        render: (_val, _row, index) => (
          <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>
            {page * rowsPerPage + index + 1}
          </Typography>
        ),
      },
      {
        header: 'Project ID',
        accessor: 'id',
        minWidth: 120,
        render: (_val, _row, index) => {
          const projectNumber = String(page * rowsPerPage + index + 1).padStart(3, '0');
          return (
            <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>
              PRO-{projectNumber}
            </Typography>
          );
        },
      },
      {
        header: 'Project name',
        accessor: 'name',
        minWidth: 200,
        render: (value, row) => (
          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 500,
              color: '#1A165B',
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline' },
            }}
            onClick={() => navigate(`/projects/view/${row.id}`)}
          >
            {value}
          </Typography>
        ),
      },
      {
        header: 'Team head',
        accessor: 'teamHead',
        minWidth: 150,
        render: (value, row) => {
          const teamHeadName = row.rawData?.team_head_names?.[0] || value || 'N/A';
          return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar
                sx={{
                  width: 28,
                  height: 28,
                  fontSize: 13,
                  bgcolor: '#E5E7EB',
                  color: '#111827',
                }}
              >
                {teamHeadName !== 'N/A' ? teamHeadName.charAt(0).toUpperCase() : 'N'}
              </Avatar>
              <Typography
                sx={{ fontSize: 13, fontWeight: 500, color: '#111827' }}
              >
                {teamHeadName}
              </Typography>
            </Box>
          );
        },
      },
      {
        header: 'Team members',
        accessor: 'team',
        minWidth: 180,
        render: (value, row) => {
          const teamMembers = row.rawData?.team_member_names || value || [];
          if (teamMembers.length === 0) {
            return (
              <Typography sx={{ fontSize: 13, color: '#9CA3AF' }}>
                No members
              </Typography>
            );
          }
          return (
            <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>
              {teamMembers.join(', ')}
            </Typography>
          );
        },
      },
      {
        header: 'Deadline',
        accessor: 'deadline',
        minWidth: 130,
        render: (value) => (
          <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>
            {value}
          </Typography>
        ),
      },
      {
        header: 'Priority',
        accessor: 'priority',
        minWidth: 120,
        align: 'center',
        render: value => {
          const colors = getPriorityColor(value);
          return (
            <Box
              sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: 3,
                fontSize: 12,
                fontWeight: 500,
                display: 'inline-block',
                backgroundColor: colors.bg,
                color: colors.color,
                border: `1px solid ${colors.border}`,
                textAlign: 'center',
                minWidth: 70,
              }}
            >
              {value}
            </Box>
          );
        },
      },
      {
        header: 'Status',
        accessor: 'status',
        minWidth: 130,
        align: 'center',
        render: value => {
          const colors = getStatusColor(value);
          return (
            <Box
              sx={{
                px: 1.5,
                py: 0.5,
                borderRadius: 1,
                fontSize: 12,
                fontWeight: 500,
                display: 'inline-block',
                backgroundColor: colors.bg,
                color: colors.color,
                textAlign: 'center',
                minWidth: 100,
              }}
            >
              {value}
            </Box>
          );
        },
      },
      {
        header: 'Completion %',
        accessor: 'completion',
        minWidth: 130,
        align: 'center',
        render: value => (
          <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>
            {value}%
          </Typography>
        ),
      },
      {
        header: 'Actions',
        accessor: 'id',
        minWidth: 120,
        align: 'center',
        render: (_val, row) => (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
            }}
          >
            <IconButton
              size='small'
              sx={{
                color: '#16A34A',
                '&:hover': { backgroundColor: '#D1FAE5' },
              }}
              onClick={() => {
                navigate(`/projects/view/${row.id}`);
              }}
            >
              <EditIcon sx={{ fontSize: 18 }} />
            </IconButton>
            <IconButton
              size='small'
              sx={{
                color: '#DC2626',
                '&:hover': { backgroundColor: '#FEE2E2' },
              }}
              onClick={() => {
                // TODO: Implement delete action
              }}
            >
              <DeleteIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        ),
      },
    ],
    [page, rowsPerPage, navigate, getPriorityColor, getStatusColor]
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        overflow: 'hidden',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        marginTop: -2,
      }}
    >
      <Paper
        elevation={4}
        sx={{
          flex: 1,
          width: '100%',
          height: '80vh',
          backgroundColor: '#fff',
          borderRadius: 1,
          maxHeight: '950px',
          padding: 0,
          boxShadow: '0 6px 16px rgba(0,0,0,0.06)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            backgroundColor: '#fff',
            padding: 3,
            borderBottom: '1px solid #E5E7EB',
          }}
        >
          {/* Breadcrumbs */}
          <Box sx={{ mb: 2 }}>
            <Breadcrumbs separator='›' aria-label='breadcrumb'>
              <Typography
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  cursor: 'pointer',
                }}
                onClick={() => navigate('/dashboard')}
              >
                <HomeIcon fontSize='small' />
              </Typography>
              <Typography color='text.primary' sx={{ fontSize: 14 }}>
                Projects
              </Typography>
            </Breadcrumbs>
          </Box>

          {/* Header Actions */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap',
            }}
          >
            {/* Left side - Title and View Toggles */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography
                sx={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: '#111827',
                }}
              >
                Projects
              </Typography>

              {/* View Toggle Buttons */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Tooltip title='Kanban view' arrow>
                  <IconButton
                    size='small'
                    onClick={() => setViewMode('grid')}
                    sx={{
                      color: viewMode === 'grid' ? '#1A165B' : '#6B7280',
                      backgroundColor:
                        viewMode === 'grid' ? '#E6E3F5' : 'transparent',
                      border:
                        viewMode === 'grid'
                          ? '1px solid #E6E3F5'
                          : '1px solid #D1D5DB',
                      '&:hover': {
                        backgroundColor:
                          viewMode === 'grid' ? '#E6E3F5' : '#F3F4F6',
                      },
                    }}
                  >
                    <GridViewIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title='List view' arrow>
                  <IconButton
                    size='small'
                    onClick={() => setViewMode('list')}
                    sx={{
                      color: viewMode === 'list' ? '#1A165B' : '#6B7280',
                      backgroundColor:
                        viewMode === 'list' ? '#E6E3F5' : 'transparent',
                      border:
                        viewMode === 'list'
                          ? '1px solid #E6E3F5'
                          : '1px solid #D1D5DB',
                      '&:hover': {
                        backgroundColor:
                          viewMode === 'list' ? '#E6E3F5' : '#F3F4F6',
                      },
                    }}
                  >
                    <ViewListIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>

            {/* Right side - Search, Filter, Export, Add */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                flexWrap: 'wrap',
              }}
            >
              <TextField
                placeholder='Search by Project name'
                size='small'
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value);
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start'>
                      <SearchIcon sx={{ fontSize: 18, color: '#9CA3AF' }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  width: { xs: '100%', sm: 250 },
                  '& .MuiOutlinedInput-root': {
                    fontSize: 13,
                    height: 36,
                    '& fieldset': {
                      borderColor: '#D1D5DB',
                    },
                    '&:hover fieldset': {
                      borderColor: '#9CA3AF',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#1A165B',
                    },
                  },
                }}
              />
              <Button
                onClick={() => setShowFilter(true)}
                sx={{
                  height: 36,
                  minWidth: 36,
                  padding: 0,
                  backgroundColor: '#1A165B',
                  color: '#fff',
                  borderRadius: 1,
                  '&:hover': {
                    backgroundColor: '#130F3B',
                  },
                }}
              >
                <FilterListIcon sx={{ fontSize: 18 }} />
              </Button>
              <Box sx={{ flexShrink: 0 }}>
                <ExportDropdown
                  options={[
                    { label: 'Export as PDF', onClick: handleExportPdf },
                    { label: 'Export as Excel', onClick: handleExportExcel },
                  ]}
                />
              </Box>
              <Button
                variant='contained'
                startIcon={<AddIcon sx={{ fontSize: 18 }} />}
                onClick={handleAddProject}
                sx={{
                  textTransform: 'none',
                  fontSize: 13,
                  backgroundColor: '#1A165B',
                  height: 36,
                  px: 2.5,
                  '&:hover': { backgroundColor: '#130F3B' },
                }}
              >
                Add Project
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Filter Drawer */}
        <Drawer
          anchor='right'
          open={showFilter}
          onClose={() => setShowFilter(false)}
          PaperProps={{
            sx: {
              width: 280,
              boxShadow: 3,
              borderRadius: '4px 0 0 4px',
            },
          }}
        >
          <ProjectFilterPanel
            onClose={() => setShowFilter(false)}
            priorityFilter={priorityFilter}
            statusFilter={statusFilter}
            onPriorityChange={setPriorityFilter}
            onStatusChange={setStatusFilter}
          />
        </Drawer>

        {/* Content Area */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            borderRadius: 0,
            border: 'none',
            padding: viewMode === 'grid' ? 0 : 2,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Active Filters - Show when filters are applied, above table */}
          {(priorityFilter !== 'All' || statusFilter !== 'All') && (
            <Box
              sx={{
                px: viewMode === 'grid' ? 3 : 2,
                py: 1.5,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                flexWrap: 'wrap',
              }}
            >
              {priorityFilter !== 'All' && (
                <Typography
                  sx={{
                    fontSize: 12,
                    bgcolor: '#F0F0FF',
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 1,
                    color: '#1A165B',
                    fontWeight: 500,
                  }}
                >
                  {priorityFilter}
                </Typography>
              )}
              {statusFilter !== 'All' && (
                <Typography
                  sx={{
                    fontSize: 12,
                    bgcolor: '#F0F0FF',
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 1,
                    color: '#1A165B',
                    fontWeight: 500,
                  }}
                >
                  {statusFilter}
                </Typography>
              )}
              <Typography
                onClick={() => {
                  setPriorityFilter('All');
                  setStatusFilter('All');
                  setViewMode('list');
                }}
                sx={{
                  ml: 1,
                  color: '#DC2626',
                  fontSize: 12,
                  cursor: 'pointer',
                  fontWeight: 500,
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                }}
              >
                Clear All
              </Typography>
            </Box>
          )}

          {/* Task Summary - Only show in Kanban view when no filters */}
          {viewMode === 'grid' &&
            priorityFilter === 'All' &&
            statusFilter === 'All' && (
              <Box
                sx={{
                  px: 3,
                  py: 2,
                  borderBottom: '1px solid #E5E7EB',
                  backgroundColor: '#F9FAFB',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <Typography
                  sx={{ fontSize: 13, fontWeight: 500, color: '#111827' }}
                >
                  Total Task : {filteredProjects.length}
                </Typography>
                <Typography sx={{ fontSize: 13, color: '#6B7280' }}>
                  pending :{' '}
                  {
                    filteredProjects.filter(p => p.status !== 'Completed')
                      .length
                  }
                </Typography>
                <Typography sx={{ fontSize: 13, color: '#6B7280' }}>
                  Completed :{' '}
                  {
                    filteredProjects.filter(p => p.status === 'Completed')
                      .length
                  }
                </Typography>
              </Box>
            )}

          {loading ? (
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 400,
              }}
            >
              <CircularProgress />
            </Box>
          ) : error ? (
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 400,
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <Typography color='error'>{error}</Typography>
              <Button
                variant='outlined'
                onClick={() => {
                  setError(null);
                  setPage(0);
                }}
              >
                Retry
              </Button>
            </Box>
          ) : projects.length === 0 ? (
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 400,
              }}
            >
              <Typography color='text.secondary'>
                No projects found
              </Typography>
            </Box>
          ) : viewMode === 'grid' ? (
            <Box sx={{ flex: 1, overflow: 'auto' }}>
              <KanbanView
                projects={filteredProjects}
                onProjectClick={projectId =>
                  navigate(`/projects/view/${projectId}`)
                }
              />
            </Box>
          ) : (
            <>
              <Box sx={{ flex: 1, overflow: 'auto' }}>
                <CommonTable
                  columns={columns}
                  data={paginatedProjects}
                  headerStyle={{
                    backgroundColor: '#E6E3F5',
                    fontWeight: 'bold',
                    fontSize: 14,
                    color: '#1A165B',
                  }}
                  rowStyle={{
                    borderBottom: '1px solid #eee',
                    fontSize: 13,
                  }}
                  getRowStyle={(_row, index) => ({
                    backgroundColor: index % 2 === 0 ? '#FAFAFA' : '#FFFFFF',
                  })}
                />
              </Box>
              <TablePagination
                component='div'
                count={
                  priorityFilter !== 'All' || statusFilter !== 'All'
                    ? filteredProjects.length
                    : totalCount
                }
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                rowsPerPageOptions={[rowsPerPage]}
                labelDisplayedRows={({ from, to, count }) =>
                  `${from}-${to} of ${count}`
                }
                sx={{
                  borderTop: '1px solid #E5E7EB',
                  '& .MuiTablePagination-toolbar': {
                    px: 2,
                    py: 1.5,
                    minHeight: 52,
                  },
                  '& .MuiTablePagination-selectLabel': {
                    display: 'none',
                  },
                  '& .MuiTablePagination-select': {
                    display: 'none',
                  },
                  '& .MuiTablePagination-displayedRows': {
                    fontSize: 13,
                    color: '#111827',
                    fontWeight: 500,
                    mr: 'auto',
                  },
                  '& .MuiTablePagination-actions': {
                    ml: 1,
                  },
                  '& .MuiIconButton-root': {
                    color: '#1A165B',
                    padding: 0.75,
                    '&:hover': {
                      backgroundColor: '#F3F0FF',
                    },
                    '&.Mui-disabled': {
                      color: '#D1D5DB',
                      opacity: 0.5,
                    },
                  },
                }}
              />
            </>
          )}
        </Box>
      </Paper>
    </Box>
  );
});

ProjectsPage.displayName = 'ProjectsPage';

export default ProjectsPage;
