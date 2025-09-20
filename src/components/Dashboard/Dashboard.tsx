import { Box } from '@mui/material';

import CardsRow from './Cards/CardsRow';
import WelcomeCard from './WelcomeCard/WelcomeCard';

const SIDEBAR_WIDTH = 240;

const DashboardContainer = () => (
  <Box
    sx={{
      minHeight: '100vh',
      width: '100%',
      backgroundImage: 'url(/assets/bg.jpg)',
      backgroundSize: 'cover',
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'center',
      display: 'flex',
      flexDirection: 'column',
      // alignment to the right of sidebar
      paddingLeft: `${SIDEBAR_WIDTH}px`,
      boxSizing: 'border-box',
      p: 3,
    }}
  >
    <WelcomeCard />
    <CardsRow />
  </Box>
);

export default DashboardContainer;
