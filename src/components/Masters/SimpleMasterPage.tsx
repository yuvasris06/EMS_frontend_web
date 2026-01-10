import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { IconButton, Typography } from '@mui/material';
import React, { useMemo, useState, useCallback } from 'react';

import { Column } from '../Common/Table';

import MasterTableCard from './MasterTableCard';

export interface SimpleMasterRecord {
  id: string;
  name: string;
  status: 'Active' | 'Inactive';
}

interface SimpleMasterPageProps {
  readonly title: string;
  readonly data: readonly SimpleMasterRecord[];
}

const SimpleMasterPage: React.FC<SimpleMasterPageProps> = React.memo(
  ({ title, data }) => {
    const ROWS_PER_PAGE = 10;
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortAsc, setSortAsc] = useState(true);

    const filteredData = useMemo(() => {
      const normalized = searchTerm.trim().toLowerCase();
      const base = normalized
        ? data.filter(record => record.name.toLowerCase().includes(normalized))
        : data;

      return [...base].sort((a, b) =>
        sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      );
    }, [data, searchTerm, sortAsc]);

    const paginatedData = useMemo(() => {
      const start = (page - 1) * ROWS_PER_PAGE;
      return filteredData.slice(start, start + ROWS_PER_PAGE);
    }, [filteredData, page]);

    const totalCount = data.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / ROWS_PER_PAGE));

    const handlePageChange = useCallback(
      (_event: React.ChangeEvent<unknown>, value: number) => {
        setPage(value);
      },
      []
    );

    const displayedFrom =
      filteredData.length === 0 ? 0 : (page - 1) * ROWS_PER_PAGE + 1;
    const displayedTo = Math.min(page * ROWS_PER_PAGE, filteredData.length);

    const columns = useMemo<Column<SimpleMasterRecord>[]>(
      () => [
        {
          header: 'S.No',
          accessor: 'id',
          minWidth: 80,
          render: (_value, _row, index) => (
            <Typography>
              {String((page - 1) * ROWS_PER_PAGE + index + 1).padStart(2, '0')}
            </Typography>
          ),
        },
        {
          header: `${title} Name`,
          accessor: 'name',
          minWidth: 220,
        },
        {
          header: 'Status',
          accessor: 'status',
          minWidth: 120,
          render: status => (
            <Typography
              sx={{
                fontSize: 12,
                color: status === 'Active' ? '#16A34A' : '#DC2626',
              }}
            >
              {status}
            </Typography>
          ),
        },
        {
          header: 'View',
          accessor: 'id',
          minWidth: 80,
          render: (_value, row) => (
            <IconButton
              size='small'
              sx={{ color: '#4B4B7C' }}
              onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                event.stopPropagation();
                // TODO: Implement view action
              }}
            >
              <VisibilityOutlinedIcon fontSize='small' />
            </IconButton>
          ),
        },
        {
          header: 'Edit',
          accessor: 'name',
          minWidth: 80,
          render: (_value, row) => (
            <IconButton
              size='small'
              sx={{ color: '#4B4B7C' }}
              onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                event.stopPropagation();
                // TODO: Implement edit action
              }}
            >
              <EditOutlinedIcon fontSize='small' />
            </IconButton>
          ),
        },
        {
          header: 'Delete',
          accessor: 'id',
          minWidth: 80,
          render: (_value, row) => (
            <IconButton
              size='small'
              sx={{ color: '#DC2626' }}
              onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                event.stopPropagation();
                // TODO: Implement delete action
              }}
            >
              <DeleteOutlineOutlinedIcon fontSize='small' />
            </IconButton>
          ),
        },
      ],
      [page, title]
    );

    return (
      <MasterTableCard<SimpleMasterRecord>
        title={title}
        columns={columns}
        data={paginatedData}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        sortAsc={sortAsc}
        onSortToggle={() => setSortAsc(prev => !prev)}
        page={Math.min(page, totalPages)}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        displayedFrom={displayedFrom}
        displayedTo={displayedTo}
        totalCount={totalCount}
      />
    );
  }
);

SimpleMasterPage.displayName = 'SimpleMasterPage';

export default SimpleMasterPage;
