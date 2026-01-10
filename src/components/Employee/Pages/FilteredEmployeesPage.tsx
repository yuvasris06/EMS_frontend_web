import { Box, Button, Chip, Typography, Avatar } from '@mui/material';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { fetchEmployees } from '../../../services/employeeService';
import { useEmployeeFilterStore } from '../../../store/useEmployeeFilterStore';
import { useRoleStore } from '../../../store/useRoleStore';
import { useWorkspaceMasterStore } from '../../../store/useWorkspaceMasterStore';
import CommonTable, { Column } from '../../Common/Table';

type Row = {
  id: string;
  name: string;
  profilePic?: string | null;
  department: string;
  email: string;
  phone: string;
  joiningDate: string;
};

const FilteredEmployeesPage: React.FC = () => {
  const navigate = useNavigate();
  const { departments, designations, roles, reset, search, sort } =
    useEmployeeFilterStore();
  const workspaceDepartments = useWorkspaceMasterStore(s => s.departments);
  const workspaceDesignations = useWorkspaceMasterStore(s => s.designations);
  const roleStore = useRoleStore();

  const [rows, setRows] = useState<Row[]>([]);
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;
  const lastKeyRef = useRef<string>('');

  const activeChips = useMemo(() => {
    const depNames = departments.map(
      id =>
        workspaceDepartments.find(d => Number(d.id) === Number(id))?.name ||
        String(id)
    );
    const desigNames = designations.map(
      id =>
        workspaceDesignations.find(d => Number(d.id) === Number(id))?.name ||
        String(id)
    );
    const roleNames = roles.map(
      id =>
        roleStore.roles.find(r => Number(r.id) === Number(id))?.name ||
        String(id)
    );
    return [
      ...depNames.map(n => ({ label: n, type: 'department' })),
      ...desigNames.map(n => ({ label: n, type: 'designation' })),
      ...roleNames.map(n => ({ label: n, type: 'role' })),
    ];
  }, [
    departments,
    designations,
    roles,
    workspaceDepartments,
    workspaceDesignations,
    roleStore.roles,
  ]);

  useEffect(() => {
    const key = `${page}-${rowsPerPage}-${departments.join(',')}-${designations.join(',')}-${roles.join(',')}-${search}-${sort}`;
    if (lastKeyRef.current === key) return;
    lastKeyRef.current = key;
    (async () => {
      const data = await fetchEmployees(page + 1, rowsPerPage, {
        departments,
        designations,
        roles,
        search,
        sort,
      });
      const list = Array.isArray(data?.page) ? data.page : [];
      interface EmployeeData {
        id?: string;
        employeeId?: string;
        employeeCode?: string;
        name?: string;
        fullName?: string;
        profile_pic?: string | null;
        profilePic?: string | null;
        department?: string | { name?: string };
        email?: string;
        workEmail?: string;
        mobile_number?: string;
        phone?: string;
        mobile?: string;
        joiningDate?: string;
        createdAt?: string;
        work?: {
          workMail?: string;
          joiningDate?: string;
        };
        personal?: {
          email?: string;
          mobile?: string;
          fullName?: string;
          profilePic?: string | null;
        };
      }
      const mapped: Row[] = list.map((e: EmployeeData, idx: number) => {
        const departmentName =
          (e?.department && typeof e.department === 'object'
            ? e.department?.name
            : typeof e?.department === 'string'
              ? e.department
              : undefined) || '—';
        const email =
          e.email ||
          e.workEmail ||
          e.work?.workMail ||
          e.personal?.email ||
          '—';
        const phone =
          e.mobile_number || e.phone || e.mobile || e.personal?.mobile || '—';
        const joiningDate =
          e.joiningDate || e.work?.joiningDate || e.createdAt || '—';
        return {
          id: e.id || e.employeeId || e.employeeCode || `R-${idx}`,
          name: e.name || e.fullName || e.personal?.fullName || '—',
          profilePic:
            e.profile_pic || e.profilePic || e.personal?.profilePic || null,
          department: departmentName,
          email: String(email),
          phone: String(phone),
          joiningDate: String(joiningDate),
        };
      });
      setRows(mapped);
    })();
  }, [page, rowsPerPage, departments, designations, roles, search, sort]);

  const columns: Column<Row>[] = [
    {
      header: 'S.No',
      accessor: 'id',
      render: (_val: any, _row: Row, index: number) =>
        String(page * rowsPerPage + index + 1).padStart(2, '0'),
    },
    { header: 'Employee ID', accessor: 'id' },
    {
      header: 'Employee name',
      accessor: 'name',
      render: (_val: any, row: Row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar
            src={row.profilePic || undefined}
            sx={{
              width: 36,
              height: 36,
              fontSize: 14,
              bgcolor: '#E5E7EB',
              color: '#111827',
              fontWeight: 600,
            }}
          >
            {(row.name || 'E').charAt(0).toUpperCase()}
          </Avatar>
          <Typography sx={{ fontSize: 13, color: '#111827', fontWeight: 500 }}>
            {row.name}
          </Typography>
        </Box>
      ),
    },
    { header: 'Department', accessor: 'department' },
    { header: 'Email', accessor: 'email' },
    { header: 'Phone no', accessor: 'phone' },
    { header: 'Joining date', accessor: 'joiningDate' },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Selected filters */}
      <Box
        sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}
      >
        {activeChips.map((c, idx) => (
          <Chip key={`${c.type}-${idx}`} label={c.label} size='small' />
        ))}
        <Button
          variant='outlined'
          color='error'
          onClick={() => {
            reset();
            navigate('/employees');
          }}
          sx={{ textTransform: 'none', ml: 1 }}
        >
          Clear All
        </Button>
      </Box>

      {/* Table */}
      <CommonTable
        columns={columns}
        data={rows}
        headerStyle={{
          backgroundColor: '#E6E3F5',
          fontWeight: 'bold',
          fontSize: 14,
        }}
        rowStyle={{ borderBottom: '1px solid #eee', fontSize: 13 }}
      />
    </Box>
  );
};

export default FilteredEmployeesPage;
