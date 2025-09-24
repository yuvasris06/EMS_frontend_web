import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Divider,
} from '@mui/material';

import useResponsiveFont from '../../../hooks/useResponsiveFont';
import DonutChart from '../../Common/Cards/DonutChart';

const labels = ['Present', 'Late', 'Permission', 'Absent'];
const data = [40, 30, 17, 10];
const colors = ['#4F3CA2', '#7062B4', '#A9A4D6', '#DED6F3'];
const totalAttendance = 120;

const AttendanceOverview = () => {
  const { heading, text, button } = useResponsiveFont();

  return (
    <Card
      sx={{
        flex: {
          xs: '1 1 100%',
          sm: '1 1 calc(50% - 16px)',
          md: '1 1 calc(50% - 16px)',
        },
        height: { xs: 260, sm: 300, md: 360 },
        boxShadow: '0px 2px 6px rgba(0,0,0,0.08)',
        borderRadius: 3,
        bgcolor: '#fff',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        fontFamily: 'Noto Sans',
      }}
    >
      <CardContent
        sx={{
          p: { xs: 2, sm: 2.5, md: 3 },
          flexGrow: 1,
          overflowY: 'auto',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            mb: 1,
            alignItems: 'center',
          }}
        >
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: { xs: heading * 0.65, sm: heading * 0.85, md: heading },
              color: '#181818',
            }}
          >
            Attendance Overview
          </Typography>
          <Box
            sx={{
              bgcolor: '#F3F2FA',
              px: { xs: 1, sm: 1.2, md: 1.5 },
              py: { xs: 0.4, sm: 0.45, md: 0.5 },
              borderRadius: 1,
              fontSize: { xs: text * 0.65, sm: text * 0.75, md: text * 0.85 },
              fontWeight: 500,
              color: '#6B6B6B',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            Today
          </Box>
        </Box>

        <Divider sx={{ borderColor: '#E0E0E0', my: 1.2 }} />

        {/* Donut Chart & Status */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center',
            pt: 2,
            pb: 3,
            flexWrap: 'wrap',
          }}
        >
          <DonutChart labels={labels} data={data} colors={colors} size={130} />
          <Box sx={{ ml: { xs: 0, sm: 4 }, mt: { xs: 2, sm: 0 }, flexGrow: 1 }}>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: {
                  xs: heading * 0.8,
                  sm: heading * 0.85,
                  md: heading * 0.9,
                },
                mb: 1,
                color: '#232323',
              }}
            >
              Status
            </Typography>
            {labels.map((label, idx) => (
              <Box
                key={label}
                sx={{ display: 'flex', alignItems: 'center', mb: 1 }}
              >
                <Box
                  sx={{
                    backgroundColor: colors[idx],
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    mr: 1.3,
                  }}
                />
                <Typography
                  sx={{
                    width: 80,
                    fontSize: { xs: text * 0.7, sm: text * 0.8, md: text },
                    color: '#232323',
                  }}
                >
                  {label}
                </Typography>
                <Typography
                  sx={{
                    marginLeft: 'auto',
                    fontWeight: 700,
                    fontSize: { xs: text * 0.7, sm: text * 0.8, md: text },
                  }}
                >
                  {data[idx]}%
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Total Attendance */}
        <Typography
          sx={{
            color: '#A3A3A3',
            fontSize: { xs: text * 0.7, sm: text * 0.8, md: text },
            ml: 2,
            mt: 1,
          }}
        >
          Total Attendance:{' '}
          <Box
            component='span'
            sx={{
              color: '#171717',
              fontWeight: 700,
              fontSize: { xs: text * 0.7, sm: text * 0.8, md: text },
            }}
          >
            {totalAttendance}
          </Box>
        </Typography>

        {/* Button */}
        <Button
          variant='contained'
          fullWidth
          sx={{
            mt: 2.5,
            backgroundColor: '#191266',
            borderRadius: 1,
            fontWeight: 700,
            fontSize: { xs: button * 0.75, sm: button * 0.85, md: button },
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': { backgroundColor: '#191266', boxShadow: 'none' },
          }}
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  );
};

export default AttendanceOverview;
