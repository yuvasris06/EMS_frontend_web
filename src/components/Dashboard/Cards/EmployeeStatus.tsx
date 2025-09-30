import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Stack,
  Divider,
} from '@mui/material';

import useResponsiveFont from '../../../hooks/useResponsiveFont';

const totalEmployees = 250;
const statusData = [
  { label: 'Full Time', value: 150, percent: 60, color: '#125463' },
  { label: 'Internship', value: 30, percent: 12, color: '#247982' },
  { label: 'WFH', value: 50, percent: 20, color: '#32808B' },
  { label: 'Probation', value: 20, percent: 8, color: '#45B3C5' },
];

const EmployeeStatus = () => {
  const { heading, button, text } = useResponsiveFont();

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
          p: { xs: 1.5, sm: 2.5, md: 3 },
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          scrollbarWidth: 'none', // Firefox
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        <Stack spacing={2} sx={{ flexGrow: 1 }}>
          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Typography
              sx={{
                fontSize: {
                  xs: heading * 0.65,
                  sm: heading * 0.85,
                  md: heading,
                },
                fontWeight: 700,
                color: '#232323',
              }}
            >
              Employee Status
            </Typography>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                bgcolor: '#F3F2FA',
                borderRadius: 1,
                px: { xs: 1, sm: 1.2, md: 1.5 },
                py: { xs: 0.4, sm: 0.5, md: 0.6 },
              }}
            >
              <CalendarTodayIcon
                sx={{
                  fontSize: { xs: 14, sm: 15, md: 16 },
                  mr: 0.6,
                  color: '#6B6B6B',
                }}
              />
              <Typography
                sx={{
                  fontSize: {
                    xs: text * 0.65,
                    sm: text * 0.75,
                    md: text * 0.75,
                  },
                  fontWeight: 500,
                  color: '#6B6B6B',
                }}
              >
                This week
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ borderColor: '#E0E0E0', my: 1.2 }} />

          {/* Total Employees */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography
              sx={{ fontSize: text, color: '#B4B4B4', fontWeight: 500 }}
            >
              Total Employee
            </Typography>
            <Typography sx={{ fontSize: heading, fontWeight: 700 }}>
              {totalEmployees}
            </Typography>
          </Box>

          {/* Status Bar */}
          <Box
            sx={{
              display: 'flex',
              height: 22,
              borderRadius: 2,
              overflow: 'hidden',
              bgcolor: '#F4F5F7',
            }}
          >
            {statusData.map((status, idx) => (
              <Box
                key={status.label}
                sx={{
                  flex: status.value,
                  bgcolor: status.color,
                  borderTopLeftRadius: idx === 0 ? 8 : 0,
                  borderBottomLeftRadius: idx === 0 ? 8 : 0,
                  borderTopRightRadius: idx === statusData.length - 1 ? 8 : 0,
                  borderBottomRightRadius:
                    idx === statusData.length - 1 ? 8 : 0,
                }}
              />
            ))}
          </Box>

          {/* Status Details */}
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              border: '1px solid #ECECEC',
              borderRadius: 2,
              overflow: 'hidden',
            }}
          >
            {statusData.map((s, i) => (
              <Box
                key={s.label}
                sx={{
                  width: '50%',
                  p: { xs: 1, sm: 1.2, md: 1.5 },
                  borderRight: i % 2 === 0 ? '1px solid #ECECEC' : 'none',
                  borderBottom: i < 2 ? '1px solid #ECECEC' : 'none',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                  <Box
                    sx={{
                      width: 14,
                      height: 14,
                      bgcolor: s.color,
                      borderRadius: 0.5,
                      mr: 1.5,
                    }}
                  />
                  <Typography
                    sx={{ fontWeight: 500, fontSize: text, color: '#232323' }}
                  >
                    {s.label} ({s.percent}%)
                  </Typography>
                </Box>
                <Typography
                  sx={{ fontWeight: 700, fontSize: heading, color: '#232323' }}
                >
                  {s.value}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* Button */}
          <Box sx={{ mt: 'auto' }}>
            <Button
              fullWidth
              variant='contained'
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
              View All Employees
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default EmployeeStatus;
