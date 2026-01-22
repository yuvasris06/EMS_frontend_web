import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import { IconButton, Typography, CircularProgress, Box } from '@mui/material';
import React, { useMemo, useState, useCallback } from 'react';
import { Column } from '../../Common/Table';
import MasterTableCard from '../../Masters/MasterTableCard';
import { usePagination } from '../../../hooks/usePagination';
import { useSearch } from '../../../hooks/useSearch';
import { formatTableDate } from '../../../utils/dateFormatter';
import { ConfirmationDialog } from '../../Common/ConfirmationDialog';

export interface MasterRecord {
  id: number;
  name: string;
  workspaceId: string;
  createdOn: string;
  updatedOn: string;
  description: string;
}

export interface MasterSettingsProps<T extends MasterRecord> {
  title: string;
  records: T[];
  loading: boolean;
  onAdd: () => void;
  onDelete: (workspaceId: string) => Promise<void>;
  searchPlaceholder?: string;
  addLabel?: string;
  nameField?: keyof T;
  descriptionField?: keyof T;
  transformRecord?: (record: any) => T;
}

const ROWS_PER_PAGE = 10;

/**
 * Generic Master Settings Component
 * Handles Department, Designation, and other master data types
 */
export function MasterSettings<T extends MasterRecord>({
  title,
  records,
  loading,
  onAdd,
  onDelete,
  searchPlaceholder = `Search by ${title.toLowerCase()}`,
  addLabel,
  nameField = 'name' as keyof T,
  descriptionField = 'description' as keyof T,
}: MasterSettingsProps<T>) {
  const [sortAsc, setSortAsc] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    open: boolean;
    workspaceId: string;
    name: string;
  }>({ open: false, workspaceId: '', name: '' });
  const [deleting, setDeleting] = useState(false);

  // Search functionality with debouncing
  const { searchTerm, setSearchTerm, filteredData, resetSearch } = useSearch<T>({
    data: records,
    searchFields: [nameField, descriptionField],
    debounceMs: 300,
  });

  // Sort filtered data
  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      const aValue = String(a[nameField] || '');
      const bValue = String(b[nameField] || '');
      return sortAsc
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    });
  }, [filteredData, sortAsc, nameField]);

  // Pagination
  const {
    page,
    totalPages,
    handlePageChange,
    displayedFrom,
    displayedTo,
    resetPage,
  } = usePagination({
    rowsPerPage: ROWS_PER_PAGE,
    totalItems: sortedData.length,
  });

  // Reset page when search changes
  React.useEffect(() => {
    resetPage();
  }, [searchTerm, resetPage]);

  // Paginated data
  const paginatedData = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return sortedData.slice(start, start + ROWS_PER_PAGE);
  }, [sortedData, page]);

  const handleDeleteClick = useCallback((workspaceId: string, name: string) => {
    setDeleteConfirm({ open: true, workspaceId, name });
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteConfirm.workspaceId) return;

    try {
      setDeleting(true);
      await onDelete(deleteConfirm.workspaceId);
      setDeleteConfirm({ open: false, workspaceId: '', name: '' });
    } catch (error) {
      // Error handling is done in onDelete
    } finally {
      setDeleting(false);
    }
  }, [deleteConfirm.workspaceId, onDelete]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteConfirm({ open: false, workspaceId: '', name: '' });
  }, []);

  const columns = useMemo<Column<T>[]>(
    () => [
      {
        header: 'S.No',
        accessor: 'id' as keyof T,
        minWidth: 80,
        render: (_value, _row, index) => (
          <Typography fontWeight={400}>
            {String((page - 1) * ROWS_PER_PAGE + index + 1).padStart(2, '0')}
          </Typography>
        ),
      },
      {
        header: title,
        accessor: nameField,
        minWidth: 200,
        cellStyle: { fontWeight: 400, color: '#25224A' },
      },
      {
        header: 'Created on',
        accessor: 'createdOn' as keyof T,
        minWidth: 180,
        render: (value) => formatTableDate(value as string),
      },
      {
        header: 'Updated on',
        accessor: 'updatedOn' as keyof T,
        minWidth: 180,
        render: (value) => formatTableDate(value as string),
      },
      {
        header: 'Description',
        accessor: descriptionField,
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
            {value || ''}
          </Typography>
        ),
      },
      {
        header: 'Action',
        accessor: 'id' as keyof T,
        minWidth: 100,
        render: (_value, row) => (
          <IconButton
            size='small'
            sx={{ color: '#DC2626' }}
            onClick={(event) => {
              event.stopPropagation();
              handleDeleteClick(
                row.workspaceId,
                String(row[nameField] || '')
              );
            }}
            disabled={deleting}
          >
            <DeleteOutlineOutlinedIcon fontSize='small' />
          </IconButton>
        ),
      },
    ],
    [title, nameField, descriptionField, page, handleDeleteClick, deleting]
  );

  if (loading && records.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <MasterTableCard<T>
        title={title}
        columns={columns}
        data={paginatedData}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={searchPlaceholder}
        sortAsc={sortAsc}
        onSortToggle={() => setSortAsc((prev) => !prev)}
        page={page}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        displayedFrom={displayedFrom}
        displayedTo={displayedTo}
        totalCount={sortedData.length}
        addLabel={addLabel || `Add ${title}`}
        onAddClick={onAdd}
      />

      <ConfirmationDialog
        open={deleteConfirm.open}
        title={`Remove ${title}`}
        message={`Are you sure you want to remove "${deleteConfirm.name}" from your workspace?`}
        confirmText='Remove'
        cancelText='Cancel'
        variant='danger'
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </>
  );
}
