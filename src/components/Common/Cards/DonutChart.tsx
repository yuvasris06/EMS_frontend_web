import { Box } from '@mui/material';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

type Props = {
  labels: string[];
  data: number[];
  colors?: string[];
  size?: number;
};

const DonutChart = ({
  labels,
  data,
  colors = ['#351C61', '#3E1881', '#9371CE', '#A99EBD'],
  size = 130,
}: Props) => {
  const chartData = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: colors,
        borderWidth: 0,
        hoverOffset: 4, // reduced for stability
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#4F3CA2',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#fff',
        borderWidth: 0.5,
        cornerRadius: 5,
        padding: 9,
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
      <Doughnut data={chartData} options={options} />
    </Box>
  );
};

export default DonutChart;
