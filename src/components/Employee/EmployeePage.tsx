// src/components/Employee/EmployeePage.tsx
import { Box, Paper, useMediaQuery, Theme } from '@mui/material';
import EmployeeHeader from './EmployeeHeader';
import EmployeeList from './EmployeeList';

const EmployeePage = () => {
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );

   const HEADER_HEIGHT = 80; 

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
        {/* Sticky Header */}
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            backgroundColor: '#fff',
            padding: 3,
            
          }}
        >
          <EmployeeHeader />
        </Box>

        {/* Scrollable Table */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            borderRadius: 0,
            border: 'none',
            padding: 2,
            margin:0
          }}
        >
          <EmployeeList />
        </Box>
      </Paper>
    </Box>
  );
};

export default EmployeePage;
