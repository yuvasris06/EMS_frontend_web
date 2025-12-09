import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import HomeIcon from '@mui/icons-material/Home';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  Breadcrumbs,
  Button,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ExportDropdown from '../../Employee/Components/ExportDropdown';

interface AssetHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  totalAssets: number;
  onExport: () => void;
  onAddAsset: () => void;
}

const AssetHeader: React.FC<AssetHeaderProps> = ({
  search,
  onSearchChange,
  totalAssets,
  onExport,
  onAddAsset,
}) => {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState(search);
  const [debounceTimer, setDebounceTimer] = useState<number | undefined>(
    undefined
  );

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const handleSearchInput = (value: string) => {
    setSearchInput(value);
    if (debounceTimer) window.clearTimeout(debounceTimer);
    const timer = window.setTimeout(() => {
      onSearchChange(value);
    }, 300);
    setDebounceTimer(timer);
  };

  return (
    <Stack spacing={3}>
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
          Assets
        </Typography>
      </Breadcrumbs>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', md: 'center' },
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Stack direction='row' spacing={1} alignItems='center'>
          <Inventory2OutlinedIcon sx={{ color: '#1A165B' }} />
          <Box>
            <Typography variant='h6' fontWeight={600} color='text.primary'>
              Asset Inventory
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {totalAssets} assets tracked
            </Typography>
          </Box>
        </Stack>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          alignItems='center'
        >
          <TextField
            placeholder='Search by Asset ID/name'
            size='small'
            value={searchInput}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <SearchIcon fontSize='small' sx={{ color: '#8C8AA0' }} />
                </InputAdornment>
              ),
            }}
            sx={{
              minWidth: { xs: '100%', sm: 260 },
              '& .MuiOutlinedInput-root': {
                height: 40,
                borderRadius: 1,
              },
            }}
            onChange={event => handleSearchInput(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter') {
                if (debounceTimer) window.clearTimeout(debounceTimer);
                onSearchChange(searchInput);
              }
            }}
          />

          <Box sx={{ flexShrink: 0 }}>
            <ExportDropdown
              options={[
                { label: 'Export as PDF', onClick: onExport },
                { label: 'Export as Excel', onClick: onExport },
              ]}
            />
          </Box>

          <Button
            variant='contained'
            startIcon={<AddCircleOutlineIcon fontSize='small' />}
            onClick={onAddAsset}
            sx={{
              height: 40,
              textTransform: 'none',
              borderRadius: 1,
              px: 2.5,
              backgroundColor: '#1A165B',
              color: '#fff',
              fontWeight: 600,
            }}
          >
            Add asset
          </Button>
        </Stack>
      </Box>
    </Stack>
  );
};

export default AssetHeader;
