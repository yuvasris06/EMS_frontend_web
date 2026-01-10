import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  TablePagination,
  Typography,
} from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';

import CommonTable, { Column } from '../../Common/Table';

import AddDeductionDialog, {
  AddDeductionFormValues,
} from './AddDeductionDialog';

type DeductionStatus = 'Paid' | 'Pending';

export interface DeductionRow {
  id: string;
  employeeId: string;
  employeeName: string;
  penaltyType: string;
  createdAt: string;
  applicableFrom: string;
  amount: string;
  paymentType: string;
  duration: string;
  status: DeductionStatus;
  installments?: {
    label: string;
    date: string;
    status: DeductionStatus;
  }[];
}

const MOCK_DEDUCTIONS: DeductionRow[] = [
  {
    id: 'D-001',
    employeeId: 'EMP1001',
    employeeName: 'Ajith Kumar',
    penaltyType: 'Late coming',
    createdAt: '01 Sep 2024',
    applicableFrom: '01 Sep 2024',
    amount: '1000',
    paymentType: 'Installment',
    duration: '3 Months',
    status: 'Pending',
    installments: [
      { label: 'January', date: '01/01/25', status: 'Paid' },
      { label: 'February', date: '01/02/25', status: 'Paid' },
      { label: 'March', date: '01/03/25', status: 'Pending' },
    ],
  },
  {
    id: 'D-002',
    employeeId: 'EMP1002',
    employeeName: 'Arvind Swamy',
    penaltyType: 'Advance salary',
    createdAt: '15 Aug 2024',
    applicableFrom: '01 Sep 2024',
    amount: '5000',
    paymentType: 'Installment',
    duration: '5 Months',
    status: 'Paid',
    installments: [
      { label: 'January', date: '01/01/25', status: 'Paid' },
      { label: 'February', date: '01/02/25', status: 'Paid' },
      { label: 'March', date: '01/03/25', status: 'Paid' },
      { label: 'April', date: '01/04/25', status: 'Paid' },
      { label: 'May', date: '01/05/25', status: 'Paid' },
    ],
  },
  {
    id: 'D-003',
    employeeId: 'EMP1003',
    employeeName: 'Santhosh Kumar',
    penaltyType: 'Loan EMI',
    createdAt: '20 Aug 2024',
    applicableFrom: '01 Sep 2024',
    amount: '3000',
    paymentType: 'Installment',
    duration: '12 Months',
    status: 'Pending',
    installments: [
      { label: 'January', date: '01/01/25', status: 'Paid' },
      { label: 'February', date: '01/02/25', status: 'Paid' },
      { label: 'March', date: '01/03/25', status: 'Paid' },
      { label: 'April', date: '01/04/25', status: 'Pending' },
    ],
  },
  {
    id: 'D-004',
    employeeId: 'EMP1004',
    employeeName: 'Angelina',
    penaltyType: 'Damage of asset',
    createdAt: '01 May 2024',
    applicableFrom: '12 Jul 2024',
    amount: '1000',
    paymentType: 'Installment',
    duration: '4 Months',
    status: 'Pending',
    installments: [
      { label: 'January', date: '01/01/25', status: 'Paid' },
      { label: 'February', date: '01/02/25', status: 'Pending' },
      { label: 'March', date: '01/03/25', status: 'Pending' },
      { label: 'April', date: '01/04/25', status: 'Pending' },
    ],
  },
  {
    id: 'D-005',
    employeeId: 'EMP1005',
    employeeName: 'Ashadhini',
    penaltyType: 'Violation',
    createdAt: '19 Jul 2024',
    applicableFrom: '20 Sep 2024',
    amount: '50000',
    paymentType: 'Full Payment',
    duration: '—',
    status: 'Paid',
  },
  {
    id: 'D-006',
    employeeId: 'EMP1006',
    employeeName: 'Gopika',
    penaltyType: 'Damage of asset',
    createdAt: '20 Nov 2024',
    applicableFrom: '22 Jan 2024',
    amount: '10000',
    paymentType: 'Full Payment',
    duration: '—',
    status: 'Pending',
  },
  {
    id: 'D-007',
    employeeId: 'EMP1007',
    employeeName: 'Sweetha',
    penaltyType: 'Loan',
    createdAt: '10 Dec 2024',
    applicableFrom: '15 Feb 2024',
    amount: '1500',
    paymentType: 'Full Payment',
    duration: '2 Months',
    status: 'Paid',
  },
  {
    id: 'D-008',
    employeeId: 'EMP1008',
    employeeName: 'Rahul',
    penaltyType: 'Violation',
    createdAt: '05 Jan 2025',
    applicableFrom: '10 Jan 2025',
    amount: '2000',
    paymentType: 'Installment',
    duration: '2 Months',
    status: 'Pending',
    installments: [
      { label: 'January', date: '10/01/25', status: 'Paid' },
      { label: 'February', date: '10/02/25', status: 'Pending' },
    ],
  },
  {
    id: 'D-009',
    employeeId: 'EMP1009',
    employeeName: 'Meera',
    penaltyType: 'Late coming',
    createdAt: '12 Jan 2025',
    applicableFrom: '01 Feb 2025',
    amount: '800',
    paymentType: 'Installment',
    duration: '3 Months',
    status: 'Pending',
    installments: [
      { label: 'February', date: '01/02/25', status: 'Pending' },
      { label: 'March', date: '01/03/25', status: 'Pending' },
      { label: 'April', date: '01/04/25', status: 'Pending' },
    ],
  },
  {
    id: 'D-010',
    employeeId: 'EMP1010',
    employeeName: 'Vikram',
    penaltyType: 'Advance salary',
    createdAt: '20 Jan 2025',
    applicableFrom: '01 Mar 2025',
    amount: '7000',
    paymentType: 'Installment',
    duration: '6 Months',
    status: 'Paid',
    installments: [
      { label: 'March', date: '01/03/25', status: 'Paid' },
      { label: 'April', date: '01/04/25', status: 'Paid' },
      { label: 'May', date: '01/05/25', status: 'Paid' },
      { label: 'June', date: '01/06/25', status: 'Paid' },
      { label: 'July', date: '01/07/25', status: 'Paid' },
      { label: 'August', date: '01/08/25', status: 'Paid' },
    ],
  },
];

