import { Avatar, Box, Button, CircularProgress, TablePagination, Typography } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';

import CommonTable, { Column } from '../../Common/Table';
import type { RequestRecord } from '../../Masters/forms/request/RequestPage';
import RequestDetailDialog from './RequestDetailDialog';

type RequestStatus = 'Pending' | 'Approved' | 'Rejected';

export interface RequestRow extends RequestRecord {
  employeeId: string;
  employeeName: string;
  department: string;
  email: string;
  type: string;
  subType: string;
  date: string;
  statusLabel: RequestStatus;
  fromDate: string;
  toDate: string;
  reason: string;
  attachmentName?: string;
}

const REQUEST_DATA: RequestRow[] = [
  {
    id: 'RQ-001',
    name: 'Leave Request',
    description: 'Leave and attendance related request',
    employeeId: 'EMP1001',
    employeeName: 'Ajith Kumar',
    department: 'Human Resources (HR)',
    email: 'ajithkumar@gmail.com',
    type: 'Leave & Attendance',
    subType: 'Casual Leave',
    date: '12 Oct 2024',
    status: 'Active',
    statusLabel: 'Pending',
    fromDate: '26 Mar 2024',
    toDate: '26 Mar 2024',
    reason: 'Due to a family function',
    attachmentName: 'medical_certificate.pdf',
  },
  {
    id: 'RQ-002',
    name: 'Salary Delay',
    description: 'HR & Admin support for salary queries',
    employeeId: 'EMP1002',
    employeeName: 'Arvind Swamy',
    department: 'HR & Admin Support',
    email: 'arvind.swamy@example.com',
    type: 'HR & Admin Support',
    subType: 'Salary Delay',
    date: '12 Oct 2024',
    status: 'Active',
    statusLabel: 'Approved',
    fromDate: '—',
    toDate: '—',
    reason: 'Clarification on delayed salary credit.',
  },
  {
    id: 'RQ-003',
    name: 'Asset Issue',
    description: 'Laptop not working properly',
    employeeId: 'EMP1003',
    employeeName: 'Santhosh Kumar',
    department: 'Payroll & Reimbursement',
    email: 'santhosh@example.com',
    type: 'Payroll & Reimbursement',
    subType: 'Asset Issues',
    date: '12 Oct 2024',
    status: 'Active',
    statusLabel: 'Approved',
    fromDate: '—',
    toDate: '—',
    reason: 'Laptop is frequently shutting down while working.',
  },
  {
    id: 'RQ-004',
    name: 'Missed PunchIn',
    description: 'Missed punch-in entry for one day',
    employeeId: 'EMP1004',
    employeeName: 'Angelina',
    department: 'Asset & IT Support',
    email: 'angelin@example.com',
    type: 'Asset & IT Support',
    subType: 'Missed PunchIn',
    date: '12 Oct 2024',
    status: 'Active',
    statusLabel: 'Rejected',
    fromDate: '—',
    toDate: '—',
    reason: 'Forgot to punch in while entering office.',
  },
  {
    id: 'RQ-005',
    name: 'New Asset',
    description: 'Request for new asset allocation',
    employeeId: 'EMP1005',
    employeeName: 'Ashadhini',
    department: 'Asset & IT Support',
    email: 'ashadhini@example.com',
    type: 'Asset & IT Support',
    subType: 'New Asset',
    date: '12 Oct 2024',
    status: 'Active',
    statusLabel: 'Pending',
    fromDate: '—',
    toDate: '—',
    reason: 'Need an additional monitor for better productivity.',
  },
  {
    id: 'RQ-006',
    name: 'Payslip Request',
    description: 'Request for previous month payslip',
    employeeId: 'EMP1006',
    employeeName: 'Gopika',
    department: 'Payroll & Reimbursement',
    email: 'gopika@example.com',
    type: 'Payroll & Reimbursement',
    subType: 'Payslip Request',
    date: '12 Oct 2024',
    status: 'Inactive',
    statusLabel: 'Rejected',
    fromDate: '—',
    toDate: '—',
    reason: 'Requires payslip for visa processing.',
  },
  {
    id: 'RQ-007',
    name: 'Bank Account Update',
    description: 'Change of salary bank account',
    employeeId: 'EMP1007',
    employeeName: 'Sweetha',
    department: 'HR & Admin Support',
    email: 'sweetha@example.com',
    type: 'HR & Admin Support',
    subType: 'Bank Account',
    date: '12 Oct 2024',
    status: 'Active',
    statusLabel: 'Approved',
    fromDate: '—',
    toDate: '—',
    reason: 'Updated salary account due to new bank.',
  },
];

