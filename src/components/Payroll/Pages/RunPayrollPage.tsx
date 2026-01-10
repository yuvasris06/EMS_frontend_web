import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HomeIcon from '@mui/icons-material/Home';
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  IconButton,
  Link,
  Paper,
  TablePagination,
  Typography,
} from '@mui/material';
import React, { useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import CommonTable, { Column } from '../../Common/Table';
import AddDeductionModal from '../Components/AddDeductionModal';
import AddOtherAllowanceModal from '../Components/AddOtherAllowanceModal';
import ConfirmPayrollRunModal from '../Components/ConfirmPayrollRunModal';

interface EmployeePayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  basicSalary: number;
  hra: number | null;
  otherAllowance: number | null;
  deductions: number;
  tax: number;
  netSalary: number;
}

const MOCK_EMPLOYEE_PAYROLL_DATA: EmployeePayrollRecord[] = [
  {
    id: '1',
    employeeId: 'EMP1001',
    employeeName: 'Ajith Kumar',
    basicSalary: 35000,
    hra: 2666,
    otherAllowance: 1000,
    deductions: 4000,
    tax: 800,
    netSalary: 33866,
  },
  {
    id: '2',
    employeeId: 'EMP1002',
    employeeName: 'Arvind Swamy',
    basicSalary: 35000,
    hra: 2666,
    otherAllowance: 1000,
    deductions: 4000,
    tax: 800,
    netSalary: 33866,
  },
  {
    id: '3',
    employeeId: 'EMP1003',
    employeeName: 'Santhosh Kumar',
    basicSalary: 35000,
    hra: 2666,
    otherAllowance: 1000,
    deductions: 4000,
    tax: 800,
    netSalary: 33866,
  },
  {
    id: '4',
    employeeId: 'EMP1004',
    employeeName: 'Angelin',
    basicSalary: 35000,
    hra: null,
    otherAllowance: null,
    deductions: 4000,
    tax: 800,
    netSalary: 30200,
  },
  {
    id: '5',
    employeeId: 'EMP1005',
    employeeName: 'Ashadhini',
    basicSalary: 35000,
    hra: null,
    otherAllowance: null,
    deductions: 4000,
    tax: 800,
    netSalary: 30200,
  },
  {
    id: '6',
    employeeId: 'EMP1006',
    employeeName: 'Gopika',
    basicSalary: 35000,
    hra: null,
    otherAllowance: null,
    deductions: 4000,
    tax: 800,
    netSalary: 30200,
  },
];

