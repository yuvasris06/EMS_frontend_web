import CloseIcon from '@mui/icons-material/Close';
import HomeIcon from '@mui/icons-material/Home';
import {
  Autocomplete,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  CircularProgress,
  InputAdornment,
  MenuItem,
  Paper,
  TextField,
  Typography,
  SxProps,
  Theme,
} from '@mui/material';
import dayjs, { Dayjs } from 'dayjs';
import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
} from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';

import { fetchEmployees } from '../../../services/employeeService';
import {
  createProject,
  updateProject,
  getProjectById,
  fetchCurrencies,
  fetchProjectStatuses,
  fetchProjectPriorities,
  fetchEmployeeBasicInfo,
  Currency,
  ProjectStatus,
  ProjectPriority,
  EmployeeBasicInfo,
} from '../../../services/projectService';
import { useAuthStore } from '../../../store/authStore';
import { logger } from '../../../utils/logger';

interface Employee {
  id: string;
  name: string;
  employeeCode?: string;
  roleId?: number;
  profile_pic?: string | null;
  email?: string | null;
}

interface ProjectFormData {
  projectName: string;
  clientName: string;
  projectValue: string;
  priceType: string;
  startDate: Dayjs | null;
  endDate: Dayjs | null;
  status: string;
  priority: string;
  teamMembers: string[]; // Employee IDs
  teamHead: string[]; // Employee IDs
  projectManager: string[]; // Employee IDs
  description: string;
}

const INITIAL_FORM_STATE: ProjectFormData = {
  projectName: '',
  clientName: '',
  projectValue: '',
  priceType: '$',
  startDate: dayjs('2024-12-01'),
  endDate: dayjs('2025-06-01'),
  status: 'yet-to-start',
  priority: 'high',
  teamMembers: [],
  teamHead: [],
  projectManager: [],
  description: '',
};

const FormSection: React.FC<{
  title: string;
  description?: string;
  children: React.ReactNode;
}> = ({ title, description, children }) => (
  <Box sx={{ mt: 3 }}>
    <Typography variant='subtitle1' fontWeight={700} mb={0.5}>
      {title}
    </Typography>
    {description && (
      <Typography variant='body2' color='text.secondary' mb={2}>
        {description}
      </Typography>
    )}
    {children}
  </Box>
);

const FieldGrid: React.FC<{
  children: React.ReactNode;
  columns?: { xs?: number; sm?: number; md?: number };
  sx?: SxProps<Theme>;
}> = ({ children, columns = { xs: 1, sm: 2, md: 3 }, sx }) => (
  <Box
    sx={[
      {
        display: 'grid',
        gap: 2,
        gridTemplateColumns: {
          xs: `repeat(${columns.xs ?? 1}, minmax(0, 1fr))`,
          sm: `repeat(${columns.sm ?? columns.xs ?? 1}, minmax(0, 1fr))`,
          md: `repeat(${columns.md ?? columns.sm ?? columns.xs ?? 1}, minmax(0, 1fr))`,
        },
      },
      ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
    ]}
  >
    {children}
  </Box>
);

// High-level role IDs: Super Admin (1), Admin (2), HR (3), Manager (5), Team Lead (6)

/**
 * AddProjectPage Component
 *
 * API CALL FLOW (ON-DEMAND ONLY):
 *
 * 1. On Component Mount:
 *    - NO API CALLS - All master data APIs are lazy loaded
 *
 * 2. On Currency Dropdown Click/Open:
 *    - Calls CURRENCIES API (fetchCurrencies) - Only once, cached after first call
 *
 * 3. On Status Dropdown Click/Open:
 *    - Calls PROJECT STATUS API (fetchProjectStatuses) - Only once, cached after first call
 *
 * 4. On Priority Dropdown Click/Open:
 *    - Calls PROJECT PRIORITY API (fetchProjectPriorities) - Only once, cached after first call
 *
 * 5. On Team Members Dropdown Open:
 *    - Calls EMPLOYEE BASIC INFO API (fetchEmployeeBasicInfo) - Only once, cached after first call
 *
 * 6. On Team Head Dropdown Open:
 *    - Calls EMPLOYEE BASIC INFO API (fetchEmployeeBasicInfo) - Only once, cached after first call
 *
 * 7. On Project Manager Dropdown Open:
 *    - Calls EMPLOYEE BASIC INFO API (fetchEmployeeBasicInfo) - Only once, cached after first call
 *
 * 8. On Save Button Click:
 *    - Validates required fields
 *    - Calls CREATE PROJECT API (createProject) - Single call, protected against duplicates
 *    - Shows success message
 *    - Redirects to projects list
 *
 * RULES:
 * - No master APIs called on initial page load
 * - APIs called only when respective dropdown is clicked/opened
 * - Each API called only once (cached using refs)
 * - Create API only called on Save button click
 */
