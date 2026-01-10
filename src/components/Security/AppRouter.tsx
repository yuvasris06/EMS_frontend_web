import { Box, CircularProgress } from '@mui/material';
import React, { lazy, Suspense, useMemo, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';

import { setNavigator } from '../../services/navigationService';
import { useAuthStore } from '../../store/authStore';
import { ErrorBoundary } from '../Common/ErrorBoundary';

const LoginForm = lazy(() => import('../Auth/LoginForm'));
const SignupFlow = lazy(() => import('../Auth/SignupFlow'));
const SignUpForm = lazy(() => import('../Auth/SignUpForm'));
const WorkspaceSetup = lazy(() => import('../Auth/WorkspaceSetup'));
const SetupWizard = lazy(() => import('../Workspace/SetupWizard'));
const ForgotPassword = lazy(() => import('../Auth/ForgotPassword'));
const ResetPassword = lazy(() => import('../Auth/VerifyEmail'));
const AppLayout = lazy(() => import('../Layout/AppLayout'));
const Dashboard = lazy(() => import('../Dashboard/Dashboard'));
const EmployeePage = lazy(() => import('../Employee/Pages/EmployeePage'));
const CreateEmployeePage = lazy(
  () => import('../Employee/Pages/CreateEmployeePage')
);
const AssetPage = lazy(() => import('../Assets/Pages/AssetPage'));
const ViewAssetPage = lazy(() => import('../Assets/Pages/ViewAssetPage'));
const CreateAssetPage = lazy(() => import('../Assets/Pages/CreateAssetPage'));
const EditAssetPage = lazy(() => import('../Assets/Pages/EditAssetPage'));
const MastersPage = lazy(() => import('../Masters/MastersPage'));
const OrgStructurePage = lazy(() => import('../OrgStructure/OrgStructurePage'));
const AttendancePage = lazy(() => import('../Attendance/Pages/AttendancePage'));
const RequestPage = lazy(() => import('../Request/Pages/RequestPage'));
const DeductionPage = lazy(() => import('../Deductions/Pages/DeductionPage'));
const AnnouncementPage = lazy(
  () => import('../Announcements/Pages/AnnouncementPage')
);
const SettingsPage = lazy(() => import('../Settings/SettingsPage'));
const PayrollListPage = lazy(() => import('../Payroll/Pages/PayrollListPage'));
const ViewPayrollPage = lazy(() => import('../Payroll/Pages/ViewPayrollPage'));
const RunPayrollPage = lazy(() => import('../Payroll/Pages/RunPayrollPage'));
const ProjectsPage = lazy(() => import('../Projects/Pages/ProjectsPage'));
const AddProjectPage = lazy(() => import('../Projects/Pages/AddProjectPage'));
const ViewProjectPage = lazy(() => import('../Projects/Pages/ViewProjectPage'));
const ReportsPage = lazy(() => import('../Reports/ReportsPage'));
const LeaveReportPage = lazy(() => import('../Reports/pages/LeaveReportPage'));
const PerformanceReportPage = lazy(
  () => import('../Reports/pages/PerformanceReportPage')
);

const RouteLoadingSpinner = () => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      flexDirection: 'column',
      gap: 2,
    }}
  >
    <CircularProgress size={60} />
    <Box sx={{ textAlign: 'center' }}>
      <Box sx={{ fontSize: '1.2rem', fontWeight: 500, color: '#666', mb: 1 }}>
        Loading...
      </Box>
      <Box sx={{ fontSize: '0.9rem', color: '#999' }}>
        Please wait while we prepare your experience
      </Box>
    </Box>
  </Box>
);

const LazyRoute: React.FC<{ component: React.ComponentType }> = ({
  component: Component,
}) => (
  <Suspense fallback={<RouteLoadingSpinner />}>
    <Component />
  </Suspense>
);