const RunPayrollPage: React.FC = () => {
  const navigate = useNavigate();
  const [employees] = useState<EmployeePayrollRecord[]>(
    MOCK_EMPLOYEE_PAYROLL_DATA
  );
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;
  const [selectedEmployee, setSelectedEmployee] =
    useState<EmployeePayrollRecord | null>(null);
  const [isDeductionModalOpen, setIsDeductionModalOpen] = useState(false);
  const [isAllowanceModalOpen, setIsAllowanceModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  const paginatedEmployees = useMemo(
    () => employees.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [employees, page]
  );

  const handleChangePage = useCallback((_event: unknown, newPage: number) => {
    setPage(newPage);
  }, []);

  const totalNetSalary = 207094.24;
  const totalDeductions = 10000;
  const totalEmployees = employees.length;

  const formatCurrency = useCallback((amount: number) => {
    return amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }, []);

  const formatValue = useCallback((value: number | null) => {
    return value !== null ? value.toLocaleString('en-IN') : '—';
  }, []);

  const handleAddDeduction = useCallback((employee: EmployeePayrollRecord) => {
    setSelectedEmployee(employee);
    setIsDeductionModalOpen(true);
  }, []);

  const handleAddAllowance = useCallback((employee: EmployeePayrollRecord) => {
    setSelectedEmployee(employee);
    setIsAllowanceModalOpen(true);
  }, []);

  const columns: Column<EmployeePayrollRecord>[] = useMemo(
    () => [
      {
        header: 'name',
        accessor: 'employeeName',
        minWidth: 200,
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
            <Typography
              sx={{ fontSize: 13, fontWeight: 500, color: '#111827' }}
            >
              {value}
            </Typography>
          </Box>
        ),
      },
      {
        header: 'Basic salary',
        accessor: 'basicSalary',
        minWidth: 150,
        render: value => formatValue(value),
      },
      {
        header: 'H.R.A',
        accessor: 'hra',
        minWidth: 120,
        render: value => formatValue(value),
      },
      {
        header: 'Other allowance',
        accessor: 'otherAllowance',
        minWidth: 180,
        render: (value, row) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography sx={{ fontSize: 13, color: '#111827' }}>
              {formatValue(value)}
            </Typography>
            <IconButton
              size='small'
              onClick={() => handleAddAllowance(row)}
              sx={{
                width: 20,
                height: 20,
                minWidth: 20,
                borderRadius: '50%',
                bgcolor: '#E5E7EB',
                color: '#111827',
                '&:hover': { bgcolor: '#D1D5DB' },
                p: 0.5,
              }}
            >
              <AddIcon sx={{ fontSize: 12 }} />
            </IconButton>
          </Box>
        ),
      },
      {
        header: 'Deductions',
        accessor: 'deductions',
        minWidth: 150,
        render: (value, row) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography sx={{ fontSize: 13, color: '#111827' }}>
              {formatValue(value)}
            </Typography>
            <IconButton
              size='small'
              onClick={() => handleAddDeduction(row)}
              sx={{
                width: 20,
                height: 20,
                minWidth: 20,
                borderRadius: '50%',
                bgcolor: '#E5E7EB',
                color: '#111827',
                '&:hover': { bgcolor: '#D1D5DB' },
                p: 0.5,
              }}
            >
              <AddIcon sx={{ fontSize: 12 }} />
            </IconButton>
          </Box>
        ),
      },
      {
        header: 'Tax',
        accessor: 'tax',
        minWidth: 100,
        render: value => formatValue(value),
      },
      {
        header: 'Net salary',
        accessor: 'netSalary',
        minWidth: 150,
        render: value => value.toLocaleString('en-IN'),
      },
    ],
    [formatValue, handleAddAllowance, handleAddDeduction]
  );

  return (
    <>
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
                <Link
                  component='button'
                  onClick={() => navigate('/dashboard')}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    cursor: 'pointer',
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                >
                  <HomeIcon fontSize='small' />
                </Link>
                <Link
                  component='button'
                  onClick={() => navigate('/payroll')}
                  sx={{
                    cursor: 'pointer',
                    textDecoration: 'none',
                    color: 'inherit',
                    fontSize: 14,
                  }}
                >
                  Payroll
                </Link>
                <Typography color='text.primary' sx={{ fontSize: 14 }}>
                  Payroll Details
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
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Link
                  component='button'
                  onClick={() => navigate('/payroll')}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    cursor: 'pointer',
                    textDecoration: 'none',
                    color: '#111827',
                    fontSize: 13,
                    '&:hover': {
                      textDecoration: 'underline',
                    },
                  }}
                >
                  <ArrowBackIcon sx={{ fontSize: 18 }} />
                  Back
                </Link>
              </Box>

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
                onClick={() => setIsConfirmModalOpen(true)}
              >
                Run
              </Button>
            </Box>
          </Box>

          {/* Content */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              overflow: 'hidden',
              gap: 3,
              p: 3,
            }}
          >
            {/* Left Sidebar - Summary Cards */}
            <Box
              sx={{
                width: 240,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                flexShrink: 0,
              }}
            >
              {/* Total Net Salary Card */}
              <Box
                sx={{
                  backgroundColor: '#fff',
                  borderRadius: 2,
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 180,
                }}
              >
                {/* Header */}
                <Box
                  sx={{
                    backgroundColor: '#16A34A',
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
                    Total Net Salary
                  </Typography>
                </Box>
                {/* Content */}
                <Box
                  sx={{
                    p: 3,
                    pt: 3,
                    pb: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flex: 1,
                    justifyContent: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      bgcolor: '#16A34A',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2.5,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 24,
                        fontWeight: 700,
                        color: '#fff',
                      }}
                    >
                      ₹
                    </Typography>
                  </Box>
                  <Typography
                    sx={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: '#111827',
                    }}
                  >
                    {formatCurrency(totalNetSalary)}
                  </Typography>
                </Box>
              </Box>

              {/* Total Deductions Card */}
              <Box
                sx={{
                  backgroundColor: '#fff',
                  borderRadius: 2,
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 180,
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
                    Total Deductions
                  </Typography>
                </Box>
                {/* Content */}
                <Box
                  sx={{
                    p: 3,
                    pt: 3,
                    pb: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flex: 1,
                    justifyContent: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      bgcolor: '#F97316',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2.5,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 20,
                        fontWeight: 700,
                        color: '#fff',
                      }}
                    >
                      ⊖
                    </Typography>
                  </Box>
                  <Typography
                    sx={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: '#111827',
                    }}
                  >
                    {totalDeductions.toLocaleString('en-IN')}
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
                  minHeight: 180,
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
                    p: 3,
                    pt: 3,
                    pb: 3,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flex: 1,
                    justifyContent: 'center',
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      bgcolor: '#1A165B',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2.5,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 20,
                        color: '#fff',
                      }}
                    >
                      👥
                    </Typography>
                  </Box>
                  <Typography
                    sx={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: '#111827',
                    }}
                  >
                    {totalEmployees.toLocaleString('en-IN')}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Right Side - Table */}
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                minWidth: 0,
                overflow: 'hidden',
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
                    data={paginatedEmployees}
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
                  count={employees.length}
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

      {/* Modals */}
      {selectedEmployee && (
        <>
          <AddDeductionModal
            open={isDeductionModalOpen}
            onClose={() => {
              setIsDeductionModalOpen(false);
              setSelectedEmployee(null);
            }}
            employee={selectedEmployee}
          />
          <AddOtherAllowanceModal
            open={isAllowanceModalOpen}
            onClose={() => {
              setIsAllowanceModalOpen(false);
              setSelectedEmployee(null);
            }}
            employee={selectedEmployee}
          />
        </>
      )}

      <ConfirmPayrollRunModal
        open={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={() => {
          setIsConfirmModalOpen(false);
          navigate('/payroll');
        }}
        employeeCount={totalEmployees}
      />
    </>
  );
};

export default RunPayrollPage;
