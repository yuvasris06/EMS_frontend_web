import { Avatar, Box, CircularProgress, TablePagination, Typography } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';

import CommonTable, { Column } from '../../Common/Table';
import StatusBadge from '../../Common/StatusBadge';

type AttendanceStatus = 'Active' | 'Inactive';

interface AttendanceRow {
  id: string;
  employeeId: string;
  employeeName: string;
  status: AttendanceStatus;
  date: string;
  shift: string;
  punchIn: string;
  punchOut: string;
  late: string;
  breakDuration: string;
  workingHours: string;
}

const MOCK_ATTENDANCE_DATA: AttendanceRow[] = [
  {
    id: '1',
    employeeId: 'EMP1001',
    employeeName: 'Ajith Kumar',
    status: 'Active',
    date: '03/01/2025',
    shift: 'General shift',
    punchIn: '09:30 AM',
    punchOut: '06:30 PM',
    late: '03 min',
    breakDuration: '01:00 hr',
    workingHours: '08:00 hr',
  },
  {
    id: '2',
    employeeId: 'EMP1002',
    employeeName: 'Arvind Swamy',
    status: 'Active',
    date: '03/01/2025',
    shift: 'First shift',
    punchIn: '09:00 AM',
    punchOut: '07:00 PM',
    late: '05 min',
    breakDuration: '01:00 hr',
    workingHours: '09:00 hr',
  },
  {
    id: '3',
    employeeId: 'EMP1003',
    employeeName: 'Santhosh Kumar',
    status: 'Active',
    date: '03/01/2025',
    shift: 'Second shift',
    punchIn: '10:00 AM',
    punchOut: '07:30 PM',
    late: '15 min',
    breakDuration: '00:45 hr',
    workingHours: '08:15 hr',
  },
  {
    id: '4',
    employeeId: 'EMP1006',
    employeeName: 'Sweetha',
    status: 'Inactive',
    date: '—',
    shift: '—',
    punchIn: '—',
    punchOut: '—',
    late: '—',
    breakDuration: '—',
    workingHours: '—',
  },
  {
    id: '5',
    employeeId: 'EMP1007',
    employeeName: 'Angelina',
    status: 'Active',
    date: '03/01/2025',
    shift: 'General shift',
    punchIn: '09:15 AM',
    punchOut: '06:45 PM',
    late: '10 min',
    breakDuration: '01:15 hr',
    workingHours: '08:15 hr',
  },
  {
    id: '6',
    employeeId: 'EMP1008',
    employeeName: 'Ashadhini',
    status: 'Active',
    date: '03/01/2025',
    shift: 'First shift',
    punchIn: '09:00 AM',
    punchOut: '07:00 PM',
    late: '05 min',
    breakDuration: '01:00 hr',
    workingHours: '09:00 hr',
  },
  {
    id: '7',
    employeeId: 'EMP1009',
    employeeName: 'Gopika',
    status: 'Active',
    date: '03/01/2025',
    shift: 'Second shift',
    punchIn: '10:00 AM',
    punchOut: '07:30 PM',
    late: '05 min',
    breakDuration: '00:45 hr',
    workingHours: '08:15 hr',
  },
  {
    id: '8',
    employeeId: 'EMP1010',
    employeeName: 'Rahul',
    status: 'Active',
    date: '03/01/2025',
    shift: 'General shift',
    punchIn: '09:00 AM',
    punchOut: '06:00 PM',
    late: '00 min',
    breakDuration: '01:00 hr',
    workingHours: '08:00 hr',
  },
  {
    id: '9',
    employeeId: 'EMP1011',
    employeeName: 'Meera',
    status: 'Active',
    date: '03/01/2025',
    shift: 'First shift',
    punchIn: '08:55 AM',
    punchOut: '06:55 PM',
    late: '00 min',
    breakDuration: '01:10 hr',
    workingHours: '08:50 hr',
  },
  {
    id: '10',
    employeeId: 'EMP1012',
    employeeName: 'Vikram',
    status: 'Inactive',
    date: '—',
    shift: '—',
    punchIn: '—',
    punchOut: '—',
    late: '—',
    breakDuration: '—',
    workingHours: '—',
  },
];

const ROWS_PER_PAGE = 10;

interface AttendanceListProps {
  readonly searchTerm: string;
}

const AttendanceList: React.FC<AttendanceListProps> = ({ searchTerm }) => {
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        // TODO: replace with real API call
        const data = MOCK_ATTENDANCE_DATA;
        setRows(data);
        setTotal(data.length);
      } catch (err: any) {
        setError(err?.message || 'Failed to load attendance');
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
    if (!q) return rows;

    return rows.filter(row => {
      const nameMatch = row.employeeName.toLowerCase().includes(q);
      const idMatch = row.employeeId.toLowerCase().includes(q);
      return nameMatch || idMatch;
    });
  }, [rows, searchTerm]);

  const sortedRows = useMemo(() => {
    const base = [...filteredRows];
    base.sort((a, b) =>
      sortDirection === 'asc'
        ? a.employeeName.localeCompare(b.employeeName)
        : b.employeeName.localeCompare(a.employeeName),
    );
    return base;
  }, [filteredRows, sortDirection]);

  const paginatedRows = useMemo(
    () =>
      sortedRows.slice(
        page * ROWS_PER_PAGE,
        page * ROWS_PER_PAGE + ROWS_PER_PAGE,
      ),
    [sortedRows, page],
  );

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const columns: Column<AttendanceRow>[] = [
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
      header:
        sortDirection === 'asc' ? 'Employee name ↑' : 'Employee name ↓',
      accessor: 'employeeName',
      minWidth: 220,
      onHeaderClick: () =>
        setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc')),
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
      header: 'Status',
      accessor: 'status',
      render: status => <StatusBadge status={status} />,
    },
    { header: 'Date', accessor: 'date' },
    { header: 'Shift', accessor: 'shift' },
    { header: 'Punch In', accessor: 'punchIn' },
    { header: 'Punch Out', accessor: 'punchOut' },
    { header: 'Late', accessor: 'late' },
    { header: 'Break', accessor: 'breakDuration' },
    { header: 'Working Hrs', accessor: 'workingHours' },
  ];

  return (
    <Box sx={{ flex: 1, overflow: 'auto', padding: 0, margin: 0 }}>
      {loading && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <CircularProgress size={18} />{' '}
          <Typography fontSize={13}>Loading attendance…</Typography>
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
  );
};

export default AttendanceList;