const ROWS_PER_PAGE = 10;

interface Props {
  readonly searchTerm: string;
  readonly statusFilter: 'All' | 'Paid' | 'Pending';
  readonly isAddOpen: boolean;
  readonly onAddClose: () => void;
}

const DeductionList: React.FC<Props> = ({
  searchTerm,
  statusFilter,
  isAddOpen,
  onAddClose,
}) => {
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState<DeductionRow[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeInstallmentRow, setActiveInstallmentRow] =
    useState<DeductionRow | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = MOCK_DEDUCTIONS;
        setRows(data);
        setTotal(data.length);
      } catch (err: any) {
        setError(err?.message || 'Failed to load deductions');
        setRows([]);
        setTotal(0);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredRows = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return rows.filter(row => {
      const matchesSearch =
        !q ||
        row.employeeId.toLowerCase().includes(q) ||
        row.employeeName.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'All' || row.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [rows, searchTerm, statusFilter]);

  const paginatedRows = useMemo(
    () =>
      filteredRows.slice(
        page * ROWS_PER_PAGE,
        page * ROWS_PER_PAGE + ROWS_PER_PAGE
      ),
    [filteredRows, page]
  );

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleAddSave = (values: AddDeductionFormValues) => {
    const newRow: DeductionRow = {
      id: `D-${String(rows.length + 1).padStart(3, '0')}`,
      employeeId: '-', // real implementation would map from employee name/id
      employeeName: values.employeeName,
      penaltyType: values.penaltyType || values.reason,
      createdAt: new Date().toLocaleDateString('en-GB'),
      applicableFrom: values.applicableFrom
        ? new Date(values.applicableFrom).toLocaleDateString('en-GB')
        : '-',
      amount: values.amount || values.perMonthAmount,
      paymentType: values.paymentType,
      duration: values.months ? `${values.months} months` : '-',
      status: 'Pending',
    };
    setRows(prev => [newRow, ...prev]);
    setTotal(prev => prev + 1);
  };

  const columns: Column<DeductionRow>[] = [
    {
      header: 'S.No',
      accessor: 'id',
      render: (_val, _row, index) =>
        String(page * ROWS_PER_PAGE + index + 1).padStart(2, '0'),
    },
    { header: 'Employee ID', accessor: 'employeeId' },
    { header: 'Employee name', accessor: 'employeeName' },
    { header: 'Penalty type', accessor: 'penaltyType' },
    { header: 'Created at', accessor: 'createdAt' },
    { header: 'Applicable from', accessor: 'applicableFrom' },
    { header: 'Amount', accessor: 'amount' },
    { header: 'Payment type', accessor: 'paymentType' },
    {
      header: 'Durations',
      accessor: 'duration',
      render: (value, row) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography sx={{ fontSize: 13 }}>{value}</Typography>
          {row.paymentType === 'Installment' && row.installments && (
            <IconButton
              size='small'
              sx={{ color: '#111827' }}
              onClick={event => {
                event.stopPropagation();
                setActiveInstallmentRow(row);
              }}
            >
              <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          )}
        </Box>
      ),
    },
    {
      header: 'Status',
      accessor: 'status',
      render: status => (
        <Box
          sx={{
            px: 1.8,
            py: 0.4,
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 500,
            display: 'inline-block',
            backgroundColor: status === 'Paid' ? '#DCFCE7' : '#FEF3C7',
            color: status === 'Paid' ? '#166534' : '#92400E',
            border: `1px solid ${status === 'Paid' ? '#22C55E' : '#FBBF24'}`,
            textAlign: 'center',
            minWidth: 80,
          }}
        >
          {status}
        </Box>
      ),
    },
  ];

  return (
    <>
      <Box sx={{ flex: 1, overflow: 'auto', padding: 0, margin: 0 }}>
        {loading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
            <CircularProgress size={18} />{' '}
            <Typography fontSize={13}>Loading deductions…</Typography>
          </Box>
        )}
        {error && (
          <Typography color='error' sx={{ mb: 2 }} fontSize={13}>
            {error}
          </Typography>
        )}

        <CommonTable
          columns={columns}
          data={paginatedRows}
          headerStyle={{
            backgroundColor: '#E6E3F5',
            fontWeight: 'bold',
            fontSize: 14,
          }}
          rowStyle={{
            borderBottom: '1px solid #eee',
            fontSize: 13,
          }}
        />

        <TablePagination
          component='div'
          count={total}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={ROWS_PER_PAGE}
          rowsPerPageOptions={[ROWS_PER_PAGE]}
        />
      </Box>

      <AddDeductionDialog
        open={isAddOpen}
        onClose={onAddClose}
        onSave={handleAddSave}
      />

      <InstallmentBreakdownDialog
        row={activeInstallmentRow}
        onClose={() => setActiveInstallmentRow(null)}
      />
    </>
  );
};

