import DeleteIcon from '@mui/icons-material/Delete';
import { Box, Link, IconButton, TablePagination } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import React, { useState } from 'react';

import BooleanBadge from '../../Common/BooleanBadge';
import StatusBadge from '../../Common/StatusBadge';
import CommonTable, { Column } from '../../Common/Table';

interface Employee {
  id: string;
  name: string;
  department: string;
  email: string;
  phone: string;
  joiningDate: string;
  status: 'Active' | 'Inactive';
  isSuspended: boolean;
}

// 🔧 Generate 20 dummy employees
const dummyEmployees: Employee[] = Array.from({ length: 20 }, (_, i) => ({
  id: `EMP${1001 + i}`,
  name: `Employee ${i + 1}`,
  department: ['Marketing', 'UI/UX', 'Developing'][i % 3],
  email: `employee${i + 1}@gmail.com`,
  phone: '9344076634',
  joiningDate: '07/10/2024',
  status: i % 7 === 0 ? 'Inactive' : 'Active',
  isSuspended: i % 7 === 0,
}));

const EmployeeList = () => {
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const paginatedData = dummyEmployees.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const columns: Column<Employee>[] = [
    {
      header: 'S.No',
      accessor: 'id',
      render: (_val, _row, index) =>
        String(page * rowsPerPage + index + 1).padStart(2, '0'),
    },
    { header: 'Employee ID', accessor: 'id' },
    { header: 'Employee Name', accessor: 'name' },
    { header: 'Department', accessor: 'department' },
    { header: 'Email', accessor: 'email' },
    { header: 'Phone No', accessor: 'phone' },
    { header: 'Joining Date', accessor: 'joiningDate' },
    {
      header: 'Status',
      accessor: 'status',
      render: val => <StatusBadge status={val} />,
    },
    {
      header: 'Is Suspended',
      accessor: 'isSuspended',
      render: val => <BooleanBadge value={val} />,
    },
    {
      header: '',
      accessor: 'id',
      render: (_val, row) => (
        <Box sx={{ display: 'flex', gap: 5 }}>
          <Link
            component={RouterLink}
            to={`/employees/create?mode=view&id=${row.id}`}
            underline='hover'
            sx={{
              color: '#2c2929ff',
              fontSize: '0.875rem',
              fontWeight: 500,
            }}
          >
            View Profile
          </Link>
          <IconButton size='small' color='error'>
            <DeleteIcon fontSize='small' />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box sx={{ flex: 1, overflow: 'auto', padding: 0, margin: 0 }}>
      <CommonTable
        columns={columns}
        data={paginatedData}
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
        component='div'
        count={dummyEmployees.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[10]}
      />
    </Box>
  );
};

export default EmployeeList;
