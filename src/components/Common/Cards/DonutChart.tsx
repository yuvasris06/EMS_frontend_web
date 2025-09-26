import { Box } from '@mui/material';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  ChartOptions,
  TooltipOptions,
} from 'chart.js';
import { ForwardedRef, forwardRef } from 'react';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export interface TooltipConfig extends Partial<TooltipOptions<'doughnut'>> {}

export interface DonutChartProps {
  labels: string[];
  data: number[];
  colors?: string[];
  size?: number;
  showLegend?: boolean;
  tooltipConfig?: TooltipConfig;
  options?: ChartOptions<'doughnut'>;
}

const DonutChart = forwardRef(function DonutChart(
  {
    labels,
    data,
    colors = ['#351C61', '#3E1881', '#9371CE', '#A99EBD'],
    size = 130,
    showLegend = false,
    tooltipConfig,
    options,
  }: DonutChartProps,
  ref: ForwardedRef<any>
) {
  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: colors,
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };

  const defaultOptions: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
      legend: { display: showLegend },
      tooltip: {
        backgroundColor: '#4F3CA2',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#fff',
        borderWidth: 0.5,
        cornerRadius: 5,
        padding: 9,
        ...tooltipConfig, // allow overrides
      },
    },
  };

  return (
    <Box
      sx={{
        width: size,
        height: size,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Doughnut
        ref={ref}
        data={chartData}
        options={{ ...defaultOptions, ...options }}
      />
    </Box>
  );
});

export default DonutChart;
