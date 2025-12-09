import DeleteIcon from '@mui/icons-material/Delete';
import {
  Avatar,
  Box,
  IconButton,
  Link,
  Stack,
  TablePagination,
  Typography,
} from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Swal from 'sweetalert2';

import { AssetRecord, AssetStatus } from '../../../types/asset';
import CommonTable, { Column } from '../../Common/Table';

const statusStyles: Record<
  AssetStatus,
  {
    bg: string;
    color: string;
  }
> = {
  Active: { bg: '#E6F4EA', color: '#0F9D58' },
  Inactive: { bg: '#FDEAEA', color: '#C5221F' },
};

const AssetStatusBadge: React.FC<{ status: AssetStatus }> = ({ status }) => (
  <Box
    sx={{
      px: 1.5,
      py: 0.5,
      borderRadius: 2,
      fontSize: '0.75rem',
      fontWeight: 600,
      display: 'inline-block',
      backgroundColor: statusStyles[status].bg,
      color: statusStyles[status].color,
      border: `1px solid ${statusStyles[status].color}`,
      textAlign: 'center',
      minWidth: 90,
    }}
  >
    {status}
  </Box>
);

const formatDisplayDate = (value?: string) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  }).format(date);
};

const getInitials = (name?: string) => {
  if (!name || name === '—') return 'NA';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const AVATAR_COLORS = ['#D4D2ED', '#C9E7FF', '#FAD7E0', '#E1F5C4', '#FFE6C9'];
const getAvatarColor = (name?: string) => {
  if (!name || name === '—') return '#E0E0E0';
  const code = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
};

interface AssetListProps {
  assets: AssetRecord[];
}

const AssetList: React.FC<AssetListProps> = ({ assets }) => {
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  useEffect(() => {
    setPage(0);
  }, [assets]);

  const paginatedAssets = useMemo(
    () => assets.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [assets, page]
  );

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleDeleteAsset = (asset: AssetRecord) => {
    void Swal.fire({
      icon: 'info',
      title: 'Action coming soon',
      text: `Delete flow for ${asset.assetTag} will be available later.`,
      confirmButtonText: 'Okay',
    });
  };

  const columns: Column<AssetRecord>[] = [
    {
      header: 'S.No',
      accessor: 'id',
      render: (_val, _row, index) => String(page * rowsPerPage + index + 1).padStart(2, '0'),
    },
    {
      header: 'Assigned To',
      accessor: 'assignedTo',
      render: (_val, row) => (
        <Stack direction='row' spacing={1.5} alignItems='center'>
          <Avatar
            sx={{
              width: 36,
              height: 36,
              backgroundColor: getAvatarColor(row.assignedTo),
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#1A165B',
            }}
          >
            {getInitials(row.assignedTo)}
          </Avatar>
          <Box>
            <Typography fontSize='0.95rem' fontWeight={600} color='text.primary'>
              {row.assignedTo && row.assignedTo !== '—' ? row.assignedTo : 'Unassigned'}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {row.department || '—'}
            </Typography>
          </Box>
        </Stack>
      ),
    },
    { header: 'Asset Name', accessor: 'name' },
    { header: 'Unique ID', accessor: 'assetTag' },
    { header: 'Category', accessor: 'category' },
    {
      header: 'Assigned From',
      accessor: 'purchaseDate',
      render: (_val, row) => formatDisplayDate(row.assignedFrom || row.purchaseDate),
    },
    {
      header: 'Type',
      accessor: 'assetType',
      render: value => value || 'Owned',
    },
    { header: 'Condition', accessor: 'condition' },
    {
      header: 'Remarks',
      accessor: 'remarks',
      render: value => value || '—',
    },
    {
      header: 'Status',
      accessor: 'status',
      render: value => <AssetStatusBadge status={value} />,
    },
    {
      header: '',
      accessor: 'id',
      render: (_val, row) => (
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Link
            component={RouterLink}
            to={`/assets/view/${row.id}`}
            underline='hover'
            sx={{
              color: '#2c2929ff',
              fontSize: '0.875rem',
              fontWeight: 500,
            }}
          >
            View Asset
          </Link>
          <IconButton size='small' color='error' onClick={() => handleDeleteAsset(row)}>
            <DeleteIcon fontSize='small' />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box
      sx={{
        flex: 1,
        overflow: 'auto',
        padding: 0,
        margin: 0,
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      <CommonTable
        columns={columns}
        data={paginatedAssets}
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
      {paginatedAssets.length === 0 && (
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <Typography variant='body1' fontWeight={600} color='text.primary'>
            No assets match your filters
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            Try adjusting the filters or search keywords to see more results.
          </Typography>
        </Box>
      )}
      <TablePagination
        component='div'
        count={assets.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[rowsPerPage]}
      />
    </Box>
  );
};

export default AssetList;


