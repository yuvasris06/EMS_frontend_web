import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import SearchIcon from '@mui/icons-material/Search';
import SwapVertIcon from '@mui/icons-material/SwapVert';
import {
  Box,
  Button,
  InputAdornment,
  Pagination,
  Stack,
  TableContainer,
  TextField,
  Typography,
} from '@mui/material';
import React, { useCallback } from 'react';

import CommonTable, { Column } from '../Common/Table';

export interface MasterTableCardProps<T> {
  readonly title: string;
  readonly columns: readonly Column<T>[];
  readonly data: readonly T[];

  readonly searchTerm: string;
  readonly onSearchChange: (value: string) => void;
  readonly searchPlaceholder?: string;

  readonly sortAsc: boolean;
  readonly onSortToggle: () => void;

  readonly page: number;
  readonly totalPages: number;
  readonly onPageChange: (
    _event: React.ChangeEvent<unknown>,
    value: number
  ) => void;

  readonly displayedFrom: number;
  readonly displayedTo: number;
  readonly totalCount: number;

  readonly addLabel?: string;
  readonly onAddClick?: () => void;
}

function MasterTableCard<T extends { id: React.Key }>({
  title,
  columns,
  data,
  searchTerm,
  onSearchChange,
  searchPlaceholder,
  sortAsc, // currently unused, but kept for future visual indication
  onSortToggle,
  page,
  totalPages,
  onPageChange,
  displayedFrom,
  displayedTo,
  totalCount,
  addLabel,
  onAddClick,
}: MasterTableCardProps<T>) {
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSearchChange(event.target.value);
  };

  const handleAddClick = useCallback(() => {
    if (onAddClick) {
      onAddClick();
    }
    // If onAddClick is not provided, button should not be rendered
  }, [onAddClick]);

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        borderRadius: 2,
        boxShadow: '0px 18px 60px rgba(15, 15, 40, 0.08)',
        border: '1px solid #E6E3F6',
        overflow: 'hidden',
        minHeight: 0,
        minWidth: 0,
        width: '100%',
        maxWidth: '100%',
        alignSelf: { xs: 'stretch', md: 'stretch' },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          borderBottom: '1px solid #E4E1F5',
          px: { xs: 2, md: 3 },
          py: { xs: 1.5, md: 2 },
          minHeight: { xs: 64, md: 72 },
          backgroundColor: '#fff',
          position: 'sticky',
          top: 0,
          zIndex: 2,
        }}
      >
        <Typography fontWeight={700} sx={{ color: '#16103A', fontSize: 16 }}>
          {title}
        </Typography>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 0.75, sm: 1 }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          sx={{
            width: { xs: '100%', md: 'auto' },
            justifyContent: { xs: 'flex-start', md: 'flex-end' },
            flexWrap: { xs: 'wrap', sm: 'nowrap' },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              width: { xs: '100%', sm: 'auto' },
            }}
          >
            <TextField
              size='small'
              placeholder={searchPlaceholder || 'Search by name'}
              value={searchTerm}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <SearchIcon fontSize='small' sx={{ color: '#8B87B3' }} />
                  </InputAdornment>
                ),
                sx: {
                  borderRadius: 2,
                  backgroundColor: '#F7F6FC',
                  height: { xs: 32, sm: 34, md: 36 },
                  '& fieldset': { border: '1px solid #E0DEFA' },
                },
              }}
              sx={{
                width: { xs: '100%', sm: 160, md: 190 },
                '& input': { fontSize: { xs: 11, md: 12 } },
              }}
            />

            <Button
              onClick={onSortToggle}
              sx={{
                minWidth: 'auto',
                p: 0,
                borderRadius: 2,
                backgroundColor: 'transparent',
                '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' },
              }}
            >
              <SwapVertIcon
                fontSize='small'
                sx={{
                  color: '#3C3970',
                  transform: sortAsc ? 'rotate(0deg)' : 'rotate(180deg)',
                  transition: 'transform 0.2s ease',
                }}
              />
            </Button>
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: {
                xs: 'flex-start',
                sm: 'flex-start',
                md: 'flex-start',
              },
              width: { xs: '100%', sm: 'auto' },
            }}
          >
            <Button
              variant='contained'
              startIcon={<AddCircleOutlineIcon fontSize='small' />}
              sx={{
                textTransform: 'none',
                borderRadius: 2,
                px: { xs: 1.4, md: 2 },
                minWidth: { xs: 120, sm: 140, md: 160 },
                height: { xs: 32, sm: 34, md: 36 },
                fontSize: { xs: 11, md: 12 },
                backgroundColor: '#1E1A55',
                '&:hover': { backgroundColor: '#15103C' },
              }}
              onClick={handleAddClick}
            >
              {addLabel ?? `Add ${title}`}
            </Button>
          </Box>
        </Stack>
      </Box>

      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          minWidth: 0,
          overflow: 'hidden',
        }}
      >
        <TableContainer
          sx={{
            flex: 1,
            overflowX: 'auto',
            overflowY: 'auto',
            borderTop: '1px solid #E4E1F5',
            minWidth: 0,
            width: '100%',
            maxWidth: '100%',
            position: 'relative',
            '&::-webkit-scrollbar': {
              width: 6,
              height: 6,
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#C5BCE9',
              borderRadius: 3,
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: '#F7F6FC',
            },
          }}
        >
          <Box sx={{ px: { xs: 1, md: 1 }, py: { xs: 0.5, md: 1 } }}>
            <CommonTable
              columns={columns}
              data={data}
              stickyHeader
              headerStyle={{
                background: '#D9D1F3',
                fontSize: 13,
                color: '#1A165B',
                padding: '10px 16px',
                borderBottom: '1px solid #C5BCE9',
              }}
              rowStyle={{
                fontSize: 13,
                color: '#3D3A66',
                borderBottom: '1px solid #ECE9FF',
              }}
              getRowStyle={(_row, index) => ({
                backgroundColor: index % 2 === 0 ? '#FAF9FF' : '#FFFFFF',
              })}
              rowHoverColor='#F3F0FF'
              containerStyle={{
                backgroundColor: 'transparent',
                overflow: 'visible',
                width: '100%',
              }}
              tableStyle={{
                minWidth: 600,
                width: 'max-content',
              }}
            />
          </Box>
        </TableContainer>

        <Box
          sx={{
            px: { xs: 2, md: 3 },
            py: 1.5,
            color: '#8B87B3',
            fontSize: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1.5,
            borderTop: '1px solid #EEEAFB',
          }}
        >
          <Typography fontWeight={500} sx={{ fontSize: { xs: 11, md: 12 } }}>
            Showing {displayedFrom}-{displayedTo} out of {totalCount} records
          </Typography>
          <Pagination
            count={totalPages}
            page={page}
            onChange={onPageChange}
            siblingCount={0}
            boundaryCount={1}
            shape='rounded'
            size='small'
            sx={{
              '& .MuiPaginationItem-root': {
                borderRadius: 1,
                minWidth: { xs: 26, md: 32 },
                height: { xs: 24, md: 28 },
                border: '1px solid #D8D5F0',
                color: '#1B1653',
                fontWeight: 600,
                fontSize: { xs: 11, md: 12 },
              },
              '& .Mui-selected': {
                backgroundColor: '#1E1A55 !important',
                color: '#fff !important',
              },
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}

export default MasterTableCard;
