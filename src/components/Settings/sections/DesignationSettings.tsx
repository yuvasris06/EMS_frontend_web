import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import { IconButton, Typography } from '@mui/material';
import React, { useMemo, useState, useEffect } from 'react';

import { Column } from '../../Common/Table';
import MasterTableCard from '../../Masters/MasterTableCard';

import AddDesignationModal from './AddDesignationModal';

export interface DesignationRecord {
  id: string;
  department: string;
  createdOn: string;
  updatedOn: string;
  description: string;
}

const DESIGNATION_DATA: DesignationRecord[] = [
  {
    id: 'DESG-001',
    department: 'Senior Developer',
    createdOn: '10 May 2024, 1:12 AM',
    updatedOn: '10 May 2024, 1:12 AM',
    description: 'Leads development projects and mentors junior developers...',
  },
  {
    id: 'DESG-002',
    department: 'Marketing Manager',
    createdOn: '10 May 2024, 1:15 AM',
    updatedOn: '10 May 2024, 1:15 AM',
    description: 'Oversees marketing strategies and campaign execution...',
  },
  {
    id: 'DESG-003',
    department: 'HR Executive',
    createdOn: '10 May 2024, 1:18 AM',
    updatedOn: '10 May 2024, 1:18 AM',
    description: 'Handles recruitment and employee relations...',
  },
  {
    id: 'DESG-004',
    department: 'Finance Analyst',
    createdOn: '10 May 2024, 1:20 AM',
    updatedOn: '10 May 2024, 1:20 AM',
    description: 'Analyzes financial data and prepares reports...',
  },
  {
    id: 'DESG-005',
    department: 'Operations Manager',
    createdOn: '10 May 2024, 1:22 AM',
    updatedOn: '10 May 2024, 1:22 AM',
    description: 'Manages daily operations and process improvement...',
  },
  {
    id: 'DESG-006',
    department: 'Sales Executive',
    createdOn: '10 May 2024, 1:25 AM',
    updatedOn: '10 May 2024, 1:25 AM',
    description: 'Builds customer relationships and drives sales...',
  },
  {
    id: 'DESG-007',
    department: 'Team Leader',
    createdOn: '10 May 2024, 1:28 AM',
    updatedOn: '10 May 2024, 1:28 AM',
    description: 'Leads team activities and coordinates projects...',
  },
];

const DesignationSettings: React.FC = () => {
  const ROWS_PER_PAGE = 10;
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortAsc, setSortAsc] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [designations, setDesignations] =
    useState<DesignationRecord[]>(DESIGNATION_DATA);

  const filteredDesignations = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    const base = normalized
      ? designations.filter(record =>
          [record.department, record.description]
            .filter(Boolean)
            .some(value => value.toLowerCase().includes(normalized))
        )
      : designations;

    return [...base].sort((a, b) =>
      sortAsc
        ? a.department.localeCompare(b.department)
        : b.department.localeCompare(a.department)
    );
  }, [searchTerm, sortAsc]);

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

  const handleAddDesignation = (data: {
    name: string;
    description: string;
  }) => {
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

    const newDesignation: DesignationRecord = {
      id: `DESG-${String(designations.length + 1).padStart(3, '0')}`,
      department: data.name,
      createdOn: formattedDate,
      updatedOn: formattedDate,
      description: data.description || '',
    };

    setDesignations(prev => [newDesignation, ...prev]);
    setIsAddModalOpen(false);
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
              console.info('Delete designation', row.id);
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
