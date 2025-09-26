// src/components/Employee/EmployeeList.tsx
import React from 'react';
import CommonTable from '../Common/Table';
import { Employee } from '../../types/employee';
import { Column } from '../Common/Table';
import { Box, Link, IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

const columns: Column<Employee>[] = [
  { header: 'Department', accessor: 'department' },
  { header: 'Email', accessor: 'email' },
  { header: 'Phone No', accessor: 'phone' },
  { header: 'Joining Date', accessor: 'joiningDate' },
  { header: 'Status', accessor: 'status' },
  { header: 'Is Suspended', accessor: 'isSuspended', render: (val) => val ? 'True' : 'False' },
  {
    header: 'Actions',
    accessor: 'id',
    render: (_val, row) => (
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Link href={`/profile/${row.id}`} underline='hover'>View Profile</Link>
        <IconButton size='small' color='error'>
          <DeleteIcon fontSize='small' />
        </IconButton>
      </Box>
    ),
  },
];

const dummyEmployees: Employee[] = [
  { id: 'EMP001', department: 'Marketing', email: 'ajithkumar@gmail.com', phone: '9344076534', joiningDate: '07/01/2024', status: 'Active', isSuspended: false },
  { id: 'EMP002', department: 'UI/UX', email: 'arvind45@gmail.com', phone: '9344076534', joiningDate: '07/01/2024', status: 'Active', isSuspended: false },
  { id: 'EMP003', department: 'UI/UX', email: 'santhosh@gmail.com', phone: '9344076534', joiningDate: '07/01/2024', status: 'Active', isSuspended: false },
  { id: 'EMP004', department: 'Developing', email: 'anoo@gmail.com', phone: '9344076534', joiningDate: '07/01/2024', status: 'Active', isSuspended: false },
  { id: 'EMP005', department: 'Developing', email: 'asha07@gmail.com', phone: '9344076534', joiningDate: '07/01/2024', status: 'Active', isSuspended: false },
  { id: 'EMP006', department: 'UI/UX', email: 'gopika11@gmail.com', phone: '9344076534', joiningDate: '07/01/2024', status: 'Active', isSuspended: false },
  { id: 'EMP106', department: 'Marketing', email: 'sweeth@gmail.com', phone: '9344076534', joiningDate: '07/01/2024', status: 'Inactive', isSuspended: true },
];

const EmployeeList = () => {
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <CommonTable columns={columns} data={dummyEmployees} />
    </Box>
  );
};

export default EmployeeList;
