import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import HomeIcon from '@mui/icons-material/Home';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import StarHalfIcon from '@mui/icons-material/StarHalf';
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  InputAdornment,
  Paper,
  TextField,
  Typography,
  Popover,
} from '@mui/material';
import React, { useState, useMemo, useCallback } from 'react';

import CommonTable, { Column } from '../../Common/Table';
import ExportDropdown from '../../Employee/Components/ExportDropdown';

interface PerformanceReportRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  attendance: string;
  numberOfProjects: number;
  taskInHand: number;
  taskCompleted: number;
  overallRating: number;
}

const MOCK_PERFORMANCE_DATA: PerformanceReportRecord[] = [
  {
    id: '1',
    employeeId: 'EMP1001',
    employeeName: 'Ajith Kumar',
    department: 'Human Resources(HR)',
    attendance: '100%',
    numberOfProjects: 5,
    taskInHand: 3,
    taskCompleted: 3,
    overallRating: 4.5,
  },
  {
    id: '2',
    employeeId: 'EMP1002',
    employeeName: 'Arvind Swamy',
    department: 'Marketing',
    attendance: '70%',
    numberOfProjects: 3,
    taskInHand: 2,
    taskCompleted: 2,
    overallRating: 3.5,
  },
  {
    id: '3',
    employeeId: 'EMP1003',
    employeeName: 'Santhosh Kumar',
    department: 'UI/UX',
    attendance: '50%',
    numberOfProjects: 6,
    taskInHand: 4,
    taskCompleted: 3,
    overallRating: 3.0,
  },
  {
    id: '4',
    employeeId: 'EMP1004',
    employeeName: 'Angelin',
    department: 'IT Support',
    attendance: '90%',
    numberOfProjects: 4,
    taskInHand: 2,
    taskCompleted: 2,
    overallRating: 4.0,
  },
  {
    id: '5',
    employeeId: 'EMP1005',
    employeeName: 'Ashadhini',
    department: 'Sales',
    attendance: '85%',
    numberOfProjects: 5,
    taskInHand: 3,
    taskCompleted: 4,
    overallRating: 4.2,
  },
  {
    id: '6',
    employeeId: 'EMP1006',
    employeeName: 'Gopika',
    department: 'Development',
    attendance: '95%',
    numberOfProjects: 6,
    taskInHand: 4,
    taskCompleted: 2,
    overallRating: 4.8,
  },
  {
    id: '7',
    employeeId: 'EMP1007',
    employeeName: 'Sweetha',
    department: 'Sales',
    attendance: '80%',
    numberOfProjects: 4,
    taskInHand: 2,
    taskCompleted: 2,
    overallRating: 3.8,
  },
];

const PerformanceReportPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('2025-09-12');
  const [dateAnchorEl, setDateAnchorEl] = useState<HTMLElement | null>(null);

  const handleExportPdf = useCallback(() => {
    // TODO: Implement PDF export
  }, []);

  const handleExportExcel = useCallback(() => {
    // TODO: Implement Excel export
  }, []);

  const handleGenerateReport = useCallback(() => {
    // TODO: Implement report generation
  }, []);

  const handleOpenDate = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      setDateAnchorEl(event.currentTarget);
    },
    []
  );

  const handleCloseDate = useCallback(() => {
    setDateAnchorEl(null);
  }, []);

  const formatDateDisplay = useMemo(() => {
    if (!selectedDate) return 'Select date';
    const d = new Date(selectedDate);
    if (Number.isNaN(d.getTime())) return 'Select date';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yy = String(d.getFullYear()).slice(-2);
    return `${dd}/${mm}/${yy}`;
  }, [selectedDate]);

  const filteredData = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return MOCK_PERFORMANCE_DATA;

    return MOCK_PERFORMANCE_DATA.filter(row => {
      const nameMatch = row.employeeName.toLowerCase().includes(q);
      const idMatch = row.employeeId.toLowerCase().includes(q);
      return nameMatch || idMatch;
    });
  }, [searchTerm]);

  const columns: Column<PerformanceReportRecord>[] = [
    {
      header: 'S.No',
      accessor: 'id',
      minWidth: 80,
      render: (_val, _row, index) => String(index + 1).padStart(2, '0'),
    },
    {
      header: 'Employee ID',
      accessor: 'employeeId',
      minWidth: 140,
    },
    {
      header: 'Employee name',
      accessor: 'employeeName',
      minWidth: 220,
      render: (value, row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar
            sx={{
              width: 28,
              height: 28,
              fontSize: 13,
              bgcolor: '#E5E7EB',
              color: '#111827',
            }}
          >
            {row.employeeName.charAt(0)}
          </Avatar>
          <Typography sx={{ fontSize: 13, fontWeight: 500, color: '#111827' }}>
            {value}
          </Typography>
        </Box>
      ),
    },
    {
      header: 'Department',
      accessor: 'department',
      minWidth: 200,
    },
    {
      header: 'Attendance',
      accessor: 'attendance',
      minWidth: 130,
      align: 'center',
    },
    {
      header: 'No.of.projects',
      accessor: 'numberOfProjects',
      minWidth: 150,
      align: 'center',
    },
    {
      header: 'Task-in-hand',
      accessor: 'taskInHand',
      minWidth: 140,
      align: 'center',
    },
    {
      header: 'Task completed',
      accessor: 'taskCompleted',
      minWidth: 150,
      align: 'center',
    },
    {
      header: 'Overall rating(out of 5)',
      accessor: 'overallRating',
      minWidth: 180,
      align: 'center',
      render: value => {
        const rating = Number(value);
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        return (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0.25,
            }}
          >
            {[...Array(fullStars)].map((_, index) => (
              <StarIcon
                key={`full-${index}`}
                sx={{
                  fontSize: 18,
                  color: '#FFB800',
                }}
              />
            ))}
            {hasHalfStar && (
              <StarHalfIcon
                sx={{
                  fontSize: 18,
                  color: '#FFB800',
                }}
              />
            )}
            {[...Array(emptyStars)].map((_, index) => (
              <StarBorderIcon
                key={`empty-${index}`}
                sx={{
                  fontSize: 18,
                  color: '#D1D5DB',
                }}
              />
            ))}
          </Box>
        );
      },
    },
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        overflow: 'hidden',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        marginTop: -2,
      }}
    >
      <Paper
        elevation={4}
        sx={{
          flex: 1,
          width: '100%',
          height: '80vh',
          backgroundColor: '#fff',
          borderRadius: 1,
          maxHeight: '950px',
          padding: 0,
          boxShadow: '0 6px 16px rgba(0,0,0,0.06)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header with breadcrumbs */}
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            backgroundColor: '#fff',
            padding: 3,
            borderBottom: '1px solid #E5E7EB',
          }}
        >
          <Box sx={{ mb: 1.5 }}>
            <Breadcrumbs separator='›' aria-label='breadcrumb'>
              <Typography
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  cursor: 'default',
                }}
              >
                <HomeIcon fontSize='small' />
              </Typography>
              <Typography color='text.primary' sx={{ fontSize: 14 }}>
                Performance Report
              </Typography>
            </Breadcrumbs>
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1.5,
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Box
                component='span'
                sx={{ fontSize: 20, fontWeight: 700, color: '#111827' }}
              >
                Performance Report
              </Box>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                flexWrap: 'wrap',
              }}
            >
              <Button
                variant='outlined'
                size='small'
                startIcon={<CalendarMonthOutlinedIcon sx={{ fontSize: 18 }} />}
                sx={{
                  textTransform: 'none',
                  borderRadius: 1,
                  fontSize: 13,
                  color: '#111827',
                  borderColor: '#D1D5DB',
                  height: 40,
                  px: 2.5,
                }}
                onClick={handleOpenDate}
              >
                {formatDateDisplay}
              </Button>

              <TextField
                size='small'
                placeholder='Search by emp name/emp id'
                value={searchTerm}
                onChange={event => setSearchTerm(event.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start'>
                      <SearchRoundedIcon
                        sx={{ fontSize: 18, color: '#9CA3AF' }}
                      />
                    </InputAdornment>
                  ),
                  sx: {
                    fontSize: 13,
                    height: 40,
                    borderRadius: 1,
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#D1D5DB',
                    },
                  },
                }}
                sx={{
                  minWidth: 240,
                }}
              />

              <Box sx={{ flexShrink: 0 }}>
                <ExportDropdown
                  options={[
                    { label: 'Export as PDF', onClick: handleExportPdf },
                    { label: 'Export as Excel', onClick: handleExportExcel },
                  ]}
                />
              </Box>

              <Button
                variant='contained'
                size='small'
                sx={{
                  textTransform: 'none',
                  borderRadius: 1,
                  fontSize: 13,
                  backgroundColor: '#1A165B',
                  height: 40,
                  px: 2.5,
                  '&:hover': { backgroundColor: '#130F3B' },
                }}
                onClick={handleGenerateReport}
              >
                Generate Report
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Table */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            borderRadius: 0,
            border: 'none',
            padding: 2,
            margin: 0,
          }}
        >
          <CommonTable
            columns={columns}
            data={filteredData}
            headerStyle={{
              backgroundColor: '#E6E3F5',
              fontWeight: 'bold',
              fontSize: 14,
            }}
            rowStyle={{
              borderBottom: '1px solid #eee',
              fontSize: 13,
            }}
          />
        </Box>
      </Paper>

      <Popover
        open={Boolean(dateAnchorEl)}
        anchorEl={dateAnchorEl}
        onClose={handleCloseDate}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
      >
        <Box sx={{ p: 2 }}>
          <Typography sx={{ fontSize: 13, fontWeight: 600, mb: 1.5 }}>
            Select date
          </Typography>
          <TextField
            type='date'
            size='small'
            value={selectedDate}
            onChange={event => setSelectedDate(event.target.value)}
            InputLabelProps={{ shrink: true, sx: { fontSize: 12 } }}
            sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
          />
        </Box>
      </Popover>
    </Box>
  );
};

export default PerformanceReportPage;