const AddProjectPage: React.FC = () => {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId?: string }>();
  const { user, decodedToken } = useAuthStore();
  const isEditMode = !!projectId;
  const [formData, setFormData] = useState<ProjectFormData>(INITIAL_FORM_STATE);
  const [allEmployees, setAllEmployees] = useState<Employee[]>([]);
  const [loadingProject, setLoadingProject] = useState(false);
  const projectLoadedRef = useRef<string | null>(null); // Store the projectId that was loaded, not just boolean
  const previousProjectIdRef = useRef<string | null | undefined>(null); // Track projectId changes (can be undefined from useParams)

  // Separate loading states for each dropdown
  const [loadingTeamMembers, setLoadingTeamMembers] = useState(false);
  const [loadingTeamHead, setLoadingTeamHead] = useState(false);
  const [loadingProjectManager, setLoadingProjectManager] = useState(false);

  // Separate refs to track if each dropdown has loaded employees
  const teamMembersLoadedRef = useRef(false);
  const teamHeadLoadedRef = useRef(false);
  const projectManagerLoadedRef = useRef(false);

  const [teamMemberInput, setTeamMemberInput] = useState('');
  const [teamHeadInput, setTeamHeadInput] = useState('');
  const [projectManagerInput, setProjectManagerInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  // Master data state - lazy loaded when dropdowns are opened
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [statuses, setStatuses] = useState<ProjectStatus[]>([]);
  const [priorities, setPriorities] = useState<ProjectPriority[]>([]);
  const [loadingCurrencies, setLoadingCurrencies] = useState(false);
  const [loadingStatuses, setLoadingStatuses] = useState(false);
  const [loadingPriorities, setLoadingPriorities] = useState(false);
  const currenciesLoadedRef = useRef(false);
  const statusesLoadedRef = useRef(false);
  const prioritiesLoadedRef = useRef(false);

  // Memoized options for Team Members (exclude already selected)
  const teamMemberOptions = useMemo(() => {
    return allEmployees.filter(emp => !formData.teamMembers.includes(emp.id));
  }, [allEmployees, formData.teamMembers]);

  // Memoized options for Team Head (exclude already selected)
  const teamHeadOptions = useMemo(() => {
    return allEmployees.filter(emp => !formData.teamHead.includes(emp.id));
  }, [allEmployees, formData.teamHead]);

  // Memoized options for Project Manager (exclude already selected)
  const projectManagerOptions = useMemo(() => {
    return allEmployees.filter(
      emp => !formData.projectManager.includes(emp.id)
    );
  }, [allEmployees, formData.projectManager]);

  // Memoized selected values for each dropdown
  const selectedTeamMembers = useMemo(() => {
    return allEmployees.filter(emp => formData.teamMembers.includes(emp.id));
  }, [allEmployees, formData.teamMembers]);

  const selectedTeamHead = useMemo(() => {
    return allEmployees.filter(emp => formData.teamHead.includes(emp.id));
  }, [allEmployees, formData.teamHead]);

  const selectedProjectManager = useMemo(() => {
    return allEmployees.filter(emp => formData.projectManager.includes(emp.id));
  }, [allEmployees, formData.projectManager]);

  // Lazy load currencies when Currency dropdown is clicked/opened
  const loadCurrencies = useCallback(async () => {
    // Prevent duplicate API calls
    if (currenciesLoadedRef.current || loadingCurrencies) {
      logger.log(
        '[AddProjectPage] Currency API call skipped - already loaded or loading'
      );
      return;
    }

    logger.log(
      '[AddProjectPage] Currency dropdown opened - Calling currencies list API'
    );
    currenciesLoadedRef.current = true;
    setLoadingCurrencies(true);

    try {
      const currenciesData = await fetchCurrencies();
      logger.log('[AddProjectPage] Currencies loaded:', currenciesData.length);
      setCurrencies(currenciesData);
    } catch (error) {
      logger.error('Error loading currencies:', error);
      currenciesLoadedRef.current = false; // Reset on error to allow retry
    } finally {
      setLoadingCurrencies(false);
    }
  }, [loadingCurrencies]);

  // Lazy load statuses when Status dropdown is clicked/opened
  const loadStatuses = useCallback(async () => {
    // Prevent duplicate API calls
    if (statusesLoadedRef.current || loadingStatuses) {
      logger.log(
        '[AddProjectPage] Status API call skipped - already loaded or loading'
      );
      return;
    }

    logger.log(
      '[AddProjectPage] Status dropdown opened - Calling project status list API'
    );
    statusesLoadedRef.current = true;
    setLoadingStatuses(true);

    try {
      const statusesData = await fetchProjectStatuses();
      logger.log(
        '[AddProjectPage] Project statuses loaded:',
        statusesData.length
      );
      setStatuses(statusesData);
    } catch (error) {
      logger.error('Error loading project statuses:', error);
      statusesLoadedRef.current = false; // Reset on error to allow retry
    } finally {
      setLoadingStatuses(false);
    }
  }, [loadingStatuses]);

  // Lazy load priorities when Priority dropdown is clicked/opened
  const loadPriorities = useCallback(async () => {
    // Prevent duplicate API calls
    if (prioritiesLoadedRef.current || loadingPriorities) {
      logger.log(
        '[AddProjectPage] Priority API call skipped - already loaded or loading'
      );
      return;
    }

    logger.log(
      '[AddProjectPage] Priority dropdown opened - Calling project priority list API'
    );
    prioritiesLoadedRef.current = true;
    setLoadingPriorities(true);

    try {
      const prioritiesData = await fetchProjectPriorities();
      logger.log(
        '[AddProjectPage] Project priorities loaded:',
        prioritiesData.length
      );
      setPriorities(prioritiesData);
    } catch (error) {
      logger.error('Error loading project priorities:', error);
      prioritiesLoadedRef.current = false; // Reset on error to allow retry
    } finally {
      setLoadingPriorities(false);
    }
  }, [loadingPriorities]);

  // Lazy load employees for Team Members dropdown
  const loadTeamMembers = useCallback(async () => {
    // Prevent duplicate API calls
    if (teamMembersLoadedRef.current || loadingTeamMembers) {
      logger.log(
        '[AddProjectPage] Team Members API call skipped - already loaded or loading'
      );
      return;
    }

    logger.log(
      '[AddProjectPage] Team Members dropdown opened - Calling employee basic info API'
    );
    teamMembersLoadedRef.current = true;
    setLoadingTeamMembers(true);

    try {
      const employeesData = await fetchEmployeeBasicInfo();
      logger.log('[AddProjectPage] Team Members loaded:', employeesData.length);

      // Map to Employee format
      const mappedEmployees: Employee[] = employeesData.map(
        (emp: EmployeeBasicInfo) => ({
          id: emp.id,
          name: emp.name || 'Unknown',
          employeeCode: emp.employee_code || undefined,
          profile_pic: emp.profile_pic,
          email: emp.email,
        })
      );

      // Update allEmployees if not already set, or merge new employees
      setAllEmployees(prev => {
        const existingIds = new Set(prev.map(e => e.id));
        const newEmployees = mappedEmployees.filter(
          e => !existingIds.has(e.id)
        );
        return [...prev, ...newEmployees];
      });
    } catch (error) {
      logger.error('Error loading team members:', error);
      teamMembersLoadedRef.current = false; // Reset on error to allow retry
    } finally {
      setLoadingTeamMembers(false);
    }
  }, [loadingTeamMembers]);

  // Lazy load employees for Team Head dropdown
  const loadTeamHead = useCallback(async () => {
    // Prevent duplicate API calls
    if (teamHeadLoadedRef.current || loadingTeamHead) {
      logger.log(
        '[AddProjectPage] Team Head API call skipped - already loaded or loading'
      );
      return;
    }

    logger.log(
      '[AddProjectPage] Team Head dropdown opened - Calling employee basic info API'
    );
    teamHeadLoadedRef.current = true;
    setLoadingTeamHead(true);

    try {
      const employeesData = await fetchEmployeeBasicInfo();
      logger.log('[AddProjectPage] Team Head loaded:', employeesData.length);

      // Map to Employee format
      const mappedEmployees: Employee[] = employeesData.map(
        (emp: EmployeeBasicInfo) => ({
          id: emp.id,
          name: emp.name || 'Unknown',
          employeeCode: emp.employee_code || undefined,
          profile_pic: emp.profile_pic,
          email: emp.email,
        })
      );

      // Update allEmployees if not already set, or merge new employees
      setAllEmployees(prev => {
        const existingIds = new Set(prev.map(e => e.id));
        const newEmployees = mappedEmployees.filter(
          e => !existingIds.has(e.id)
        );
        return [...prev, ...newEmployees];
      });
    } catch (error) {
      logger.error('Error loading team head:', error);
      teamHeadLoadedRef.current = false; // Reset on error to allow retry
    } finally {
      setLoadingTeamHead(false);
    }
  }, [loadingTeamHead]);

  // Lazy load employees for Project Manager dropdown
  const loadProjectManager = useCallback(async () => {
    // Prevent duplicate API calls
    if (projectManagerLoadedRef.current || loadingProjectManager) {
      logger.log(
        '[AddProjectPage] Project Manager API call skipped - already loaded or loading'
      );
      return;
    }

    logger.log(
      '[AddProjectPage] Project Manager dropdown opened - Calling employee basic info API'
    );
    projectManagerLoadedRef.current = true;
    setLoadingProjectManager(true);

    try {
      const employeesData = await fetchEmployeeBasicInfo();
      logger.log(
        '[AddProjectPage] Project Manager loaded:',
        employeesData.length
      );

      // Map to Employee format
      const mappedEmployees: Employee[] = employeesData.map(
        (emp: EmployeeBasicInfo) => ({
          id: emp.id,
          name: emp.name || 'Unknown',
          employeeCode: emp.employee_code || undefined,
          profile_pic: emp.profile_pic,
          email: emp.email,
        })
      );

      // Update allEmployees if not already set, or merge new employees
      setAllEmployees(prev => {
        const existingIds = new Set(prev.map(e => e.id));
        const newEmployees = mappedEmployees.filter(
          e => !existingIds.has(e.id)
        );
        return [...prev, ...newEmployees];
      });

      // Note: For project manager, we still need to filter high-level employees
      // This would require role information which the basic info API doesn't provide
      // For now, we'll use all employees and let the user select
      // If role filtering is needed, we can enhance the API later
    } catch (error) {
      logger.error('Error loading project manager:', error);
      projectManagerLoadedRef.current = false; // Reset on error to allow retry
    } finally {
      setLoadingProjectManager(false);
    }
  }, [loadingProjectManager]);

  const handleInputChange = useCallback(
    (field: keyof ProjectFormData, value: any) => {
      setFormData(prev => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleRemoveTeamMember = (memberId: string) => {
    handleInputChange(
      'teamMembers',
      formData.teamMembers.filter(m => m !== memberId)
    );
  };

  const handleRemoveTeamHead = (headId: string) => {
    handleInputChange(
      'teamHead',
      formData.teamHead.filter(h => h !== headId)
    );
  };

  const handleRemoveProjectManager = (managerId: string) => {
    handleInputChange(
      'projectManager',
      formData.projectManager.filter(m => m !== managerId)
    );
  };

  const getEmployeeName = (
    employeeId: string,
    employees: Employee[]
  ): string => {
    const employee = employees.find(emp => emp.id === employeeId);
    return employee?.name || 'Unknown';
  };

  // Reset form when projectId changes or when switching from edit to add mode
  useEffect(() => {
    // If projectId changed, reset the loaded ref to allow fetching new project
    if (previousProjectIdRef.current !== projectId) {
      logger.log('[AddProjectPage] ProjectId changed, resetting refs:', {
        previous: previousProjectIdRef.current,
        current: projectId,
      });
      projectLoadedRef.current = null;
      previousProjectIdRef.current = projectId; // Can be string | undefined

      // Reset form when switching to add mode (projectId becomes undefined)
      if (!projectId) {
        setFormData(INITIAL_FORM_STATE);
      }
    }
  }, [projectId]);

  // Load project data when in edit mode
  useEffect(() => {
    const loadProjectData = async () => {
      // Only run in edit mode and if projectId exists
      if (!isEditMode || !projectId) {
        logger.log(
          '[AddProjectPage] Not in edit mode or projectId missing, skipping data load'
        );
        return;
      }

      // Prevent duplicate calls for the same projectId
      if (projectLoadedRef.current === projectId) {
        logger.log(
          '[AddProjectPage] Project already loaded for this projectId, skipping duplicate call'
        );
        return;
      }

      // Prevent concurrent loads
      if (loadingProject) {
        logger.log(
          '[AddProjectPage] Already loading project, skipping concurrent call'
        );
        return;
      }

      logger.log(
        '[AddProjectPage] 📥 Edit mode detected - Loading project data for:',
        projectId
      );
      projectLoadedRef.current = projectId; // Store the projectId that was loaded
      setLoadingProject(true);

      try {
        const projectData = await getProjectById(projectId);

        if (!projectData) {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Project not found. Redirecting to projects list...',
          }).then(() => {
            navigate('/projects');
          });
          return;
        }

        // Backend returns camelCase: projectName, clientName, startDate, endDate, etc.
        // Backend returns teamMembers, teamHeads, projectManagers as arrays of objects: [{ id, name, email, profilePic }]

        // Extract employee IDs from team arrays (they are arrays of objects, not arrays of IDs)
        const teamMemberIds = (projectData.teamMembers || [])
          .map((member: any) => member?.id)
          .filter(
            (id: string | null) => id !== null && id !== undefined
          ) as string[];

        const teamHeadIds = (projectData.teamHeads || [])
          .map((head: any) => head?.id)
          .filter(
            (id: string | null) => id !== null && id !== undefined
          ) as string[];

        const projectManagerIds = (projectData.projectManagers || [])
          .map((manager: any) => manager?.id)
          .filter(
            (id: string | null) => id !== null && id !== undefined
          ) as string[];

        // Normalize status - dropdown uses: status.name.toLowerCase().replace(/\s+/g, '-')
        // Backend might return "On Going", "On-Going", "on-going", etc.
        // Need to match dropdown format: "on-going", "completed", "on-hold", "yet-to-start"
        const normalizeStatus = (status: string | null | undefined): string => {
          if (!status) return 'yet-to-start';
          const statusLower = status.toLowerCase().trim();
          // Handle common variations
          if (
            statusLower.includes('on-going') ||
            statusLower.includes('ongoing') ||
            statusLower === 'on going'
          ) {
            return 'on-going';
          }
          if (
            statusLower.includes('completed') ||
            statusLower.includes('complete')
          ) {
            return 'completed';
          }
          if (
            statusLower.includes('on-hold') ||
            statusLower === 'on hold' ||
            statusLower === 'onhold'
          ) {
            return 'on-hold';
          }
          if (
            statusLower.includes('yet') ||
            statusLower.includes('to start') ||
            statusLower === 'yet to start'
          ) {
            return 'yet-to-start';
          }
          // Fallback: convert spaces to hyphens (matches dropdown format)
          return statusLower.replace(/\s+/g, '-');
        };

        // Normalize priority - dropdown uses: priority.name.toLowerCase()
        // Backend might return "High", "Medium", "Low"
        // Need to match dropdown format: "high", "medium", "low"
        const normalizePriority = (
          priority: string | null | undefined
        ): string => {
          if (!priority) return 'medium';
          const priorityLower = priority.toLowerCase().trim();
          if (priorityLower.includes('high') || priorityLower === 'high')
            return 'high';
          if (priorityLower.includes('medium') || priorityLower === 'medium')
            return 'medium';
          if (priorityLower.includes('low') || priorityLower === 'low')
            return 'low';
          return priorityLower;
        };

        // Get currency/priceType - check currencyDetails first, then currency string
        const priceType =
          projectData.currencyDetails?.name || projectData.currency || '$';

        // Pre-load dropdown data FIRST in edit mode so that selected values can be matched correctly
        // This ensures the dropdown options are available when we set the form values

        // Initialize final values with normalized defaults
        let finalStatusValue = normalizeStatus(projectData.status);
        let finalPriorityValue = normalizePriority(projectData.priority);

        // Load currencies if not already loaded
        if (!currenciesLoadedRef.current) {
          logger.log(
            '[AddProjectPage] Pre-loading currencies for edit mode...'
          );
          try {
            const currenciesData = await fetchCurrencies();
            setCurrencies(currenciesData);
            currenciesLoadedRef.current = true;
          } catch (error) {
            logger.error(
              '[AddProjectPage] Error pre-loading currencies:',
              error
            );
          }
        }

        // Load statuses if not already loaded
        if (!statusesLoadedRef.current) {
          logger.log('[AddProjectPage] Pre-loading statuses for edit mode...');
          try {
            const statusesData = await fetchProjectStatuses();
            setStatuses(statusesData);
            statusesLoadedRef.current = true;

            // Find the exact matching status value from dropdown options
            // Dropdown uses: status.name.toLowerCase().replace(/\s+/g, '-')
            const matchingStatus = statusesData.find((s: any) => {
              const statusValue = s.name.toLowerCase().replace(/\s+/g, '-');
              const projectStatus = normalizeStatus(projectData.status);
              return (
                statusValue === projectStatus ||
                s.name.toLowerCase().includes(projectStatus) ||
                projectStatus.includes(statusValue)
              );
            });
            if (matchingStatus) {
              finalStatusValue = matchingStatus.name
                .toLowerCase()
                .replace(/\s+/g, '-');
              logger.log(
                '[AddProjectPage] Found matching status:',
                matchingStatus.name,
                '->',
                finalStatusValue
              );
            }
          } catch (error) {
            logger.error('[AddProjectPage] Error pre-loading statuses:', error);
          }
        }

        // Load priorities if not already loaded
        if (!prioritiesLoadedRef.current) {
          logger.log(
            '[AddProjectPage] Pre-loading priorities for edit mode...'
          );
          try {
            const prioritiesData = await fetchProjectPriorities();
            setPriorities(prioritiesData);
            prioritiesLoadedRef.current = true;

            // Find the exact matching priority value from dropdown options
            // Dropdown uses: priority.name.toLowerCase()
            const matchingPriority = prioritiesData.find((p: any) => {
              const priorityValue = p.name.toLowerCase();
              const projectPriority = normalizePriority(projectData.priority);
              return (
                priorityValue === projectPriority ||
                priorityValue.includes(projectPriority) ||
                projectPriority.includes(priorityValue)
              );
            });
            if (matchingPriority) {
              finalPriorityValue = matchingPriority.name.toLowerCase();
              logger.log(
                '[AddProjectPage] Found matching priority:',
                matchingPriority.name,
                '->',
                finalPriorityValue
              );
            }
          } catch (error) {
            logger.error(
              '[AddProjectPage] Error pre-loading priorities:',
              error
            );
          }
        }

        // Load employees if we have team members/heads/managers
        if (
          !teamMembersLoadedRef.current &&
          (teamMemberIds.length > 0 ||
            teamHeadIds.length > 0 ||
            projectManagerIds.length > 0)
        ) {
          logger.log('[AddProjectPage] Pre-loading employees for edit mode...');
          try {
            const employeesData = await fetchEmployeeBasicInfo();
            const mappedEmployees: Employee[] = employeesData.map(
              (emp: EmployeeBasicInfo) => ({
                id: emp.id,
                name: emp.name || 'Unknown',
                employeeCode: emp.employee_code || undefined,
                profile_pic: emp.profile_pic,
                email: emp.email,
              })
            );
            setAllEmployees(mappedEmployees);
            teamMembersLoadedRef.current = true;
            teamHeadLoadedRef.current = true;
            projectManagerLoadedRef.current = true;
          } catch (error) {
            logger.error(
              '[AddProjectPage] Error pre-loading employees:',
              error
            );
          }
        }

        // Now populate form with existing project data (after dropdowns are loaded)
        setFormData({
          projectName: projectData.projectName || '',
          clientName: projectData.clientName || '',
          projectValue: projectData.projectValue?.toString() || '',
          priceType: priceType,
          startDate: projectData.startDate
            ? dayjs(projectData.startDate)
            : null,
          endDate: projectData.endDate ? dayjs(projectData.endDate) : null,
          status: finalStatusValue, // Use exact matched value from dropdown
          priority: finalPriorityValue, // Use exact matched value from dropdown
          description: projectData.description || '',
          teamMembers: teamMemberIds,
          teamHead: teamHeadIds,
          projectManager: projectManagerIds,
        });

        logger.log(
          '[AddProjectPage] ✅ Project data loaded and form populated:',
          {
            projectName: projectData.projectName,
            clientName: projectData.clientName,
            teamMembers: teamMemberIds.length,
            teamHeads: teamHeadIds.length,
            projectManagers: projectManagerIds.length,
            originalStatus: projectData.status,
            finalStatus: finalStatusValue,
            originalPriority: projectData.priority,
            finalPriority: finalPriorityValue,
            priceType: priceType,
            startDate: projectData.startDate,
            endDate: projectData.endDate,
          }
        );
      } catch (error: any) {
        logger.error('[AddProjectPage] ❌ Error loading project data:', error);
        projectLoadedRef.current = null; // Reset on error to allow retry
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text:
            error?.message || 'Failed to load project data. Please try again.',
        }).then(() => {
          navigate('/projects');
        });
      } finally {
        setLoadingProject(false);
      }
    };

    loadProjectData();
  }, [isEditMode, projectId, navigate]); // Removed loadingProject from dependencies to avoid infinite loop

  const handleCancel = useCallback(() => {
    Swal.fire({
      title: isEditMode ? 'Discard changes?' : 'Discard project draft?',
      text: 'Your unsaved changes will be lost.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Discard',
      cancelButtonText: 'Keep editing',
    }).then(result => {
      if (result.isConfirmed) {
        setFormData(INITIAL_FORM_STATE);
        navigate('/projects');
      }
    });
  }, [navigate, isEditMode]);

  const handleSubmit = useCallback(
    async (e?: React.MouseEvent<HTMLButtonElement>) => {
      // Prevent default form submission if any
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }

      // Prevent duplicate submissions
      if (isSubmittingRef.current || isSubmitting) {
        logger.log('[AddProjectPage] Submit blocked - already submitting');
        return;
      }

      // Validate form inputs
      const validation = (() => {
        // Project name validation
        if (!formData.projectName.trim()) {
          return { isValid: false, error: 'Project name is required' };
        }
        if (formData.projectName.length > 255) {
          return {
            isValid: false,
            error: 'Project name must be less than 255 characters',
          };
        }

        // Date validation
        if (formData.startDate && formData.endDate) {
          if (formData.endDate.isBefore(formData.startDate)) {
            return {
              isValid: false,
              error: 'End date must be after start date',
            };
          }
        }

        // Project value validation
        if (formData.projectValue && parseFloat(formData.projectValue) < 0) {
          return { isValid: false, error: 'Project value cannot be negative' };
        }

        // Team validation
        if (formData.teamHead.length === 0) {
          return {
            isValid: false,
            error: 'At least one team head is required',
          };
        }

        return { isValid: true };
      })();

      if (!validation.isValid) {
        Swal.fire({
          icon: 'error',
          title: 'Validation Error',
          text: validation.error || 'Please check your inputs',
        });
        return;
      }

      // Set submitting flag to prevent duplicate calls
      isSubmittingRef.current = true;
      setIsSubmitting(true);

      logger.log(
        `[AddProjectPage] Save button clicked - Calling ${isEditMode ? 'UPDATE' : 'CREATE'} API (single call)`
      );

      try {
        // Prepare the payload for the API
        const payload = {
          projectName: formData.projectName.trim(),
          clientName: formData.clientName.trim() || undefined,
          projectValue: formData.projectValue
            ? parseFloat(formData.projectValue)
            : undefined,
          priceType: formData.priceType || undefined,
          startDate: formData.startDate
            ? formData.startDate.startOf('day').toDate().toISOString()
            : undefined,
          endDate: formData.endDate
            ? formData.endDate.endOf('day').toDate().toISOString()
            : undefined,
          deadline: formData.endDate
            ? formData.endDate.endOf('day').toDate().toISOString()
            : undefined,
          status: formData.status as
            | 'on-going'
            | 'completed'
            | 'on-hold'
            | 'yet-to-start',
          priority: formData.priority as 'high' | 'medium' | 'low',
          description: formData.description.trim() || undefined,
          teamHeadIds:
            formData.teamHead.length > 0 ? formData.teamHead : undefined,
          teamMemberIds:
            formData.teamMembers.length > 0 ? formData.teamMembers : undefined,
          projectManagerIds:
            formData.projectManager.length > 0
              ? formData.projectManager
              : undefined,
        };

        logger.log(
          `[AddProjectPage] 📤 Calling ${isEditMode ? 'UPDATE' : 'CREATE'} API with payload:`,
          {
            isEditMode,
            projectId: isEditMode ? projectId : 'N/A',
            payload,
          }
        );

        let result;
        if (isEditMode && projectId) {
          // Call Update API
          logger.log('[AddProjectPage] Calling updateProject API...');
          result = await updateProject(projectId, payload);
          logger.log('[AddProjectPage] Update API response:', result);
        } else {
          // Call Create API
          logger.log('[AddProjectPage] Calling createProject API...');
          result = await createProject(payload);
          logger.log('[AddProjectPage] Create API response:', result);
        }

        if (!result.success) {
          throw new Error(
            result.message ||
              `Failed to ${isEditMode ? 'update' : 'create'} project`
          );
        }

        // Show success message (auto-close after 1.5 seconds)
        Swal.fire({
          icon: 'success',
          title: `Project ${isEditMode ? 'updated' : 'created'}!`,
          text: `The project has been ${isEditMode ? 'updated' : 'added'} successfully.`,
          timer: 1500,
          showConfirmButton: false,
        });

        // Automatically navigate to projects list after a short delay
        setTimeout(() => {
          navigate('/projects', { state: { refresh: true } });
        }, 500);
      } catch (error: any) {
        logger.error(
          `Error ${isEditMode ? 'updating' : 'creating'} project:`,
          error
        );
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text:
            error?.message ||
            `Failed to ${isEditMode ? 'update' : 'create'} project. Please try again.`,
        });
      } finally {
        // Reset submitting flag
        isSubmittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [formData, navigate, isSubmitting, isEditMode, projectId]
  );

  const fieldStyle = {
    borderRadius: 1,
    '& .MuiInputBase-root': {
      backgroundColor: '#F8F7FA',
      height: 46,
      paddingX: 1.4,
      fontSize: '0.9rem',
    },
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: '#E0E0E0',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: '#1A165B',
    },
    '& .MuiInputLabel-root': {
      fontSize: '0.85rem',
      color: '#7C7C7C',
    },
    '& .MuiFormHelperText-root': {
      mt: 0.5,
      fontSize: '0.75rem',
    },
  };

  return (
    <Paper
      elevation={4}
      sx={{
        width: '100%',
        height: '100vh',
        backgroundColor: '#fff',
        padding: 2,
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        marginTop: -2,
      }}
    >
      <Box sx={{ padding: 2, backgroundColor: '#fff' }}>
        <Breadcrumbs separator='›'>
          <Typography
            onClick={() => navigate('/dashboard')}
            sx={{
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              fontSize: 14,
            }}
          >
            <HomeIcon fontSize='small' />
          </Typography>
          <Typography
            onClick={() => navigate('/projects')}
            sx={{ cursor: 'pointer', fontSize: 14 }}
          >
            Projects
          </Typography>
          <Typography color='text.primary' sx={{ fontSize: 14 }}>
            {isEditMode ? 'Edit Project' : 'Add Project'}
          </Typography>
        </Breadcrumbs>
      </Box>

      {loadingProject && isEditMode ? (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flex: 1,
            minHeight: '400px',
          }}
        >
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress sx={{ mb: 2 }} />
            <Typography variant='body2' color='text.secondary'>
              Loading project data...
            </Typography>
          </Box>
        </Box>
      ) : (
        <Box
          sx={{
            display: 'flex',
            flex: 1,
            overflow: 'hidden',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              height: 'calc(100vh - 120px)',
              padding: 2,
              backgroundColor: '#fff',
              borderRadius: 1,
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': { display: 'none' },
            }}
          >
            <Paper
              elevation={0}
              component='div'
              sx={{
                p: { xs: 2, md: 3 },
                borderRadius: 2,
                backgroundColor: '#fff',
              }}
            >
              <FormSection title='Project Details'>
                <FieldGrid columns={{ xs: 1, sm: 2, md: 4 }}>
                  <TextField
                    label='Project Name'
                    fullWidth
                    value={formData.projectName}
                    onChange={event =>
                      handleInputChange('projectName', event.target.value)
                    }
                    sx={fieldStyle}
                  />
                  <TextField
                    label='Client Name'
                    fullWidth
                    value={formData.clientName}
                    onChange={event =>
                      handleInputChange('clientName', event.target.value)
                    }
                    sx={fieldStyle}
                  />
                  <TextField
                    label='Project Value'
                    fullWidth
                    value={formData.projectValue}
                    onChange={event =>
                      handleInputChange('projectValue', event.target.value)
                    }
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position='start'>$</InputAdornment>
                      ),
                    }}
                    sx={fieldStyle}
                  />
                  <TextField
                    select
                    label='Price Type (Currency)'
                    fullWidth
                    value={formData.priceType}
                    onChange={event =>
                      handleInputChange('priceType', event.target.value)
                    }
                    onClick={loadCurrencies}
                    onFocus={loadCurrencies}
                    disabled={loadingCurrencies}
                    sx={fieldStyle}
                  >
                    {loadingCurrencies ? (
                      <MenuItem disabled>Loading...</MenuItem>
                    ) : currencies.length === 0 ? (
                      <MenuItem disabled>No currencies available</MenuItem>
                    ) : (
                      currencies.map(currency => (
                        <MenuItem key={currency.id} value={currency.name}>
                          {currency.name}{' '}
                          {currency.description
                            ? `(${currency.description})`
                            : ''}
                        </MenuItem>
                      ))
                    )}
                  </TextField>
                </FieldGrid>
                <FieldGrid columns={{ xs: 1, sm: 2, md: 4 }} sx={{ mt: 2 }}>
                  <TextField
                    label='Start Date'
                    type='date'
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    value={
                      formData.startDate
                        ? formData.startDate.format('YYYY-MM-DD')
                        : ''
                    }
                    onChange={event =>
                      handleInputChange(
                        'startDate',
                        event.target.value ? dayjs(event.target.value) : null
                      )
                    }
                    sx={fieldStyle}
                  />
                  <TextField
                    label='End Date'
                    type='date'
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    value={
                      formData.endDate
                        ? formData.endDate.format('YYYY-MM-DD')
                        : ''
                    }
                    onChange={event =>
                      handleInputChange(
                        'endDate',
                        event.target.value ? dayjs(event.target.value) : null
                      )
                    }
                    sx={fieldStyle}
                  />
                  <TextField
                    select
                    label='Status'
                    fullWidth
                    value={formData.status}
                    onChange={event =>
                      handleInputChange('status', event.target.value)
                    }
                    onClick={loadStatuses}
                    onFocus={loadStatuses}
                    disabled={loadingStatuses}
                    sx={fieldStyle}
                  >
                    {loadingStatuses ? (
                      <MenuItem disabled>Loading...</MenuItem>
                    ) : statuses.length === 0 ? (
                      <MenuItem disabled>No statuses available</MenuItem>
                    ) : (
                      statuses.map(status => (
                        <MenuItem
                          key={status.id}
                          value={status.name.toLowerCase().replace(/\s+/g, '-')}
                        >
                          {status.name}
                        </MenuItem>
                      ))
                    )}
                  </TextField>
                  <TextField
                    select
                    label='Priority'
                    fullWidth
                    value={formData.priority}
                    onChange={event =>
                      handleInputChange('priority', event.target.value)
                    }
                    onClick={loadPriorities}
                    onFocus={loadPriorities}
                    disabled={loadingPriorities}
                    sx={fieldStyle}
                  >
                    {loadingPriorities ? (
                      <MenuItem disabled>Loading...</MenuItem>
                    ) : priorities.length === 0 ? (
                      <MenuItem disabled>No priorities available</MenuItem>
                    ) : (
                      priorities.map(priority => (
                        <MenuItem
                          key={priority.id}
                          value={priority.name.toLowerCase()}
                        >
                          {priority.name}
                        </MenuItem>
                      ))
                    )}
                  </TextField>
                </FieldGrid>
              </FormSection>

              <FormSection title='Team & Assignment'>
                <FieldGrid columns={{ xs: 1, sm: 2 }}>
                  <Box>
                    <Typography
                      variant='body2'
                      color='text.secondary'
                      mb={1}
                      sx={{ fontSize: '0.85rem', color: '#7C7C7C' }}
                    >
                      Team Members
                    </Typography>
                    <Autocomplete
                      multiple
                      options={teamMemberOptions}
                      getOptionLabel={option => option.name || 'Unknown'}
                      isOptionEqualToValue={(option, value) =>
                        option.id === value.id
                      }
                      value={selectedTeamMembers}
                      onChange={(_, newValue) => {
                        handleInputChange(
                          'teamMembers',
                          newValue.map(emp => emp.id)
                        );
                      }}
                      onOpen={loadTeamMembers}
                      inputValue={teamMemberInput}
                      onInputChange={(_, newInputValue) => {
                        setTeamMemberInput(newInputValue);
                      }}
                      loading={loadingTeamMembers}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          padding: '4px 8px !important',
                          minHeight: '56px',
                          alignItems: 'flex-start',
                          '& .MuiAutocomplete-inputRoot': {
                            flexWrap: 'wrap',
                            padding: '0 !important',
                            '& .MuiAutocomplete-input': {
                              padding: '4px 4px 4px 0px !important',
                              minWidth: '120px !important',
                            },
                          },
                          '& .MuiAutocomplete-tag': {
                            margin: '2px 4px 2px 0px !important',
                            height: '28px',
                            maxWidth: 'calc(100% - 8px)',
                          },
                        },
                      }}
                      renderInput={params => (
                        <TextField
                          {...params}
                          placeholder='Select employees'
                          sx={fieldStyle}
                        />
                      )}
                      renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                          <Chip
                            {...getTagProps({ index })}
                            key={option.id}
                            label={option.name}
                            onDelete={() => handleRemoveTeamMember(option.id)}
                            deleteIcon={<CloseIcon sx={{ fontSize: 16 }} />}
                            sx={{
                              height: 28,
                              fontSize: 13,
                              backgroundColor: '#E5E7EB',
                              color: '#111827',
                              '& .MuiChip-deleteIcon': {
                                color: '#6B7280',
                                '&:hover': {
                                  color: '#111827',
                                },
                              },
                            }}
                          />
                        ))
                      }
                    />
                  </Box>
                  <Box>
                    <Typography
                      variant='body2'
                      color='text.secondary'
                      mb={1}
                      sx={{ fontSize: '0.85rem', color: '#7C7C7C' }}
                    >
                      Team Head
                    </Typography>
                    <Autocomplete
                      multiple
                      options={teamHeadOptions}
                      getOptionLabel={option => option.name || 'Unknown'}
                      isOptionEqualToValue={(option, value) =>
                        option.id === value.id
                      }
                      value={selectedTeamHead}
                      onChange={(_, newValue) => {
                        handleInputChange(
                          'teamHead',
                          newValue.map(emp => emp.id)
                        );
                      }}
                      onOpen={loadTeamHead}
                      inputValue={teamHeadInput}
                      onInputChange={(_, newInputValue) => {
                        setTeamHeadInput(newInputValue);
                      }}
                      loading={loadingTeamHead}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          padding: '4px 8px !important',
                          minHeight: '56px',
                          alignItems: 'flex-start',
                          '& .MuiAutocomplete-inputRoot': {
                            flexWrap: 'wrap',
                            padding: '0 !important',
                            '& .MuiAutocomplete-input': {
                              padding: '4px 4px 4px 0px !important',
                              minWidth: '120px !important',
                            },
                          },
                          '& .MuiAutocomplete-tag': {
                            margin: '2px 4px 2px 0px !important',
                            height: '28px',
                            maxWidth: 'calc(100% - 8px)',
                          },
                        },
                      }}
                      renderInput={params => (
                        <TextField
                          {...params}
                          placeholder='Select team head'
                          sx={fieldStyle}
                        />
                      )}
                      renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                          <Chip
                            {...getTagProps({ index })}
                            key={option.id}
                            label={option.name}
                            onDelete={() => handleRemoveTeamHead(option.id)}
                            deleteIcon={<CloseIcon sx={{ fontSize: 16 }} />}
                            sx={{
                              height: 28,
                              fontSize: 13,
                              backgroundColor: '#E5E7EB',
                              color: '#111827',
                              '& .MuiChip-deleteIcon': {
                                color: '#6B7280',
                                '&:hover': {
                                  color: '#111827',
                                },
                              },
                            }}
                          />
                        ))
                      }
                    />
                  </Box>
                </FieldGrid>
                <FieldGrid columns={{ xs: 1, sm: 2 }} sx={{ mt: 2 }}>
                  <Box>
                    <Typography
                      variant='body2'
                      color='text.secondary'
                      mb={1}
                      sx={{ fontSize: '0.85rem', color: '#7C7C7C' }}
                    >
                      Project Manager (High Level Only)
                    </Typography>
                    <Autocomplete
                      multiple
                      options={projectManagerOptions}
                      getOptionLabel={option => option.name || 'Unknown'}
                      isOptionEqualToValue={(option, value) =>
                        option.id === value.id
                      }
                      value={selectedProjectManager}
                      onChange={(_, newValue) => {
                        handleInputChange(
                          'projectManager',
                          newValue.map(emp => emp.id)
                        );
                      }}
                      onOpen={loadProjectManager}
                      inputValue={projectManagerInput}
                      onInputChange={(_, newInputValue) => {
                        setProjectManagerInput(newInputValue);
                      }}
                      loading={loadingProjectManager}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          padding: '4px 8px !important',
                          minHeight: '56px',
                          alignItems: 'flex-start',
                          '& .MuiAutocomplete-inputRoot': {
                            flexWrap: 'wrap',
                            padding: '0 !important',
                            '& .MuiAutocomplete-input': {
                              padding: '4px 4px 4px 0px !important',
                              minWidth: '120px !important',
                            },
                          },
                          '& .MuiAutocomplete-tag': {
                            margin: '2px 4px 2px 0px !important',
                            height: '28px',
                            maxWidth: 'calc(100% - 8px)',
                          },
                        },
                      }}
                      renderInput={params => (
                        <TextField
                          {...params}
                          placeholder='Select project manager'
                          sx={fieldStyle}
                        />
                      )}
                      renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                          <Chip
                            {...getTagProps({ index })}
                            key={option.id}
                            label={option.name}
                            onDelete={() =>
                              handleRemoveProjectManager(option.id)
                            }
                            deleteIcon={<CloseIcon sx={{ fontSize: 16 }} />}
                            sx={{
                              height: 28,
                              fontSize: 13,
                              backgroundColor: '#E5E7EB',
                              color: '#111827',
                              '& .MuiChip-deleteIcon': {
                                color: '#6B7280',
                                '&:hover': {
                                  color: '#111827',
                                },
                              },
                            }}
                          />
                        ))
                      }
                    />
                  </Box>
                </FieldGrid>
                <Box sx={{ mt: 2 }}>
                  <Typography
                    variant='body2'
                    color='text.secondary'
                    mb={1}
                    sx={{ fontSize: '0.85rem', color: '#7C7C7C' }}
                  >
                    Description
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    minRows={4}
                    placeholder='Description'
                    value={formData.description}
                    onChange={e =>
                      handleInputChange('description', e.target.value)
                    }
                    sx={{
                      ...fieldStyle,
                      '& .MuiInputBase-root': {
                        ...fieldStyle['& .MuiInputBase-root'],
                        minHeight: 'auto',
                        height: 'auto',
                      },
                    }}
                  />
                </Box>
              </FormSection>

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
                  onClick={handleCancel}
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
                  type='button'
                  variant='contained'
                  onClick={handleSubmit}
                  disabled={isSubmitting || (loadingProject && isEditMode)}
                  sx={{
                    textTransform: 'none',
                    backgroundColor: '#1A165B',
                    minWidth: 130,
                    '&:hover': { backgroundColor: '#120F3A' },
                    '&:disabled': { backgroundColor: '#9CA3AF' },
                  }}
                >
                  {isSubmitting
                    ? 'Saving...'
                    : isEditMode
                      ? 'Update Project'
                      : 'Save Project'}
                </Button>
              </Box>
            </Paper>
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default AddProjectPage;
