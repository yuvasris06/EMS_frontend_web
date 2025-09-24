import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { Card, CardContent, Typography, Box, Divider } from '@mui/material';

import useResponsiveFont from '../../../hooks/useResponsiveFont';
import HorizontalBarChart from '../../Common/Cards/HorizontalBarChart';

const labels = [
  'UI/UX',
  'Development',
  'HR',
  'Marketing',
  'Testing',
  'Finance',
];
const data = [2, 8, 4, 5, 4, 4];
const barColor = '#C7BEE4';

const EmployeeByDepartment = () => {
  const { heading, text } = useResponsiveFont();

  return (
    <Card
      sx={{
        flex: {
          xs: '1 1 100%',
          sm: '1 1 calc(50% - 16px)',
          md: '1 1 calc(50% - 16px)',
        },
        height: { xs: 280, sm: 320, md: 360 },
        boxShadow: '0px 2px 6px rgba(0,0,0,0.08)',
        borderRadius: 3,
        bgcolor: '#fff',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <CardContent
        sx={{
          p: { xs: 1.5, sm: 2.5, md: 3 },
          display: 'flex',
          flexDirection: 'column',
          fontFamily: 'Noto Sans',
          height: '100%',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
            flexShrink: 0,
          }}
        >
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: { xs: heading * 0.65, sm: heading * 0.85, md: heading },
              color: '#181818',
            }}
          >
            Employees By Department
          </Typography>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: '#F3F2FA',
              borderRadius: 1,
              px: { xs: 0.8, sm: 1.2, md: 1.5 },
              py: { xs: 0.3, sm: 0.5, md: 0.6 },
              flexShrink: 0,
            }}
          >
            <CalendarTodayIcon
              sx={{
                fontSize: { xs: 12, sm: 15, md: 16 },
                mr: 0.5,
                color: '#6B6B6B',
              }}
            />
            <Typography
              sx={{
                fontSize: { xs: text * 0.55, sm: text * 0.75, md: text * 0.75 },
                fontWeight: 500,
                color: '#6B6B6B',
              }}
            >
              This week
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ borderColor: '#E0E0E0', mb: 1 }} />

        {/* Chart */}
        <Box
          sx={{
            flexGrow: 1,
            overflowX: 'auto',
            overflowY: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          <Box sx={{ minWidth: labels.length * 120 }}>
            <HorizontalBarChart
              labels={labels}
              data={data}
              colors={[barColor]}
              height={300}
              barThickness={20}
              axisMax={8}
              gridColor='#DADADA'
              showEndLine
              labelFontSize={{
                xs: text * 0.65,
                sm: text * 0.85,
                md: text * 1.05,
              }}
            />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default EmployeeByDepartment;
