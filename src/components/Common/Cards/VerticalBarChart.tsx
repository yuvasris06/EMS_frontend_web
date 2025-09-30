import { Box } from '@mui/material';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';
import React from 'react';
import { Bar } from 'react-chartjs-2';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

type Props = {
  labels: string[];
  data: number[];
  colors?: string[];
  height?: number;
  barThickness?: number;
  xLabelRotation?: number;
  yMax?: number;
  gridColor?: string;
  minWidth?: number;
  hideBars?: boolean;
  fontSize?: { desktop: number; tablet: number; mobile: number }; // added
};

const VerticalBarChart: React.FC<Props> = ({
  labels,
  data,
  colors = ['#150463ff'],
  height = 180,
  barThickness = 18,
  xLabelRotation = 0,
  yMax = 5,
  gridColor = '#eee',
  minWidth = 560,
  hideBars = false,
  fontSize = { desktop: 13, tablet: 12, mobile: 11 },
}) => {
  const barColor = hideBars
    ? 'rgba(0,0,0,0)'
    : colors.length === data.length
      ? colors
      : colors[0];

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Performance',
        data,
        backgroundColor: barColor,
        borderRadius: 7,
        barThickness,
        categoryPercentage: 0.7,
        barPercentage: 0.9,
      },
    ],
  };

  const options = {
    indexAxis: 'x' as const,
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 10, bottom: 0 } },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#125463',
        titleColor: '#fff',
        bodyColor: '#fff',
        cornerRadius: 6,
        padding: 10,
      },
    },
    scales: {
      x: {
        offset: true,
        ticks: {
          color: '#000000ff',
          stepSize: 2,
          font: {
            weight: '600',
            size: fontSize.desktop,
            family: 'Inter',
          },
          maxRotation: xLabelRotation,
          minRotation: xLabelRotation,
        },
        grid: { display: false },
      },
      y: {
        beginAtZero: true,
        max: yMax,
        ticks: {
          stepSize: 1,
          color: '#000000ff',
          font: {
            weight: '600',
            size: fontSize.desktop,
            family: 'Inter',
          },
        },
        grid: { color: gridColor, borderDash: [3, 3] },
      },
    },
  } as const;

  return (
    <Box
      sx={{
        height,
        minWidth,
        '& canvas': {
          '@media (max-width:900px)': { fontSize: fontSize.tablet },
          '@media (max-width:600px)': { fontSize: fontSize.mobile },
        },
      }}
    >
      <Bar data={chartData as any} options={options as any} />
    </Box>
  );
};

export default VerticalBarChart;
