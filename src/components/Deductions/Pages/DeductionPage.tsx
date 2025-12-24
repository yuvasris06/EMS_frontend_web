import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import HomeIcon from '@mui/icons-material/Home';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import {
  Box,
  Breadcrumbs,
  Button,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import React, { useState, useCallback } from 'react';

import ExportDropdown from '../../Employee/Components/ExportDropdown';
import DeductionList from '../components/DeductionList';

const DeductionPage: React.FC = React.memo(() => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Pending'>(
    'All'
  );
  const [isAddOpen, setIsAddOpen] = useState(false);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        overflow: 'hidden',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        marginTop: -2,
      }}
    >
      <Paper
        elevation={4}
        sx={{
          flex: 1,
          width: '100%',
          height: '80vh',
          backgroundColor: '#fff',
          borderRadius: 1,
          maxHeight: '950px',
          padding: 0,
          boxShadow: '0 6px 16px rgba(0,0,0,0.06)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            backgroundColor: '#fff',
            padding: 3,
            borderBottom: '1px solid #E5E7EB',
          }}
        >
          <Box sx={{ mb: 1.5 }}>
            <Breadcrumbs separator='›' aria-label='breadcrumb'>
              <Typography
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  cursor: 'default',
                }}
              >
                <HomeIcon fontSize='small' />
              </Typography>
              <Typography color='text.primary' sx={{ fontSize: 14 }}>
                Deductions
              </Typography>
            </Breadcrumbs>
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1.5,
            }}
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Box
                component='span'
                sx={{ fontSize: 20, fontWeight: 700, color: '#111827' }}
              >
                Deductions
              </Box>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                flexWrap: 'wrap',
              }}
            >
              <TextField
                size='small'
                placeholder='Search by EMP ID / name'
                value={searchTerm}
                onChange={event => setSearchTerm(event.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start'>
                      <SearchRoundedIcon
                        sx={{ fontSize: 18, color: '#9CA3AF' }}
                      />
                    </InputAdornment>
                  ),
                  sx: {
                    fontSize: 13,
                    height: 40,
                    borderRadius: 1,
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#D1D5DB',
                    },
                  },
                }}
                sx={{
                  minWidth: 240,
                }}
              />

              <ExportDropdown
                options={[
                  { label: 'Export as PDF', onClick: () => undefined },
                  { label: 'Export as Excel', onClick: () => undefined },
                ]}
              />

              <Button
                variant='contained'
                size='small'
                startIcon={<AddCircleOutlineIcon sx={{ fontSize: 18 }} />}
                sx={{
                  textTransform: 'none',
                  borderRadius: 1,
                  fontSize: 13,
                  backgroundColor: '#1A165B',
                  '&:hover': { backgroundColor: '#130F3B' },
                  height: 40,
                  px: 2.5,
                }}
                onClick={() => setIsAddOpen(true)}
              >
                Add Deduction
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Table */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            borderRadius: 0,
            border: 'none',
            padding: 2,
            margin: 0,
          }}
        >
          <DeductionList
            searchTerm={searchTerm}
            statusFilter={statusFilter}
            isAddOpen={isAddOpen}
            onAddClose={() => setIsAddOpen(false)}
          />
        </Box>
      </Paper>
    </Box>
  );
});

DeductionPage.displayName = 'DeductionPage';

export default DeductionPage;
