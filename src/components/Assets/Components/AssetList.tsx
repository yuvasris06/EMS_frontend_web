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
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Swal, { SweetAlertResult } from 'sweetalert2';

import { deleteAsset } from '../../../services/assetService';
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

const AssetStatusBadge: React.FC<{ status: AssetStatus }> = React.memo(
  ({ status }) => (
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
  )
);

AssetStatusBadge.displayName = 'AssetStatusBadge';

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
  const code = name
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
};

interface AssetListProps {
  assets: AssetRecord[];
  onAssetDeleted?: (assetId: string) => void;
}

const AssetList: React.FC<AssetListProps> = React.memo(
  ({ assets, onAssetDeleted }) => {
    const [page, setPage] = useState(0);
    const rowsPerPage = 10;

    useEffect(() => {
      setPage(0);
    }, [assets]);

    const paginatedAssets = useMemo(
      () => assets.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
      [assets, page]
    );

    const handleChangePage = useCallback((_event: unknown, newPage: number) => {
      setPage(newPage);
    }, []);

    const handleDeleteAsset = useCallback(
      (asset: AssetRecord) => {
        if (!asset.id) return;

        Swal.fire({
          title: 'Are you sure?',
          text: `Asset "${asset.assetTag || asset.name}" will be soft deleted (not permanently removed).`,
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Delete',
          cancelButtonText: 'Cancel',
          customClass: {
            popup: 'custom-swal-popup',
            title: 'custom-swal-title',
            htmlContainer: 'custom-swal-text',
            confirmButton: 'custom-swal-confirm',
            cancelButton: 'custom-swal-cancel',
          },
          buttonsStyling: false,
        }).then(async (result: SweetAlertResult) => {
          if (!result.isConfirmed) return;

          const success = await deleteAsset(asset.id);
          if (success) {
            // Notify parent to refresh the list
            if (onAssetDeleted) {
              onAssetDeleted(asset.id);
            }

            Swal.fire({
              icon: 'success',
              title: 'Deleted!',
              text: 'Asset soft deleted successfully.',
              timer: 1500,
              showConfirmButton: false,
              customClass: {
                popup: 'custom-swal-popup',
                title: 'custom-swal-title',
                htmlContainer: 'custom-swal-text',
              },
            });
          } else {
            Swal.fire({
              icon: 'error',
              title: 'Delete failed',
              text: 'Could not delete the asset. Please try again.',
              confirmButtonText: 'OK',
              customClass: {
                popup: 'custom-swal-popup',
                title: 'custom-swal-title',
                htmlContainer: 'custom-swal-text',
                confirmButton: 'custom-swal-confirm',
              },
              buttonsStyling: false,
            });
          }
        });
      },
      [onAssetDeleted]
    );

    const columns: Column<AssetRecord>[] = useMemo(
      () => [
        {
          header: 'S.No',
          accessor: 'id',
          render: (_val, _row, index) =>
            String(page * rowsPerPage + index + 1).padStart(2, '0'),
        },
        {
          header: 'Assigned To',
          accessor: 'assignedTo',
          render: (_val, row) => (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar
                src={row.profilePic || undefined}
                sx={{
                  width: 36,
                  height: 36,
                  fontSize: 14,
                  bgcolor: '#E5E7EB',
                  color: '#111827',
                }}
              >
                {getInitials(row.assignedTo)}
              </Avatar>
              <Typography
                sx={{ fontSize: 14, fontWeight: 500, color: '#111827' }}
              >
                {row.assignedTo && row.assignedTo !== '—'
                  ? row.assignedTo
                  : 'Unassigned'}
              </Typography>
            </Box>
          ),
        },
        { header: 'Asset Name', accessor: 'name' },
        { header: 'Unique ID', accessor: 'assetTag' },
        { header: 'Category', accessor: 'category' },
        {
          header: 'Assigned From',
          accessor: 'purchaseDate',
          render: (_val, row) =>
            formatDisplayDate(row.assignedFrom || row.purchaseDate),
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
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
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
              <IconButton
                size='small'
                color='error'
                onClick={() => handleDeleteAsset(row)}
              >
                <DeleteIcon fontSize='small' />
              </IconButton>
            </Box>
          ),
        },
      ],
      [page, handleDeleteAsset]
    );

    return (
      <Box sx={{ width: '100%', padding: 0, margin: 0 }}>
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
  }
);

AssetList.displayName = 'AssetList';

export default AssetList;
