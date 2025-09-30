import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Divider,
} from '@mui/material';
import React from 'react';

import useResponsiveFont from '../../../hooks/useResponsiveFont';
import VerticalBarChart from '../../Common/Cards/VerticalBarChart';

const labels = [
  'Ajithkumar',
  'Santhosh',
  'Gopika',
  'Nabeel',
  'Swetha',
  'Angelin',
  'Asha',
  'Yuvasri',
];
const data = [5, 4, 3, 3, 3, 2, 1, 1];
const colors = Array(labels.length).fill('#1BA7B0');

const PerformanceSummary: React.FC = () => {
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
            Performance Summary
          </Typography>
          <Button
            variant='contained'
            sx={{
              backgroundColor: '#191266',
              color: '#fff',
              textTransform: 'none',
              borderRadius: 1.5,
              fontWeight: 600,
              fontSize: { xs: button * 0.75, sm: button * 0.75, md: button },
              minWidth: 60,
              boxShadow: 'none',
              px: { xs: 1.5, sm: 2, md: 2.3 },
              py: 0.6,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              '&:hover': { backgroundColor: '#191266', boxShadow: 'none' },
            }}
          >
            View All
          </Button>
        </Box>

        <Divider sx={{ borderColor: '#E0E0E0', mb: 1.5 }} />

        <Typography
          sx={{
            fontWeight: 500,
            fontSize: { xs: text * 0.7, sm: text * 0.8, md: text },
            color: '#666',
            mt: 0.5,
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          (Current Month)
        </Typography>

        {/* Chart */}
        <Box
          sx={{
            width: '100%',
            height: { xs: 180, sm: 200, md: 220 }, // chart height responsive
            overflowX: 'auto',
            overflowY: 'auto',
            px: 1,
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          <VerticalBarChart
            labels={labels}
            data={data}
            colors={colors}
            height={220}
            barThickness={20}
            xLabelRotation={30}
            yMax={5}
            gridColor='#E6E6E6'
            minWidth={labels.length * 75}
            hideBars={false}
          />
        </Box>
      </CardContent>
    </Card>
  );
};

export default PerformanceSummary;
