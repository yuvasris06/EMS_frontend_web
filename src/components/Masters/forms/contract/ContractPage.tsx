import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import { IconButton, Typography } from '@mui/material';
import React, { useMemo, useState } from 'react';
import { Column } from '../../../Common/Table';
import MasterTableCard from '../../MasterTableCard';
import ViewContractPage from './ViewContractpage';
import EditContractPage from './EditContractpage';
import AddContractPage from './AddContractPage';

export interface ContractPageRecord {
  id: string;
  title: string;
  description: string;
  status: 'Active' | 'Inactive';
  documentName?: string;
}

const CONTRACT_DATA: ContractPageRecord[] = [
  {
    id: 'CT-001',
    title: 'Full-time',
    description: 'Standard full-time employment contract.',
    status: 'Active',
  },
  {
    id: 'CT-002',
    title: 'Part-time',
    description: 'Part-time working hours contract.',
    status: 'Active',
  },
  {
    id: 'CT-003',
    title: 'Consultant',
    description: 'Short-term consultant engagement.',
    status: 'Inactive',
  },
  {
    id: 'CT-004',
    title: 'Internship',
    description: 'Fixed duration internship contract.',
    status: 'Active',
  },
  {
    id: 'CT-005',
    title: 'Temporary',
    description: 'Temporary staffing contract for peak seasons.',
    status: 'Inactive',
  },
  {
    id: 'CT-006',
    title: 'Apprentice',
    description: 'Apprentice contract with training period.',
    status: 'Active',
  },
  {
    id: 'CT-007',
    title: 'Probation',
    description: 'Short probationary period contract.',
    status: 'Active',
  },
  {
    id: 'CT-008',
    title: 'Remote',
    description: 'Remote working employment contract.',
    status: 'Active',
  },
  {
    id: 'CT-009',
    title: 'Hourly',
    description: 'Hourly billing based contract.',
    status: 'Inactive',
  },
  {
    id: 'CT-010',
    title: 'Vendor',
    description: 'Vendor service level agreement.',
    status: 'Active',
  },
];

const ROWS_PER_PAGE = 10;

const ContractPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedRecord, setSelectedRecord] =
    useState<ContractPageRecord | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const filteredData = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    const base = normalized
      ? CONTRACT_DATA.filter(record =>
          [record.title, record.description]
            .filter(Boolean)
            .some(value => value.toLowerCase().includes(normalized))
        )
      : CONTRACT_DATA;

    return [...base].sort((a, b) =>
      sortAsc ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title)
    );
  }, [searchTerm, sortAsc]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return filteredData.slice(start, start + ROWS_PER_PAGE);
  }, [filteredData, page]);

  const totalCount = CONTRACT_DATA.length;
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

  const columns = useMemo<Column<ContractPageRecord>[]>(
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
        header: 'Title',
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
              setSelectedRecord(row);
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
              setSelectedRecord(row);
              setIsEditOpen(true);
            }}
          >
            <EditOutlinedIcon fontSize='small' />
          </IconButton>
        ),
      },
      {
        header: 'Delete',
        accessor: 'status',
        minWidth: 80,
        render: (_value, row) => (
          <IconButton
            size='small'
            sx={{ color: '#DC2626' }}
            onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
              event.stopPropagation();
              // eslint-disable-next-line no-console
              console.info('Delete contract', row.id);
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
      <MasterTableCard<ContractPageRecord>
        title='Contract'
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
        addLabel='Add Contract'
        onAddClick={() => setIsAddOpen(true)}
      />

      <AddContractPage open={isAddOpen} onClose={() => setIsAddOpen(false)} />

      <ViewContractPage
        open={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        record={selectedRecord}
      />

      <EditContractPage
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        record={selectedRecord}
      />
    </>
  );
};

export default ContractPage;
