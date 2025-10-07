import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  TextField,
  Button,
  Breadcrumbs,
  Drawer,
} from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import FilterListIcon from '@mui/icons-material/FilterList';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import ImportModal from './ImportModal';
import ExportDropdown from './ExportDropdown';
import EmployeeFilterPanel from './EmployeeFilterPanel';

const EmployeeHeader = () => {
  const navigate = useNavigate();
  const [openImport, setOpenImport] = useState(false);
  const [showFilter, setShowFilter] = useState(false);

  const handleExportPDF = () => {
    console.log('Exporting as PDF...');
  };

  const handleExportExcel = () => {
    console.log('Exporting as Excel...');
  };

  return (
    <>
      {/* Import Modal */}
      <ImportModal open={openImport} onClose={() => setOpenImport(false)} />

      {/* Filter Drawer */}
      <Drawer
        anchor="right"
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
        <EmployeeFilterPanel />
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
        }}
      >
        {/* Breadcrumbs */}
        <Box>
          <Breadcrumbs separator="›" aria-label="breadcrumb">
            <Typography
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                cursor: 'pointer',
              }}
              onClick={() => navigate('/dashboard')}
            >
              <HomeIcon fontSize="small" />
            </Typography>
            <Typography color="text.primary" sx={{ fontSize: 14 }}>
              Employee
            </Typography>
          </Breadcrumbs>
        </Box>

        {/* Search + Actions */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <TextField
            placeholder="Search by EMP ID/name/email/location"
            size="small"
            sx={{
              minWidth: 280,
              '& .MuiOutlinedInput-root': {
                borderRadius: 1,
                fontSize: 14,
              },
            }}
          />

          <Button
            startIcon={<FileUploadIcon />}
            onClick={() => setOpenImport(true)}
            sx={{
              backgroundColor: '#D4D2ED',
              color: '#000',
              textTransform: 'none',
              borderRadius: 1,
              border: '1px solid #5856566c',
            }}
          >
            Import
          </Button>

          <ExportDropdown
            options={[
              { label: 'Export as PDF', onClick: handleExportPDF },
              { label: 'Export as Excel', onClick: handleExportExcel },
            ]}
          />

          <Button
            onClick={() => setShowFilter(true)}
            sx={{
              backgroundColor: '#1A165B',
              color: '#fff',
              borderRadius: 1,
              minWidth: 40,
            }}
          >
            <FilterListIcon fontSize="small" />
          </Button>

          <Button
            startIcon={<PersonAddAltIcon />}
            sx={{
              backgroundColor: '#1A165B',
              color: '#fff',
              textTransform: 'none',
              borderRadius: 1,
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
