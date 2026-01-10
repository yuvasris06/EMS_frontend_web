import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import FilterListIcon from '@mui/icons-material/FilterList';
import GridViewIcon from '@mui/icons-material/GridView';
import HomeIcon from '@mui/icons-material/Home';
import SearchIcon from '@mui/icons-material/Search';
import ViewListIcon from '@mui/icons-material/ViewList';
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
import React, {
  useMemo,
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';

import { logger } from '../../../utils/logger';
import CommonTable, { Column } from '../../Common/Table';
import ExportDropdown from '../../Employee/Components/ExportDropdown';
// Project interface matching backend API response
interface Project {
  id: string;
  name: string;
  teamHead: string[]; // Array of team head names from API
  team: string[]; // Array of team member names from API
  deadline: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'On-Going' | 'Completed' | 'On-Hold' | 'Yet-to-start';
  completion: number;
  rawData?: any; // Store raw backend API response for table rendering
}
import KanbanView from '../Components/KanbanView';
import ProjectFilterPanel from '../Components/ProjectFilterPanel';
import { fetchProjects, deleteProject } from '../../../services/projectService';

// Helper functions - defined outside component to keep them stable
const capitalizeFirst = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

const formatStatus = (
  status: string
): 'On-Going' | 'Completed' | 'On-Hold' | 'Yet-to-start' => {
  if (!status) return 'Yet-to-start';

  // Normalize status name (backend returns values like "On Going", "Yet to Start", etc.)
  const normalizedStatus = status.toLowerCase().trim();

  // Map various formats to display format
  const statusMap: Record<
    string,
    'On-Going' | 'Completed' | 'On-Hold' | 'Yet-to-start'
  > = {
    // Hyphenated formats (legacy)
    'on-going': 'On-Going',
    completed: 'Completed',
    'on-hold': 'On-Hold',
    'yet-to-start': 'Yet-to-start',
    // Space-separated formats (from database)
    'on going': 'On-Going',
    'yet to start': 'Yet-to-start',
    'on hold': 'On-Hold',
    // Underscore formats
    on_going: 'On-Going',
    yet_to_start: 'Yet-to-start',
    on_hold: 'On-Hold',
    // Variations
    ongoing: 'On-Going',
    'in progress': 'On-Going',
    'in-progress': 'On-Going',
    in_progress: 'On-Going',
    complete: 'Completed',
    paused: 'On-Hold',
  };

  return statusMap[normalizedStatus] || 'Yet-to-start';
};

const ProjectsPage: React.FC = React.memo(() => {
  const navigate = useNavigate();
  const location = useLocation();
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
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(
    null
  );

  // Refs to prevent duplicate API calls
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastApiCallRef = useRef<{
    page: number;
    search: string;
    sort: string;
    status: string;
    priority: string;
  } | null>(null);
  const isInitialMountRef = useRef(true);
  const hasInitialCallBeenMadeRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const previousPageRef = useRef(page);
  const previousSearchRef = useRef(searchQuery);
  const previousStatusFilterRef = useRef(statusFilter);
  const previousPriorityFilterRef = useRef(priorityFilter);
  const isResettingPageRef = useRef(false);
  const refreshFromAddRef = useRef(false);

  // Check if we're coming back from Add page with refresh flag
  useEffect(() => {
    const state = location.state as { refresh?: boolean } | null;
    if (state?.refresh) {
      refreshFromAddRef.current = true;
      // Clear the state to prevent re-triggering on re-renders
      window.history.replaceState({}, document.title);
      // Reset lastApiCallRef to force a fresh API call
      lastApiCallRef.current = null;
    }
  }, [location.state, location.pathname]);

  // Fetch projects from API with debounced search
  useEffect(() => {
    // Only call API when on the exact projects list page (/projects)
    // Don't call API for add, view, or edit pages
    if (location.pathname !== '/projects') {
      logger.log(
        '[ProjectsPage] Skipping API call - not on list page:',
        location.pathname
      );
      return;
    }

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = null;
    }

    const makeApiCall = async (searchValue: string, currentPage: number) => {
      // Abort previous request if still pending
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();

      const currentSearch = searchValue || '';
      const currentSort = 'desc';
      // Use actual filter values for comparison (not empty strings)
      const currentStatus = statusFilter !== 'All' ? statusFilter : 'All';
      const currentPriority = priorityFilter !== 'All' ? priorityFilter : 'All';

      // Prevent duplicate API calls with the same parameters
      // Skip this check if we're refreshing from Add page or on initial mount
      if (
        !refreshFromAddRef.current &&
        !isInitialMountRef.current &&
        lastApiCallRef.current &&
        lastApiCallRef.current.page === currentPage &&
        lastApiCallRef.current.search === currentSearch &&
        lastApiCallRef.current.sort === currentSort &&
        lastApiCallRef.current.status === currentStatus &&
        lastApiCallRef.current.priority === currentPriority
      ) {
        logger.log('[ProjectsPage] Skipping duplicate API call');
        return; // Skip duplicate call
      }

      // Update last API call parameters BEFORE making the call
      lastApiCallRef.current = {
        page: currentPage,
        search: currentSearch,
        sort: currentSort,
        status: currentStatus,
        priority: currentPriority,
      };

      setLoading(true);
      setError(null);

      logger.log('[ProjectsPage] Calling list API', {
        page: currentPage + 1,
        search: currentSearch,
        status: currentStatus || 'All',
        priority: currentPriority || 'All',
        statusFilter: statusFilter,
        priorityFilter: priorityFilter,
        isInitialMount: isInitialMountRef.current,
        refreshFromAdd: refreshFromAddRef.current,
        hasInitialCallBeenMade: hasInitialCallBeenMadeRef.current,
      });

      try {
        // Include status and priority filters in API call (backend handles filtering)
        // Only send filters if they're not 'All'
        const response = await fetchProjects(
          currentPage + 1,
          rowsPerPage,
          {
            search: currentSearch || undefined,
            sort: currentSort,
            status: statusFilter !== 'All' ? statusFilter : undefined,
            priority: priorityFilter !== 'All' ? priorityFilter : undefined,
          },
          abortControllerRef.current.signal
        );

        if (response.page && Array.isArray(response.page)) {
          // Transform backend data to frontend format - use API response directly
          const transformedProjects: Project[] = response.page.map(
            (proj: any) => {
              // Ensure team_head_names is always an array (backend returns array from API)
              const teamHeadNames = Array.isArray(proj.team_head_names)
                ? proj.team_head_names
                : proj.team_head_names
                  ? [proj.team_head_names]
                  : [];

              // Ensure team_member_names is always an array (backend returns array from API)
              const teamMemberNames = Array.isArray(proj.team_member_names)
                ? proj.team_member_names
                : proj.team_member_names
                  ? [proj.team_member_names]
                  : [];

              // Extract status - backend returns status name from status_master table (e.g., "On Going", "Yet to Start")
              // Backend code: status: status ? status.name : null (line 319 in projects.ts service)
              // If status_master association loads, proj.status will be the status name (e.g., "On Going")
              // Also check statusDetails.name as fallback (new format with full object)
              // Fallback to statusDetails or status_master if status is null
              const statusValue =
                proj.status ||
                proj.statusDetails?.name ||
                (proj.status_master && typeof proj.status_master === 'object'
                  ? proj.status_master.name
                  : null) ||
                null;

              // Debug logging for status extraction (only log if status is actually missing)
              if (!statusValue && proj.id) {
                logger.warn(
                  '[ProjectsPage] ⚠️ Status missing for project (status_master association may not have loaded):',
                  {
                    projectId: proj.id,
                    projectName: proj.project_name,
                    status: proj.status,
                    status_id: proj.status_id,
                    statusDetails: proj.statusDetails,
                    status_master: proj.status_master,
                  }
                );
              }

              return {
                id: proj.id,
                name: proj.project_name || '',
                teamHead: teamHeadNames, // Store all team heads as array from API (not mock)
                team: teamMemberNames, // Store all team members as array from API (not mock)
                deadline: proj.deadline
                  ? new Date(proj.deadline).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    })
                  : 'N/A',
                priority: capitalizeFirst(
                  proj.priority || proj.priorityDetails?.name || 'low'
                ) as 'High' | 'Medium' | 'Low',
                status: formatStatus(statusValue || 'yet-to-start'), // Format status name from backend
                completion: proj.completion || 0,
                // Store raw backend API response for table rendering (includes team_head_names, team_head_profile_pics, etc.)
                rawData: proj,
              };
            }
          );

          setProjects(transformedProjects);
          setTotalCount(response.totalCount || 0);
        } else {
          setProjects([]);
          setTotalCount(0);
        }
      } catch (err: any) {
        // Ignore abort errors
        if (err.name === 'AbortError' || err.name === 'CanceledError') {
          logger.log('[ProjectsPage] Request aborted');
          return;
        }
        logger.error('Error fetching projects:', err);
        setError(err?.message || 'Failed to load projects');
        setProjects([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
        // Reset refresh flag after API call completes
        refreshFromAddRef.current = false;
        // Mark initial mount as complete after first API call
        if (isInitialMountRef.current) {
          isInitialMountRef.current = false;
          hasInitialCallBeenMadeRef.current = true;
        }
      }
    };

    // Determine if this is a page change, search change, or filter change
    const isPageChange = previousPageRef.current !== page;
    const isSearchChange = previousSearchRef.current !== searchQuery;
    const isStatusFilterChange =
      previousStatusFilterRef.current !== statusFilter;
    const isPriorityFilterChange =
      previousPriorityFilterRef.current !== priorityFilter;
    const isFilterChange = isStatusFilterChange || isPriorityFilterChange;

    // Skip if we're resetting page due to search change
    if (
      isResettingPageRef.current &&
      isPageChange &&
      page === 0 &&
      !isFilterChange
    ) {
      isResettingPageRef.current = false;
      previousPageRef.current = page;
      return; // Don't make API call, wait for search debounce
    }

    // If we're coming back from Add page, refresh the list once
    if (refreshFromAddRef.current) {
      previousPageRef.current = page;
      previousSearchRef.current = searchQuery;
      previousStatusFilterRef.current = statusFilter;
      previousPriorityFilterRef.current = priorityFilter;
      makeApiCall(searchQuery, page);
      return;
    }

    // On initial mount, call immediately without debounce - but only once
    if (isInitialMountRef.current && !hasInitialCallBeenMadeRef.current) {
      previousPageRef.current = page;
      previousSearchRef.current = searchQuery;
      previousStatusFilterRef.current = statusFilter;
      previousPriorityFilterRef.current = priorityFilter;
      hasInitialCallBeenMadeRef.current = true; // Mark as called BEFORE making the call
      makeApiCall(searchQuery, page);
      return;
    }

    // If initial mount but already called, skip
    if (isInitialMountRef.current && hasInitialCallBeenMadeRef.current) {
      return;
    }

    // Handle filter changes (like employee filter's refreshKey - trigger immediate refetch)
    if (
      isFilterChange &&
      !isInitialMountRef.current &&
      hasInitialCallBeenMadeRef.current
    ) {
      logger.log(
        '[ProjectsPage] Filter change detected, triggering refetch with new filters:',
        {
          status: statusFilter,
          priority: priorityFilter,
          currentPage: page,
        }
      );
      // Update refs to track the change
      previousStatusFilterRef.current = statusFilter;
      previousPriorityFilterRef.current = priorityFilter;
      previousSearchRef.current = searchQuery;

      // Reset page to 0 when filters change (like employee filter)
      const targetPage = 0;
      if (page !== targetPage) {
        previousPageRef.current = page; // Save current page before resetting
        setPage(targetPage);
        // Page change will trigger useEffect again, but we need to make API call now with new filters
        // Clear timeout first
        if (searchTimeoutRef.current) {
          clearTimeout(searchTimeoutRef.current);
          searchTimeoutRef.current = null;
        }
        // Trigger API call immediately with new filters at page 0
        // The page change will be handled in the next useEffect run, but this ensures we call with new filters
        makeApiCall(searchQuery, targetPage);
        return;
      }

      // If already on page 0, clear timeout and trigger immediate API call with new filters
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
        searchTimeoutRef.current = null;
      }
      previousPageRef.current = page;
      // Trigger immediate API call with new filters (page 0)
      makeApiCall(searchQuery, 0);
      return;
    }

    // Handle page changes
    if (isPageChange && !isResettingPageRef.current && !isFilterChange) {
      previousPageRef.current = page;
      makeApiCall(searchQuery, page);
      return;
    }

    // Handle search changes with debounce
    if (isSearchChange && !isFilterChange) {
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
      // Abort any pending API calls
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      // Clear search timeout on unmount or when dependencies change
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
        searchTimeoutRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rowsPerPage, searchQuery, statusFilter, priorityFilter]); // Include filters to trigger refetch when they change

  // Use projects directly from API (backend handles filtering by status and priority)
  // No client-side filtering needed since backend filters the results
  const filteredProjects = useMemo(() => {
    return projects;
  }, [projects]);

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
    // Navigate to add page - NO API CALLS should be triggered
    logger.log(
      '[ProjectsPage] Navigating to Add Project page - NO LIST API CALL'
    );
    navigate('/projects/add');
  }, [navigate]);

  const handleDeleteProject = useCallback(
    async (projectId: string, projectName: string) => {
      const result = await Swal.fire({
        icon: 'warning',
        title: 'Delete Project?',
        text: `Are you sure you want to delete "${projectName}"? This action cannot be undone.`,
        showCancelButton: true,
        confirmButtonText: 'Delete',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#DC2626',
        cancelButtonColor: '#6B7280',
        allowOutsideClick: false,
        allowEscapeKey: true,
        customClass: {
          popup: 'custom-swal-popup',
          title: 'custom-swal-title',
          htmlContainer: 'custom-swal-text',
          confirmButton: 'custom-swal-confirm',
          cancelButton: 'custom-swal-cancel',
        },
        buttonsStyling: false,
      });

      if (result.isConfirmed) {
        setDeletingProjectId(projectId);
        try {
          logger.log(
            '[ProjectsPage] Calling Delete API for project:',
            projectId
          );
          const success = await deleteProject(projectId);
          logger.log('[ProjectsPage] Delete API response:', success);

          if (success) {
            logger.log(
              '[ProjectsPage] Project deleted successfully, refreshing list...'
            );

            // Refresh the project list from API to ensure data consistency
            try {
              setLoading(true);
              const response = await fetchProjects(page + 1, rowsPerPage, {
                search: searchQuery || undefined,
                sort: 'desc',
              });

              if (response.page && Array.isArray(response.page)) {
                const transformedProjects: Project[] = response.page.map(
                  (proj: any) => {
                    // Ensure team_head_names is always an array (backend returns array from API)
                    const teamHeadNames = Array.isArray(proj.team_head_names)
                      ? proj.team_head_names
                      : proj.team_head_names
                        ? [proj.team_head_names]
                        : [];

                    // Ensure team_member_names is always an array (backend returns array from API)
                    const teamMemberNames = Array.isArray(
                      proj.team_member_names
                    )
                      ? proj.team_member_names
                      : proj.team_member_names
                        ? [proj.team_member_names]
                        : [];

                    // Extract status - backend returns status name from status_master table (e.g., "On Going", "Yet to Start")
                    // Backend returns: proj.status (which is status.name from status_master association)
                    // Also check statusDetails.name as fallback (new format with full object)
                    // Fallback to statusDetails or status_master if status is null
                    const statusValue =
                      proj.status ||
                      proj.statusDetails?.name ||
                      (proj.status_master &&
                      typeof proj.status_master === 'object'
                        ? proj.status_master.name
                        : null) ||
                      null;

                    // Debug logging for status extraction (only log if status is actually missing)
                    if (!statusValue && proj.id) {
                      logger.warn(
                        '[ProjectsPage] ⚠️ Status missing for project:',
                        {
                          projectId: proj.id,
                          projectName: proj.project_name,
                          status: proj.status,
                          statusDetails: proj.statusDetails,
                          status_master: proj.status_master,
                        }
                      );
                    }

                    return {
                      id: proj.id,
                      name: proj.project_name || '',
                      teamHead: teamHeadNames, // Store all team heads as array from API (not mock)
                      team: teamMemberNames, // Store all team members as array from API (not mock)
                      deadline: proj.deadline
                        ? new Date(proj.deadline).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                          })
                        : 'N/A',
                      priority: capitalizeFirst(
                        proj.priority || proj.priorityDetails?.name || 'low'
                      ) as 'High' | 'Medium' | 'Low',
                      status: formatStatus(statusValue || 'yet-to-start'), // Format status name from backend
                      completion: proj.completion || 0,
                      // Store raw backend API response for table rendering (includes team_head_names, team_head_profile_pics, etc.)
                      rawData: proj,
                    };
                  }
                );

                setProjects(transformedProjects);
                setTotalCount(response.totalCount || 0);

                // Adjust page if current page becomes empty after deletion
                if (transformedProjects.length === 0 && page > 0) {
                  setPage(page - 1);
                }
              } else {
                setProjects([]);
                setTotalCount(0);
              }
            } catch (refreshError: any) {
              logger.error(
                '[ProjectsPage] Error refreshing project list:',
                refreshError
              );
              // Still show success even if refresh fails - the delete was successful
              // Remove from local state as fallback
              setProjects(prev => prev.filter(p => p.id !== projectId));
              setTotalCount(prev => Math.max(0, prev - 1));
            } finally {
              setLoading(false);
              // Reset API call ref to allow fresh fetch
              lastApiCallRef.current = null;
            }

            Swal.fire({
              icon: 'success',
              title: 'Project deleted!',
              text: 'The project has been deleted successfully.',
              timer: 1500,
              showConfirmButton: false,
              customClass: {
                popup: 'custom-swal-popup',
                title: 'custom-swal-title',
                htmlContainer: 'custom-swal-text',
              },
            });
          } else {
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'Failed to delete project. Please try again.',
              customClass: {
                popup: 'custom-swal-popup',
                title: 'custom-swal-title',
                htmlContainer: 'custom-swal-text',
                confirmButton: 'custom-swal-confirm',
              },
              buttonsStyling: false,
            });
          }
        } catch (error: any) {
          logger.error('[ProjectsPage] Error deleting project:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text:
              error?.message || 'Failed to delete project. Please try again.',
            customClass: {
              popup: 'custom-swal-popup',
              title: 'custom-swal-title',
              htmlContainer: 'custom-swal-text',
              confirmButton: 'custom-swal-confirm',
            },
            buttonsStyling: false,
          });
        } finally {
          setDeletingProjectId(null);
        }
      }
    },
    [page, rowsPerPage, searchQuery]
  );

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
          // Display formatted Project ID as PRO-001, PRO-002, etc. with bold and minimal font
          const projectNumber = String(page * rowsPerPage + index + 1).padStart(
            3,
            '0'
          );
          return (
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 700, // Bold
                color: '#222',
                fontFamily: 'Noto Sans',
                letterSpacing: '0.02em', // Minimal, clean spacing
              }}
            >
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
        minWidth: 120,
        render: (value, row) => {
          const teamHeads = row.rawData?.team_head_names || value || [];
          const teamHeadProfilePics = row.rawData?.team_head_profile_pics || [];

          if (teamHeads.length === 0) {
            return (
              <Typography sx={{ fontSize: 13, color: '#9CA3AF' }}>
                No team head
              </Typography>
            );
          }

          // Calculate avatar size based on number of team heads
          // More team heads = smaller avatars to fit in one line
          const headCount = teamHeads.length;
          let avatarSize = 32;
          let fontSize = 14;
          let gap = 0.75;

          if (headCount >= 8) {
            avatarSize = 24;
            fontSize = 10;
            gap = 0.5;
          } else if (headCount >= 6) {
            avatarSize = 28;
            fontSize = 12;
            gap = 0.6;
          } else if (headCount >= 5) {
            avatarSize = 30;
            fontSize = 13;
            gap = 0.65;
          }

          return (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: gap,
                overflow: 'hidden',
                flexWrap: 'nowrap',
              }}
            >
              {teamHeads.map((headName: string, index: number) => {
                const profilePic = teamHeadProfilePics[index] || null;
                return (
                  <Avatar
                    key={index}
                    src={profilePic || undefined}
                    sx={{
                      width: avatarSize,
                      height: avatarSize,
                      fontSize: fontSize,
                      bgcolor: '#E5E7EB',
                      color: '#111827',
                      flexShrink: 0,
                    }}
                  >
                    {headName.charAt(0).toUpperCase()}
                  </Avatar>
                );
              })}
            </Box>
          );
        },
      },
      {
        header: 'Team members',
        accessor: 'team',
        minWidth: 120,
        render: (value, row) => {
          const teamMembers = row.rawData?.team_member_names || value || [];
          const teamMemberProfilePics =
            row.rawData?.team_member_profile_pics || [];
          if (teamMembers.length === 0) {
            return (
              <Typography sx={{ fontSize: 13, color: '#9CA3AF' }}>
                No members
              </Typography>
            );
          }

          // Calculate avatar size based on number of members
          // More members = smaller avatars to fit in one line
          const memberCount = teamMembers.length;
          let avatarSize = 32;
          let fontSize = 14;
          let gap = 0.75;

          if (memberCount >= 8) {
            avatarSize = 24;
            fontSize = 10;
            gap = 0.5;
          } else if (memberCount >= 6) {
            avatarSize = 28;
            fontSize = 12;
            gap = 0.6;
          } else if (memberCount >= 5) {
            avatarSize = 30;
            fontSize = 13;
            gap = 0.65;
          }

          return (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: gap,
                overflow: 'hidden',
                flexWrap: 'nowrap',
              }}
            >
              {teamMembers.map((memberName: string, index: number) => {
                const profilePic = teamMemberProfilePics[index] || null;
                return (
                  <Avatar
                    key={index}
                    src={profilePic || undefined}
                    sx={{
                      width: avatarSize,
                      height: avatarSize,
                      fontSize: fontSize,
                      bgcolor: '#E5E7EB',
                      color: '#111827',
                      flexShrink: 0,
                    }}
                  >
                    {memberName.charAt(0).toUpperCase()}
                  </Avatar>
                );
              })}
            </Box>
          );
        },
      },
      {
        header: 'Deadline',
        accessor: 'deadline',
        minWidth: 130,
        render: value => (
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
        render: (value, row) => {
          // value should already be formatted status from transformation
          // But add fallback in case transformation didn't work
          let statusValue = value;
          if (!statusValue || statusValue === 'N/A') {
            // Fallback: extract status from rawData if value is missing
            const rawStatus =
              row.rawData?.status ||
              row.rawData?.statusDetails?.name ||
              row.rawData?.status_master?.name;
            if (rawStatus) {
              statusValue = formatStatus(rawStatus);
            } else {
              statusValue = 'Yet-to-start'; // Default fallback
            }
          }

          const colors = getStatusColor(statusValue);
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
              {statusValue}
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
                navigate(`/projects/edit/${row.id}`);
              }}
            >
              <EditIcon sx={{ fontSize: 18 }} />
            </IconButton>
            <IconButton
              size='small'
              sx={{
                color: '#DC2626',
                '&:hover': { backgroundColor: '#FEE2E2' },
                '&:disabled': {
                  opacity: 0.6,
                },
              }}
              onClick={() => {
                handleDeleteProject(row.id, row.name);
              }}
              disabled={deletingProjectId === row.id}
            >
              {deletingProjectId === row.id ? (
                <CircularProgress size={18} sx={{ color: '#DC2626' }} />
              ) : (
                <DeleteIcon sx={{ fontSize: 18 }} />
              )}
            </IconButton>
          </Box>
        ),
      },
    ],
    [
      page,
      rowsPerPage,
      navigate,
      getPriorityColor,
      getStatusColor,
      handleDeleteProject,
      deletingProjectId,
    ]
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
              <Typography
                sx={{
                  fontSize: 12,
                  color: '#6B7280',
                  fontWeight: 500,
                  mr: 0.5,
                }}
              >
                Filters:
              </Typography>
              {statusFilter !== 'All' && (
                <Chip
                  label={`Status: ${statusFilter}`}
                  onDelete={() => {
                    setStatusFilter('All');
                    setPage(0);
                  }}
                  sx={{
                    fontSize: 12,
                    bgcolor: '#F0F0FF',
                    color: '#1A165B',
                    fontWeight: 500,
                    '& .MuiChip-deleteIcon': {
                      color: '#1A165B',
                      fontSize: 16,
                      '&:hover': {
                        color: '#15124A',
                      },
                    },
                  }}
                />
              )}
              {priorityFilter !== 'All' && (
                <Chip
                  label={`Priority: ${priorityFilter}`}
                  onDelete={() => {
                    setPriorityFilter('All');
                    setPage(0);
                  }}
                  sx={{
                    fontSize: 12,
                    bgcolor: '#F0F0FF',
                    color: '#1A165B',
                    fontWeight: 500,
                    '& .MuiChip-deleteIcon': {
                      color: '#1A165B',
                      fontSize: 16,
                      '&:hover': {
                        color: '#15124A',
                      },
                    },
                  }}
                />
              )}
              <Typography
                onClick={() => {
                  setPriorityFilter('All');
                  setStatusFilter('All');
                  setPage(0);
                }}
                sx={{
                  ml: 0.5,
                  fontSize: 12,
                  color: '#3B82F6',
                  fontWeight: 500,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  '&:hover': {
                    color: '#2563EB',
                  },
                }}
              >
                Clear all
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
              <Typography color='text.secondary'>No projects found</Typography>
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
