import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import GroupsIcon from '@mui/icons-material/Groups';
import PersonIcon from '@mui/icons-material/Person';
import VisibilityIcon from '@mui/icons-material/Visibility';
import {
  Box,
  IconButton,
  Stack,
  TablePagination,
  Typography,
} from '@mui/material';
import React, { useEffect, useMemo, useState, useCallback } from 'react';
import Swal, { SweetAlertResult } from 'sweetalert2';

import { deleteAnnouncement } from '../../../services/announcementService';
import { Announcement } from '../../../types/announcement';
import CommonTable, { Column } from '../../Common/Table';

interface AnnouncementListProps {
  announcements: Announcement[];
  onView?: (announcement: Announcement) => void;
  onEdit?: (announcement: Announcement) => void;
  onAnnouncementDeleted?: (announcementId: string) => void;
}

const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear().toString().slice(-2);
  return `${day}/${month}/${year}`;
};

const ROWS_PER_PAGE = 10;

const AnnouncementList: React.FC<AnnouncementListProps> = ({
  announcements,
  onView,
  onEdit,
  onAnnouncementDeleted,
}) => {
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [announcements]);

  // Helper function to resolve assigned value - use backend-resolved names directly
  const resolveAssignedValue = (announcement: Announcement): string => {
    // Use the resolved names from backend if available
    if (
      announcement.targetType === 'department' &&
      announcement.targetDepartmentNames &&
      announcement.targetDepartmentNames.length > 0
    ) {
      return announcement.targetDepartmentNames.join(', ');
    }
    if (
      announcement.targetType === 'employee' &&
      announcement.targetEmployeeNames &&
      announcement.targetEmployeeNames.length > 0
    ) {
      return announcement.targetEmployeeNames.join(', ');
    }

    // Fallback to assigned.value (which should already be set by the service)
    if (announcement.assigned?.value) {
      return announcement.assigned.value;
    }

    // Final fallback
    if (!announcement.targetType || announcement.targetType === 'all') {
      return 'All';
    }

    return announcement.targetType === 'department'
      ? 'No departments'
      : 'No employees';
  };

  const paginatedAnnouncements = useMemo(
    () =>
      announcements.slice(
        page * ROWS_PER_PAGE,
        page * ROWS_PER_PAGE + ROWS_PER_PAGE
      ),
    [announcements, page]
  );

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleView = (announcement: Announcement) => {
    if (onView) {
      onView(announcement);
    }
  };

  const handleEdit = (announcement: Announcement) => {
    if (onEdit) {
      onEdit(announcement);
    }
  };

  const handleDelete = useCallback(
    (announcement: Announcement) => {
      if (!announcement.id) return;

      Swal.fire({
        title: 'Are you sure?',
        text: `Announcement "${announcement.title || announcement.announcementName}" will be soft deleted (not permanently removed).`,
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

        const deleteResult = await deleteAnnouncement(announcement.id);
        if (deleteResult.success) {
          // Notify parent to refresh the list
          if (onAnnouncementDeleted) {
            onAnnouncementDeleted(announcement.id);
          }

          Swal.fire({
            icon: 'success',
            title: 'Deleted!',
            text: 'Announcement soft deleted successfully.',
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
            text:
              deleteResult.message ||
              'Could not delete the announcement. Please try again.',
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
    [onAnnouncementDeleted]
  );

  const columns: Column<Announcement>[] = useMemo(
    () => [
      {
        header: 'S.No',
        accessor: 'id',
        render: (_val, _row, index) =>
          String(page * ROWS_PER_PAGE + index + 1).padStart(2, '0'),
      },
      {
        header: 'Announcement',
        accessor: 'announcementName',
        render: (_val, row) => (
          <Typography
            sx={{
              fontSize: 13,
              color: '#1F2937',
              fontWeight: 500,
            }}
          >
            {row.announcementName || row.title || '—'}
          </Typography>
        ),
      },
      {
        header: 'Description',
        accessor: 'description',
        render: (_val, row) => (
          <Typography
            sx={{
              fontSize: 13,
              color: '#1F2937',
              fontWeight: 400,
            }}
          >
            {row.description}
          </Typography>
        ),
      },
      {
        header: 'Created At',
        accessor: 'createdAt',
        render: (_val, row) => (
          <Typography
            sx={{
              fontSize: 13,
              color: '#1F2937',
              fontWeight: 400,
            }}
          >
            {formatDate(row.createdAt)}
          </Typography>
        ),
      },
      {
        header: 'Assigned',
        accessor: 'assigned',
        render: (_val, row) => {
          const targetType = row.targetType || row.assigned.type;
          const assignedValue = resolveAssignedValue(row);
          const isAll =
            targetType === 'all' ||
            (targetType === undefined && row.assigned.type === 'all');
          const isEmployee =
            targetType === 'employee' || row.assigned.type === 'user';

          return (
            <Stack direction='row' spacing={0.5} alignItems='center'>
              {isEmployee && (
                <PersonIcon sx={{ fontSize: 16, color: '#616161' }} />
              )}
              {!isAll && !isEmployee && (
                <GroupsIcon sx={{ fontSize: 16, color: '#616161' }} />
              )}
              <Typography
                sx={{
                  fontSize: 13,
                  color: '#1F2937',
                  fontWeight: 400,
                }}
              >
                {assignedValue}
              </Typography>
            </Stack>
          );
        },
      },
      {
        header: 'Actions',
        accessor: 'id',
        align: 'center',
        render: (_val, row) => (
          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
            <IconButton
              size='small'
              onClick={() => handleView(row)}
              sx={{
                color: '#616161',
                padding: { xs: 0.5, md: 1 },
                '& .MuiSvgIcon-root': {
                  fontSize: { xs: 16, md: 20 },
                },
                '&:hover': {
                  color: '#1E1B4B',
                  backgroundColor: '#F3F4F6',
                },
              }}
            >
              <VisibilityIcon fontSize='small' />
            </IconButton>
            <IconButton
              size='small'
              onClick={() => handleEdit(row)}
              sx={{
                color: '#16A34A',
                padding: { xs: 0.5, md: 1 },
                '& .MuiSvgIcon-root': {
                  fontSize: { xs: 16, md: 20 },
                },
                '&:hover': {
                  color: '#15803D',
                  backgroundColor: '#D1FAE5',
                },
              }}
            >
              <EditIcon fontSize='small' />
            </IconButton>
            <IconButton
              size='small'
              onClick={() => handleDelete(row)}
              sx={{
                color: '#DC2626',
                padding: { xs: 0.5, md: 1 },
                '& .MuiSvgIcon-root': {
                  fontSize: { xs: 16, md: 20 },
                },
                '&:hover': {
                  color: '#B91C1C',
                  backgroundColor: '#FEE2E2',
                },
              }}
            >
              <DeleteIcon fontSize='small' />
            </IconButton>
          </Box>
        ),
      },
    ],
    [page, handleView, handleEdit, handleDelete]
  );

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
        data={paginatedAnnouncements}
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

      {paginatedAnnouncements.length === 0 && (
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <Typography variant='body1' fontWeight={600} color='text.primary'>
            No announcements found
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            Try adjusting your search or create a new announcement.
          </Typography>
        </Box>
      )}

      <TablePagination
        component='div'
        count={announcements.length}
        page={page}
        onPageChange={handleChangePage}
        rowsPerPage={ROWS_PER_PAGE}
        rowsPerPageOptions={[ROWS_PER_PAGE]}
      />
    </Box>
  );
};

export default AnnouncementList;
