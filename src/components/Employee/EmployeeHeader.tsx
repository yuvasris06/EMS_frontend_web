import React from 'react';
import { Box, Typography, TextField, Button, Breadcrumbs } from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import FilterListIcon from '@mui/icons-material/FilterList';

const EmployeeHeader = () => {
  return (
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
      {/* Left: Breadcrumb + Title */}
      <Box>
        <Breadcrumbs separator="›" aria-label="breadcrumb">
          <Typography sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <HomeIcon fontSize="small" />
          </Typography>
          <Typography color="text.primary">Employees</Typography>
        </Breadcrumbs>
      </Box>

      {/* Right: Actions */}
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search by EMP ID/name/email/location"
          size="small"
          sx={{ minWidth: 250 }}
        />
        <Button  sx={{ backgroundColor: '#D4D2ED', color: 'black',borderColor: '#000000ff'}}>Import</Button>
        <Button sx={{ backgroundColor: '#D4D2ED', color: 'black',borderColor: '#000000ff'}}>Export</Button>
        <Button sx={{ backgroundColor: '#1A165B', color: '#fff',borderColor: '#1A165B'}}startIcon={<FilterListIcon />}></Button>
        <Button sx={{ backgroundColor: '#1A165B', color: '#fff',borderColor: '#1A165B'}}>Add new</Button>
      </Box>
    </Box>
  );
};

export default EmployeeHeader;
