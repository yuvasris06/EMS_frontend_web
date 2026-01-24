import HomeIcon from '@mui/icons-material/Home';
import {
  Box,
  Typography,
  Breadcrumbs,
  Paper,
  useMediaQuery,
  useTheme,
  CircularProgress,
  Button,
} from '@mui/material';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { z } from 'zod';

import {
  EMPLOYEE_CREATION_STEPS,
  EmployeeStep,
} from '../../../constants/employeeSteps';
import { ROLE_MAP } from '../../../constants/roles';
import { getEmployeeById } from '../../../services/employeeService';
import {
  initialPersonalInfo,
  initialWorkInfo,
  initialSalaryInfo,
  initialPasswordInfo,
} from '../../Schema/employeeInitialStates';
import SidebarNav from '../Components/SidebarNav';
import DocumentUploadForm from '../formSections/DocumentsForm';
import PasswordSetup from '../formSections/PasswordSetupForm';
import PersonalInfoForm from '../formSections/PersonalInfoForm';
import SalaryDetailsForm from '../formSections/SalaryDetailsForm';
import WorkInfoForm from '../formSections/WorkInfoForm';
import { DocumentInfo } from '../../../types/employee';
import { useEmployeeCreateStore } from '../../../store/employeeCreateStore';
import { useAuthStore } from '../../../store/authStore';
import {
  PersonalInfo,
  WorkInfo,
  SalaryInfo,
  PasswordInfo,
} from '../../../services/employeeService';
import {
  EMPLOYEE_STORAGE_KEYS,
  EMPLOYEE_DRAFT_CONFIG,
} from '../../../utils/employeeConstants';
import { canEditEmployeeSection } from '../../../utils/employeePermissions';
import { normalizeEmployeeData } from '../../../utils/employeeDataNormalizer';
import { validateAllSections } from '../../../utils/employeeValidation';

type FormDataType = {
  personal: PersonalInfo;
  work: WorkInfo;
  salary: SalaryInfo;
  documents: DocumentInfo[];
  password: PasswordInfo;
};

const CreateEmployeePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { step } = useParams<{ step: EmployeeStep }>();
  const theme = useTheme();
  const isMobileOrTablet = useMediaQuery(theme.breakpoints.down('md'));

  // Optimized store selectors - memoized to prevent infinite loops
  // Use separate selectors for each action to avoid getSnapshot caching issues
  const createEmployeeAction = useEmployeeCreateStore(
    state => state.createEmployeeAction
  );
  const updatePersonal = useEmployeeCreateStore(state => state.updatePersonal);
  const updateWork = useEmployeeCreateStore(state => state.updateWork);
  const updateSalary = useEmployeeCreateStore(state => state.updateSalary);
  const updateDocuments = useEmployeeCreateStore(
    state => state.updateDocuments
  );
  const updatePassword = useEmployeeCreateStore(state => state.updatePassword);
  const updateEmployeeSectionAction = useEmployeeCreateStore(
    state => state.updateEmployeeSectionAction
  );

  const INITIAL_FORM_STATE: FormDataType = {
    personal: {
      ...initialPersonalInfo,
      fullName: initialPersonalInfo.name || '',
    },
    work: initialWorkInfo,
    salary: {
      ...initialSalaryInfo,
      allowances: initialSalaryInfo.allowances.map(a => ({
        ...a,
        description: a.description ?? '',
      })),
    },
    documents: [],
    password: initialPasswordInfo,
  };
  const [formData, setFormData] = useState<FormDataType>(INITIAL_FORM_STATE);

  const [completedSteps, setCompletedSteps] = useState<EmployeeStep[]>([]);
  const [loadingEmployee, setLoadingEmployee] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [dataLoadKey, setDataLoadKey] = useState(0); // Force re-render when data loads
  const lastLoadedIdRef = useRef<string>('');
  const isFetchingRef = useRef(false); // Track if fetch is in progress to prevent duplicate calls
  const abortControllerRef = useRef<AbortController | null>(null);
  const hasDataLoadedRef = useRef(false); // Track if data has been successfully loaded to prevent infinite loops // AbortController to cancel previous requests
  const isUpdatingRef = useRef(false); // Track if update is in progress to prevent duplicate calls
  const currentUpdateRequestIdRef = useRef<string | null>(null); // Track current update request ID to prevent duplicates
  const isSubmittingRef = useRef(false); // Track if create is in progress to prevent duplicate calls
  const currentCreateRequestIdRef = useRef<string | null>(null); // Track current create request ID to prevent duplicates
  const roleId = useAuthStore(s => s.decodedToken?.roleId);

  // Memoize URL params
  const urlParams = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );
  const employeeId = useMemo(() => urlParams.get('id') || '', [urlParams]);
  const mode = useMemo<'create' | 'edit' | 'view'>(() => {
    const modeParam = urlParams.get('mode');
    return modeParam === 'edit' || modeParam === 'view' ? modeParam : 'create';
  }, [urlParams]);

  // Type guard for step validation
  const isValidStep = useCallback(
    (s: string | undefined): s is EmployeeStep => {
      return (
        s !== undefined && EMPLOYEE_CREATION_STEPS.includes(s as EmployeeStep)
      );
    },
    []
  );

  // Active section with proper type guard
  const activeSection: EmployeeStep = useMemo(() => {
    return isValidStep(step) ? step : 'personal';
  }, [step, isValidStep]);

  useEffect(() => {
    if (!EMPLOYEE_CREATION_STEPS.includes(activeSection)) {
      navigate('/employees/create/personal', { replace: true });
    }
  }, [activeSection, navigate]);

  // Load employee for edit/view
  useEffect(() => {
    // Early return if not in view/edit mode or no employeeId
    if (mode === 'create' || !employeeId) {
      if (mode === 'create') {
        lastLoadedIdRef.current = '';
        isFetchingRef.current = false;
        hasDataLoadedRef.current = false; // Reset when entering create mode
      }
      return;
    }

    const cacheKey = `${mode}-${employeeId}`;

    // Reset cache if employeeId or mode changed (navigating to different employee/mode)
    // This ensures we fetch new data when switching between employees or modes
    const cacheChanged =
      lastLoadedIdRef.current && lastLoadedIdRef.current !== cacheKey;
    if (cacheChanged) {
      lastLoadedIdRef.current = '';
      isFetchingRef.current = false;
      hasDataLoadedRef.current = false; // Reset data loaded flag when switching employees/modes
    }

    // CRITICAL: Check if already fetching BEFORE setting the flag
    // This prevents React StrictMode from causing duplicate calls
    // BUT: If cache changed, we need to fetch new data, so don't block
    if (isFetchingRef.current && !cacheChanged) {
      return;
    }

    // CRITICAL: Check cache ONLY if we've loaded THIS exact employee in THIS exact mode
    // Use ref to track loaded state instead of reading formData (which causes infinite loops)
    // Only skip API call if:
    // 1. Cache key matches (same employee UUID, same mode)
    // 2. Not currently fetching (or cache changed, which means we need new data)
    // 3. Data has been loaded (tracked by ref, not formData state)
    // 4. Cache hasn't changed (we're not switching employees/modes)
    if (
      !cacheChanged &&
      lastLoadedIdRef.current === cacheKey &&
      !isFetchingRef.current &&
      hasDataLoadedRef.current
    ) {
      setLoadingEmployee(false);
      return; // Skip API call - data already loaded for this employee
    }

    // Cancel any previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    // Create new AbortController for this request
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    let cancelled = false;
    isFetchingRef.current = true; // Mark as fetching IMMEDIATELY to prevent duplicates
    setLoadingEmployee(true); // Set loading immediately

    (async () => {
      try {
        // Check if request was cancelled before making API call
        if (abortController.signal.aborted || cancelled) {
          return;
        }

        // Call the get employee API with abort signal
        const data = await getEmployeeById(employeeId, abortController.signal);

        // Check if request was cancelled after API call
        if (abortController.signal.aborted || cancelled) {
          return;
        }

        // Use utility function for normalization
        const normalized = normalizeEmployeeData(data, mode);

        // Get workLocation from cache if missing
        if (!normalized.work.workLocation) {
          try {
            const cache = JSON.parse(
              localStorage.getItem(EMPLOYEE_STORAGE_KEYS.WORK_LOCATION_CACHE) ||
                '{}'
            ) as Record<string, string>;
            const cached =
              (data.id && cache[data.id]) ||
              (data.employeeCode && cache[data.employeeCode]);
            if (cached) {
              normalized.work.workLocation = cached;
            }
          } catch {
            // Ignore cache errors
          }
        }

        // Ensure all required fields are present with proper defaults
        const loadedFormData = {
          personal: {
            employeeId: normalized.personal.employeeId ?? '',
            fullName:
              normalized.personal.fullName || normalized.personal.name || '',
            name:
              normalized.personal.name ?? normalized.personal.fullName ?? '',
            email: normalized.personal.email ?? '',
            gender: normalized.personal.gender ?? '',
            dob: normalized.personal.dob ?? '',
            nationality: normalized.personal.nationality ?? '',
            bloodGroup: normalized.personal.bloodGroup ?? '',
            maritalStatus: normalized.personal.maritalStatus ?? '',
            religion: normalized.personal.religion ?? '',
            mobile: normalized.personal.mobile ?? '',
            emergency: normalized.personal.emergency ?? '',
            permanentAddress: normalized.personal.permanentAddress ?? '',
            currentAddress: normalized.personal.currentAddress ?? '',
            pincode: normalized.personal.pincode ?? '',
            bankName: normalized.personal.bankName ?? '',
            branchName: normalized.personal.branchName ?? '',
            accountNo: normalized.personal.accountNo ?? '',
            ifsc: normalized.personal.ifsc ?? '',
            profilePic: normalized.personal.profilePic ?? '',
          },
          work: normalized.work,
          salary: {
            ...normalized.salary,
            allowances: normalized.salary.allowances.map(a => ({
              ...a,
              description: a.description ?? '',
            })),
          },
          documents: normalized.documents,
          password: initialPasswordInfo,
        };

        // Batch all state updates together to prevent multiple re-renders
        if (!cancelled && !abortController.signal.aborted) {
          // Mark this employee as loaded FIRST to prevent re-runs
          lastLoadedIdRef.current = cacheKey;
          isFetchingRef.current = false; // Clear fetch flag BEFORE state updates
          hasDataLoadedRef.current = true; // Mark that data has been loaded

          // Update form data
          setFormData({
            personal: { ...loadedFormData.personal },
            work: { ...loadedFormData.work },
            salary: { ...loadedFormData.salary },
            documents: [...loadedFormData.documents],
            password: { ...loadedFormData.password },
          });

          // Update store (these are Zustand actions, they won't trigger useEffect re-runs)
          updatePersonal({
            employeeId: loadedFormData.personal.employeeId,
            fullName: loadedFormData.personal.name,
            name: loadedFormData.personal.name,
            email: loadedFormData.personal.email,
            gender: loadedFormData.personal.gender,
            dob: loadedFormData.personal.dob,
            nationality: loadedFormData.personal.nationality,
            bloodGroup: loadedFormData.personal.bloodGroup,
            maritalStatus: loadedFormData.personal.maritalStatus,
            religion: loadedFormData.personal.religion,
            mobile: loadedFormData.personal.mobile,
            emergency: loadedFormData.personal.emergency,
            permanentAddress: loadedFormData.personal.permanentAddress,
            currentAddress: loadedFormData.personal.currentAddress,
            pincode: loadedFormData.personal.pincode,
            bankName: loadedFormData.personal.bankName,
            branchName: loadedFormData.personal.branchName,
            accountNo: loadedFormData.personal.accountNo,
            ifsc: loadedFormData.personal.ifsc,
            profilePic: loadedFormData.personal.profilePic,
          });
          updateWork(loadedFormData.work);
          updateSalary(loadedFormData.salary);
          updateDocuments(loadedFormData.documents);
          updatePassword(loadedFormData.password);

          abortControllerRef.current = null; // Clear abort controller

          // Clear loading state last
          setLoadingEmployee(false);
        }
      } catch (err) {
        // Don't handle errors if request was aborted
        if (cancelled || abortController.signal.aborted) {
          return;
        }

        // Check if error is due to abort
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }

        isFetchingRef.current = false; // Clear fetch flag on error
        hasDataLoadedRef.current = false; // Reset data loaded flag on error
        abortControllerRef.current = null; // Clear abort controller

        const errorMessage =
          err instanceof Error ? err.message : 'Please try again later.';
        Swal.fire({
          icon: 'error',
          title: 'Failed to load employee',
          text: errorMessage,
          confirmButtonColor: '#E53935',
        });
        setLoadingEmployee(false);
        navigate('/employees', { replace: true });
      }
    })();

    return () => {
      cancelled = true;
      // Abort the request if component unmounts or dependencies change
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      isFetchingRef.current = false; // Clear fetch flag on cleanup
      // Don't reset hasDataLoadedRef here - it should persist across re-renders
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, employeeId, navigate]); // Store functions are stable, don't include them

  // Local storage draft loading - only when entering create mode fresh
  const hasCheckedDraftRef = useRef(false);
  const initialFormStateRef = useRef(INITIAL_FORM_STATE);

  useEffect(() => {
    // Only run in create mode and only once
    if (mode !== 'create') {
      // Reset draft check flag when leaving create mode
      hasCheckedDraftRef.current = false;
      return;
    }

    // Prevent multiple runs
    if (hasCheckedDraftRef.current) {
      return;
    }

    hasCheckedDraftRef.current = true;
    const saved = localStorage.getItem(EMPLOYEE_STORAGE_KEYS.DRAFT_DATA);

    // Use a single batch update to prevent multiple re-renders
    const resetForm = () => {
      setFormData(initialFormStateRef.current);
      updatePersonal({} as PersonalInfo);
      updateWork({} as WorkInfo);
      updateSalary({} as SalaryInfo);
      updateDocuments([]);
      updatePassword({ password: '', confirmPassword: '' });
    };

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const now = Date.now();
        const savedAt =
          typeof parsed?.savedAt === 'number' ? parsed.savedAt : 0;

        if (
          savedAt &&
          now - savedAt <= EMPLOYEE_DRAFT_CONFIG.MAX_AGE_MS &&
          parsed?.data
        ) {
          // Ask user before loading draft
          Swal.fire({
            title: 'Restore draft?',
            text: 'You have unsaved changes. Would you like to restore them?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Restore',
            cancelButtonText: 'Discard',
          }).then(result => {
            if (result.isConfirmed) {
              setFormData(parsed.data);
              // Update store after setting form data
              updatePersonal(parsed.data.personal || ({} as PersonalInfo));
              updateWork(parsed.data.work || ({} as WorkInfo));
              updateSalary(parsed.data.salary || ({} as SalaryInfo));
              updateDocuments(parsed.data.documents || []);
              updatePassword(
                parsed.data.password || { password: '', confirmPassword: '' }
              );
            } else {
              localStorage.removeItem(EMPLOYEE_STORAGE_KEYS.DRAFT_DATA);
              resetForm();
            }
          });
        } else {
          localStorage.removeItem(EMPLOYEE_STORAGE_KEYS.DRAFT_DATA);
          resetForm();
        }
      } catch (err) {
        localStorage.removeItem(EMPLOYEE_STORAGE_KEYS.DRAFT_DATA);
        resetForm();
      }
    } else {
      // No draft - ensure form is reset
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]); // Only depend on mode, store functions are stable

  // Local storage draft saving
  useEffect(() => {
    if (mode === 'create') {
      const timeout = setTimeout(() => {
        try {
          localStorage.setItem(
            EMPLOYEE_STORAGE_KEYS.DRAFT_DATA,
            JSON.stringify({
              savedAt: Date.now(),
              data: {
                ...formData,
                // Never persist passwords in drafts
                password: initialPasswordInfo,
              },
            })
          );
        } catch (e) {
          if (e instanceof DOMException && e.name === 'QuotaExceededError') {
            Swal.fire({
              icon: 'warning',
              title: 'Storage Full',
              text: 'Unable to save draft. Please clear browser storage.',
              timer: 3000,
              showConfirmButton: false,
            });
          }
        }
      }, EMPLOYEE_DRAFT_CONFIG.DEBOUNCE_MS);
      return () => clearTimeout(timeout);
    }
  }, [formData, mode]);

  // Step navigation with useCallback
  const handleContinue = useCallback(() => {
    const currentIndex = EMPLOYEE_CREATION_STEPS.indexOf(activeSection);
    const nextStep = EMPLOYEE_CREATION_STEPS[currentIndex + 1];
    if (!completedSteps.includes(activeSection)) {
      setCompletedSteps(prev => [...prev, activeSection]);
    }
    if (nextStep) navigate(`/employees/create/${nextStep}${location.search}`);
  }, [activeSection, completedSteps, location.search, navigate]);

  const handleBack = useCallback(() => {
    const currentIndex = EMPLOYEE_CREATION_STEPS.indexOf(activeSection);
    const prevStep = EMPLOYEE_CREATION_STEPS[currentIndex - 1];
    if (prevStep) navigate(`/employees/create/${prevStep}${location.search}`);
  }, [activeSection, location.search, navigate]);

  // Validation helper
  const validateSection = useCallback(
    (section: EmployeeStep): boolean => {
      const result = validateAllSections([section], formData);
      if (!result.isValid) {
        Swal.fire({
          icon: 'error',
          title: 'Validation Error',
          html: result.errors.map(e => `<p>${e}</p>`).join(''),
          confirmButtonColor: '#E53935',
        });
        return false;
      }
      return true;
    },
    [formData]
  );

  // Edit button renderer with memoized employeeId
  const renderEditButton = useCallback(
    (section: EmployeeStep) => {
      if (
        mode !== 'view' ||
        !canEditEmployeeSection(section, roleId) ||
        !employeeId
      )
        return null;
      return (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
          <Button
            variant='contained'
            size='small'
            onClick={() =>
              navigate(
                `/employees/create/${section}?mode=edit&id=${employeeId}`
              )
            }
            sx={{
              textTransform: 'none',
              backgroundColor: '#1e1a55',
              '&:hover': { backgroundColor: '#14113d' },
            }}
          >
            Edit
          </Button>
        </Box>
      );
    },
    [mode, roleId, employeeId, navigate]
  );

  // Memoized onChange handlers to prevent infinite loops
  const handlePersonalChange = useCallback(
    (values: typeof initialPersonalInfo) => {
      // Use functional update to prevent unnecessary re-renders
      setFormData(prev => {
        // Normalize only for empty/undefined comparison, not for actual value comparison
        // This preserves spaces in the actual values
        const normalizeEmpty = (val: string | undefined): string => val ?? '';
        const prevPersonal = prev.personal;
        // Ensure fullName is set
        const personalWithFullName = {
          ...values,
          fullName: values.name || prevPersonal.fullName || '',
        };

        // Compare all fields - if nothing changed, return previous state
        // Use raw value comparison to preserve spaces
        const fieldsToCompare: (keyof typeof initialPersonalInfo)[] = [
          'employeeId',
          'name',
          'email',
          'gender',
          'dob',
          'nationality',
          'bloodGroup',
          'maritalStatus',
          'religion',
          'mobile',
          'emergency',
          'permanentAddress',
          'currentAddress',
          'pincode',
          'bankName',
          'branchName',
          'accountNo',
          'ifsc',
          'profilePic',
        ];

        // Compare raw values (not trimmed) to preserve spaces
        const hasChanged = fieldsToCompare.some(
          key =>
            normalizeEmpty(prevPersonal[key]) !== normalizeEmpty(values[key])
        );

        // If nothing changed, return previous state to prevent re-render
        if (!hasChanged) {
          return prev;
        }

        return {
          ...prev,
          personal: {
            ...values,
            fullName: values.name || prev.personal.fullName || '',
          },
        };
      });

      // Update store (this is separate from local state)
      updatePersonal({
        employeeId: values.employeeId,
        fullName: values.name || '',
        name: values.name || '',
        email: values.email,
        gender: values.gender,
        dob: values.dob,
        nationality: values.nationality,
        bloodGroup: values.bloodGroup,
        maritalStatus: values.maritalStatus,
        religion: values.religion,
        mobile: values.mobile,
        emergency: values.emergency,
        permanentAddress: values.permanentAddress,
        currentAddress: values.currentAddress,
        pincode: values.pincode,
        bankName: values.bankName,
        branchName: values.branchName,
        accountNo: values.accountNo,
        ifsc: values.ifsc,
        profilePic: values.profilePic,
      });
    },
    [updatePersonal]
  );

  const handleWorkChange = useCallback(
    (values: typeof initialWorkInfo) => {
      setFormData(prev => ({ ...prev, work: values }));
      updateWork({
        department: values.department,
        designation: values.designation,
        role: values.role,
        workLocation: values.workLocation,
        shift: values.shift,
        joiningDate: values.joiningDate,
        workType: values.workType,
      });
    },
    [updateWork]
  );

  const handleSalaryChange = useCallback(
    (values: typeof initialSalaryInfo) => {
      setFormData(prev => ({
        ...prev,
        salary: {
          ...values,
          probationStart: values.probationStart ?? '',
          probationEnd: values.probationEnd ?? '',
          hra: values.hra ?? '',
          allowances: values.allowances.map(a => ({
            name: a.name,
            amount: a.amount,
            description: a.description ?? '',
          })),
        },
      }));
      updateSalary({
        paymentCycle: values.paymentCycle,
        basicSalary: values.basicSalary,
        probationStart: values.probationStart ?? '',
        probationEnd: values.probationEnd ?? '',
        hra: values.hra ?? '',
        allowances: values.allowances.map(a => ({
          name: a.name,
          amount: a.amount,
          description: a.description ?? '',
        })),
      });
    },
    [updateSalary]
  );

  const handleDocumentsChange = useCallback(
    (updatedDocs: DocumentInfo[]) => {
      setFormData(prev => ({ ...prev, documents: updatedDocs }));
      updateDocuments(updatedDocs.map(d => ({ name: d.name, url: d.url })));
    },
    [updateDocuments]
  );

  const handlePasswordChange = useCallback(
    (values: typeof initialPasswordInfo) => {
      setFormData(prev => ({ ...prev, password: values }));
      updatePassword({
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
    },
    [updatePassword]
  );
  // Memoize personal form values to prevent infinite loops
  const personalFormValues = useMemo(
    () => ({
      employeeId: formData.personal.employeeId,
      name: formData.personal.name || formData.personal.fullName || '',
      email: formData.personal.email || '',
      gender: formData.personal.gender,
      dob: formData.personal.dob,
      nationality: formData.personal.nationality,
      bloodGroup: formData.personal.bloodGroup,
      maritalStatus: formData.personal.maritalStatus,
      religion: formData.personal.religion,
      mobile: formData.personal.mobile,
      emergency: formData.personal.emergency,
      permanentAddress: formData.personal.permanentAddress,
      currentAddress: formData.personal.currentAddress,
      pincode: formData.personal.pincode,
      bankName: formData.personal.bankName,
      branchName: formData.personal.branchName,
      accountNo: formData.personal.accountNo,
      ifsc: formData.personal.ifsc,
      profilePic: formData.personal.profilePic || '',
    }),
    [
      formData.personal.employeeId,
      formData.personal.name,
      formData.personal.fullName,
      formData.personal.email,
      formData.personal.gender,
      formData.personal.dob,
      formData.personal.nationality,
      formData.personal.bloodGroup,
      formData.personal.maritalStatus,
      formData.personal.religion,
      formData.personal.mobile,
      formData.personal.emergency,
      formData.personal.permanentAddress,
      formData.personal.currentAddress,
      formData.personal.pincode,
      formData.personal.bankName,
      formData.personal.branchName,
      formData.personal.accountNo,
      formData.personal.ifsc,
      formData.personal.profilePic,
    ]
  );

  const renderSection = () => {
    switch (activeSection) {
      case 'personal':
        return (
          <>
            {renderEditButton('personal')}
            <PersonalInfoForm
              key={`personal-${employeeId}-${mode}-${dataLoadKey}`}
              values={personalFormValues}
              onChange={handlePersonalChange}
              onCancel={() => {
                // Clear draft and reset form
                try {
                  localStorage.removeItem(EMPLOYEE_STORAGE_KEYS.DRAFT_DATA);
                } catch {
                  // Ignore errors
                }
                setFormData(INITIAL_FORM_STATE);
                updatePersonal({
                  employeeId: '',
                  fullName: '',
                  name: '',
                  email: '',
                  gender: '',
                  dob: '',
                  nationality: '',
                  bloodGroup: '',
                  maritalStatus: '',
                  religion: '',
                  mobile: '',
                  emergency: '',
                  permanentAddress: '',
                  currentAddress: '',
                  pincode: '',
                  bankName: '',
                  branchName: '',
                  accountNo: '',
                  ifsc: '',
                  profilePic: '',
                });
                updateWork({
                  department: '',
                  designation: '',
                  role: '',
                  workLocation: '',
                  shift: '',
                  joiningDate: '',
                  workType: '',
                });
                updateSalary({
                  paymentCycle: '',
                  basicSalary: '',
                  probationStart: '',
                  probationEnd: '',
                  hra: '',
                  allowances: [],
                });
                updateDocuments([]);
                updatePassword({ password: '', confirmPassword: '' });
              }}
              onContinue={async () => {
                if (mode === 'edit') {
                  // Generate unique request ID for this update attempt
                  const requestId = `personal-${Date.now()}-${Math.random()}`;

                  // CRITICAL: Check if update is already in progress
                  if (!employeeId || isUpdating || isUpdatingRef.current) {
                    return;
                  }

                  // CRITICAL: Set refs IMMEDIATELY and atomically to prevent duplicate calls
                  isUpdatingRef.current = true;
                  currentUpdateRequestIdRef.current = requestId;
                  setIsUpdating(true);

                  try {
                    // CRITICAL: Sync formData to store before updating
                    // This ensures the store has the latest values from the form
                    updatePersonal({
                      employeeId: formData.personal.employeeId,
                      fullName:
                        formData.personal.fullName ||
                        formData.personal.name ||
                        '',
                      name: formData.personal.name || '',
                      email: formData.personal.email,
                      gender: formData.personal.gender,
                      dob: formData.personal.dob,
                      nationality: formData.personal.nationality,
                      bloodGroup: formData.personal.bloodGroup,
                      maritalStatus: formData.personal.maritalStatus,
                      religion: formData.personal.religion,
                      mobile: formData.personal.mobile,
                      emergency: formData.personal.emergency,
                      permanentAddress: formData.personal.permanentAddress,
                      currentAddress: formData.personal.currentAddress,
                      pincode: formData.personal.pincode,
                      bankName: formData.personal.bankName,
                      branchName: formData.personal.branchName,
                      accountNo: formData.personal.accountNo,
                      ifsc: formData.personal.ifsc,
                      profilePic: formData.personal.profilePic,
                    });

                    // Double-check request ID hasn't changed (another request started)
                    if (currentUpdateRequestIdRef.current !== requestId) {
                      return;
                    }

                    const res = await updateEmployeeSectionAction(
                      employeeId,
                      'personal'
                    );

                    // Triple-check request ID before processing result
                    if (currentUpdateRequestIdRef.current !== requestId) {
                      return;
                    }

                    if (res.success) {
                      Swal.fire({
                        icon: 'success',
                        title: 'Updated',
                        text: 'Personal info updated',
                        timer: 1200,
                        showConfirmButton: false,
                      });
                      navigate(
                        `/employees/create/personal?mode=view&id=${employeeId}`,
                        { replace: true }
                      );
                    } else {
                      Swal.fire({
                        icon: 'error',
                        title: 'Update failed',
                        text: res.message || 'Try again',
                      });
                    }
                  } catch (error) {
                    Swal.fire({
                      icon: 'error',
                      title: 'Error',
                      text: 'An unexpected error occurred',
                    });
                  } finally {
                    // Only clear if this is still the current request
                    if (currentUpdateRequestIdRef.current === requestId) {
                      isUpdatingRef.current = false;
                      currentUpdateRequestIdRef.current = null;
                      setIsUpdating(false);
                    }
                  }
                } else if (validateSection('personal')) {
                  handleContinue();
                }
              }}
              mode={mode}
            />
          </>
        );
      case 'work':
        return (
          <>
            {renderEditButton('work')}
            <WorkInfoForm
              key={`work-${employeeId}-${mode}-${dataLoadKey}`}
              values={formData.work}
              onChange={handleWorkChange}
              onBack={handleBack}
              onContinue={async () => {
                if (mode === 'edit') {
                  // Generate unique request ID for this update attempt
                  const requestId = `work-${Date.now()}-${Math.random()}`;

                  // CRITICAL: Check if update is already in progress
                  if (!employeeId || isUpdating || isUpdatingRef.current) {
                    return;
                  }

                  // CRITICAL: Set refs IMMEDIATELY and atomically to prevent duplicate calls
                  isUpdatingRef.current = true;
                  currentUpdateRequestIdRef.current = requestId;
                  setIsUpdating(true);

                  try {
                    // CRITICAL: Sync formData to store before updating
                    updateWork({
                      department: formData.work.department,
                      designation: formData.work.designation,
                      role: formData.work.role,
                      workLocation: formData.work.workLocation,
                      shift: formData.work.shift,
                      joiningDate: formData.work.joiningDate,
                      workType: formData.work.workType,
                    });

                    // Double-check request ID hasn't changed (another request started)
                    if (currentUpdateRequestIdRef.current !== requestId) {
                      return;
                    }

                    const res = await updateEmployeeSectionAction(
                      employeeId,
                      'work'
                    );

                    // Triple-check request ID before processing result
                    if (currentUpdateRequestIdRef.current !== requestId) {
                      return;
                    }

                    if (res.success) {
                      Swal.fire({
                        icon: 'success',
                        title: 'Updated',
                        text: 'Work info updated',
                        timer: 1200,
                        showConfirmButton: false,
                      });
                      navigate(
                        `/employees/create/work?mode=view&id=${employeeId}`,
                        { replace: true }
                      );
                    } else {
                      Swal.fire({
                        icon: 'error',
                        title: 'Update failed',
                        text: res.message || 'Try again',
                      });
                    }
                  } catch (error) {
                    Swal.fire({
                      icon: 'error',
                      title: 'Error',
                      text: 'An unexpected error occurred',
                    });
                  } finally {
                    // Only clear if this is still the current request
                    if (currentUpdateRequestIdRef.current === requestId) {
                      isUpdatingRef.current = false;
                      currentUpdateRequestIdRef.current = null;
                      setIsUpdating(false);
                    }
                  }
                } else if (validateSection('work')) {
                  handleContinue();
                }
              }}
              mode={mode}
            />
          </>
        );
      case 'salary':
        return (
          <>
            {renderEditButton('salary')}
            <SalaryDetailsForm
              values={formData.salary}
              onChange={handleSalaryChange}
              onBack={handleBack}
              onContinue={async () => {
                if (mode === 'edit') {
                  // Generate unique request ID for this update attempt
                  const requestId = `salary-${Date.now()}-${Math.random()}`;

                  // CRITICAL: Check if update is already in progress
                  if (!employeeId || isUpdating || isUpdatingRef.current) {
                    return;
                  }

                  // CRITICAL: Set refs IMMEDIATELY and atomically to prevent duplicate calls
                  isUpdatingRef.current = true;
                  currentUpdateRequestIdRef.current = requestId;
                  setIsUpdating(true);

                  try {
                    // CRITICAL: Sync formData to store before updating
                    updateSalary({
                      paymentCycle: formData.salary.paymentCycle,
                      basicSalary: formData.salary.basicSalary,
                      probationStart: formData.salary.probationStart,
                      probationEnd: formData.salary.probationEnd,
                      hra: formData.salary.hra,
                      allowances: formData.salary.allowances.map(a => ({
                        name: a.name,
                        amount: a.amount,
                        description: a.description ?? '',
                      })),
                    });
                    // Also sync personal data for bank details
                    updatePersonal({
                      ...useEmployeeCreateStore.getState().personal,
                      bankName: formData.personal.bankName,
                      branchName: formData.personal.branchName,
                      accountNo: formData.personal.accountNo,
                      ifsc: formData.personal.ifsc,
                    });

                    // Double-check request ID hasn't changed (another request started)
                    if (currentUpdateRequestIdRef.current !== requestId) {
                      return;
                    }

                    const res = await updateEmployeeSectionAction(
                      employeeId,
                      'salary'
                    );

                    // Triple-check request ID before processing result
                    if (currentUpdateRequestIdRef.current !== requestId) {
                      return;
                    }

                    if (res.success) {
                      Swal.fire({
                        icon: 'success',
                        title: 'Updated',
                        text: 'Salary details updated',
                        timer: 1200,
                        showConfirmButton: false,
                      });
                      navigate(
                        `/employees/create/salary?mode=view&id=${employeeId}`,
                        { replace: true }
                      );
                    } else {
                      Swal.fire({
                        icon: 'error',
                        title: 'Update failed',
                        text: res.message || 'Try again',
                      });
                    }
                  } catch (error) {
                    Swal.fire({
                      icon: 'error',
                      title: 'Error',
                      text: 'An unexpected error occurred',
                    });
                  } finally {
                    // Only clear if this is still the current request
                    if (currentUpdateRequestIdRef.current === requestId) {
                      isUpdatingRef.current = false;
                      currentUpdateRequestIdRef.current = null;
                      setIsUpdating(false);
                    }
                  }
                } else if (validateSection('salary')) {
                  handleContinue();
                }
              }}
              mode={mode}
            />
          </>
        );
      case 'documents':
        return (
          <>
            {renderEditButton('documents')}
            <DocumentUploadForm
              values={formData.documents}
              onChange={handleDocumentsChange}
              onBack={handleBack}
              onContinue={async () => {
                if (mode === 'edit') {
                  // Generate unique request ID for this update attempt
                  const requestId = `documents-${Date.now()}-${Math.random()}`;

                  // CRITICAL: Check if update is already in progress
                  if (!employeeId || isUpdating || isUpdatingRef.current) {
                    return;
                  }

                  // CRITICAL: Set refs IMMEDIATELY and atomically to prevent duplicate calls
                  isUpdatingRef.current = true;
                  currentUpdateRequestIdRef.current = requestId;
                  setIsUpdating(true);

                  try {
                    // CRITICAL: Sync formData to store before updating
                    updateDocuments(formData.documents);

                    // Double-check request ID hasn't changed (another request started)
                    if (currentUpdateRequestIdRef.current !== requestId) {
                      return;
                    }

                    const res = await updateEmployeeSectionAction(
                      employeeId,
                      'documents'
                    );

                    // Triple-check request ID before processing result
                    if (currentUpdateRequestIdRef.current !== requestId) {
                      return;
                    }

                    if (res.success) {
                      Swal.fire({
                        icon: 'success',
                        title: 'Updated',
                        text: 'Documents updated',
                        timer: 1200,
                        showConfirmButton: false,
                      });
                      navigate(
                        `/employees/create/documents?mode=view&id=${employeeId}`,
                        { replace: true }
                      );
                    } else {
                      Swal.fire({
                        icon: 'error',
                        title: 'Update failed',
                        text: res.message || 'Try again',
                      });
                    }
                  } catch (error) {
                    Swal.fire({
                      icon: 'error',
                      title: 'Error',
                      text: 'An unexpected error occurred',
                    });
                  } finally {
                    // Only clear if this is still the current request
                    if (currentUpdateRequestIdRef.current === requestId) {
                      isUpdatingRef.current = false;
                      currentUpdateRequestIdRef.current = null;
                      setIsUpdating(false);
                    }
                  }
                } else {
                  handleContinue();
                }
              }}
              mode={mode}
            />
          </>
        );
      case 'password':
        return (
          <>
            {renderEditButton('password')}
            <PasswordSetup
              values={formData.password}
              onChange={handlePasswordChange}
              onBack={handleBack}
              onContinue={async () => {
                if (mode === 'edit') {
                  // Generate unique request ID for this update attempt
                  const requestId = `password-${Date.now()}-${Math.random()}`;

                  // CRITICAL: Check if update is already in progress
                  if (!employeeId || isUpdating || isUpdatingRef.current) {
                    return;
                  }

                  // CRITICAL: Set refs IMMEDIATELY and atomically to prevent duplicate calls
                  isUpdatingRef.current = true;
                  currentUpdateRequestIdRef.current = requestId;
                  setIsUpdating(true);

                  try {
                    // CRITICAL: Sync formData to store before updating
                    updatePassword({
                      password: formData.password.password,
                      confirmPassword: formData.password.confirmPassword,
                    });

                    // Double-check request ID hasn't changed (another request started)
                    if (currentUpdateRequestIdRef.current !== requestId) {
                      return;
                    }

                    const res = await updateEmployeeSectionAction(
                      employeeId,
                      'password'
                    );

                    // Triple-check request ID before processing result
                    if (currentUpdateRequestIdRef.current !== requestId) {
                      return;
                    }

                    if (res.success) {
                      Swal.fire({
                        icon: 'success',
                        title: 'Updated',
                        text: 'Password updated',
                        timer: 1200,
                        showConfirmButton: false,
                      });
                      navigate(
                        `/employees/create/password?mode=view&id=${employeeId}`,
                        { replace: true }
                      );
                    } else {
                      Swal.fire({
                        icon: 'error',
                        title: 'Update failed',
                        text: res.message || 'Try again',
                      });
                    }
                  } catch (error) {
                    Swal.fire({
                      icon: 'error',
                      title: 'Error',
                      text: 'An unexpected error occurred',
                    });
                  } finally {
                    // Only clear if this is still the current request
                    if (currentUpdateRequestIdRef.current === requestId) {
                      isUpdatingRef.current = false;
                      currentUpdateRequestIdRef.current = null;
                      setIsUpdating(false);
                    }
                  }
                } else {
                  const sections: EmployeeStep[] = [
                    'personal',
                    'work',
                    'salary',
                    'documents',
                    'password',
                  ];
                  const validationResult = validateAllSections(
                    sections,
                    formData
                  );

                  if (!validationResult.isValid) {
                    Swal.fire({
                      icon: 'error',
                      title: 'Validation Errors',
                      html: validationResult.errors
                        .map(e => `<p>${e}</p>`)
                        .join(''),
                      confirmButtonColor: '#E53935',
                    });
                    return;
                  }

                  // Generate unique request ID for this create attempt
                  const requestId = `create-${Date.now()}-${Math.random()}`;

                  // CRITICAL: Check if create is already in progress
                  if (isSubmitting || isSubmittingRef.current) {
                    return;
                  }

                  // CRITICAL: Set refs IMMEDIATELY and atomically to prevent duplicate calls
                  isSubmittingRef.current = true;
                  currentCreateRequestIdRef.current = requestId;
                  setIsSubmitting(true);

                  try {
                    // CRITICAL: Sync formData to store before creating employee
                    // This ensures the store has the latest values from the form
                    updatePersonal({
                      employeeId: formData.personal.employeeId,
                      fullName:
                        formData.personal.fullName ||
                        formData.personal.name ||
                        '',
                      name: formData.personal.name || '',
                      email: formData.personal.email,
                      gender: formData.personal.gender,
                      dob: formData.personal.dob,
                      nationality: formData.personal.nationality,
                      bloodGroup: formData.personal.bloodGroup,
                      maritalStatus: formData.personal.maritalStatus,
                      religion: formData.personal.religion,
                      mobile: formData.personal.mobile,
                      emergency: formData.personal.emergency,
                      permanentAddress: formData.personal.permanentAddress,
                      currentAddress: formData.personal.currentAddress,
                      pincode: formData.personal.pincode,
                      bankName: formData.personal.bankName,
                      branchName: formData.personal.branchName,
                      accountNo: formData.personal.accountNo,
                      ifsc: formData.personal.ifsc,
                      profilePic: formData.personal.profilePic,
                    });
                    updateWork({
                      department: formData.work.department,
                      designation: formData.work.designation,
                      role: formData.work.role,
                      workLocation: formData.work.workLocation,
                      shift: formData.work.shift,
                      joiningDate: formData.work.joiningDate,
                      workType: formData.work.workType,
                    });
                    updateSalary({
                      paymentCycle: formData.salary.paymentCycle,
                      basicSalary: formData.salary.basicSalary,
                      probationStart: formData.salary.probationStart,
                      probationEnd: formData.salary.probationEnd,
                      hra: formData.salary.hra,
                      allowances: formData.salary.allowances.map(a => ({
                        name: a.name,
                        amount: a.amount,
                        description: a.description ?? '',
                      })),
                    });
                    updateDocuments(formData.documents);
                    updatePassword({
                      password: formData.password.password,
                      confirmPassword: formData.password.confirmPassword,
                    });

                    // Double-check request ID hasn't changed (another request started)
                    if (currentCreateRequestIdRef.current !== requestId) {
                      return;
                    }

                    const { success, message, employeeId } =
                      await createEmployeeAction();

                    // Triple-check request ID before processing result
                    if (currentCreateRequestIdRef.current !== requestId) {
                      return;
                    }

                    if (success) {
                      localStorage.removeItem(EMPLOYEE_STORAGE_KEYS.DRAFT_DATA);
                      Swal.fire({
                        icon: 'success',
                        title: 'Employee Created!',
                        text: 'Employee has been successfully created.',
                        confirmButtonColor: '#4CAF50',
                      });

                      // Cache workLocation for view fallback if backend omits it
                      if (employeeId && formData.work.workLocation) {
                        try {
                          const raw = localStorage.getItem(
                            EMPLOYEE_STORAGE_KEYS.WORK_LOCATION_CACHE
                          );
                          const cache = raw ? JSON.parse(raw) : {};
                          cache[employeeId] = formData.work.workLocation;
                          localStorage.setItem(
                            EMPLOYEE_STORAGE_KEYS.WORK_LOCATION_CACHE,
                            JSON.stringify(cache)
                          );
                        } catch {
                          // Ignore cache errors
                        }
                      }
                      navigate('/employees');
                    } else {
                      Swal.fire({
                        icon: 'error',
                        title: 'Creation Failed',
                        text:
                          message ||
                          'Something went wrong while creating the employee.',
                        confirmButtonColor: '#E53935',
                      });
                    }
                  } catch (error) {
                    Swal.fire({
                      icon: 'error',
                      title: 'Error',
                      text: 'An unexpected error occurred. Please try again.',
                    });
                  } finally {
                    // Only clear if this is still the current request
                    if (currentCreateRequestIdRef.current === requestId) {
                      isSubmittingRef.current = false;
                      currentCreateRequestIdRef.current = null;
                      setIsSubmitting(false);
                    }
                  }
                }
              }}
              mode={mode}
            />
          </>
        );
      default:
        return null;
    }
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
      {/* Breadcrumbs */}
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
            onClick={() => navigate('/employees')}
            sx={{ cursor: 'pointer', fontSize: 14 }}
          >
            Employees
          </Typography>
          <Typography color='text.primary' sx={{ fontSize: 14 }}>
            {mode === 'edit'
              ? 'Edit Employee'
              : mode === 'view'
                ? 'View Employee'
                : 'Add Employee'}
          </Typography>
        </Breadcrumbs>
      </Box>

      {/* Layout */}
      <Box
        sx={{
          display: 'flex',
          flex: 1,
          overflow: 'hidden',
          flexDirection: isMobileOrTablet ? 'column' : 'row',
        }}
      >
        <SidebarNav
          active={activeSection}
          completedSteps={completedSteps}
          onSectionClick={key =>
            navigate(`/employees/create/${key}${location.search}`)
          }
        />
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            height: 'calc(100vh - 120px)',
            padding: 2,
            backgroundColor: '#fff',
            borderRadius: isMobileOrTablet ? 0 : 1,
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          {loadingEmployee ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2 }}>
              <CircularProgress size={20} />
              <Typography fontSize={14}>Loading employee…</Typography>
            </Box>
          ) : (
            renderSection()
          )}
        </Box>
      </Box>
    </Paper>
  );
};

export default CreateEmployeePage;
