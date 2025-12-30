import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import HomeIcon from '@mui/icons-material/Home';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import {
  Box,
  Breadcrumbs,
  Button,
  InputAdornment,
  Menu,
  MenuItem,
  Paper,
  Popover,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState, useCallback, useMemo } from 'react';

import RequestList from '../components/RequestList';

const RequestPage: React.FC = React.memo(() => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [dateAnchorEl, setDateAnchorEl] = useState<HTMLElement | null>(null);
  const [statusAnchorEl, setStatusAnchorEl] = useState<HTMLElement | null>(
    null
  );
  const [typeAnchorEl, setTypeAnchorEl] = useState<HTMLElement | null>(null);
  const [statusFilter, setStatusFilter] = useState<
    'All' | 'Pending' | 'Approved' | 'Rejected'
  >('All');
  const [typeFilter, setTypeFilter] = useState<
    | 'All'
    | 'Leave & Attendance'
    | 'Payroll & Reimbursement'
    | 'Asset & IT Support'
    | 'Employee Lifecycle'
    | 'HR & Admin Support'
  >('All');

  const handleOpenDate = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      setDateAnchorEl(event.currentTarget);
    },
    []
  );

  const handleCloseDate = useCallback(() => {
    setDateAnchorEl(null);
  }, []);

  const handleOpenStatusMenu = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      setStatusAnchorEl(event.currentTarget);
    },
    []
  );

  const handleCloseStatusMenu = useCallback(() => {
    setStatusAnchorEl(null);
  }, []);

  const handleOpenTypeMenu = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      setTypeAnchorEl(event.currentTarget);
    },
    []
  );

  const handleCloseTypeMenu = useCallback(() => {
    setTypeAnchorEl(null);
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
        {/* Header with breadcrumbs and controls */}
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
                Request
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
                Request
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

              <Button
                variant='contained'
                size='small'
                startIcon={<FilterAltOutlinedIcon sx={{ fontSize: 18 }} />}
                sx={{
                  textTransform: 'none',
                  borderRadius: 1,
                  fontSize: 13,
                  backgroundColor: '#1A165B',
                  '&:hover': { backgroundColor: '#130F3B' },
                  height: 40,
                  px: 2.5,
                }}
                onClick={handleOpenStatusMenu}
              >
                Status
              </Button>

              <Button
                variant='contained'
                size='small'
                sx={{
                  textTransform: 'none',
                  borderRadius: 1,
                  fontSize: 13,
                  backgroundColor: '#1A165B',
                  '&:hover': { backgroundColor: '#130F3B' },
                  height: 40,
                  px: 2.5,
                }}
                onClick={handleOpenTypeMenu}
              >
                {`Request type ▸ ${typeFilter === 'All' ? 'All' : typeFilter}`}
              </Button>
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

        {/* Status filter menu */}
        <Menu
          anchorEl={statusAnchorEl}
          open={Boolean(statusAnchorEl)}
          onClose={handleCloseStatusMenu}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          {['All', 'Pending', 'Approved', 'Rejected'].map(option => (
            <MenuItem
              key={option}
              selected={statusFilter === option}
              onClick={() => {
                setStatusFilter(option as typeof statusFilter);
                handleCloseStatusMenu();
              }}
            >
              {option}
            </MenuItem>
          ))}
        </Menu>

        {/* Request type filter menu */}
        <Menu
          anchorEl={typeAnchorEl}
          open={Boolean(typeAnchorEl)}
          onClose={handleCloseTypeMenu}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          {[
            'All',
            'Leave & Attendance',
            'Payroll & Reimbursement',
            'Asset & IT Support',
            'Employee Lifecycle',
            'HR & Admin Support',
          ].map(option => (
            <MenuItem
              key={option}
              selected={typeFilter === option}
              onClick={() => {
                setTypeFilter(option as typeof typeFilter);
                handleCloseTypeMenu();
              }}
            >
              {option}
            </MenuItem>
          ))}
        </Menu>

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
          <RequestList
            searchTerm={searchTerm}
            statusFilter={statusFilter}
            typeFilter={typeFilter}
          />
        </Box>
      </Paper>
    </Box>
  );
});

RequestPage.displayName = 'RequestPage';

export default RequestPage;
