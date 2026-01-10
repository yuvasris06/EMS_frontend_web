import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { IconButton, Typography } from '@mui/material';
import React, { useMemo, useState } from 'react';

import { Column } from '../../../Common/Table';
import MasterTableCard from '../../MasterTableCard';

import AddLoanPolicyPage from './AddLoanPolicyPage';
import EditLoanPolicyPage from './EditLoanPolicyPage';
import ViewLoanPolicyPage from './ViewLoanPolicyPage';

export interface LoanPolicyRecord {
  id: string;
  policyName: string;
  description: string;
  maxLoanPercent: string;
  minExperience: string;
  maxTenure: string;
  status: 'Active' | 'Inactive';
}

const LOAN_POLICY_DATA: LoanPolicyRecord[] = [
  {
    id: 'LP-001',
    policyName: 'Personal Loan Policy',
    description: 'Personal loans for confirmed staff.',
    maxLoanPercent: '60% of net salary',
    minExperience: '1 year',
    maxTenure: '36 months',
    status: 'Active',
  },
  {
    id: 'LP-002',
    policyName: 'Home Loan Policy',
    description: 'Housing loan support for full-time employees.',
    maxLoanPercent: '80% of net salary',
    minExperience: '2 years',
    maxTenure: '120 months',
    status: 'Inactive',
  },
  {
    id: 'LP-003',
    policyName: 'Vehicle Loan Policy',
    description: 'Two/Four wheeler loan assistance.',
    maxLoanPercent: '50% of net salary',
    minExperience: '1 year',
    maxTenure: '60 months',
    status: 'Active',
  },
  {
    id: 'LP-004',
    policyName: 'Education Loan Policy',
    description: 'Education loans for higher studies.',
    maxLoanPercent: '70% of net salary',
    minExperience: '3 years',
    maxTenure: '84 months',
    status: 'Active',
  },
  {
    id: 'LP-005',
    policyName: 'Emergency Loan Policy',
    description: 'Short-term emergency financial support.',
    maxLoanPercent: '30% of net salary',
    minExperience: '6 months',
    maxTenure: '24 months',
    status: 'Inactive',
  },
  {
    id: 'LP-006',
    policyName: 'Salary Advance Policy',
    description: 'Monthly salary advance on request.',
    maxLoanPercent: '25% of net salary',
    minExperience: '3 months',
    maxTenure: '12 months',
    status: 'Active',
  },
  {
    id: 'LP-007',
    policyName: 'Relocation Loan Policy',
    description: 'Support for employees relocating between branches.',
    maxLoanPercent: '40% of net salary',
    minExperience: '1 year',
    maxTenure: '24 months',
    status: 'Active',
  },
  {
    id: 'LP-008',
    policyName: 'Medical Emergency Loan',
    description: 'Loans for critical medical emergencies.',
    maxLoanPercent: '50% of net salary',
    minExperience: '6 months',
    maxTenure: '36 months',
    status: 'Inactive',
  },
  {
    id: 'LP-009',
    policyName: 'Festival Advance Policy',
    description: 'Small advances for festival expenses.',
    maxLoanPercent: '20% of net salary',
    minExperience: '3 months',
    maxTenure: '6 months',
    status: 'Active',
  },
  {
    id: 'LP-010',
    policyName: 'Special Loan Policy',
    description: 'Special loans with management approval.',
    maxLoanPercent: '75% of net salary',
    minExperience: '4 years',
    maxTenure: '48 months',
    status: 'Active',
  },
];

const ROWS_PER_PAGE = 10;

const LoanPolicyPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [activeRecord, setActiveRecord] = useState<LoanPolicyRecord | null>(
    null
  );

  const filteredData = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    const base = normalized
      ? LOAN_POLICY_DATA.filter(record =>
          [record.policyName, record.description]
            .filter(Boolean)
            .some(value => value.toLowerCase().includes(normalized))
        )
      : LOAN_POLICY_DATA;

    return [...base].sort((a, b) =>
      sortAsc
        ? a.policyName.localeCompare(b.policyName)
        : b.policyName.localeCompare(a.policyName)
    );
  }, [searchTerm, sortAsc]);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * ROWS_PER_PAGE;
    return filteredData.slice(start, start + ROWS_PER_PAGE);
  }, [filteredData, page]);

  const totalCount = LOAN_POLICY_DATA.length;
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

  const columns = useMemo<Column<LoanPolicyRecord>[]>(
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
        header: 'Policy Name',
        accessor: 'policyName',
        minWidth: 220,
      },
      {
        header: 'Max Loan % (Net Salary)',
        accessor: 'maxLoanPercent',
        minWidth: 200,
      },
      {
        header: 'Minimum Experience',
        accessor: 'minExperience',
        minWidth: 180,
      },
      {
        header: 'Max Tenure',
        accessor: 'maxTenure',
        minWidth: 140,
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
        accessor: 'policyName',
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
              console.info('Delete loan policy', row.id);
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
      <MasterTableCard<LoanPolicyRecord>
        title='Loan Policy'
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
        addLabel='Add Loan Policy'
        onAddClick={() => setIsAddOpen(true)}
      />

      <AddLoanPolicyPage open={isAddOpen} onClose={() => setIsAddOpen(false)} />

      <ViewLoanPolicyPage
        open={isViewOpen}
        onClose={() => setIsViewOpen(false)}
        record={activeRecord}
      />

      <EditLoanPolicyPage
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        record={activeRecord}
      />
    </>
  );
};

export default LoanPolicyPage;
