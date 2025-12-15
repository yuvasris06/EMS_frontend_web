import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonIcon from '@mui/icons-material/Person';
import {
  Box,
  IconButton,
  Stack,
  TablePagination,
  Typography,
} from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';

import { Announcement } from '../../../types/announcement';
import CommonTable, { Column } from '../../Common/Table';

interface AnnouncementListProps {
  announcements: Announcement[];
  onView?: (announcement: Announcement) => void;
  onDelete?: (announcement: Announcement) => void;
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
  onDelete,
}) => {
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [announcements]);

  const paginatedAnnouncements = useMemo(
    () =>
      announcements.slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE),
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

  const handleDelete = (announcement: Announcement) => {
    if (onDelete) {
      onDelete(announcement);
    }
  };

  const columns: Column<Announcement>[] = [
    {
      header: 'S.No',
      accessor: 'id',
      render: (_val, _row, index) =>
        String(page * ROWS_PER_PAGE + index + 1).padStart(2, '0'),
    },
    {
      header: 'Announcement Name',
      accessor: 'announcementName',
      render: (_val, row) => (
        <Typography
          sx={{
            fontSize: 13,
            color: '#1F2937',
            fontWeight: 500,
          }}
        >
          {row.announcementName}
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
      render: (_val, row) => (
        <Stack direction='row' spacing={0.5} alignItems='center'>
          {row.assigned.type === 'user' && (
            <PersonIcon sx={{ fontSize: 16, color: '#616161' }} />
          )}
          <Typography
            sx={{
              fontSize: 13,
              color: '#1F2937',
              fontWeight: 400,
            }}
          >
            {row.assigned.value}
          </Typography>
        </Stack>
      ),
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
