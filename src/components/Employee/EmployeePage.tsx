import { Box, Paper, useMediaQuery, Theme } from '@mui/material';
import EmployeeHeader from './EmployeeHeader';
import EmployeeList from './EmployeeList';

const EmployeePage = () => {
  const isMobile = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'));

  return (
    <Box
      sx={{
        height: '100vh',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        boxSizing: 'border-box',
        padding: isMobile ? 2 : 4,
        overflow: 'hidden', // ✅ Prevent scroll on desktop
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
      }}
    >
      <Paper
        elevation={4}
        sx={{
          width: '100%',
          maxWidth: 1600,
          height: 'calc(100vh - 64px)', // ✅ Fixed height for white box
          backgroundColor: '#fff',
          borderRadius: 4,
          padding: 4,
          boxShadow: '0 6px 16px rgba(0,0,0,0.06)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden', // ✅ Prevent white box from scrolling
        }}
      >
        <EmployeeHeader />

        {/* Table scrolls independently */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto', // ✅ Only this scrolls
            borderRadius: 2,
            border: '1px solid #eee',
          }}
        >
          <EmployeeList />
        </Box>
      </Paper>
    </Box>
  );
};

export default EmployeePage;
