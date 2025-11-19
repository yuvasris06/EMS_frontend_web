import { Box, CircularProgress } from '@mui/material';
import React, { lazy, Suspense, useMemo, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';

import { setNavigator } from '../../services/navigationService';
import { useAuthStore } from '../../store/authStore';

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
                {React.createElement(require('../Employee/Pages/FilteredEmployeesPage').default)}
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
        <Route path='*' element={<Navigate to='/dashboard' replace />} />
      </>
    ),
    [user?.name]
  );

  return <Routes>{isAuthenticated ? protectedRoutes : publicRoutes}</Routes>;
};

export default React.memo(AppRouter);
