import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import HomeIcon from '@mui/icons-material/Home';
import {
  Box,
  Breadcrumbs,
  Button,
  InputAdornment,
  Paper,
  TextField,
  Typography,
  Popover,
} from '@mui/material';
import React, { useState, useCallback, useMemo } from 'react';

import AttendanceList from '../components/AttendanceList';
import ExportDropdown from '../../Employee/Components/ExportDropdown';

const AttendancePage: React.FC = React.memo(() => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [dateAnchorEl, setDateAnchorEl] = useState<HTMLElement | null>(null);

  const handleExportPdf = useCallback(() => {
    // TODO: Implement PDF export
  }, []);

  const handleExportExcel = useCallback(() => {
    // TODO: Implement Excel export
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

  const formatDateLabel = useMemo(() => {
    if (!dateFrom || !dateTo) return 'Select date range';
    const format = (value: string) => {
      const d = new Date(value);
      if (Number.isNaN(d.getTime())) return value;
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yy = String(d.getFullYear()).slice(-2);
      return `${dd}/${mm}/${yy}`;
    };
    return `${format(dateFrom)} to ${format(dateTo)}`;
  }, [dateFrom, dateTo]);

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
                Attendance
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
                Attendance
              </Box>
              <Box
                component='span'
                sx={{
                  display: 'block',
                  fontSize: 13,
                  color: '#6B7280',
                  mt: 0.5,
                }}
              >
                Daily attendance overview for all employees.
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
              <TextField
                size='small'
                placeholder='Search by EMP ID / name'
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
                {formatDateLabel}
              </Button>

              <Box sx={{ flexShrink: 0 }}>
                <ExportDropdown
                  options={[
                    { label: 'Export as PDF', onClick: handleExportPdf },
                    { label: 'Export as Excel', onClick: handleExportExcel },
                  ]}
                />
              </Box>
            </Box>
          </Box>
        </Box>

        <Popover
          open={Boolean(dateAnchorEl)}
          anchorEl={dateAnchorEl}
          onClose={handleCloseDate}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
        >
          <Box
            sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}
          >
            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
              Select date range
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <TextField
                label='From'
                type='date'
                size='small'
                value={dateFrom}
                onChange={event => setDateFrom(event.target.value)}
                InputLabelProps={{ shrink: true, sx: { fontSize: 12 } }}
                sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
              />
              <TextField
                label='To'
                type='date'
                size='small'
                value={dateTo}
                onChange={event => setDateTo(event.target.value)}
                InputLabelProps={{ shrink: true, sx: { fontSize: 12 } }}
                sx={{ '& .MuiInputBase-input': { fontSize: 13 } }}
              />
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
              <Button
                size='small'
                onClick={() => {
                  setDateFrom('');
                  setDateTo('');
                  handleCloseDate();
                }}
              >
                Clear
              </Button>
              <Button
                size='small'
                variant='contained'
                sx={{
                  textTransform: 'none',
                  borderRadius: 1.5,
                  fontSize: 13,
                  backgroundColor: '#1A165B',
                  '&:hover': { backgroundColor: '#130F3B' },
                }}
                onClick={handleCloseDate}
              >
                Apply
              </Button>
            </Box>
          </Box>
        </Popover>

        {/* Scrollable Table */}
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
          <AttendanceList searchTerm={searchTerm} />
        </Box>
      </Paper>
    </Box>
  );
});

AttendancePage.displayName = 'AttendancePage';

export default AttendancePage;
