import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { IconButton, Typography } from '@mui/material';
import React, { useMemo, useState } from 'react';

import { Column } from '../../../Common/Table';
import MasterTableCard from '../../MasterTableCard';

import AddDeductionTypePage from './AddDeductionTypePage';
import EditDeductionTypePage from './EditDeductionTypePage';
import ViewDeductionTypePage from './ViewDeductionTypePage';

export interface DeductionTypeRecord {
  id: string;
  name: string;
  description: string;
  status: 'Active' | 'Inactive';
}

const DEDUCTION_TYPE_DATA: DeductionTypeRecord[] = [
  {
    id: 'DT-001',
    name: 'Professional Tax',
    description: 'Mandatory state professional tax deduction.',
    status: 'Active',
  },
  {
    id: 'DT-002',
    name: 'Health Insurance',
    description: 'Employee health insurance premium contribution.',
    status: 'Active',
  },
  {
    id: 'DT-003',
    name: 'Loan EMI',
    description: 'Monthly deduction for employee loans.',
    status: 'Inactive',
  },
  {
    id: 'DT-004',
    name: 'PF Contribution',
    description: 'Provident Fund employee contribution.',
    status: 'Active',
  },
  {
    id: 'DT-005',
    name: 'Professional Development',
    description: 'Training and certification cost sharing.',
    status: 'Active',
  },
  {
    id: 'DT-006',
    name: 'Meal Coupons',
    description: 'Salary sacrifice for meal card benefits.',
    status: 'Active',
  },
  {
    id: 'DT-007',
    name: 'Transport Allowance',
    description: 'Pre-tax travel pass deduction.',
    status: 'Inactive',
  },
  {
    id: 'DT-008',
    name: 'Group Insurance',
    description: 'Group life insurance premium.',
    status: 'Active',
  },
  {
    id: 'DT-009',
    name: 'Gratuity Fund',
    description: 'Monthly contribution to gratuity fund.',
    status: 'Active',
  },
  {
    id: 'DT-010',
    name: 'Welfare Fund',
    description: 'Employee welfare scheme contribution.',
    status: 'Inactive',
  },
];

const ROWS_PER_PAGE = 10;

const DeductionTypePage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeRecord, setActiveRecord] = useState<DeductionTypeRecord | null>(
    null
  );

  const filteredData = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    const base = normalized
      ? DEDUCTION_TYPE_DATA.filter(record =>
          [record.name, record.description]
            .filter(Boolean)
            .some(value => value.toLowerCase().includes(normalized))
        )
      : DEDUCTION_TYPE_DATA;

    return [...base].sort((a, b) =>
      sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
    );
  }, [searchTerm, sortAsc]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return filteredData.slice(start, start + ROWS_PER_PAGE);
  }, [filteredData, page]);

  const totalCount = DEDUCTION_TYPE_DATA.length;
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

  const columns = useMemo<Column<DeductionTypeRecord>[]>(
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
        header: 'Deduction Name',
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
              console.info('Delete deduction type', row.id);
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
      <MasterTableCard<DeductionTypeRecord>
        title='Deduction Type'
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
        addLabel='Add Deduction'
        onAddClick={() => setIsAddOpen(true)}
      />

      <AddDeductionTypePage
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
      />

      <ViewDeductionTypePage
        open={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        record={activeRecord}
      />

      <EditDeductionTypePage
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        record={activeRecord}
      />
    </>
  );
};

export default DeductionTypePage;
