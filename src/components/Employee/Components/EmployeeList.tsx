import DeleteIcon from '@mui/icons-material/Delete';
import {
  Box,
  Link,
  IconButton,
  TablePagination,
  CircularProgress,
  Typography,
  Button,
  Avatar,
} from '@mui/material';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Swal, { SweetAlertResult } from 'sweetalert2';

import {
  fetchEmployees,
  deleteEmployee,
} from '../../../services/employeeService';
import { useEmployeeFilterStore } from '../../../store/useEmployeeFilterStore';
import { useRoleStore } from '../../../store/useRoleStore';
import { useWorkspaceMasterStore } from '../../../store/useWorkspaceMasterStore';
import {
  EMPLOYEE_PAGINATION,
  EMPTY_VALUE_PLACEHOLDER,
} from '../../../utils/employeeConstants';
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
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const rowsPerPage = EMPLOYEE_PAGINATION.DEFAULT_ROWS_PER_PAGE;
  const lastRequestKeyRef = useRef<string>('');
  const isLoadingRef = useRef(false);
  // Keep list lightweight; no per-row detail calls
  const {
    departments: fDepartments,
    designations: fDesignations,
    roles: fRoles,
    search: fSearch,
    sort: fSort,
    refreshKey,
    reset,
    triggerFetch,
  } = useEmployeeFilterStore();

  // Memoize filter arrays to prevent unnecessary re-renders
  const filterKey = useMemo(
    () =>
      `${JSON.stringify(fDepartments)}-${JSON.stringify(fDesignations)}-${JSON.stringify(fRoles)}`,
    [fDepartments, fDesignations, fRoles]
  );
  const workspaceDepartments = useWorkspaceMasterStore(s => s.departments);
  const workspaceDesignations = useWorkspaceMasterStore(s => s.designations);
  const roleStore = useRoleStore();

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleDelete = useCallback(async (id: string) => {
    if (!id || deletingId) return;

    const result = await Swal.fire({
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
    });

    if (!result.isConfirmed) return;

    setDeletingId(id);
    try {
      const ok = await deleteEmployee(id);
      if (ok) {
        setEmployees(prev => prev.filter(emp => emp.id !== id));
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
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text:
          err instanceof Error ? err.message : 'An unexpected error occurred',
        confirmButtonText: 'OK',
      });
    } finally {
      setDeletingId(null);
    }
  }, []);

  const activeEmployees = employees.filter(emp => !emp.isDeleted);

  const paginatedData = useMemo(() => activeEmployees, [activeEmployees]);

  useEffect(() => {
    let cancelled = false;
    const abortController = new AbortController();
    const currentRequestKey = `${page}-${rowsPerPage}-refresh-${refreshKey}`;

    const load = async () => {
      // Skip if already loading the same request (prevents duplicate calls)
      if (
        isLoadingRef.current &&
        lastRequestKeyRef.current === currentRequestKey
      ) {
        return;
      }

      // Mark as loading and store the request key
      lastRequestKeyRef.current = currentRequestKey;
      isLoadingRef.current = true;
      setLoading(true);
      setError(null);
      try {
        // helper to map rows
        const mapRows = (list: unknown[], baseIndex = 0): Employee[] =>
          list.map((e: any, idx: number) => {
            const recordId = e.id || e.employeeId || null;
            const departmentName =
              (e?.department && typeof e.department === 'object'
                ? e.department?.name
                : e?.department) ||
              e?.work?.department ||
              EMPTY_VALUE_PLACEHOLDER;
            const designationName =
              (e?.designation && typeof e.designation === 'object'
                ? e.designation?.name
                : e?.designation) || EMPTY_VALUE_PLACEHOLDER;
            // Ensure unique ID by combining identifier with index to prevent duplicate keys
            // This handles cases where multiple employees might have the same employee_code
            // Use a combination that guarantees uniqueness: baseId + page + baseIndex + idx
            const baseId =
              recordId || e.employee_code || e.employeeCode || `EMP`;
            const uniqueId = `${baseId}-${page}-${baseIndex}-${idx}`;

            return {
              id: uniqueId,
              recordId: recordId || undefined,
              displayId:
                e.employee_code || e.employeeCode || EMPTY_VALUE_PLACEHOLDER,
              name:
                e.name ||
                e.fullName ||
                e.personal?.fullName ||
                EMPTY_VALUE_PLACEHOLDER,
              profilePic:
                e.profile_pic ||
                e.profilePic ||
                e.personal?.profilePic ||
                e.personal?.profile_pic ||
                e.avatar ||
                null,
              department: departmentName,
              email:
                e.email ||
                e.workEmail ||
                e.work?.workMail ||
                e.personal?.email ||
                EMPTY_VALUE_PLACEHOLDER,
              phone:
                e.mobile_number ||
                e.phone ||
                e.mobile ||
                e.personal?.mobile ||
                EMPTY_VALUE_PLACEHOLDER,
              joiningDate:
                e.joiningDate ||
                e.work?.joiningDate ||
                e.createdAt ||
                EMPTY_VALUE_PLACEHOLDER,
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
        const data = await fetchEmployees(
          page + 1,
          rowsPerPage,
          {
            departments: fDepartments,
            designations: fDesignations,
            roles: fRoles,
            search: fSearch,
            sort: fSort,
          },
          abortController.signal
        );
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
        if (!cancelled) {
          setEmployees(mapped);
          setTotal(count);
        }
      } catch (err: any) {
        if (
          cancelled ||
          err?.name === 'AbortError' ||
          err?.code === 'ERR_CANCELED'
        ) {
          return; // Request was cancelled, don't update state
        }
        const errorMessage =
          err instanceof Error
            ? err.message
            : err?.response?.data?.message
              ? err.response.data.message
              : 'Failed to load employees. Please try again.';
        setError(errorMessage);
        setEmployees([]);
        setTotal(0);
      } finally {
        if (!cancelled) {
          isLoadingRef.current = false;
          setLoading(false);
        }
      }
    };
    load();
    return () => {
      // Cancel request if dependencies changed (different request key)
      // For StrictMode re-runs with same key, the new effect will see isLoadingRef and skip
      if (lastRequestKeyRef.current !== currentRequestKey) {
        cancelled = true;
        abortController.abort();
        isLoadingRef.current = false;
      }
    };
  }, [page, rowsPerPage, refreshKey, filterKey, fSearch, fSort]);

  // Reset to first page when user explicitly triggers fetch (refreshKey changes)
  useEffect(() => {
    setPage(0);
  }, [refreshKey]);

  // Filter chips visibility
  const hasAnyFilter = useMemo(
    () =>
      (fDepartments && fDepartments.length > 0) ||
      (fDesignations && fDesignations.length > 0) ||
      (fRoles && fRoles.length > 0),
    [fDepartments, fDesignations, fRoles]
  );

  // Memoized filter function
  const matchesFilters = useCallback(
    (row: Employee) => {
      const depOk =
        !fDepartments.length ||
        (row.deptId != null && fDepartments.includes(Number(row.deptId)));
      const desigOk =
        !fDesignations.length ||
        (row.desigId != null && fDesignations.includes(Number(row.desigId)));
      const roleOk =
        !fRoles.length ||
        (row.roleId != null && fRoles.includes(Number(row.roleId)));
      return depOk && desigOk && roleOk;
    },
    [fDepartments, fDesignations, fRoles]
  );

  // Optimized filtering, searching, and sorting with useMemo
  const filteredRows = useMemo(() => {
    let result = paginatedData;

    // Apply filters
    if (hasAnyFilter) {
      result = result.filter(matchesFilters);
    }

    // Apply search
    if (fSearch?.trim()) {
      const q = fSearch.trim().toLowerCase();
      result = result.filter(r => {
        const name = (r.name ?? '').toLowerCase();
        const email = (r.email ?? '').toLowerCase();
        const code = (r.displayId ?? '').toString().toLowerCase();
        return name.includes(q) || email.includes(q) || code.includes(q);
      });
    }

    // Apply sort
    if (fSort === 'asc' || fSort === 'desc') {
      const dir = fSort === 'asc' ? 1 : -1;
      result = [...result].sort(
        (a, b) => (a.name ?? '').localeCompare(b.name ?? '') * dir
      );
    }

    return result;
  }, [paginatedData, hasAnyFilter, matchesFilters, fSearch, fSort]);

  const hasClientSideTransforms = hasAnyFilter || !!fSearch || !!fSort;

  const columns: Column<Employee>[] = [
    {
      header: 'S.No',
      accessor: 'id',
      render: (_val: any, _row: Employee, index: number) =>
        String(page * rowsPerPage + index + 1).padStart(2, '0'),
    },
    { header: 'Employee Code', accessor: 'displayId' },
    {
      header: 'Employee Name',
      accessor: 'name',
      render: (_val: any, row: Employee) => (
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
      render: (val: any) => <StatusBadge status={val} />,
    },
    {
      header: 'Is Suspended',
      accessor: 'isSuspended',
      render: (val: any) => <BooleanBadge value={val} />,
    },
    {
      header: '',
      accessor: 'id',
      render: (_val: any, row: Employee) => (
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
            disabled={!row.recordId || deletingId === row.recordId}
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
        <Box
          sx={{
            mb: 2,
            p: 2,
            bgcolor: '#ffebee',
            borderRadius: 1,
            border: '1px solid #ef5350',
          }}
        >
          <Typography
            color='error'
            sx={{ fontSize: 14, fontWeight: 500, mb: 0.5 }}
          >
            ⚠️ Error Loading Employees
          </Typography>
          <Typography color='error' sx={{ fontSize: 13 }}>
            {error}
          </Typography>
          <Button
            variant='outlined'
            size='small'
            onClick={() => {
              lastRequestKeyRef.current = '';
              isLoadingRef.current = false;
              setError(null);
              setLoading(true);
              // Trigger re-fetch by updating refreshKey
              triggerFetch();
            }}
            sx={{ mt: 1, textTransform: 'none' }}
          >
            Retry
          </Button>
        </Box>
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
              reset();
              setPage(0);
              triggerFetch();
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
