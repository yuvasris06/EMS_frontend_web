import FileUploadIcon from '@mui/icons-material/FileUpload';
import FilterListIcon from '@mui/icons-material/FilterList';
import HomeIcon from '@mui/icons-material/Home';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import {
  Box,
  Typography,
  TextField,
  Button,
  Breadcrumbs,
  Drawer,
  useTheme,
  Select,
  MenuItem,
} from '@mui/material';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useEmployeeFilterStore } from '../../../store/useEmployeeFilterStore';

import EmployeeFilterPanel from './EmployeeFilterPanel';
import ExportDropdown from './ExportDropdown';
import ImportModal from './ImportModal';

const EmployeeHeader = () => {
  const navigate = useNavigate();
  const [openImport, setOpenImport] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const theme = useTheme();
  const setFilters = useEmployeeFilterStore(s => s.setFilters);
  const triggerFetch = useEmployeeFilterStore(s => s.triggerFetch);
  const [searchInput, setSearchInput] = useState('');
  const [sort, setSort] = useState('');
  const [debounceTimer, setDebounceTimer] = useState<number | undefined>(
    undefined
  );

  const handleExportPDF = () => {
    // TODO: Implement PDF export functionality
  };

  const handleExportExcel = () => {
    // TODO: Implement Excel export functionality
  };

  return (
    <>
      <ImportModal open={openImport} onClose={() => setOpenImport(false)} />

      <Drawer
        anchor='right'
        open={showFilter}
        onClose={() => setShowFilter(false)}
        PaperProps={{
          sx: {
            width: 280,
            boxShadow: 3,
            borderRadius: '4px 0 0 4px',
          },
        }}
      >
        <EmployeeFilterPanel onClose={() => setShowFilter(false)} />
      </Drawer>

      {/* Header Layout */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 2,
          [theme.breakpoints.up('md')]: {
            flexDirection: 'row',
          },
          [theme.breakpoints.down('md')]: {
            flexDirection: 'column',
            alignItems: 'flex-start',
          },
        }}
      >
        {/* Breadcrumbs Section */}
        <Box sx={{ flex: 1 }}>
          <Breadcrumbs separator='›' aria-label='breadcrumb'>
            <Typography
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                cursor: 'pointer',
              }}
              onClick={() => navigate('/dashboard')}
            >
              <HomeIcon fontSize='small' />
            </Typography>
            <Typography color='text.primary' sx={{ fontSize: 14 }}>
              Employee
            </Typography>
          </Breadcrumbs>
        </Box>

        {/* Search + Actions Section */}
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            flexWrap: 'nowrap',
            overflowX: 'auto',
            width: '100%',
            paddingBottom: 1,
            alignItems: 'center',
            [theme.breakpoints.up('md')]: {
              width: 'auto',
              overflowX: 'visible',
            },
            '&::-webkit-scrollbar': {
              display: 'none',
            },
          }}
        >
          <TextField
            placeholder='Name / Email / Employee Code'
            size='small'
            value={searchInput}
            sx={{
              height: 40,
              minWidth: 240,
              flexShrink: 0,
              '& .MuiOutlinedInput-root': {
                height: '100%',
                borderRadius: 1,
                fontSize: 14,
                paddingRight: 0,
              },
              '& input': {
                padding: '10px 12px',
              },
              [theme.breakpoints.down('sm')]: {
                minWidth: 180,
                fontSize: 12,
                height: 36,
              },
            }}
            onChange={e => {
              const val = e.target.value;
              setSearchInput(val);
              if (debounceTimer) window.clearTimeout(debounceTimer);
              const t = window.setTimeout(() => {
                setFilters({ search: val });
                triggerFetch();
              }, 350);
              setDebounceTimer(t);
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                if (debounceTimer) window.clearTimeout(debounceTimer);
                triggerFetch();
              }
            }}
          />

          <Select
            size='small'
            value={sort}
            displayEmpty
            onChange={e => {
              setSort(e.target.value as string);
              setFilters({ sort: e.target.value as string });
              triggerFetch();
            }}
            sx={{
              height: 40,
              minWidth: 140,
              backgroundColor: '#F5F5F5',
              borderRadius: 1,
              fontSize: 14,
            }}
          >
            <MenuItem value=''>Sort</MenuItem>
            <MenuItem value='asc'>Name A→Z</MenuItem>
            <MenuItem value='desc'>Name Z→A</MenuItem>
          </Select>

          <Button
            startIcon={<FileUploadIcon fontSize='small' />}
            onClick={() => setOpenImport(true)}
            sx={{
              height: 40,
              minWidth: 80,
              fontSize: 14,
              textTransform: 'none',
              borderRadius: 1,
              px: 2,
              backgroundColor: '#D4D2ED',
              color: '#000',
              border: '1px solid #5856566c',
              flexShrink: 0,
              [theme.breakpoints.down('sm')]: {
                height: 36,
                minWidth: 70,
                fontSize: 11,
              },
            }}
          >
            Import
          </Button>

          <Box sx={{ flexShrink: 0 }}>
            <ExportDropdown
              options={[
                { label: 'Export as PDF', onClick: handleExportPDF },
                { label: 'Export as Excel', onClick: handleExportExcel },
              ]}
            />
          </Box>

          <Button
            onClick={() => setShowFilter(true)}
            sx={{
              height: 40,
              minWidth: 40,
              padding: 0,
              backgroundColor: '#1A165B',
              color: '#fff',
              borderRadius: 1,
              flexShrink: 0,
              [theme.breakpoints.down('sm')]: {
                height: 36,
                minWidth: 32,
              },
            }}
          >
            <FilterListIcon fontSize='small' />
          </Button>

          <Button
            startIcon={<PersonAddAltIcon fontSize='small' />}
            onClick={() => navigate('/employees/create')}
            sx={{
              height: 40,
              minWidth: 90,
              fontSize: 14,
              textTransform: 'none',
              borderRadius: 1,
              px: 2,
              backgroundColor: '#1A165B',
              color: '#fff',
              flexShrink: 0,
              [theme.breakpoints.down('sm')]: {
                height: 36,
                minWidth: 70,
                fontSize: 11,
              },
            }}
          >
            Add new
          </Button>
        </Box>
      </Box>
    </>
  );
};

export default EmployeeHeader;
