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
import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import Swal from 'sweetalert2';

import {
  EMPLOYEE_CREATION_STEPS,
  EmployeeStep,
} from '../../../constants/employeeSteps';
import { getEmployeeById } from '../../../services/employeeService';
import { employeeSchema } from '../../Schema/employeeFormSchema';
import { initialPersonalInfo } from '../../Schema/employeeInitialStates';
import SidebarNav from '../Components/SidebarNav';
import DocumentUploadForm from '../formSections/DocumentsForm';
import PasswordSetup from '../formSections/PasswordSetupForm';
import PersonalInfoForm from '../formSections/PersonalInfoForm';
import SalaryDetailsForm from '../formSections/SalaryDetailsForm';
import WorkInfoForm from '../formSections/WorkInfoForm';
import { DocumentInfo } from '../../../types/employee';
import { useEmployeeCreateStore } from '../../../store/employeeCreateStore';
import { useAuthStore } from '../../../store/authStore';
import { ROLE_MAP } from '../../../constants/roles';

type UploadedDoc = {
  name: string;
  url: string;
};

type PersonalData = {
  employeeId: string;
  name: string;
  email: string;
  gender: string;
  dob: string;
  nationality: string;
  bloodGroup: string;
  maritalStatus: string;
  religion: string;
  mobile: string;
  emergency: string;
  permanentAddress: string;
  currentAddress: string;
  pincode: string;
  bankName: string;
  branchName: string;
  accountNo: string;
  ifsc: string;
  profilePic: string;
};

type WorkData = {
  department: string;
  designation: string;
  role: string;
  workLocation: string;
  shift: string;
  joiningDate: string;
  workType: string;
};

type FormDataType = {
  personal: typeof initialPersonalInfo;
  work: WorkData;
  salary: {
    paymentCycle: string;
    basicSalary: string;
    probationStart: string;
    probationEnd: string;
    hra: string;
    allowances: { name: string; amount: string; description: string }[];
  };
  documents: UploadedDoc[];
  password: { password: string; confirmPassword: string };
};

const STORAGE_KEY = 'ems_employee_draft_data';

const CreateEmployeePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { step } = useParams<{ step: EmployeeStep }>();
  const theme = useTheme();
  const isMobileOrTablet = useMediaQuery(theme.breakpoints.down('md'));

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

  const INITIAL_FORM_STATE: FormDataType = {
    personal: {
      employeeId: '',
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
    },
    work: {
      department: '',
      designation: '',
      role: '',
      workLocation: '',
      shift: '',
      joiningDate: '',
      workType: '',
    },
    salary: {
      paymentCycle: '',
      basicSalary: '',
      probationStart: '',
      probationEnd: '',
      hra: '',
      allowances: [{ name: '', amount: '', description: '' }],
    },
    documents: [],
    password: { password: '', confirmPassword: '' },
  };
  const [formData, setFormData] = useState<FormDataType>(INITIAL_FORM_STATE);

  const [completedSteps, setCompletedSteps] = useState<EmployeeStep[]>([]);
  const [loadingEmployee, setLoadingEmployee] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const lastLoadedIdRef = React.useRef<string>('');
  const roleId = useAuthStore(s => s.decodedToken?.roleId);

  // Active section
  const activeSection: EmployeeStep = EMPLOYEE_CREATION_STEPS.includes(
    step as EmployeeStep
  )
    ? (step as EmployeeStep)
    : 'personal';

  useEffect(() => {
    if (!EMPLOYEE_CREATION_STEPS.includes(activeSection)) {
      navigate('/employees/create/personal', { replace: true });
    }
  }, [activeSection, navigate]);

  const mode = useMemo<'create' | 'edit' | 'view'>(() => {
    const q = new URLSearchParams(location.search).get('mode');
    return q === 'edit' || q === 'view' ? q : 'create';
  }, [location.search]);

  // Load employee for edit/view
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const id = q.get('id');
    if (mode !== 'create' && id) {
      const cacheKey = `${mode}-${id}`;
      if (lastLoadedIdRef.current === cacheKey) return;
      lastLoadedIdRef.current = cacheKey;
      (async () => {
        try {
          setLoadingEmployee(true);
          const data = await getEmployeeById(id);
          // Normalize possible backend shapes:
          const hasNewShape = !!(
            data.workInfo ||
            data.addressInfo ||
            data.bankDetails ||
            data.salaryInfo
          );

          const personalSrc: any = hasNewShape
            ? {
                employeeId: data.employeeCode || data.id,
                fullName: data.name,
                name: data.name,
                email: data.email || data.workInfo?.workEmail || '',
                gender:
                  typeof data.gender === 'object'
                    ? mode === 'view'
                      ? data.gender?.name || ''
                      : data.gender?.id != null
                        ? String(data.gender.id)
                        : ''
                    : data.gender != null
                      ? String(data.gender)
                      : '',
                dob: data.dateOfBirth || data.dob || '',
                nationality: data.nationality || '',
                bloodGroup: data.bloodGroup || '',
                maritalStatus: data.maritalStatus || '',
                religion: data.religion || '',
                mobile: data.mobileNumber || data.mobile || '',
                emergency: data.emergencyNumber || data.emergency || '',
                permanentAddress: data.addressInfo?.permanent_address || '',
                currentAddress: data.addressInfo?.current_address || '',
                pincode: data.addressInfo?.pincode
                  ? String(data.addressInfo.pincode)
                  : '',
                bankName: data.bankDetails?.bank_name || '',
                branchName: data.bankDetails?.branch_name || '',
                accountNo: data.bankDetails?.account_no || '',
                ifsc: data.bankDetails?.ifsc_code || '',
                profilePic: data.profilePic || data.profile_pic || '',
              }
            : (data.personal ?? data);

          const workSrc: any = hasNewShape
            ? {
                department: data.workInfo?.department?.id
                  ? String(data.workInfo.department.id)
                  : data.workInfo?.department || '',
                designation: data.workInfo?.designation?.id
                  ? String(data.workInfo.designation.id)
                  : data.workInfo?.designation || '',
                role: data.workInfo?.role?.id
                  ? String(data.workInfo.role.id)
                  : data.workInfo?.role || '',
                workLocation: (() => {
                  // Primary sources from backend
                  const fromApi =
                    data.workInfo?.work_location ||
                    data.workInfo?.workLocation ||
                    data.workInfo?.work_type ||
                    '';
                  if (fromApi) return fromApi;
                  // Fallback to local cache saved after create
                  try {
                    const cache = JSON.parse(
                      localStorage.getItem('employeeWorkLocationCache') || '{}'
                    );
                    const cached = cache[data.id] || cache[data.employeeCode];
                    return cached || '';
                  } catch {
                    return '';
                  }
                })(),
                shift: data.workInfo?.shift?.id || data.workInfo?.shift || '',
                joiningDate:
                  data.workInfo?.joining_date || data.joiningDate || '',
                workType: data.workInfo?.work_type || '',
              }
            : (data.work ?? data);

          const salarySrc: any = hasNewShape
            ? {
                paymentCycle: data.salaryInfo?.payment_cycle || '',
                basicSalary: data.salaryInfo?.basic_salary
                  ? String(data.salaryInfo.basic_salary)
                  : '',
                probationStart: '',
                probationEnd: data.salaryInfo?.probation_period || '',
                hra: data.salaryInfo?.hra ? String(data.salaryInfo.hra) : '',
                allowances: (data.allowances || []).map((a: any) => ({
                  name: a.allowance_name,
                  amount: String(a.allowance_amount ?? ''),
                  description: a.allowance_description ?? '',
                })),
              }
            : (data.salary ?? data);

          const documentsSrc: any[] = hasNewShape
            ? Array.isArray(data.documents)
              ? data.documents
              : []
            : Array.isArray(data.documents)
              ? data.documents
              : [];

          const normalizedDocuments: UploadedDoc[] = documentsSrc.map(
            (doc: any) => ({
              name: doc.name ?? doc.meta_data?.type ?? '',
              url: doc.url ?? doc.documentUrl ?? doc.document_url ?? '',
            })
          );

          setFormData({
            personal: {
              employeeId: personalSrc.employeeId || data.id || '',
              name: personalSrc.fullName || personalSrc.name || data.name || '',
              email: personalSrc.email || data.email || data.workEmail || '',
              gender: personalSrc.gender || '',
              dob: personalSrc.dob || '',
              nationality: personalSrc.nationality || '',
              bloodGroup: personalSrc.bloodGroup || '',
              maritalStatus: personalSrc.maritalStatus || '',
              religion: personalSrc.religion || '',
              mobile: personalSrc.mobile || data.mobile_number || '',
              emergency: personalSrc.emergency || '',
              permanentAddress: personalSrc.permanentAddress || '',
              currentAddress: personalSrc.currentAddress || '',
              pincode: personalSrc.pincode || '',
              bankName: personalSrc.bankName || '',
              branchName: personalSrc.branchName || '',
              accountNo: personalSrc.accountNo || '',
              ifsc: personalSrc.ifsc || '',
              profilePic: personalSrc.profilePic || data.profile_pic || '',
            },
            work: {
              department:
                workSrc.department?.id?.toString?.() ||
                workSrc.department ||
                '',
              designation:
                workSrc.designation?.id?.toString?.() ||
                workSrc.designation ||
                '',
              role: workSrc.role?.id?.toString?.() || workSrc.role || '',
              workLocation: workSrc.workLocation || '',
              shift: workSrc.shift || '',
              joiningDate: workSrc.joiningDate || data.joiningDate || '',
              workType: workSrc.workType || '',
            },
            salary: {
              paymentCycle: salarySrc.paymentCycle || '',
              basicSalary: salarySrc.basicSalary || '',
              probationStart: salarySrc.probationStart || '',
              probationEnd: salarySrc.probationEnd || '',
              hra: salarySrc.hra || '',
              allowances: salarySrc.allowances?.map((a: any) => ({
                name: a.name,
                amount: a.amount,
                description: a.description ?? '',
              })) || [{ name: '', amount: '', description: '' }],
            },
            documents: normalizedDocuments,
            password: { password: '', confirmPassword: '' },
          });
        } catch (err: any) {
          Swal.fire({
            icon: 'error',
            title: 'Failed to load employee',
            text: err?.message || 'Please try again later.',
            confirmButtonColor: '#E53935',
          });
          navigate('/employees', { replace: true });
        } finally {
          setLoadingEmployee(false);
        }
      })();
    } else if (!id) {
      lastLoadedIdRef.current = '';
    }
  }, [location.search, mode]);

  // Local storage draft
  useEffect(() => {
    if (mode === 'create') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const now = Date.now();
          const savedAt =
            typeof parsed?.savedAt === 'number' ? parsed.savedAt : 0;
          const maxAgeMs = 24 * 60 * 60 * 1000; // 24 hours
          if (savedAt && now - savedAt <= maxAgeMs && parsed?.data) {
            setFormData(parsed.data);
          } else {
            localStorage.removeItem(STORAGE_KEY);
          }
        } catch (err) {
          console.error('Failed to parse saved draft:', err);
        }
      }
    }
  }, [mode]);

  useEffect(() => {
    if (mode === 'create') {
      const timeout = setTimeout(() => {
        try {
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
              savedAt: Date.now(),
              data: {
                ...formData,
                // Never persist passwords in drafts
                password: { password: '', confirmPassword: '' },
              },
            })
          );
        } catch (e) {
          // ignore quota errors
        }
      }, 800);
      return () => clearTimeout(timeout);
    }
  }, [formData, mode]);

  // Step navigation
  const handleContinue = () => {
    const currentIndex = EMPLOYEE_CREATION_STEPS.indexOf(activeSection);
    const nextStep = EMPLOYEE_CREATION_STEPS[currentIndex + 1];
    if (!completedSteps.includes(activeSection)) {
      setCompletedSteps([...completedSteps, activeSection]);
    }
    if (nextStep) navigate(`/employees/create/${nextStep}${location.search}`);
  };

  const handleBack = () => {
    const currentIndex = EMPLOYEE_CREATION_STEPS.indexOf(activeSection);
    const prevStep = EMPLOYEE_CREATION_STEPS[currentIndex - 1];
    if (prevStep) navigate(`/employees/create/${prevStep}${location.search}`);
  };

  const validateSection = (section: EmployeeStep) => {
    try {
      const schema = employeeSchema.shape[section] as z.ZodTypeAny;
      schema.parse(formData[section]);
      return true;
    } catch (err: any) {
      const message = err.errors?.[0]?.message || 'Validation failed';
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: message,
        confirmButtonColor: '#E53935',
      });
    }
    return false;
  };

  // ------------------------
  // Section rendering
  // ------------------------
  const canEdit = (section: EmployeeStep): boolean => {
    if (!roleId) return false;
    // Password: Admin only
    if (section === 'password') {
      return roleId === ROLE_MAP.Admin;
    }
    // Other sections: Admin or HR
    return roleId === ROLE_MAP.Admin || roleId === ROLE_MAP.HR;
  };

  const renderEditButton = (section: EmployeeStep) => {
    const q = new URLSearchParams(location.search);
    const id = q.get('id') || '';
    if (mode !== 'view' || !canEdit(section) || !id) return null;
    return (
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1 }}>
        <Button
          variant='contained'
          size='small'
          onClick={() =>
            navigate(`/employees/create/${section}?mode=edit&id=${id}`)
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
  };
  const renderSection = () => {
    switch (activeSection) {
      case 'personal':
        return (
          <>
            {renderEditButton('personal')}
            <PersonalInfoForm
              values={formData.personal}
              onChange={values => {
                setFormData(prev => ({ ...prev, personal: values }));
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
              }}
              onCancel={() => {
                // Clear draft and reset form
                try {
                  localStorage.removeItem(STORAGE_KEY);
                } catch {}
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
              onContinue={() => {
                if (mode === 'edit') {
                  const q = new URLSearchParams(location.search);
                  const id = q.get('id') || '';
                  if (!id) return;
                  if (isUpdating) return;
                  (async () => {
                    setIsUpdating(true);
                    const res = await useEmployeeCreateStore
                      .getState()
                      .updateEmployeeSectionAction(id, 'personal');
                    if (res.success) {
                      Swal.fire({
                        icon: 'success',
                        title: 'Updated',
                        text: 'Personal info updated',
                        timer: 1200,
                        showConfirmButton: false,
                      });
                      navigate(
                        `/employees/create/personal?mode=view&id=${id}`,
                        { replace: true }
                      );
                    } else {
                      Swal.fire({
                        icon: 'error',
                        title: 'Update failed',
                        text: res.message || 'Try again',
                      });
                    }
                    setIsUpdating(false);
                  })();
                } else if (validateSection('personal')) handleContinue();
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
              values={formData.work}
              onChange={values => {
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
              }}
              onBack={handleBack}
              onContinue={() => {
                if (mode === 'edit') {
                  const q = new URLSearchParams(location.search);
                  const id = q.get('id') || '';
                  if (!id) return;
                  if (isUpdating) return;
                  (async () => {
                    setIsUpdating(true);
                    const res = await useEmployeeCreateStore
                      .getState()
                      .updateEmployeeSectionAction(id, 'work');
                    if (res.success) {
                      Swal.fire({
                        icon: 'success',
                        title: 'Updated',
                        text: 'Work info updated',
                        timer: 1200,
                        showConfirmButton: false,
                      });
                      navigate(`/employees/create/work?mode=view&id=${id}`, {
                        replace: true,
                      });
                    } else {
                      Swal.fire({
                        icon: 'error',
                        title: 'Update failed',
                        text: res.message || 'Try again',
                      });
                    }
                    setIsUpdating(false);
                  })();
                } else if (validateSection('work')) handleContinue();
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
              onChange={values => {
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
              }}
              onBack={handleBack}
              onContinue={() => {
                if (mode === 'edit') {
                  const q = new URLSearchParams(location.search);
                  const id = q.get('id') || '';
                  if (!id) return;
                  if (isUpdating) return;
                  (async () => {
                    setIsUpdating(true);
                    const res = await useEmployeeCreateStore
                      .getState()
                      .updateEmployeeSectionAction(id, 'salary');
                    if (res.success) {
                      Swal.fire({
                        icon: 'success',
                        title: 'Updated',
                        text: 'Salary details updated',
                        timer: 1200,
                        showConfirmButton: false,
                      });
                      navigate(`/employees/create/salary?mode=view&id=${id}`, {
                        replace: true,
                      });
                    } else {
                      Swal.fire({
                        icon: 'error',
                        title: 'Update failed',
                        text: res.message || 'Try again',
                      });
                    }
                    setIsUpdating(false);
                  })();
                } else if (validateSection('salary')) handleContinue();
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
              onChange={updatedDocs => {
                setFormData(prev => ({ ...prev, documents: updatedDocs }));
                updateDocuments(
                  updatedDocs.map(d => ({ name: d.name, url: d.url }))
                );
              }}
              onBack={handleBack}
              onContinue={() => {
                if (mode === 'edit') {
                  const q = new URLSearchParams(location.search);
                  const id = q.get('id') || '';
                  if (!id) return;
                  if (isUpdating) return;
                  (async () => {
                    setIsUpdating(true);
                    const res = await useEmployeeCreateStore
                      .getState()
                      .updateEmployeeSectionAction(id, 'documents');
                    if (res.success) {
                      Swal.fire({
                        icon: 'success',
                        title: 'Updated',
                        text: 'Documents updated',
                        timer: 1200,
                        showConfirmButton: false,
                      });
                      navigate(
                        `/employees/create/documents?mode=view&id=${id}`,
                        { replace: true }
                      );
                    } else {
                      Swal.fire({
                        icon: 'error',
                        title: 'Update failed',
                        text: res.message || 'Try again',
                      });
                    }
                    setIsUpdating(false);
                  })();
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
              onChange={values => {
                setFormData(prev => ({ ...prev, password: values }));
                updatePassword({
                  password: values.password,
                  confirmPassword: values.confirmPassword,
                });
              }}
              onBack={handleBack}
              onContinue={async () => {
                if (mode === 'edit') {
                  const q = new URLSearchParams(location.search);
                  const id = q.get('id') || '';
                  if (!id) return;
                  if (isUpdating) return;
                  setIsUpdating(true);
                  const res = await useEmployeeCreateStore
                    .getState()
                    .updateEmployeeSectionAction(id, 'password');
                  if (res.success) {
                    Swal.fire({
                      icon: 'success',
                      title: 'Updated',
                      text: 'Password updated',
                      timer: 1200,
                      showConfirmButton: false,
                    });
                    navigate(`/employees/create/password?mode=view&id=${id}`, {
                      replace: true,
                    });
                  } else {
                    Swal.fire({
                      icon: 'error',
                      title: 'Update failed',
                      text: res.message || 'Try again',
                    });
                  }
                  setIsUpdating(false);
                } else {
                  const sections: EmployeeStep[] = [
                    'personal',
                    'work',
                    'salary',
                    'documents',
                    'password',
                  ];
                  const allValid = sections.every(section =>
                    validateSection(section)
                  );
                  if (allValid && !isSubmitting) {
                    setIsSubmitting(true);
                    // Send complete form data to API
                    const { success, message, employeeId } =
                      await createEmployeeAction();
                    if (success) {
                      localStorage.removeItem(STORAGE_KEY);
                      Swal.fire({
                        icon: 'success',
                        title: 'Employee Created!',
                        text: 'Employee has been successfully created.',
                        confirmButtonColor: '#4CAF50',
                      });
                      if (employeeId) {
                        // Cache workLocation for view fallback if backend omits it
                        try {
                          const cacheKey = 'employeeWorkLocationCache';
                          const raw = localStorage.getItem(cacheKey);
                          const cache = raw ? JSON.parse(raw) : {};
                          cache[employeeId] = formData.work.workLocation || '';
                          localStorage.setItem(cacheKey, JSON.stringify(cache));
                        } catch {}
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
                    setIsSubmitting(false);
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
