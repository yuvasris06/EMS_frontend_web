import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import { IconButton, Typography } from '@mui/material';
import React, { useMemo, useState, useEffect } from 'react';

import { Column } from '../../Common/Table';
import MasterTableCard from '../../Masters/MasterTableCard';

import AddDepartmentModal from './AddDepartmentModal';

export interface DepartmentRecord {
  id: string;
  department: string;
  createdOn: string;
  updatedOn: string;
  description: string;
}

const DEPARTMENT_DATA: DepartmentRecord[] = [
  {
    id: 'DEPT-001',
    department: 'Human Resources(HR)',
    createdOn: '10 May 2024, 1:12 AM',
    updatedOn: '10 May 2024, 1:12 AM',
    description:
      'Manages recruitment, employee relations, and organizational development...',
  },
  {
    id: 'DEPT-002',
    department: 'Marketing',
    createdOn: '10 May 2024, 1:15 AM',
    updatedOn: '10 May 2024, 1:15 AM',
    description:
      'Handles brand promotion, advertising campaigns, and market research...',
  },
  {
    id: 'DEPT-003',
    department: 'IT Support',
    createdOn: '10 May 2024, 1:18 AM',
    updatedOn: '10 May 2024, 1:18 AM',
    description:
      'Provides technical support and maintains IT infrastructure...',
  },
  {
    id: 'DEPT-004',
    department: 'Finance',
    createdOn: '10 May 2024, 1:20 AM',
    updatedOn: '10 May 2024, 1:20 AM',
    description:
      'Manages financial planning, accounting, and budget control...',
  },
  {
    id: 'DEPT-005',
    department: 'Operations',
    createdOn: '10 May 2024, 1:22 AM',
    updatedOn: '10 May 2024, 1:22 AM',
    description: 'Oversees daily operations and process optimization...',
  },
  {
    id: 'DEPT-006',
    department: 'Sales',
    createdOn: '10 May 2024, 1:25 AM',
    updatedOn: '10 May 2024, 1:25 AM',
    description: 'Manages customer relationships and revenue generation...',
  },
  {
    id: 'DEPT-007',
    department: 'Development',
    createdOn: '10 May 2024, 1:28 AM',
    updatedOn: '10 May 2024, 1:28 AM',
    description: 'Software development and product engineering...',
  },
];

const DepartmentSettings: React.FC = () => {
  const ROWS_PER_PAGE = 10;
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortAsc, setSortAsc] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [departments, setDepartments] =
    useState<DepartmentRecord[]>(DEPARTMENT_DATA);

  const filteredDepartments = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    const base = normalized
      ? departments.filter(record =>
          [record.department, record.description]
            .filter(Boolean)
            .some(value => value.toLowerCase().includes(normalized))
        )
      : departments;

    return [...base].sort((a, b) =>
      sortAsc
        ? a.department.localeCompare(b.department)
        : b.department.localeCompare(a.department)
    );
  }, [searchTerm, sortAsc]);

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

  const handleAddDepartment = (data: { name: string; description: string }) => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const monthNames = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const month = monthNames[now.getMonth()];
    const year = now.getFullYear();
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const formattedDate = `${day} ${month} ${year}, ${displayHours}:${minutes} ${ampm}`;

    const newDepartment: DepartmentRecord = {
      id: `DEPT-${String(departments.length + 1).padStart(3, '0')}`,
      department: data.name,
      createdOn: formattedDate,
      updatedOn: formattedDate,
      description: data.description || '',
    };

    setDepartments(prev => [newDepartment, ...prev]);
    setIsAddModalOpen(false);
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
            onClick={event => {
              event.stopPropagation();
              console.info('Delete department', row.id);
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
      <MasterTableCard<DepartmentRecord>
        title='Department'
        columns={columns}
        data={paginatedData}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder='Search by department'
        sortAsc={sortAsc}
        onSortToggle={() => setSortAsc(prev => !prev)}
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
