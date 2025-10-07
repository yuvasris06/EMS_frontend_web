import { Box, useMediaQuery, Theme } from '@mui/material';

import AttendanceOverview from './Cards/AttendanceOverview';
import CardsRow from './Cards/CardsRow';
import EmployeeByDepartment from './Cards/EmployeeByDepartment';
import EmployeeStatus from './Cards/EmployeeStatus';
import EventsCard from './Cards/EventsCard';
import PerformanceSummary from './Cards/PerformanceSummary';
import ProjectsCard from './Cards/ProjectsCard';
import WelcomeCard from './WelcomeCard/WelcomeCard';

const DashboardContainer = () => {
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md')
  );
  const isTablet = useMediaQuery((theme: Theme) =>
    theme.breakpoints.between('md', 'lg')
  );

  const cards = [
    EmployeeByDepartment,
    EmployeeStatus,
    AttendanceOverview,
    PerformanceSummary,
    ProjectsCard,
    EventsCard,
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        pt: { xs: 2, sm: 2.5, md: 3 },
        px: { xs: 2, sm: 2.5, md: 3 },
        pb: { xs: 2, sm: 2.5, md: 3 },
      }}
    >
      <WelcomeCard />
      <CardsRow />

      <Box
        sx={{
          mt: { xs: 2, sm: 2.5, md: 3 },
          display: 'flex',
          flexWrap: 'wrap',
          gap: { xs: 1.5, sm: 2, md: 2 },
          justifyContent: 'flex-start',
          alignItems: 'stretch',
          width: '100%',
        }}
      >
        {cards.map((CardComponent, idx) => (
          <Box
            key={idx}
            sx={{
              flex: {
                xs: '1 1 100%', // mobile: 1 card per row
                sm: '1 1 calc(50% - 8px)', // small tablet: 2 cards per row
                md: '1 1 calc(50% - 16px)', // tablet: 2 cards per row
                lg: '1 1 calc(50% - 16px)', // desktop: 3 cards per row
              },
              minWidth: { xs: 280, sm: 300, md: 320 },
              maxWidth: '100%',
            }}
          >
            <CardComponent />
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default DashboardContainer;
