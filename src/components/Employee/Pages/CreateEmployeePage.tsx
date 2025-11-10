import HomeIcon from '@mui/icons-material/Home';
import {
  Box,
  Typography,
  Breadcrumbs,
  Paper,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';

import {
  EMPLOYEE_CREATION_STEPS,
  EmployeeStep,
} from '../../../constants/employeeSteps';
import { getEmployeeById } from '../../../services/employeeService';
import { employeeSchema } from '../../Schema/employeeFormSchema';
import SidebarNav from '../Components/SidebarNav';
import DocumentUploadForm from '../formSections/DocumentsForm';
import PasswordSetup from '../formSections/PasswordSetupForm';
import PersonalInfoForm from '../formSections/PersonalInfoForm';
import SalaryDetailsForm from '../formSections/SalaryDetailsForm';
import WorkInfoForm from '../formSections/WorkInfoForm';
import Swal from 'sweetalert2';
import { DocumentInfo } from '../../../types/employee';

// ----------------------
// Types
// ----------------------
type UploadedDoc = {
  name: string;
  url: string;
};

type FormDataType = {
  personal: {
    employeeId: string;
    fullName: string;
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
  };
  work: {
    department: string;
    designation: string;
    role: string;
    workMail: string;
    workLocation: string;
    shift: string;
    joiningDate: string;
    workType: string;
  };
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

  const [formData, setFormData] = useState<FormDataType>({
    personal: {
      employeeId: '',
      fullName: '',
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
    },
    work: {
      department: '',
      designation: '',
      role: '',
      workMail: '',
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
    password: {
      password: '',
      confirmPassword: '',
    },
  });

  const [completedSteps, setCompletedSteps] = useState<EmployeeStep[]>([]);

  // 🧭 Keep URL step in sync
  const activeSection: EmployeeStep = EMPLOYEE_CREATION_STEPS.includes(
    step as EmployeeStep
  )
    ? (step as EmployeeStep)
    : 'personal';

  useEffect(() => {
    if (!EMPLOYEE_CREATION_STEPS.includes(activeSection)) {
      navigate('/employees/create/personal', { replace: true });
    }
  }, [activeSection, navigate, EMPLOYEE_CREATION_STEPS]);

  // Determine mode (create / edit / view)
  const mode = useMemo<'create' | 'edit' | 'view'>(() => {
    const q = new URLSearchParams(location.search).get('mode');
    return q === 'edit' || q === 'view' ? q : 'create';
  }, [location.search]);

  // Load employee data if editing/viewing
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const id = q.get('id');
    if (mode !== 'create' && id) {
      (async () => {
        const data = await getEmployeeById(id);
        const normalizedDocuments: UploadedDoc[] = Array.isArray(data.documents)
          ? data.documents.map((doc: DocumentInfo) => ({
              name: doc.name,
              url: doc.url,
            }))
          : [];

        setFormData({
          personal: data.personal,
          work: data.work,
          salary: data.salary,
          documents: normalizedDocuments,
          password: { password: '', confirmPassword: '' },
        });
      })();
    }
  }, [location.search, mode]);

  // ✅ Restore draft from localStorage on mount
  useEffect(() => {
    if (mode === 'create') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setFormData(parsed);
        } catch (err) {
          console.error('Failed to parse saved draft:', err);
        }
      }
    }
  }, [mode]);

  // ✅ Save draft (debounced)
  useEffect(() => {
    if (mode === 'create') {
      const timeout = setTimeout(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
      }, 800);
      return () => clearTimeout(timeout);
    }
  }, [formData, mode]);

  // ✅ Step navigation (preserve query params)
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

  // Validation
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

  // Section rendering
  const renderSection = () => {
    switch (activeSection) {
      case 'personal':
        return (
          <PersonalInfoForm
            values={formData.personal}
            onChange={values =>
              setFormData(prev => ({ ...prev, personal: values }))
            }
            onContinue={() => {
              if (validateSection('personal')) handleContinue();
            }}
            mode={mode}
          />
        );
      case 'work':
        return (
          <WorkInfoForm
            values={formData.work}
            onChange={values =>
              setFormData(prev => ({ ...prev, work: values }))
            }
            onBack={handleBack}
            onContinue={() => {
              if (validateSection('work')) handleContinue();
            }}
            mode={mode}
          />
        );
      case 'salary':
        return (
          <SalaryDetailsForm
            values={formData.salary}
            onChange={values =>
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
              }))
            }
            onBack={handleBack}
            onContinue={() => {
              if (validateSection('salary')) handleContinue();
            }}
            mode={mode}
          />
        );

      case 'documents':
        return (
          <DocumentUploadForm
            values={formData.documents}
            onChange={updatedDocs =>
              setFormData(prev => ({ ...prev, documents: updatedDocs }))
            }
            onBack={handleBack}
            onContinue={handleContinue}
            mode={mode}
          />
        );
      case 'password':
        return (
          <PasswordSetup
            values={formData.password}
            onChange={values =>
              setFormData(prev => ({ ...prev, password: values }))
            }
            onBack={handleBack}
            onContinue={() => {
              if (validateSection('password')) handleContinue();
            }}
            mode={mode}
          />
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
          {renderSection()}
        </Box>
      </Box>
    </Paper>
  );
};

export default CreateEmployeePage;
