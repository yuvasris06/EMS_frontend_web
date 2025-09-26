import { Box } from '@mui/material';

import AttendanceOverview from './Cards/AttendanceOverview';
import CardsRow from './Cards/CardsRow';
import EmployeeByDepartment from './Cards/EmployeeByDepartment';
import EmployeeStatus from './Cards/EmployeeStatus';
import EventsCard from './Cards/EventsCard';
import PerformanceSummary from './Cards/PerformanceSummary';
import ProjectsCard from './Cards/ProjectsCard';
import WelcomeCard from './WelcomeCard/WelcomeCard';

const SIDEBAR_WIDTH = 240;

const DashboardContainer = () => {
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
        paddingLeft: `${SIDEBAR_WIDTH}px`,
        boxSizing: 'border-box',
        p: 3,
      }}
    >
      <WelcomeCard />
      <CardsRow />

      <Box
        sx={{
          mt: 3,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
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
                xs: '1 1 100%',
                sm: '1 1 calc(50% - 16px)',
                md: '1 1 calc(50% - 16px)',
              },
              minWidth: 220,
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
