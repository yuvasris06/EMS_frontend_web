import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { IconButton, Typography } from '@mui/material';
import React, { useMemo, useState } from 'react';

import { Column } from '../../../Common/Table';
import MasterTableCard from '../../MasterTableCard';

import AddRequestPage from './AddRequestPage';
import EditRequestPage from './EditRequestpage';
import ViewRequestPage from './ViewRequestpage';

export interface RequestRecord {
  id: string;
  name: string;
  description: string;
  status: 'Active' | 'Inactive';
}

const REQUEST_TYPE_DATA: RequestRecord[] = [
  {
    id: 'RQ-001',
    name: 'Leave Request',
    description: 'Request for planned or unplanned leave.',
    status: 'Active',
  },
  {
    id: 'RQ-002',
    name: 'Asset Request',
    description: 'Request for new or replacement assets.',
    status: 'Active',
  },
  {
    id: 'RQ-003',
    name: 'Shift Change',
    description: 'Request to change working shift.',
    status: 'Inactive',
  },
  {
    id: 'RQ-004',
    name: 'Overtime Approval',
    description: 'Request for additional working hours.',
    status: 'Active',
  },
  {
    id: 'RQ-005',
    name: 'Work From Home',
    description: 'Request to work remotely for specific days.',
    status: 'Active',
  },
  {
    id: 'RQ-006',
    name: 'Travel Request',
    description: 'Request for official travel approval.',
    status: 'Inactive',
  },
  {
    id: 'RQ-007',
    name: 'Reimbursement',
    description: 'Request for expense reimbursement.',
    status: 'Active',
  },
  {
    id: 'RQ-008',
    name: 'IT Access',
    description: 'Request for new system or application access.',
    status: 'Active',
  },
  {
    id: 'RQ-009',
    name: 'Role Change',
    description: 'Request for department or role change.',
    status: 'Inactive',
  },
  {
    id: 'RQ-010',
    name: 'ID Card Reissue',
    description: 'Request to reissue employee ID card.',
    status: 'Active',
  },
];

const ROWS_PER_PAGE = 10;

const RequestPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeRecord, setActiveRecord] = useState<RequestRecord | null>(null);

  const filteredData = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    const base = normalized
      ? REQUEST_TYPE_DATA.filter(record =>
          [record.name, record.description]
            .filter(Boolean)
            .some(value => value.toLowerCase().includes(normalized))
        )
      : REQUEST_TYPE_DATA;

    return [...base].sort((a, b) =>
      sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
    );
  }, [searchTerm, sortAsc]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return filteredData.slice(start, start + ROWS_PER_PAGE);
  }, [filteredData, page]);

  const totalCount = REQUEST_TYPE_DATA.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / ROWS_PER_PAGE));

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => {
    setPage(value);
  };

  const displayedFrom =
    filteredData.length === 0 ? 0 : (page - 1) * ROWS_PER_PAGE + 1;
  const displayedTo = Math.min(page * ROWS_PER_PAGE, filteredData.length);

  const columns = useMemo<Column<RequestRecord>[]>(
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
        header: 'Request Name',
        accessor: 'name',
        minWidth: 220,
      },
      {
        header: 'Description',
        accessor: 'description',
        minWidth: 260,
        cellStyle: { whiteSpace: 'normal' },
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
              setActiveRecord(row);
              setIsViewOpen(true);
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
              setActiveRecord(row);
              setIsEditOpen(true);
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
              // eslint-disable-next-line no-console
              console.info('Delete request', row.id);
            }}
          >
            <DeleteOutlineOutlinedIcon fontSize='small' />
          </IconButton>
        ),
      },
    ],
    [page]
  );

  return (
    <>
      <MasterTableCard<RequestRecord>
        title='Request'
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
        addLabel='Add Request'
        onAddClick={() => setIsAddOpen(true)}
      />

      <AddRequestPage open={isAddOpen} onClose={() => setIsAddOpen(false)} />

      <ViewRequestPage
        open={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        record={activeRecord}
      />

      <EditRequestPage
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        record={activeRecord}
      />
    </>
  );
};

export default RequestPage;
