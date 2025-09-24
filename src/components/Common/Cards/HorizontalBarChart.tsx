import { Box } from '@mui/material';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  ChartData,
  ChartOptions,
  Plugin,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(BarElement, CategoryScale, LinearScale);

type Props = {
  labels: string[];
  data: number[];
  height?: number;
  colors?: string[];
  barThickness?: number;
  axisMax?: number;
  gridColor?: string;
  showEndLine?: boolean;
  labelFontSize?: { xs: number; sm: number; md: number };
};

const HorizontalBarChart = ({
  labels,
  data,
  height = 140,
  colors = ['#A99EBD'],
  barThickness = 16,
  axisMax = 8,
  gridColor = '#A99EBD',
  showEndLine = false,
  labelFontSize,
}: Props) => {
  const chartData: ChartData<'bar'> = {
    labels,
    datasets: [
      {
        data,
        backgroundColor: colors,
        borderRadius: 7,
        barThickness,
        categoryPercentage: 0.8,
        barPercentage: 0.9,
      },
    ],
  };

  // Removed previous dashedLinePlugin (which drew lines at bar centers). We'll use
  // built-in y-axis grid with offset to render dashed lines between bars.

  const verticalLinePlugin: Plugin<'bar'> = {
    id: 'verticalLinePlugin',
    afterDraw(chart) {
      const { ctx, scales } = chart;
      const yAxis = scales.y;
      const xPos = yAxis.left + yAxis.width;

      ctx.save();
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(xPos, yAxis.top);
      ctx.lineTo(xPos, yAxis.bottom);
      ctx.stroke();
      ctx.restore();
    },
  };

  // Draw dashed separators exactly between bars (midpoints between tick centers)
  const betweenBarsDashedPlugin: Plugin<'bar'> = {
    id: 'betweenBarsDashedPlugin',
    // draw before datasets so lines appear behind bars and always render
    beforeDatasetsDraw(chart) {
      const { ctx, chartArea, scales } = chart;
      const yAxis: any = scales.y;
      if (!yAxis?.ticks?.length) return;

      ctx.save();
      ctx.strokeStyle = gridColor || '#E6E6E6';
      // smaller dash pattern for "small small lines"
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1;

      for (let i = 0; i < yAxis.ticks.length - 1; i += 1) {
        const y0 = yAxis.getPixelForTick(i);
        const y1 = yAxis.getPixelForTick(i + 1);
        const yMid = (y0 + y1) / 2;
        ctx.beginPath();
        ctx.moveTo(chartArea.left, yMid);
        ctx.lineTo(chartArea.right, yMid);
        ctx.stroke();
      }

      // draw dashed line at top and bottom edges as well
      ctx.beginPath();
      ctx.moveTo(chartArea.left, chartArea.top);
      ctx.lineTo(chartArea.right, chartArea.top);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(chartArea.left, chartArea.bottom);
      ctx.lineTo(chartArea.right, chartArea.bottom);
      ctx.stroke();

      ctx.restore();
    },
  };

  const options: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { left: 0, right: 8, top: 0, bottom: 0 } },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#351C61',
        titleColor: '#fff',
        bodyColor: '#fff',
        cornerRadius: 4,
        padding: 10,
        displayColors: false,
        caretPadding: 4,
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        max: axisMax,
        grid: { display: false },
        ticks: {
          stepSize: 1,
          color: '#1A1A1A',
          font: {
            size: 12,
            weight: 'bold',
            family: 'Inter',
          },
          padding: 4,
        },
        border: { display: false },
      },
      y: {
        // Keep scale offset for better label alignment; turn off built-in grid
        offset: true,
        grid: { display: false },
        ticks: {
          color: '#1A1A1A',
          font: {
            size: labelFontSize?.sm || 14,
            weight: 'bold',
          },
          padding: 10,
          callback: (_, index) => labels[index] || '',
          maxRotation: 0,
          align: 'end',
          crossAlign: 'far',
        },
        border: { display: false },
      },
    },
  };

  return (
    <Box sx={{ height, bgcolor: 'transparent' }}>
      <Bar
        data={chartData}
        options={options}
        plugins={[verticalLinePlugin, betweenBarsDashedPlugin]}
      />
    </Box>
  );
};

export default HorizontalBarChart;
