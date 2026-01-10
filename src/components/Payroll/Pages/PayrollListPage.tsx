import HomeIcon from '@mui/icons-material/Home';
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Link,
  Paper,
  TablePagination,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import React, { useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import CommonTable, { Column } from '../../Common/Table';

interface PayrollRecord {
  id: string;
  payrollMonth: string;
  netAmount: number;
  totalEmployees: number;
  executedOn: string;
  status: 'Pending' | 'Paid';
}

const MOCK_PAYROLL_DATA: PayrollRecord[] = [
  {
    id: '1',
    payrollMonth: 'Jan 2024',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '31-01-2024',
    status: 'Pending',
  },
  {
    id: '2',
    payrollMonth: 'Feb 2024',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '21-05-2024',
    status: 'Paid',
  },
  {
    id: '3',
    payrollMonth: 'Mar 2024',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '11-08-2024',
    status: 'Paid',
  },
  {
    id: '4',
    payrollMonth: 'Apr 2024',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '01-05-2024',
    status: 'Pending',
  },
  {
    id: '5',
    payrollMonth: 'May 2024',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '19-07-2024',
    status: 'Paid',
  },
  {
    id: '6',
    payrollMonth: 'Jun 2024',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '20-11-2024',
    status: 'Paid',
  },
  {
    id: '7',
    payrollMonth: 'Jul 2024',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '31-07-2024',
    status: 'Paid',
  },
  {
    id: '8',
    payrollMonth: 'Aug 2024',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '31-08-2024',
    status: 'Paid',
  },
  {
    id: '9',
    payrollMonth: 'Sep 2024',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '30-09-2024',
    status: 'Pending',
  },
  {
    id: '10',
    payrollMonth: 'Oct 2024',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '31-10-2024',
    status: 'Paid',
  },
  {
    id: '11',
    payrollMonth: 'Nov 2024',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '30-11-2024',
    status: 'Paid',
  },
  {
    id: '12',
    payrollMonth: 'Dec 2024',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '31-12-2024',
    status: 'Pending',
  },
  {
    id: '13',
    payrollMonth: 'Jan 2025',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '31-01-2025',
    status: 'Paid',
  },
  {
    id: '14',
    payrollMonth: 'Feb 2025',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '28-02-2025',
    status: 'Paid',
  },
  {
    id: '15',
    payrollMonth: 'Mar 2025',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '31-03-2025',
    status: 'Paid',
  },
  {
    id: '16',
    payrollMonth: 'Apr 2025',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '30-04-2025',
    status: 'Pending',
  },
  {
    id: '17',
    payrollMonth: 'May 2025',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '31-05-2025',
    status: 'Paid',
  },
  {
    id: '18',
    payrollMonth: 'Jun 2025',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '30-06-2025',
    status: 'Paid',
  },
  {
    id: '19',
    payrollMonth: 'Jul 2025',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '31-07-2025',
    status: 'Paid',
  },
  {
    id: '20',
    payrollMonth: 'Aug 2025',
    netAmount: 96000,
    totalEmployees: 10,
    executedOn: '31-08-2025',
    status: 'Pending',
  },
];

const TOTAL_AMOUNT = 207094.24;

const PayrollListPage: React.FC = React.memo(() => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [payrolls] = useState<PayrollRecord[]>(MOCK_PAYROLL_DATA);
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  const totalAmount = TOTAL_AMOUNT;
  const totalPayroll = payrolls.length;
  const totalEmployees = payrolls[0]?.totalEmployees || 0;

  const paginatedPayrolls = useMemo(
    () => payrolls.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [payrolls, page]
  );

  const handleChangePage = useCallback((_event: unknown, newPage: number) => {
    setPage(newPage);
  }, []);

  const formatCurrency = useCallback((amount: number) => {
    return amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }, []);

  const columns: Column<PayrollRecord>[] = useMemo(
    () => [
      {
        header: 'No',
        accessor: 'id',
        minWidth: 80,
        render: (_val, _row, index) =>
          String(page * rowsPerPage + index + 1).padStart(2, '0'),
      },
      {
        header: 'Payroll month',
        accessor: 'payrollMonth',
        minWidth: 150,
      },
      {
        header: 'Net amount',
        accessor: 'netAmount',
        minWidth: 150,
        render: value => value.toLocaleString('en-IN'),
      },
      {
        header: "Total employee's",
        accessor: 'totalEmployees',
        minWidth: 150,
        align: 'center',
      },
      {
        header: 'Executed on',
        accessor: 'executedOn',
        minWidth: 150,
      },
      {
        header: 'Status',
        accessor: 'status',
        minWidth: 120,
        align: 'center',
        render: value => (
          <Box
            sx={{
              px: 1.5,
              py: 0.5,
              borderRadius: 1,
              fontSize: 12,
              fontWeight: 500,
              display: 'inline-block',
              backgroundColor: value === 'Paid' ? '#D1FAE5' : '#FEE2E2',
              color: value === 'Paid' ? '#065F46' : '#991B1B',
              textAlign: 'center',
              minWidth: 70,
            }}
          >
            {value}
          </Box>
        ),
      },
      {
        header: 'Action',
        accessor: 'id',
        minWidth: 150,
        render: (_val, row) => (
          <Link
            component='button'
            onClick={() => navigate(`/payroll/view/${row.id}`)}
            sx={{
              fontSize: 13,
              fontWeight: 500,
              color: '#1A165B',
              textDecoration: 'none',
              cursor: 'pointer',
              '&:hover': {
                textDecoration: 'underline',
              },
            }}
          >
            View Payroll
          </Link>
        ),
      },
    ],
    [page, rowsPerPage, navigate, formatCurrency]
  );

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
        {/* Header */}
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
                  cursor: 'pointer',
                }}
                onClick={() => navigate('/dashboard')}
              >
                <HomeIcon fontSize='small' />
              </Typography>
              <Typography color='text.primary' sx={{ fontSize: 14 }}>
                Payroll
              </Typography>
            </Breadcrumbs>
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Typography
              sx={{
                fontSize: 20,
                fontWeight: 700,
                color: '#111827',
              }}
            >
              Payroll
            </Typography>

            <Button
              variant='contained'
              sx={{
                textTransform: 'none',
                borderRadius: 1,
                fontSize: 13,
                backgroundColor: '#1A165B',
                height: 40,
                px: 2.5,
                '&:hover': { backgroundColor: '#130F3B' },
              }}
              onClick={() => navigate('/payroll/run')}
            >
              Run Payroll
            </Button>
          </Box>
        </Box>

        {/* Content */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            overflow: 'hidden',
            gap: { xs: 2, md: 3 },
            p: { xs: 2, md: 3 },
          }}
        >
          {/* Summary Cards */}
          <Box
            sx={{
              width: { xs: '100%', md: 240 },
              display: 'flex',
              flexDirection: 'column',
              gap: { xs: 1.5, md: 1.5 },
              flexShrink: 0,
              mb: { xs: 0, md: 0 },
            }}
          >
            {/* Total Amount Card */}
            <Box
              sx={{
                backgroundColor: '#fff',
                borderRadius: 2,
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                display: 'flex',
                flexDirection: 'column',
                minHeight: { xs: 140, sm: 150, md: 180 },
                width: { xs: '100%', md: 'auto' },
              }}
            >
              {/* Header */}
              <Box
                sx={{
                  backgroundColor: '#F97316',
                  color: '#fff',
                  px: 2,
                  py: 1,
                  borderTopLeftRadius: 8,
                  borderTopRightRadius: 8,
                }}
              >
                <Typography
                  sx={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#fff',
                  }}
                >
                  Total Amount
                </Typography>
              </Box>
              {/* Content */}
              <Box
                sx={{
                  p: { xs: 2, md: 3 },
                  pt: { xs: 2, md: 3 },
                  pb: { xs: 2, md: 3 },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flex: 1,
                  justifyContent: 'center',
                }}
              >
                <Box
                  sx={{
                    width: { xs: 40, md: 48 },
                    height: { xs: 40, md: 48 },
                    borderRadius: '50%',
                    bgcolor: '#F97316',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: { xs: 1.5, md: 2.5 },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: { xs: 20, md: 24 },
                      fontWeight: 700,
                      color: '#fff',
                    }}
                  >
                    ₹
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    fontSize: { xs: 16, md: 18 },
                    fontWeight: 700,
                    color: '#111827',
                  }}
                >
                  {formatCurrency(totalAmount)}
                </Typography>
              </Box>
            </Box>

            {/* Total Payroll Card */}
            <Box
              sx={{
                backgroundColor: '#fff',
                borderRadius: 2,
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                display: 'flex',
                flexDirection: 'column',
                minHeight: { xs: 140, sm: 150, md: 180 },
                width: { xs: '100%', md: 'auto' },
              }}
            >
              {/* Header */}
              <Box
                sx={{
                  backgroundColor: '#7C2D12',
                  color: '#fff',
                  px: 2,
                  py: 1,
                  borderTopLeftRadius: 8,
                  borderTopRightRadius: 8,
                }}
              >
                <Typography
                  sx={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#fff',
                  }}
                >
                  Total Payroll
                </Typography>
              </Box>
              {/* Content */}
              <Box
                sx={{
                  p: { xs: 2, md: 3 },
                  pt: { xs: 2, md: 3 },
                  pb: { xs: 2, md: 3 },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flex: 1,
                  justifyContent: 'center',
                }}
              >
                <Box
                  sx={{
                    width: { xs: 40, md: 48 },
                    height: { xs: 40, md: 48 },
                    borderRadius: '50%',
                    bgcolor: '#7C2D12',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: { xs: 1.5, md: 2.5 },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: { xs: 18, md: 20 },
                      color: '#fff',
                    }}
                  >
                    👥
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    fontSize: { xs: 16, md: 18 },
                    fontWeight: 700,
                    color: '#111827',
                  }}
                >
                  {totalPayroll.toLocaleString('en-IN')}
                </Typography>
              </Box>
            </Box>

            {/* Total Employee's Card */}
            <Box
              sx={{
                backgroundColor: '#fff',
                borderRadius: 2,
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                display: 'flex',
                flexDirection: 'column',
                minHeight: { xs: 140, sm: 150, md: 180 },
                width: { xs: '100%', md: 'auto' },
              }}
            >
              {/* Header */}
              <Box
                sx={{
                  backgroundColor: '#1A165B',
                  color: '#fff',
                  px: 2,
                  py: 1,
                  borderTopLeftRadius: 8,
                  borderTopRightRadius: 8,
                }}
              >
                <Typography
                  sx={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#fff',
                  }}
                >
                  Total Employee's
                </Typography>
              </Box>
              {/* Content */}
              <Box
                sx={{
                  p: { xs: 2, md: 3 },
                  pt: { xs: 2, md: 3 },
                  pb: { xs: 2, md: 3 },
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flex: 1,
                  justifyContent: 'center',
                }}
              >
                <Box
                  sx={{
                    width: { xs: 40, md: 48 },
                    height: { xs: 40, md: 48 },
                    borderRadius: '50%',
                    bgcolor: '#1A165B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: { xs: 1.5, md: 2.5 },
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: { xs: 18, md: 20 },
                      color: '#fff',
                    }}
                  >
                    👥
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    fontSize: { xs: 16, md: 18 },
                    fontWeight: 700,
                    color: '#111827',
                  }}
                >
                  {totalEmployees.toLocaleString('en-IN')}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Table */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
              overflow: 'hidden',
              width: { xs: '100%', md: 'auto' },
            }}
          >
            <Box
              sx={{
                flex: 1,
                overflow: 'auto',
                borderRadius: 0,
                border: 'none',
                padding: 0,
                margin: 0,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box sx={{ flex: 1, overflow: 'auto' }}>
                <CommonTable
                  columns={columns}
                  data={paginatedPayrolls}
                  headerStyle={{
                    backgroundColor: '#E6E3F5',
                    fontWeight: 'bold',
                    fontSize: 14,
                  }}
                  rowStyle={{
                    borderBottom: '1px solid #eee',
                    fontSize: 13,
                  }}
                  getRowStyle={(_row, index) => ({
                    backgroundColor: index % 2 === 0 ? '#FAFAFA' : '#FFFFFF',
                  })}
                />
              </Box>
              <TablePagination
                component='div'
                count={payrolls.length}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                rowsPerPageOptions={[rowsPerPage]}
                sx={{
                  borderTop: '1px solid #E5E7EB',
                  '& .MuiTablePagination-toolbar': {
                    px: 2,
                  },
                  '& .MuiTablePagination-selectLabel': {
                    fontSize: 13,
                    color: '#6B7280',
                  },
                  '& .MuiTablePagination-displayedRows': {
                    fontSize: 13,
                    color: '#111827',
                  },
                  '& .MuiIconButton-root': {
                    color: '#1A165B',
                    '&:hover': {
                      backgroundColor: '#F3F0FF',
                    },
                    '&.Mui-disabled': {
                      color: '#D1D5DB',
                    },
                  },
                }}
              />
            </Box>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
});

PayrollListPage.displayName = 'PayrollListPage';

export default PayrollListPage;
