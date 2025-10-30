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
import { useLocation, useNavigate } from 'react-router-dom';
import { getEmployeeById } from '../../../services/employeeService';
import SidebarNav from '../Components/SidebarNav';
import DocumentUploadForm from '../formSections/DocumentsForm';
import PasswordSetup from '../formSections/PasswordSetupForm';
import PersonalInfoForm from '../formSections/PersonalInfoForm';
import SalaryDetailsForm from '../formSections/SalaryDetailsForm';
import WorkInfoForm from '../formSections/WorkInfoForm';

const initialPersonalInfo = {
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
};

const initialWorkInfo = {
  department: '',
  designation: '',
  role: '',
  workMail: '',
  workLocation: '',
  shift: '',
  joiningDate: '',
  workType: '',
};

const initialSalaryInfo = {
  paymentCycle: '',
  basicSalary: '',
  probationStart: '',
  probationEnd: '',
  hra: '',
  allowances: [{ name: '', amount: '', description: '' }],
};

const CreateEmployeePage = () => {
  const [activeSection, setActiveSection] = useState<
    'personal' | 'work' | 'salary' | 'documents' | 'password'
  >('personal');
  const [personalInfo, setPersonalInfo] = useState(initialPersonalInfo);
  const [workInfo, setWorkInfo] = useState(initialWorkInfo);
  const [salaryInfo, setSalaryInfo] = useState(initialSalaryInfo);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const navigate = useNavigate();
  const location = useLocation();
  const mode = useMemo<'create' | 'edit' | 'view'>(() => {
    const q = new URLSearchParams(location.search).get('mode');
    return q === 'edit' || q === 'view' ? q : 'create';
  }, [location.search]);
  const theme = useTheme();
  const isMobileOrTablet = useMediaQuery(theme.breakpoints.down('md'));

  // Load data for edit/view
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const id = q.get('id');
    if (mode !== 'create' && id) {
      (async () => {
        const data = await getEmployeeById(id);
        setPersonalInfo(data.personal);
        setWorkInfo(data.work);
        setSalaryInfo(data.salary);
      })();
    }
  }, [location.search, mode]);

  const handleContinue = () => {
    const steps = ['personal', 'work', 'salary', 'documents', 'password'];
    const currentIndex = steps.indexOf(activeSection);
    const nextStep = steps[currentIndex + 1];
    if (!completedSteps.includes(activeSection)) {
      setCompletedSteps([...completedSteps, activeSection]);
    }
    if (nextStep) setActiveSection(nextStep as typeof activeSection);
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'personal':
        return (
          <PersonalInfoForm
            values={personalInfo}
            onChange={setPersonalInfo}
            onContinue={handleContinue}
            mode={mode}
          />
        );
      case 'work':
        return (
          <WorkInfoForm
            values={workInfo}
            onChange={setWorkInfo}
            onBack={() => setActiveSection('personal')}
            onContinue={handleContinue}
            mode={mode}
          />
        );
      case 'salary':
        return (
          <SalaryDetailsForm
            values={salaryInfo}
            onChange={setSalaryInfo}
            onBack={() => setActiveSection('work')}
            onContinue={handleContinue}
            mode={mode}
          />
        );
      case 'documents':
        return (
          <DocumentUploadForm
            onBack={() => setActiveSection('salary')}
            onContinue={handleContinue}
            mode={mode}
          />
        );
      case 'password':
        return (
          <PasswordSetup
            onBack={() => setActiveSection('documents')}
            onContinue={() => handleContinue()}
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
            Add Employee
          </Typography>
        </Breadcrumbs>
      </Box>

      {/* Main layout */}
      <Box
        sx={{
          display: 'flex',
          flex: 1,
          overflow: 'hidden',
          flexDirection: isMobileOrTablet ? 'column' : 'row',
        }}
      >
        {/* SidebarNav handles its own layout */}
        <SidebarNav
          active={activeSection}
          completedSteps={completedSteps}
          onSectionClick={key => setActiveSection(key)}
        />

        {/* Form Section */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            height: 'calc(100vh - 120px)',
            padding: 2,
            backgroundColor: '#fff',
            borderRadius: isMobileOrTablet ? 0 : 1,
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': {
              display: 'none',
            },
          }}
        >
          {renderSection()}
        </Box>
      </Box>
    </Paper>
  );
};

export default CreateEmployeePage;
