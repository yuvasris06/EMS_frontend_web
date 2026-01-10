import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { IconButton, Typography } from '@mui/material';
import React, { useMemo, useState } from 'react';

import { Column } from '../../../Common/Table';
import MasterTableCard from '../../MasterTableCard';

import AddLeaveManagementPage from './AddLeaveManagementPage';
import EditLeaveManagementPage from './EditLeaveManagementPage';
import ViewLeaveManagementPage from './ViewLeaveManagementPage';

export interface LeaveManagementRecord {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  status: 'Active' | 'Inactive';
}

const LEAVE_MANAGEMENT_DATA: LeaveManagementRecord[] = [
  {
    id: 'LM-001',
    title: 'Carry Forward Policy',
    description: 'Carry forward unused leaves to next year.',
    date: '2024-01-01',
    location: 'Head Office',
    status: 'Active',
  },
  {
    id: 'LM-002',
    title: 'Encashment Policy',
    description: 'Allow encashment of unused leave days.',
    date: '2023-04-01',
    location: 'All Locations',
    status: 'Inactive',
  },
  {
    id: 'LM-003',
    title: 'Annual Reset Policy',
    description: 'Automatic reset of annual leave balances.',
    date: '2023-12-31',
    location: 'Global',
    status: 'Active',
  },
  {
    id: 'LM-004',
    title: 'Quarterly Review',
    description: 'Quarterly review of leave utilisation.',
    date: '2024-03-31',
    location: 'Corporate',
    status: 'Active',
  },
  {
    id: 'LM-005',
    title: 'Unpaid Leave Rules',
    description: 'Guidelines for applying unpaid leaves.',
    date: '2022-09-01',
    location: 'All Locations',
    status: 'Inactive',
  },
  {
    id: 'LM-006',
    title: 'Holiday Calendar',
    description: 'Annual holiday calendar management.',
    date: '2024-01-10',
    location: 'Global',
    status: 'Active',
  },
  {
    id: 'LM-007',
    title: 'Weekend Work Policy',
    description: 'Rules for weekend work and compensatory off.',
    date: '2023-06-15',
    location: 'Head Office',
    status: 'Active',
  },
  {
    id: 'LM-008',
    title: 'Long Leave Approval',
    description: 'Workflow for long-duration leave approvals.',
    date: '2023-11-05',
    location: 'All Locations',
    status: 'Inactive',
  },
  {
    id: 'LM-009',
    title: 'Short Leave Policy',
    description: 'Policy for hourly or short leaves.',
    date: '2024-02-20',
    location: 'Branches',
    status: 'Active',
  },
  {
    id: 'LM-010',
    title: 'Emergency Leave Handling',
    description: 'Process for emergency leave scenarios.',
    date: '2023-08-08',
    location: 'Global',
    status: 'Active',
  },
];

const ROWS_PER_PAGE = 10;

const LeaveManagementPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeRecord, setActiveRecord] =
    useState<LeaveManagementRecord | null>(null);

  const filteredData = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    const base = normalized
      ? LEAVE_MANAGEMENT_DATA.filter(record =>
          [record.title, record.description, record.location]
            .filter(Boolean)
            .some(value => value.toLowerCase().includes(normalized))
        )
      : LEAVE_MANAGEMENT_DATA;

    return [...base].sort((a, b) =>
      sortAsc ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title)
    );
  }, [searchTerm, sortAsc]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return filteredData.slice(start, start + ROWS_PER_PAGE);
  }, [filteredData, page]);

  const totalCount = LEAVE_MANAGEMENT_DATA.length;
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

  const columns = useMemo<Column<LeaveManagementRecord>[]>(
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
        header: 'Leave Name',
        accessor: 'title',
        minWidth: 200,
      },
      {
        header: 'Description',
        accessor: 'description',
        minWidth: 260,
        cellStyle: { whiteSpace: 'normal' },
      },
      {
        header: 'Date',
        accessor: 'date',
        minWidth: 140,
      },
      {
        header: 'Location',
        accessor: 'location',
        minWidth: 160,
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
        accessor: 'title',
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
              console.info('Delete leave management', row.id);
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
      <MasterTableCard<LeaveManagementRecord>
        title='Leave Management'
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
        addLabel='Add Holiday'
        onAddClick={() => setIsAddOpen(true)}
      />

      <AddLeaveManagementPage
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
      />

      <ViewLeaveManagementPage
        open={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        record={activeRecord}
      />

      <EditLeaveManagementPage
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        record={activeRecord}
      />
    </>
  );
};

export default LeaveManagementPage;