const AppRouter = () => {
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    setNavigator(navigate);
  }, [navigate]);

  // Memoize public and onboarding routes
  const publicRoutes = useMemo(
    () => (
      <>
        <Route path='/login' element={<LazyRoute component={LoginForm} />} />
        <Route path='/signup' element={<LazyRoute component={SignupFlow} />}>
          <Route index element={<LazyRoute component={SignUpForm} />} />
          <Route
            path='workspace'
            element={<LazyRoute component={WorkspaceSetup} />}
          />
          <Route
            path='department'
            element={<LazyRoute component={SetupWizard} />}
          />
          <Route
            path='designation'
            element={<LazyRoute component={SetupWizard} />}
          />
          <Route path='shift' element={<LazyRoute component={SetupWizard} />} />
          <Route
            path='allset'
            element={<LazyRoute component={SetupWizard} />}
          />
        </Route>
        <Route
          path='/forgot-password'
          element={<LazyRoute component={ForgotPassword} />}
        />

        <Route
          path='/reset-password'
          element={<LazyRoute component={ResetPassword} />}
        />
        <Route path='*' element={<Navigate to='/login' replace />} />
      </>
    ),
    []
  );

  const protectedRoutes = useMemo(
    () => (
      <>
        <Route
          path='/dashboard'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Dashboard'>
                <Dashboard />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/employees'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Employees'>
                <EmployeePage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/employees/filtered'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Employees (Filtered)'>
                {React.createElement(
                  require('../Employee/Pages/FilteredEmployeesPage').default
                )}
              </AppLayout>
            </Suspense>
          }
        />

        <Route
          path='/employees/create/:step'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Add Employee'>
                <CreateEmployeePage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/employees/create'
          element={<Navigate to='/employees/create/personal' replace />}
        />
        <Route
          path='/assets'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Assets'>
                <ErrorBoundary>
                  <AssetPage />
                </ErrorBoundary>
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/assets/create'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Add Asset'>
                <ErrorBoundary>
                  <CreateAssetPage />
                </ErrorBoundary>
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/assets/edit/:assetId'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Edit Asset'>
                <ErrorBoundary>
                  <EditAssetPage />
                </ErrorBoundary>
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/assets/create/:step'
          element={<Navigate to='/assets/create' replace />}
        />
        <Route
          path='/assets/view/:assetId'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Asset Details'>
                <ErrorBoundary>
                  <ViewAssetPage />
                </ErrorBoundary>
              </AppLayout>
            </Suspense>
          }
        />

        <Route
          path='/masters'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Masters'>
                <MastersPage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/org-structure'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Org structure'>
                <OrgStructurePage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/attendance'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Attendance'>
                <AttendancePage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/requests'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Request'>
                <RequestPage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/deductions'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Deductions'>
                <DeductionPage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/projects'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Projects'>
                <ErrorBoundary>
                  <ProjectsPage />
                </ErrorBoundary>
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/projects/add'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Add Projects'>
                <ErrorBoundary>
                  <AddProjectPage />
                </ErrorBoundary>
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/projects/view/:projectId'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='View Project'>
                <ErrorBoundary>
                  <ViewProjectPage />
                </ErrorBoundary>
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/projects/edit/:projectId'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Edit Project'>
                <ErrorBoundary>
                  <AddProjectPage />
                </ErrorBoundary>
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/announcements'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Announcements'>
                <AnnouncementPage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/payroll'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Payroll'>
                <PayrollListPage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/payroll/view/:payrollId'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='View Payroll'>
                <ViewPayrollPage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/payroll/run'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Run Payroll'>
                <RunPayrollPage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/settings'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Settings'>
                <SettingsPage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/reports'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Reports'>
                <ReportsPage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/reports/leave-report'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Leave Report'>
                <LeaveReportPage />
              </AppLayout>
            </Suspense>
          }
        />
        <Route
          path='/reports/performance-report'
          element={
            <Suspense fallback={<RouteLoadingSpinner />}>
              <AppLayout title='Performance Report'>
                <PerformanceReportPage />
              </AppLayout>
            </Suspense>
          }
        />

        <Route path='*' element={<Navigate to='/dashboard' replace />} />
      </>
    ),
    [user?.name]
  );

  return <Routes>{isAuthenticated ? protectedRoutes : publicRoutes}</Routes>;
};

export default React.memo(AppRouter);