const ROWS_PER_PAGE = 10;

interface Props {
  readonly searchTerm: string;
  readonly statusFilter: 'All' | 'Pending' | 'Approved' | 'Rejected';
  readonly typeFilter:
    | 'All'
    | 'Leave & Attendance'
    | 'Payroll & Reimbursement'
    | 'Asset & IT Support'
    | 'Employee Lifecycle'
    | 'HR & Admin Support';
}

const RequestList: React.FC<Props> = ({
  searchTerm,
  statusFilter,
  typeFilter,
}) => {
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState<RequestRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeRow, setActiveRow] = useState<RequestRow | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        // TODO: replace with real API
        const data = REQUEST_DATA;
        setRows(data);
        setTotal(data.length);
      } catch (err: any) {
        setError(err?.message || 'Failed to load requests');
        setRows([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return rows.filter(row => {
      const matchesSearch =
        !q ||
        row.employeeId.toLowerCase().includes(q) ||
        row.employeeName.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === 'All' || row.statusLabel === statusFilter;

      const matchesType =
        typeFilter === 'All' || row.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [rows, searchTerm, statusFilter, typeFilter]);

  const paginatedRows = useMemo(
    () =>
      filteredRows.slice(
        page * ROWS_PER_PAGE,
        page * ROWS_PER_PAGE + ROWS_PER_PAGE,
      ),
    [filteredRows, page],
  );

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const columns: Column<RequestRow>[] = [
    {
      header: 'S.No',
      accessor: 'id',
      render: (_val, _row, index) =>
        String(page * ROWS_PER_PAGE + index + 1).padStart(2, '0'),
    },
    {
      header: 'Employee ID',
      accessor: 'employeeId',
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
    { header: 'Types', accessor: 'type' },
    { header: 'Sub types', accessor: 'subType' },
    { header: 'Date', accessor: 'date' },
    {
      header: 'Status',
      accessor: 'statusLabel',
      render: statusLabel => {
        let colors: { bg: string; text: string; border: string } = {
          bg: '#FEF3C7',
          text: '#92400E',
          border: '#FBBF24',
        };
        if (statusLabel === 'Approved') {
          colors = { bg: '#DCFCE7', text: '#166534', border: '#22C55E' };
        }
        if (statusLabel === 'Rejected') {
          colors = { bg: '#FEE2E2', text: '#B91C1C', border: '#F87171' };
        }
        return (
          <Box
            sx={{
              px: 1.8,
              py: 0.4,
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 500,
              display: 'inline-block',
              backgroundColor: colors.bg,
              color: colors.text,
              border: `1px solid ${colors.border}`,
              textAlign: 'center',
              minWidth: 88,
            }}
          >
            {statusLabel}
          </Box>
        );
      },
    },
    {
      header: 'Action',
      accessor: 'id',
      render: (_val, row) => (
        <Button
          variant="contained"
          size="small"
          onClick={event => {
            event.stopPropagation();
            setActiveRow(row);
          }}
          sx={{
            textTransform: 'none',
            borderRadius: 1.5,
            fontSize: 12,
            px: 2,
            backgroundColor: '#1A165B',
            '&:hover': { backgroundColor: '#130F3B' },
          }}
        >
          View Detail
        </Button>
      ),
    },
  ];

  return (
    <>
      <Box sx={{ flex: 1, overflow: 'auto', padding: 0, margin: 0 }}>
        {loading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <CircularProgress size={18} />{' '}
            <Typography fontSize={13}>Loading requests…</Typography>
          </Box>
        )}
        {error && (
          <Typography color="error" sx={{ mb: 2 }} fontSize={13}>
            {error}
          </Typography>
        )}

        <CommonTable
          columns={columns}
          data={paginatedRows}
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

        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={ROWS_PER_PAGE}
          rowsPerPageOptions={[ROWS_PER_PAGE]}
        />
      </Box>

      <RequestDetailDialog
        open={Boolean(activeRow)}
        onClose={() => setActiveRow(null)}
        record={activeRow}
        onStatusChange={(id, status) => {
          setRows(prev =>
            prev.map(row =>
              row.id === id ? { ...row, statusLabel: status } : row,
            ),
          );
          setActiveRow(prev =>
            prev && prev.id === id ? { ...prev, statusLabel: status } : prev,
          );
        }}
      />
    </>
  );
};

export default RequestList;


