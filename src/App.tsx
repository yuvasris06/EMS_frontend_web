import { CssBaseline, Box } from '@mui/material';
import React, { useMemo } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { ErrorBoundary } from './components/Common/ErrorBoundary';
import AppRouter from './components/Security/AppRouter';

// Toast configuration
const useToastConfig = () => {
  return useMemo(
    () => ({
      position: 'top-right' as const,
      autoClose: 5000,
      hideProgressBar: false,
      newestOnTop: false,
      closeOnClick: true,
      rtl: false,
      pauseOnFocusLoss: true,
      draggable: true,
      pauseOnHover: true,
      theme: 'light' as const,
    }),
    []
  );
};

const App: React.FC = React.memo(() => {
  const toastConfig = useToastConfig();

  return (
    <ErrorBoundary>
      <CssBaseline />
      <Box
        sx={{
          minHeight: '100vh',
          width: '100vw',
          bgcolor: 'background.default',
        }}
      >
        <AppRouter />
        <ToastContainer {...toastConfig} />
      </Box>
    </ErrorBoundary>
  );
});

App.displayName = 'App';
export default App;
