import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import { IconButton, Typography, CircularProgress, Box } from '@mui/material';
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Column } from '../../Common/Table';
import MasterTableCard from '../../Masters/MasterTableCard';
import AddDepartmentModal from './AddDepartmentModal';
import { apiService } from '../../../services/api';
import { API_ENDPOINTS } from '../../../constants/api';
import { toast } from 'react-toastify';

export interface DepartmentRecord {
  id: number;
  department: string;
  workspaceDepartmentId: string;
  createdOn: string;
  updatedOn: string;
  description: string;
}

const DepartmentSettings: React.FC = () => {
  const ROWS_PER_PAGE = 10;
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortAsc, setSortAsc] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [departments, setDepartments] = useState<DepartmentRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch departments from API
  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true);
      const workspaceId = localStorage.getItem('workspaceId');
      const response = await apiService.get<{
        departments: Array<{ 
          id: number; 
          name: string; 
          description: string | null;
          workspaceDepartmentId: string;
          createdOn: string | null;
          updatedOn: string | null;
        }>;
      }>(API_ENDPOINTS.WORKSPACE.DEPARTMENTS, {
        headers: workspaceId ? { 'x-workspace-id': workspaceId } : undefined,
      });

      if (response.success && response.data) {
        // Transform API response to DepartmentRecord format
        const transformed = response.data.departments.map((dept) => ({
          id: dept.id,
          department: dept.name,
          workspaceDepartmentId: dept.workspaceDepartmentId,
          createdOn: dept.createdOn 
            ? new Date(dept.createdOn).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
              })
            : 'N/A',
          updatedOn: dept.updatedOn 
            ? new Date(dept.updatedOn).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
              })
            : 'N/A',
          description: dept.description || '',
        }));
        setDepartments(transformed);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to load departments');
      setDepartments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const filteredDepartments = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    const base = normalized
      ? departments.filter((record) =>
          [record.department, record.description]
            .filter(Boolean)
            .some((value) => value.toLowerCase().includes(normalized))
        )
      : departments;

    return [...base].sort((a, b) =>
      sortAsc
        ? a.department.localeCompare(b.department)
        : b.department.localeCompare(a.department)
    );
  }, [searchTerm, sortAsc, departments]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return filteredDepartments.slice(start, start + ROWS_PER_PAGE);
  }, [filteredDepartments, page]);

  const totalFiltered = filteredDepartments.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / ROWS_PER_PAGE));

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setPage(value);
    if (value > totalPages) {
      setPage(1);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [searchTerm]);

  const displayedFrom =
    totalFiltered === 0 ? 0 : (page - 1) * ROWS_PER_PAGE + 1;
  const displayedTo = Math.min(page * ROWS_PER_PAGE, totalFiltered);

  const handleAddDepartment = () => {
    fetchDepartments(); // Refresh list after adding
  };

  const handleDeleteDepartment = async (workspaceDepartmentId: string) => {
    if (!window.confirm('Are you sure you want to remove this department from your workspace?')) {
      return;
    }

    try {
      const response = await apiService.delete(
        API_ENDPOINTS.WORKSPACE.REMOVE_DEPARTMENT(workspaceDepartmentId)
      );

      if (response.success) {
        toast.success('Department removed successfully');
        fetchDepartments(); // Refresh list
      } else {
        toast.error(response.message || 'Failed to remove department');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove department');
    }
  };

  const columns = useMemo<Column<DepartmentRecord>[]>(
    () => [
      {
        header: 'S.No',
        accessor: 'id',
        minWidth: 80,
        render: (_value, _row, index) => (
          <Typography fontWeight={400}>
            {String((page - 1) * ROWS_PER_PAGE + index + 1).padStart(2, '0')}
          </Typography>
        ),
      },
      {
        header: 'Department',
        accessor: 'department',
        minWidth: 200,
        cellStyle: { fontWeight: 400, color: '#25224A' },
      },
      {
        header: 'Created on',
        accessor: 'createdOn',
        minWidth: 180,
      },
      {
        header: 'Updated on',
        accessor: 'updatedOn',
        minWidth: 180,
      },
      {
        header: 'Description',
        accessor: 'description',
        minWidth: 300,
        render: (value) => (
          <Typography
            sx={{
              fontSize: 13,
              color: '#3D3A66',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: 300,
            }}
          >
            {value}
          </Typography>
        ),
      },
      {
        header: 'Action',
        accessor: 'id',
        minWidth: 100,
        render: (_value, row) => (
          <IconButton
            size='small'
            sx={{ color: '#DC2626' }}
            onClick={(event) => {
              event.stopPropagation();
              handleDeleteDepartment(row.workspaceDepartmentId);
            }}
          >
            <DeleteOutlineOutlinedIcon fontSize='small' />
          </IconButton>
        ),
      },
    ],
    [page]
  );

  if (loading && departments.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <MasterTableCard<DepartmentRecord>
        title='Department'
        columns={columns}
        data={paginatedData}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder='Search by department'
        sortAsc={sortAsc}
        onSortToggle={() => setSortAsc((prev) => !prev)}
        page={Math.min(page, totalPages)}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        displayedFrom={displayedFrom}
        displayedTo={displayedTo}
        totalCount={totalFiltered}
        addLabel='Add Department'
        onAddClick={() => setIsAddModalOpen(true)}
      />

      <AddDepartmentModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAddDepartment}
      />
    </>
  );
};

export default DepartmentSettings;
