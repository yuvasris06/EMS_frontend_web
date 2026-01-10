import DeleteIcon from '@mui/icons-material/Delete';
import {
  Box,
  Link,
  IconButton,
  TablePagination,
  Avatar,
  CircularProgress,
  Typography,
} from '@mui/material';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Swal, { SweetAlertResult } from 'sweetalert2';

import {
  fetchEmployees,
  deleteEmployee,
} from '../../../services/employeeService';
import { useEmployeeFilterStore } from '../../../store/useEmployeeFilterStore';
import { useRoleStore } from '../../../store/useRoleStore';
import { useWorkspaceMasterStore } from '../../../store/useWorkspaceMasterStore';
import BooleanBadge from '../../Common/BooleanBadge';
import StatusBadge from '../../Common/StatusBadge';
import CommonTable, { Column } from '../../Common/Table';

interface Employee {
  id: string;
  recordId?: string;
  displayId?: string;
  name: string;
  profilePic?: string | null;
  department: string;
  email: string;
  phone: string;
  joiningDate: string;
  status: 'Active' | 'Inactive';
  isSuspended: boolean;
  isDeleted?: boolean;
  deptId?: number | null;
  desigId?: number | null;
  roleId?: number | null;
}

const EmployeeList = () => {
  const [page, setPage] = useState(0);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rowsPerPage = 10;
  const lastRequestKeyRef = useRef<string>('');
  // Keep list lightweight; no per-row detail calls
  const {
    departments: fDepartments,
    designations: fDesignations,
    roles: fRoles,
    search: fSearch,
    sort: fSort,
    refreshKey,
  } = useEmployeeFilterStore();
  const workspaceDepartments = useWorkspaceMasterStore(s => s.departments);
  const workspaceDesignations = useWorkspaceMasterStore(s => s.designations);
  const roleStore = useRoleStore();

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleDelete = (id: string) => {
    if (!id) return;
    Swal.fire({
      title: 'Are you sure?',
      text: 'This employee will be soft deleted (not permanently removed).',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      cancelButtonText: 'Cancel',
      customClass: {
        popup: 'custom-swal-popup',
        title: 'custom-swal-title',
        htmlContainer: 'custom-swal-text',
        confirmButton: 'custom-swal-confirm',
        cancelButton: 'custom-swal-cancel',
      },
      buttonsStyling: false,
    }).then(async (result: SweetAlertResult) => {
      if (!result.isConfirmed) return;
      const ok = await deleteEmployee(id);
      if (ok) {
        setEmployees((prev: Employee[]) =>
          prev.filter((emp: Employee) => emp.id !== id)
        );
        Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'Employee soft deleted successfully.',
          timer: 1500,
          showConfirmButton: false,
          customClass: {
            popup: 'custom-swal-popup',
            title: 'custom-swal-title',
            htmlContainer: 'custom-swal-text',
          },
        });
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Delete failed',
          text: 'Could not delete the employee. Please try again.',
          confirmButtonText: 'OK',
          customClass: {
            popup: 'custom-swal-popup',
            title: 'custom-swal-title',
            htmlContainer: 'custom-swal-text',
            confirmButton: 'custom-swal-confirm',
          },
          buttonsStyling: false,
        });
      }
    });
  };

  const activeEmployees = employees.filter(emp => !emp.isDeleted);

  const paginatedData = useMemo(() => activeEmployees, [activeEmployees]);

  useEffect(() => {
    const load = async () => {
      const requestKey = `${page}-${rowsPerPage}-refresh-${refreshKey}`;
      // Guard against duplicate StrictMode/effect re-run with same params
      if (lastRequestKeyRef.current === requestKey) return;
      lastRequestKeyRef.current = requestKey;
      setLoading(true);
      setError(null);
      try {
        // helper to map rows
        const mapRows = (list: any[], baseIndex = 0): Employee[] =>
          (list as any[]).map((e: any, idx: number) => {
            const recordId = e.id || e.employeeId || null;
            const departmentName =
              (e?.department && typeof e.department === 'object'
                ? e.department?.name
                : e?.department) ||
              e?.work?.department ||
              '—';
            const designationName =
              (e?.designation && typeof e.designation === 'object'
                ? e.designation?.name
                : e?.designation) || '—';
            return {
              id:
                recordId ||
                e.employee_code ||
                e.employeeCode ||
                `EMP-${page}-${baseIndex + idx}`,
              recordId: recordId || undefined,
              // Try multiple common keys for employee code/id for robust search/display
              displayId: e.employee_code || e.employeeCode || '—',
              name: e.name || e.fullName || e.personal?.fullName || '—',
              profilePic:
                e.profile_pic || e.profilePic || e.personal?.profilePic || null,
              department: departmentName,
              email:
                e.email ||
                e.workEmail ||
                e.work?.workMail ||
                e.personal?.email ||
                '—',
              phone:
                e.mobile_number ||
                e.phone ||
                e.mobile ||
                e.personal?.mobile ||
                '—',
              joiningDate:
                e.joiningDate || e.work?.joiningDate || e.createdAt || '—',
              status:
                e.is_active === false || e.status === 'Inactive'
                  ? 'Inactive'
                  : 'Active',
              isSuspended: Boolean(e.isSuspended || e.suspended || false),
              deptId: e?.department?.id ?? null,
              desigId: e?.designation?.id ?? null,
              roleId: e?.role?.id ?? e?.work?.role?.id ?? null,
            };
          });
        const data = await fetchEmployees(page + 1, rowsPerPage, {
          departments: fDepartments,
          designations: fDesignations,
          roles: fRoles,
          search: fSearch,
          sort: fSort,
        });
        const list =
          data?.page ||
          data?.employees ||
          data?.data ||
          data?.items ||
          (Array.isArray(data) ? data : []);
        const count =
          data?.totalCount ||
          data?.total ||
          data?.count ||
          (Array.isArray(list) ? list.length : 0);
        const mapped = mapRows(list);
        setEmployees(mapped);
        setTotal(count);
        // No per-row enrichment; backend must include employee_code/employeeCode in list
      } catch (err: any) {
        setError(err?.message || 'Failed to load employees');
        setEmployees([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [page, refreshKey]);

  // Reset to first page when user explicitly triggers fetch (refreshKey changes)
  useEffect(() => {
    setPage(0);
  }, [refreshKey]);

  // Filter chips visibility
  const hasAnyFilter =
    (fDepartments && fDepartments.length > 0) ||
    (fDesignations && fDesignations.length > 0) ||
    (fRoles && fRoles.length > 0);
  // Backend handles filtering; also apply FE fallback to ensure UI shows only selected filters
  const matchesFilters = (row: Employee) => {
    const depOk =
      !fDepartments.length ||
      (row.deptId != null && fDepartments.includes(Number(row.deptId)));
    const desigOk =
      !fDesignations.length ||
      (row.desigId != null && fDesignations.includes(Number(row.desigId)));
    const roleOk =
      !fRoles.length ||
      row.roleId == null || // role not included in list payload; don't block FE filtering
      fRoles.includes(Number(row.roleId));
    return depOk && desigOk && roleOk;
  };
  let filteredRows = hasAnyFilter
    ? paginatedData.filter(matchesFilters)
    : paginatedData;
  // Client-side search across name and email only (employee code excluded)
  if (fSearch && fSearch.trim().length > 0) {
    const q = fSearch.trim().toLowerCase();
    filteredRows = filteredRows.filter(r => {
      const nameMatch = (r.name || '').toLowerCase().includes(q);
      const emailMatch = (r.email || '').toLowerCase().includes(q);
      const codeMatch = (r.displayId || '')
        .toString()
        .toLowerCase()
        .includes(q);
      return nameMatch || emailMatch || codeMatch;
    });
  }
  // Client-side sort by name if requested
  if (fSort && (fSort === 'asc' || fSort === 'desc')) {
    const dir = fSort === 'asc' ? 1 : -1;
    filteredRows = filteredRows
      .slice()
      .sort((a, b) => (a.name || '').localeCompare(b.name || '') * dir);
  }
  const hasClientSideTransforms = hasAnyFilter || !!fSearch || !!fSort;

  const columns: Column<Employee>[] = [
    {
      header: 'S.No',
      accessor: 'id',
      render: (_val, _row, index) =>
        String(page * rowsPerPage + index + 1).padStart(2, '0'),
    },
    { header: 'Employee Code', accessor: 'displayId' },
    {
      header: 'Employee Name',
      accessor: 'name',
      render: (_val, row) => (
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
          {row.recordId ? (
            <Link
              component={RouterLink}
              to={`/employees/create/personal?mode=view&id=${row.recordId}`}
              underline='hover'
              sx={{
                color: '#2c2929ff',
                fontSize: '0.875rem',
                fontWeight: 500,
              }}
            >
              View Profile
            </Link>
          ) : (
            <Typography
              sx={{ color: '#a1a1a1', fontSize: '0.875rem', fontWeight: 500 }}
            >
              View Profile
            </Typography>
          )}
          <IconButton
            size='small'
            color='error'
            disabled={!row.recordId}
            onClick={() => row.recordId && handleDelete(row.recordId)}
          >
            <DeleteIcon fontSize='small' />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box sx={{ flex: 1, overflow: 'auto', padding: 0, margin: 0 }}>
      {loading && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <CircularProgress size={18} />{' '}
          <Typography fontSize={13}>Loading employees…</Typography>
        </Box>
      )}
      {error && (
        <Typography color='error' sx={{ mb: 2 }} fontSize={13}>
          {error}
        </Typography>
      )}
      {/* Selected filter chips and Clear All */}
      {hasAnyFilter && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          {Array.from(
            new Set(
              (workspaceDepartments || [])
                .filter(d => fDepartments.includes(Number(d.id)))
                .map(d => d.name)
            )
          ).map((label, idx) => (
            <Typography
              key={`dep-${idx}`}
              sx={{
                fontSize: 12,
                bgcolor: '#F0F0FF',
                px: 1,
                py: 0.25,
                borderRadius: 1,
              }}
            >
              {label}
            </Typography>
          ))}
          {Array.from(
            new Set(
              (workspaceDesignations || [])
                .filter(d => fDesignations.includes(Number(d.id)))
                .map(d => d.name)
            )
          ).map((label, idx) => (
            <Typography
              key={`desig-${idx}`}
              sx={{
                fontSize: 12,
                bgcolor: '#F0F0FF',
                px: 1,
                py: 0.25,
                borderRadius: 1,
              }}
            >
              {label}
            </Typography>
          ))}
          {Array.from(
            new Set(
              (roleStore.roles || [])
                .filter(r => fRoles.includes(Number(r.id)))
                .map(r => r.name)
            )
          ).map((label, idx) => (
            <Typography
              key={`role-${idx}`}
              sx={{
                fontSize: 12,
                bgcolor: '#F0F0FF',
                px: 1,
                py: 0.25,
                borderRadius: 1,
              }}
            >
              {label}
            </Typography>
          ))}
          <Typography
            sx={{ ml: 1, color: '#d32f2f', fontSize: 12, cursor: 'pointer' }}
            onClick={() => {
              // Clear filters and reset page
              const store = require('../../../store/useEmployeeFilterStore');
              store.useEmployeeFilterStore.getState().reset();
              setPage(0);
              store.useEmployeeFilterStore.getState().triggerFetch();
            }}
          >
            Clear All
          </Typography>
        </Box>
      )}
      <CommonTable
        columns={columns}
        data={filteredRows}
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
        count={total}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[10]}
      />
    </Box>
  );
};

export default EmployeeList;
