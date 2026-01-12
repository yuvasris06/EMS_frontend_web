import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import { IconButton, Typography, CircularProgress, Box } from '@mui/material';
import React, { useMemo, useState, useEffect, useCallback } from 'react';

import { Column } from '../../Common/Table';
import MasterTableCard from '../../Masters/MasterTableCard';
import AddDesignationModal from './AddDesignationModal';
import { apiService } from '../../../services/api';
import { API_ENDPOINTS } from '../../../constants/api';
import { toast } from 'react-toastify';

export interface DesignationRecord {
  id: number;
  designation: string;
  workspaceDesignationId: string;
  createdOn: string;
  updatedOn: string;
  description: string;
}

const DesignationSettings: React.FC = () => {
  const ROWS_PER_PAGE = 10;
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortAsc, setSortAsc] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [designations, setDesignations] = useState<DesignationRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch designations from API
  const fetchDesignations = useCallback(async () => {
    try {
      setLoading(true);
      const workspaceId = localStorage.getItem('workspaceId');
      const response = await apiService.get<{
        designations: Array<{ 
          id: number; 
          name: string; 
          description: string | null;
          workspaceDesignationId: string;
          createdOn: string | null;
          updatedOn: string | null;
        }>;
      }>(API_ENDPOINTS.WORKSPACE.DESIGNATIONS, {
        headers: workspaceId ? { 'x-workspace-id': workspaceId } : undefined,
      });

      if (response.success && response.data) {
        // Transform API response to DesignationRecord format
        const transformed = response.data.designations.map((desig) => ({
          id: desig.id,
          designation: desig.name,
          workspaceDesignationId: desig.workspaceDesignationId,
          createdOn: desig.createdOn 
            ? new Date(desig.createdOn).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
              })
            : 'N/A',
          updatedOn: desig.updatedOn 
            ? new Date(desig.updatedOn).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
              })
            : 'N/A',
          description: desig.description || '',
        }));
        setDesignations(transformed);
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to load designations');
      setDesignations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDesignations();
  }, [fetchDesignations]);

  const filteredDesignations = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    const base = normalized
      ? designations.filter(record =>
          [record.designation, record.description]
            .filter(Boolean)
            .some(value => value.toLowerCase().includes(normalized))
        )
      : designations;

    return [...base].sort((a, b) =>
      sortAsc
        ? a.designation.localeCompare(b.designation)
        : b.designation.localeCompare(a.designation)
    );
  }, [searchTerm, sortAsc, designations]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return filteredDesignations.slice(start, start + ROWS_PER_PAGE);
  }, [filteredDesignations, page]);

  const totalFiltered = filteredDesignations.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / ROWS_PER_PAGE));

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setPage(value);
    // Reset to page 1 if current page exceeds total pages after filtering
    if (value > totalPages) {
      setPage(1);
    }
  };

  // Reset page to 1 when search term changes
  useEffect(() => {
    setPage(1);
  }, [searchTerm]);

  const displayedFrom =
    totalFiltered === 0 ? 0 : (page - 1) * ROWS_PER_PAGE + 1;
  const displayedTo = Math.min(page * ROWS_PER_PAGE, totalFiltered);

  const handleAddDesignation = () => {
    fetchDesignations(); // Refresh list after adding
  };

  const handleDeleteDesignation = async (workspaceDesignationId: string) => {
    if (!window.confirm('Are you sure you want to remove this designation from your workspace?')) {
      return;
    }

    try {
      const response = await apiService.delete(
        API_ENDPOINTS.WORKSPACE.REMOVE_DESIGNATION(workspaceDesignationId)
      );

      if (response.success) {
        toast.success('Designation removed successfully');
        fetchDesignations(); // Refresh list
      } else {
        toast.error(response.message || 'Failed to remove designation');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove designation');
    }
  };

  const columns = useMemo<Column<DesignationRecord>[]>(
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
        header: 'Designation',
        accessor: 'designation',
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
        render: value => (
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
              handleDeleteDesignation(row.workspaceDesignationId);
            }}
          >
            <DeleteOutlineOutlinedIcon fontSize='small' />
          </IconButton>
        ),
      },
    ],
    [page]
  );

  if (loading && designations.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <MasterTableCard<DesignationRecord>
        title='Designation'
        columns={columns}
        data={paginatedData}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder='Search by designation'
        sortAsc={sortAsc}
        onSortToggle={() => setSortAsc(prev => !prev)}
        page={Math.min(page, totalPages)}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        displayedFrom={displayedFrom}
        displayedTo={displayedTo}
        totalCount={totalFiltered}
        addLabel='Add Designation'
        onAddClick={() => setIsAddModalOpen(true)}
      />

      <AddDesignationModal
        open={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleAddDesignation}
      />
    </>
  );
};

export default DesignationSettings;
