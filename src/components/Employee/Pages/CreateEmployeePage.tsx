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
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';

import {
  EMPLOYEE_CREATION_STEPS,
  EmployeeStep,
} from '../../../constants/employeeSteps';
import { getEmployeeById } from '../../../services/employeeService';
import { initialPersonalInfo, initialWorkInfo, initialSalaryInfo, initialPasswordInfo } from '../../Schema/employeeInitialStates';
import SidebarNav from '../Components/SidebarNav';
import DocumentUploadForm from '../formSections/DocumentsForm';
import PasswordSetup from '../formSections/PasswordSetupForm';
import PersonalInfoForm from '../formSections/PersonalInfoForm';
import SalaryDetailsForm from '../formSections/SalaryDetailsForm';
import WorkInfoForm from '../formSections/WorkInfoForm';
import { DocumentInfo } from '../../../types/employee';
import { useEmployeeCreateStore } from '../../../store/employeeCreateStore';
import { useAuthStore } from '../../../store/authStore';
import { PersonalInfo, WorkInfo, SalaryInfo, PasswordInfo } from '../../../services/employeeService';
import { EMPLOYEE_STORAGE_KEYS, EMPLOYEE_DRAFT_CONFIG } from '../../../utils/employeeConstants';
import { canEditEmployeeSection } from '../../../utils/employeePermissions';
import { normalizeEmployeeData } from '../../../utils/employeeDataNormalizer';
import { validateAllSections } from '../../../utils/employeeValidation';

type FormDataType = {
  personal: typeof initialPersonalInfo;
  work: typeof initialWorkInfo;
  salary: typeof initialSalaryInfo;
  documents: DocumentInfo[];
  password: typeof initialPasswordInfo;
};

const CreateEmployeePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { step } = useParams<{ step: EmployeeStep }>();
  const theme = useTheme();
  const isMobileOrTablet = useMediaQuery(theme.breakpoints.down('md'));

  // Optimized store selectors - single subscription
  // Only subscribe to actions, not state, to prevent re-renders when store updates
  const createEmployeeAction = useEmployeeCreateStore(state => state.createEmployeeAction);
  const updatePersonal = useEmployeeCreateStore(state => state.updatePersonal);
  const updateWork = useEmployeeCreateStore(state => state.updateWork);
  const updateSalary = useEmployeeCreateStore(state => state.updateSalary);
  const updateDocuments = useEmployeeCreateStore(state => state.updateDocuments);
  const updatePassword = useEmployeeCreateStore(state => state.updatePassword);
  const updateEmployeeSectionAction = useEmployeeCreateStore(state => state.updateEmployeeSectionAction);

  const INITIAL_FORM_STATE: FormDataType = {
    personal: initialPersonalInfo,
    work: initialWorkInfo,
    salary: initialSalaryInfo,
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
  const roleId = useAuthStore(s => s.decodedToken?.roleId);

  // Memoize URL params
  const urlParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const employeeId = useMemo(() => urlParams.get('id') || '', [urlParams]);
  const mode = useMemo<'create' | 'edit' | 'view'>(() => {
    const modeParam = urlParams.get('mode');
    return modeParam === 'edit' || modeParam === 'view' ? modeParam : 'create';
  }, [urlParams]);

  // Debug: Log formData changes
  useEffect(() => {
    console.log('📊 FormData state changed:', {
      personal: formData.personal,
      hasName: !!formData.personal.name,
      hasEmail: !!formData.personal.email,
      name: formData.personal.name,
      employeeId: formData.personal.employeeId,
      mode
    });
  }, [formData, mode]);

  // Type guard for step validation
  const isValidStep = useCallback((s: string | undefined): s is EmployeeStep => {
    return s !== undefined && EMPLOYEE_CREATION_STEPS.includes(s as EmployeeStep);
  }, []);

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
    if (mode !== 'create' && employeeId) {
      const cacheKey = `${mode}-${employeeId}`;
      
      // Only skip if:
      // 1. We've already loaded this exact employee in this exact mode
      // 2. AND the formData already has the employee data (not empty)
      // 3. AND the employeeId in formData matches the current employeeId
      const hasData = formData.personal.employeeId === employeeId && 
                     formData.personal.name !== '' &&
                     formData.personal.name !== undefined;
      const shouldSkip = lastLoadedIdRef.current === cacheKey && hasData;
      
      if (shouldSkip) {
        console.log('⏭️ Skipping duplicate employee load (data already loaded):', {
          cacheKey,
          hasData,
          currentEmployeeId: formData.personal.employeeId,
          currentName: formData.personal.name
        });
        setLoadingEmployee(false);
        return;
      }
      
      // If cache key matches but data is missing, reset and reload
      if (lastLoadedIdRef.current === cacheKey && !hasData) {
        console.log('⚠️ Cache key matches but data is missing, forcing reload:', cacheKey);
        lastLoadedIdRef.current = '';
      }
      
      // Reset the cache key if employeeId changed
      if (lastLoadedIdRef.current && !lastLoadedIdRef.current.includes(employeeId)) {
        console.log('🔄 Employee ID changed, resetting cache');
        lastLoadedIdRef.current = '';
      }

      let cancelled = false;

      (async () => {
        try {
          console.log('🔄 Loading employee data for view/edit...', { mode, employeeId, cacheKey });
          setLoadingEmployee(true);
          
          // Call the get employee API
          const data = await getEmployeeById(employeeId);
          console.log('✅ Employee data loaded from API:', { 
            id: data.id, 
            name: data.name, 
            employeeCode: data.employeeCode,
            hasWorkInfo: !!data.workInfo,
            hasAddressInfo: !!data.addressInfo,
            hasBankDetails: !!data.bankDetails,
            hasSalaryInfo: !!data.salaryInfo
          });
          
          if (cancelled) return;

          // Use utility function for normalization
          const normalized = normalizeEmployeeData(data, mode);

          // Get workLocation from cache if missing
          if (!normalized.work.workLocation) {
            try {
              const cache = JSON.parse(
                localStorage.getItem(EMPLOYEE_STORAGE_KEYS.WORK_LOCATION_CACHE) || '{}'
              ) as Record<string, string>;
              const cached = (data.id && cache[data.id]) || (data.employeeCode && cache[data.employeeCode]);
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
              employeeId: normalized.personal.employeeId || '',
              name: normalized.personal.name || normalized.personal.fullName || '',
              email: normalized.personal.email || '',
              gender: normalized.personal.gender || '',
              dob: normalized.personal.dob || '',
              nationality: normalized.personal.nationality || '',
              bloodGroup: normalized.personal.bloodGroup || '',
              maritalStatus: normalized.personal.maritalStatus || '',
              religion: normalized.personal.religion || '',
              mobile: normalized.personal.mobile || '',
              emergency: normalized.personal.emergency || '',
              permanentAddress: normalized.personal.permanentAddress || '',
              currentAddress: normalized.personal.currentAddress || '',
              pincode: normalized.personal.pincode || '',
              bankName: normalized.personal.bankName || '',
              branchName: normalized.personal.branchName || '',
              accountNo: normalized.personal.accountNo || '',
              ifsc: normalized.personal.ifsc || '',
              profilePic: normalized.personal.profilePic || '',
            },
            work: normalized.work,
            salary: normalized.salary,
            documents: normalized.documents,
            password: initialPasswordInfo,
          };
          
          console.log('📝 Setting form data - FULL CHECK:');
          console.log('  Personal - employeeId:', loadedFormData.personal.employeeId);
          console.log('  Personal - name:', loadedFormData.personal.name);
          console.log('  Work - department:', loadedFormData.work.department, 'type:', typeof loadedFormData.work.department);
          console.log('  Work - designation:', loadedFormData.work.designation, 'type:', typeof loadedFormData.work.designation);
          console.log('  Work - role:', loadedFormData.work.role, 'type:', typeof loadedFormData.work.role);
          console.log('  Work - workLocation:', loadedFormData.work.workLocation);
          console.log('  Work - joiningDate:', loadedFormData.work.joiningDate);
          console.log('  COMPLETE work object:', JSON.stringify(loadedFormData.work, null, 2));
          
          // Use functional update to ensure state is set correctly
          // Create a new object to ensure React detects the change
          setFormData(prev => {
            const newData = {
              personal: { ...loadedFormData.personal },
              work: { ...loadedFormData.work },
              salary: { ...loadedFormData.salary },
              documents: [...loadedFormData.documents],
              password: { ...loadedFormData.password },
            };
            console.log('🔄 setFormData called');
            console.log('  Previous personal.name:', prev.personal.name);
            console.log('  New personal.name:', newData.personal.name);
            console.log('  Previous personal.employeeId:', prev.personal.employeeId);
            console.log('  New personal.employeeId:', newData.personal.employeeId);
            return newData;
          });
          
          // Force a check after state update
          setTimeout(() => {
            console.log('⏰ After setFormData timeout - checking if state updated');
          }, 0);
          
          // Update store with loaded data so form components can access it
          try {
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
            console.log('✅ Store updated with employee data');
          } catch (storeError) {
            console.error('⚠️ Error updating store:', storeError);
            // Continue anyway - formData is already set
          }
          
          // Set loading to false after all data is set
          if (!cancelled) {
            // Mark this employee as loaded AFTER data is successfully set
            lastLoadedIdRef.current = cacheKey;
            console.log('✅ Employee data loaded and form updated, clearing loading state');
            console.log('✅ Cache key set to:', cacheKey, 'for employee:', loadedFormData.personal.name);
            setLoadingEmployee(false);
            // Force form re-render by updating key
            setDataLoadKey(prev => prev + 1);
            console.log('🔄 Data load key updated to force re-render');
          }
        } catch (err) {
          if (cancelled) {
            console.log('⏹️ Request was cancelled, skipping error handling');
            return;
          }
          
          console.error('❌ Error loading employee:', err);
          const errorMessage = err instanceof Error ? err.message : 'Please try again later.';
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
      };
    } else if (mode === 'create') {
      // Reset cache key when entering create mode (draft loading will handle form data)
      console.log('🔄 Entering create mode');
      lastLoadedIdRef.current = '';
      setLoadingEmployee(false);
    } else if (!employeeId) {
      lastLoadedIdRef.current = '';
    }
  }, [mode, employeeId, navigate]);

  // Local storage draft loading - only when entering create mode fresh
  const hasCheckedDraftRef = useRef(false);
  useEffect(() => {
    if (mode === 'create' && !hasCheckedDraftRef.current) {
      hasCheckedDraftRef.current = true;
      const saved = localStorage.getItem(EMPLOYEE_STORAGE_KEYS.DRAFT_DATA);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const now = Date.now();
          const savedAt = typeof parsed?.savedAt === 'number' ? parsed.savedAt : 0;
          
          if (savedAt && now - savedAt <= EMPLOYEE_DRAFT_CONFIG.MAX_AGE_MS && parsed?.data) {
            // Ask user before loading draft
            Swal.fire({
              title: 'Restore draft?',
              text: 'You have unsaved changes. Would you like to restore them?',
              icon: 'question',
              showCancelButton: true,
              confirmButtonText: 'Restore',
              cancelButtonText: 'Discard',
            }).then((result) => {
              if (result.isConfirmed) {
                console.log('📥 Restoring draft data');
                setFormData(parsed.data);
              } else {
                console.log('🗑️ Discarding draft data');
                localStorage.removeItem(EMPLOYEE_STORAGE_KEYS.DRAFT_DATA);
                // Reset form to initial state
                setFormData(INITIAL_FORM_STATE);
                updatePersonal({} as PersonalInfo);
                updateWork({} as WorkInfo);
                updateSalary({} as SalaryInfo);
                updateDocuments([]);
                updatePassword({ password: '', confirmPassword: '' });
              }
            });
          } else {
            console.log('🗑️ Draft expired or invalid, clearing');
            localStorage.removeItem(EMPLOYEE_STORAGE_KEYS.DRAFT_DATA);
            // Reset form to initial state
            setFormData(INITIAL_FORM_STATE);
            updatePersonal({} as PersonalInfo);
            updateWork({} as WorkInfo);
            updateSalary({} as SalaryInfo);
            updateDocuments([]);
            updatePassword({ password: '', confirmPassword: '' });
          }
        } catch (err) {
          console.error('Failed to parse saved draft:', err);
          localStorage.removeItem(EMPLOYEE_STORAGE_KEYS.DRAFT_DATA);
          // Reset form to initial state on error
          setFormData(INITIAL_FORM_STATE);
        }
      } else {
        // No draft - ensure form is reset
        console.log('🔄 No draft found, initializing fresh form');
        setFormData(INITIAL_FORM_STATE);
        updatePersonal({} as PersonalInfo);
        updateWork({} as WorkInfo);
        updateSalary({} as SalaryInfo);
        updateDocuments([]);
        updatePassword({ password: '', confirmPassword: '' });
      }
    } else if (mode !== 'create') {
      // Reset draft check flag when leaving create mode
      hasCheckedDraftRef.current = false;
    }
  }, [mode, updatePersonal, updateWork, updateSalary, updateDocuments, updatePassword]);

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
  const validateSection = useCallback((section: EmployeeStep): boolean => {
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
  }, [formData]);

  // Edit button renderer with memoized employeeId
  const renderEditButton = useCallback((section: EmployeeStep) => {
    if (mode !== 'view' || !canEditEmployeeSection(section, roleId) || !employeeId) return null;
    return (
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
        <Button
          variant='contained'
          size='small'
          onClick={() => navigate(`/employees/create/${section}?mode=edit&id=${employeeId}`)}
          sx={{ textTransform: 'none', backgroundColor: '#1e1a55', '&:hover': { backgroundColor: '#14113d' } }}
        >
          Edit
        </Button>
      </Box>
    );
  }, [mode, roleId, employeeId, navigate]);

  // Memoized onChange handlers to prevent infinite loops
  const handlePersonalChange = useCallback((values: typeof initialPersonalInfo) => {
    // Use functional update to prevent unnecessary re-renders
    setFormData(prev => {
      // Deep comparison - normalize values for comparison (handle undefined vs empty string)
      const normalize = (val: string | undefined): string => (val ?? '').trim();
      const prevPersonal = prev.personal;
      
      // Compare all fields - if nothing changed, return previous state
      const fieldsToCompare: (keyof typeof initialPersonalInfo)[] = [
        'employeeId', 'name', 'email', 'gender', 'dob', 'nationality',
        'bloodGroup', 'maritalStatus', 'religion', 'mobile', 'emergency',
        'permanentAddress', 'currentAddress', 'pincode', 'bankName',
        'branchName', 'accountNo', 'ifsc', 'profilePic'
      ];
      
      const hasChanged = fieldsToCompare.some(
        key => normalize(prevPersonal[key]) !== normalize(values[key])
      );
      
      // If nothing changed, return previous state to prevent re-render
      if (!hasChanged) {
        return prev;
      }
      
      return { ...prev, personal: values };
    });
    
    // Update store (this is separate from local state)
    updatePersonal({
      employeeId: values.employeeId,
      fullName: values.name,
      name: values.name,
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
  }, [updatePersonal]);

  const handleWorkChange = useCallback((values: typeof initialWorkInfo) => {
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
  }, [updateWork]);

  const handleSalaryChange = useCallback((values: typeof initialSalaryInfo) => {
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
  }, [updateSalary]);

  const handleDocumentsChange = useCallback((updatedDocs: DocumentInfo[]) => {
    setFormData(prev => ({ ...prev, documents: updatedDocs }));
    updateDocuments(updatedDocs.map(d => ({ name: d.name, url: d.url })));
  }, [updateDocuments]);

  const handlePasswordChange = useCallback((values: typeof initialPasswordInfo) => {
    setFormData(prev => ({ ...prev, password: values }));
    updatePassword({ password: values.password, confirmPassword: values.confirmPassword });
  }, [updatePassword]);
  const renderSection = () => {
    switch (activeSection) {
      case 'personal':
        return (
          <>
            {renderEditButton('personal')}
            <PersonalInfoForm
              key={`personal-${employeeId}-${mode}-${dataLoadKey}`}
              values={formData.personal}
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
                  if (!employeeId || isUpdating) return;
                  try {
                    setIsUpdating(true);
                    const res = await updateEmployeeSectionAction(employeeId, 'personal');
                    if (res.success) {
                      Swal.fire({ icon: 'success', title: 'Updated', text: 'Personal info updated', timer: 1200, showConfirmButton: false });
                      navigate(`/employees/create/personal?mode=view&id=${employeeId}`, { replace: true });
                    } else {
                      Swal.fire({ icon: 'error', title: 'Update failed', text: res.message || 'Try again' });
                    }
                  } catch (error) {
                    Swal.fire({ icon: 'error', title: 'Error', text: 'An unexpected error occurred' });
                  } finally {
                    setIsUpdating(false);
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
                  if (!employeeId || isUpdating) return;
                  try {
                    setIsUpdating(true);
                    const res = await updateEmployeeSectionAction(employeeId, 'work');
                    if (res.success) {
                      Swal.fire({ icon: 'success', title: 'Updated', text: 'Work info updated', timer: 1200, showConfirmButton: false });
                      navigate(`/employees/create/work?mode=view&id=${employeeId}`, { replace: true });
                    } else {
                      Swal.fire({ icon: 'error', title: 'Update failed', text: res.message || 'Try again' });
                    }
                  } catch (error) {
                    Swal.fire({ icon: 'error', title: 'Error', text: 'An unexpected error occurred' });
                  } finally {
                    setIsUpdating(false);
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
                  if (!employeeId || isUpdating) return;
                  try {
                    setIsUpdating(true);
                    const res = await updateEmployeeSectionAction(employeeId, 'salary');
                    if (res.success) {
                      Swal.fire({ icon: 'success', title: 'Updated', text: 'Salary details updated', timer: 1200, showConfirmButton: false });
                      navigate(`/employees/create/salary?mode=view&id=${employeeId}`, { replace: true });
                    } else {
                      Swal.fire({ icon: 'error', title: 'Update failed', text: res.message || 'Try again' });
                    }
                  } catch (error) {
                    Swal.fire({ icon: 'error', title: 'Error', text: 'An unexpected error occurred' });
                  } finally {
                    setIsUpdating(false);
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
                  if (!employeeId || isUpdating) return;
                  try {
                    setIsUpdating(true);
                    const res = await updateEmployeeSectionAction(employeeId, 'documents');
                    if (res.success) {
                      Swal.fire({ icon: 'success', title: 'Updated', text: 'Documents updated', timer: 1200, showConfirmButton: false });
                      navigate(`/employees/create/documents?mode=view&id=${employeeId}`, { replace: true });
                    } else {
                      Swal.fire({ icon: 'error', title: 'Update failed', text: res.message || 'Try again' });
                    }
                  } catch (error) {
                    Swal.fire({ icon: 'error', title: 'Error', text: 'An unexpected error occurred' });
                  } finally {
                    setIsUpdating(false);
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
                  if (!employeeId || isUpdating) return;
                  try {
                  setIsUpdating(true);
                    const res = await updateEmployeeSectionAction(employeeId, 'password');
                  if (res.success) {
                    Swal.fire({ icon: 'success', title: 'Updated', text: 'Password updated', timer: 1200, showConfirmButton: false });
                      navigate(`/employees/create/password?mode=view&id=${employeeId}`, { replace: true });
                  } else {
                    Swal.fire({ icon: 'error', title: 'Update failed', text: res.message || 'Try again' });
                    }
                  } catch (error) {
                    Swal.fire({ icon: 'error', title: 'Error', text: 'An unexpected error occurred' });
                  } finally {
                    setIsUpdating(false);
                  }
                } else {
                  const sections: EmployeeStep[] = ['personal', 'work', 'salary', 'documents', 'password'];
                  const validationResult = validateAllSections(sections, formData);
                  
                  if (!validationResult.isValid) {
                    Swal.fire({
                      icon: 'error',
                      title: 'Validation Errors',
                      html: validationResult.errors.map(e => `<p>${e}</p>`).join(''),
                      confirmButtonColor: '#E53935',
                    });
                    return;
                  }

                  if (!isSubmitting) {
                    try {
                      console.log('🔄 Creating employee...', { formData });
                      setIsSubmitting(true);
                      const { success, message, employeeId: createdId } = await createEmployeeAction();
                      console.log('✅ Create employee response:', { success, message, createdId });
                      
                    if (success) {
                        localStorage.removeItem(EMPLOYEE_STORAGE_KEYS.DRAFT_DATA);
                      Swal.fire({
                        icon: 'success',
                        title: 'Employee Created!',
                        text: 'Employee has been successfully created.',
                        confirmButtonColor: '#4CAF50',
                      });
                        
                        // Cache workLocation for view fallback if backend omits it
                        if (createdId && formData.work.workLocation) {
                        try {
                            const raw = localStorage.getItem(EMPLOYEE_STORAGE_KEYS.WORK_LOCATION_CACHE);
                          const cache = raw ? JSON.parse(raw) : {};
                            cache[createdId] = formData.work.workLocation;
                            localStorage.setItem(EMPLOYEE_STORAGE_KEYS.WORK_LOCATION_CACHE, JSON.stringify(cache));
                          } catch {
                            // Ignore cache errors
                          }
                      }
                      navigate('/employees');
                    } else {
                      Swal.fire({
                        icon: 'error',
                        title: 'Creation Failed',
                        text: message || 'Something went wrong while creating the employee.',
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