export default DeductionList;

interface InstallmentBreakdownProps {
  readonly row: DeductionRow | null;
  readonly onClose: () => void;
}

const InstallmentBreakdownDialog: React.FC<InstallmentBreakdownProps> = ({
  row,
  onClose,
}) => {
  if (!row || !row.installments) return null;

  return (
    <Dialog
      open
      onClose={onClose}
      maxWidth='xs'
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          overflow: 'hidden',
          maxWidth: 360,
          mx: 'auto',
        },
      }}
    >
      <DialogTitle
        sx={{
          m: 0,
          px: 2.5,
          py: 1.2,
          backgroundColor: '#1A165B',
          color: '#FFFFFF',
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        Installment Breakdown
      </DialogTitle>
      <DialogContent
        sx={{
          px: 2,
          pt: 1.5,
          pb: 2,
          backgroundColor: '#F9F8FF',
        }}
      >
        <Box
          sx={{
            borderRadius: 1.5,
            border: '1px solid #E5E7EB',
            backgroundColor: '#FFFFFF',
            overflow: 'hidden',
            mt: 2,
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '0.7fr 1.4fr 1.2fr 0.9fr',
              px: 1.5,
              py: 0.75,
              backgroundColor: '#F3F4F6',
              fontSize: 11,
              fontWeight: 600,
              color: '#374151',
            }}
          >
            <Box>S.No</Box>
            <Box>Installment</Box>
            <Box>Date</Box>
            <Box>Status</Box>
          </Box>
          {row.installments.map((inst, index) => (
            <Box
              // eslint-disable-next-line react/no-array-index-key
              key={`${row.id}-${index}`}
              sx={{
                display: 'grid',
                gridTemplateColumns: '0.7fr 1.4fr 1.2fr 0.9fr',
                px: 1.5,
                py: 0.75,
                fontSize: 11,
                alignItems: 'center',
                borderTop: '1px solid #E5E7EB',
              }}
            >
              <Box>{String(index + 1)}.</Box>
              <Box>{inst.label}</Box>
              <Box>{inst.date}</Box>
              <Box>
                {inst.status === 'Paid' ? (
                  <CheckRoundedIcon
                    sx={{
                      fontSize: 16,
                      color: '#16A34A',
                      verticalAlign: 'middle',
                    }}
                  />
                ) : (
                  <CloseRoundedIcon
                    sx={{
                      fontSize: 16,
                      color: '#DC2626',
                      verticalAlign: 'middle',
                    }}
                  />
                )}
              </Box>
            </Box>
          ))}
        </Box>
      </DialogContent>
    </Dialog>
  );
};
