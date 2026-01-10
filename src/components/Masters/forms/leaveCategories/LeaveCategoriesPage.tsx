import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { IconButton, Typography } from '@mui/material';
import React, { useMemo, useState } from 'react';

import { Column } from '../../../Common/Table';
import MasterTableCard from '../../MasterTableCard';

import AddLeaveCategoryPage from './AddLeaveCategoryPage';
import EditLeaveCategoriesPage from './EditleaveCategoriespage';
import ViewLeaveCategoriesPage from './viewleaveCategoriespage';

interface LeaveCategoryRecord {
  id: string;
  title: string;
  description: string;
  days: number;
  status: 'Active' | 'Inactive';
}

const LEAVE_CATEGORY_DATA: LeaveCategoryRecord[] = [
  {
    id: 'LC-001',
    title: 'Casual Leave',
    description: 'General purpose leave for personal reasons.',
    days: 12,
    status: 'Active',
  },
  {
    id: 'LC-002',
    title: 'Sick Leave',
    description: 'Leave for sickness or medical emergencies.',
    days: 10,
    status: 'Active',
  },
  {
    id: 'LC-003',
    title: 'Loss of Pay',
    description: 'Unpaid leave beyond entitled quota.',
    days: 0,
    status: 'Inactive',
  },
  {
    id: 'LC-004',
    title: 'Maternity Leave',
    description: 'Leave for maternity purposes as per policy.',
    days: 90,
    status: 'Active',
  },
  {
    id: 'LC-005',
    title: 'Paternity Leave',
    description: 'Leave for new fathers.',
    days: 10,
    status: 'Active',
  },
  {
    id: 'LC-006',
    title: 'Comp Off',
    description: 'Compensatory off for extra working days.',
    days: 5,
    status: 'Active',
  },
  {
    id: 'LC-007',
    title: 'Bereavement Leave',
    description: 'Leave for family bereavement.',
    days: 7,
    status: 'Inactive',
  },
  {
    id: 'LC-008',
    title: 'Marriage Leave',
    description: 'Leave for own marriage.',
    days: 5,
    status: 'Active',
  },
  {
    id: 'LC-009',
    title: 'Study Leave',
    description: 'Long term leave for higher studies.',
    days: 30,
    status: 'Inactive',
  },
  {
    id: 'LC-010',
    title: 'Special Leave',
    description: 'Special discretionary leave.',
    days: 3,
    status: 'Active',
  },
];

const ROWS_PER_PAGE = 10;

const LeaveCategoriesPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeRecord, setActiveRecord] = useState<LeaveCategoryRecord | null>(
    null
  );

  const filteredData = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    const base = normalized
      ? LEAVE_CATEGORY_DATA.filter(record =>
          [record.title, record.description]
            .filter(Boolean)
            .some(value => value.toLowerCase().includes(normalized))
        )
      : LEAVE_CATEGORY_DATA;

    return [...base].sort((a, b) =>
      sortAsc ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title)
    );
  }, [searchTerm, sortAsc]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return filteredData.slice(start, start + ROWS_PER_PAGE);
  }, [filteredData, page]);

  const totalCount = LEAVE_CATEGORY_DATA.length;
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

  const columns = useMemo<Column<LeaveCategoryRecord>[]>(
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
        header: 'No. of Days',
        accessor: 'days',
        minWidth: 140,
        render: days => <Typography>{days}</Typography>,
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
              console.info('Delete leave category', row.id);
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
      <MasterTableCard<LeaveCategoryRecord>
        title='Leave Categories'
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
        addLabel='Add Leave Category'
        onAddClick={() => setIsAddOpen(true)}
      />

      <AddLeaveCategoryPage
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
      />

      <ViewLeaveCategoriesPage
        open={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        record={activeRecord}
      />

      <EditLeaveCategoriesPage
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        record={activeRecord}
      />
    </>
  );
};

export default LeaveCategoriesPage;
