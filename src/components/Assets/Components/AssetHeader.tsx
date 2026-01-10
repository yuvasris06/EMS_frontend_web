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
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

import ExportDropdown from '../../Employee/Components/ExportDropdown';

interface AssetHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  totalAssets: number;
  onExport: () => void;
  onAddAsset: () => void;
}

const AssetHeader: React.FC<AssetHeaderProps> = React.memo(
  ({ search, onSearchChange, totalAssets, onExport, onAddAsset }) => {
    const navigate = useNavigate();
    const [searchInput, setSearchInput] = useState(search);
    const debounceTimerRef = useRef<number | undefined>(undefined);

    useEffect(() => {
      setSearchInput(search);
    }, [search]);

    useEffect(() => {
      return () => {
        if (debounceTimerRef.current) {
          window.clearTimeout(debounceTimerRef.current);
        }
      };
    }, []);

    const handleSearchInput = useCallback(
      (value: string) => {
        setSearchInput(value);
        if (debounceTimerRef.current) {
          window.clearTimeout(debounceTimerRef.current);
        }
        debounceTimerRef.current = window.setTimeout(() => {
          onSearchChange(value);
        }, 300);
      },
      [onSearchChange]
    );

    const handleKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
          if (debounceTimerRef.current) {
            window.clearTimeout(debounceTimerRef.current);
          }
          onSearchChange(searchInput);
        }
      },
      [searchInput, onSearchChange]
    );

    return (
      <Stack spacing={{ xs: 2, md: 3 }}>
        <Breadcrumbs separator='›' aria-label='breadcrumb'>
          <Typography
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              cursor: 'pointer',
              fontSize: { xs: 12, md: 14 },
            }}
            onClick={() => navigate('/dashboard')}
          >
            <HomeIcon sx={{ fontSize: { xs: 16, md: 20 } }} />
          </Typography>
          <Typography
            color='text.primary'
            sx={{ fontSize: { xs: 12, md: 14 } }}
          >
            Assets
          </Typography>
        </Breadcrumbs>

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', md: 'center' },
            gap: { xs: 2, md: 2 },
          }}
        >
          <Stack
            direction='row'
            spacing={1}
            alignItems='center'
            sx={{ width: { xs: '100%', md: 'auto' } }}
          >
            <Inventory2OutlinedIcon
              sx={{ color: '#1A165B', fontSize: { xs: 20, md: 24 } }}
            />
            <Box>
              <Typography
                variant='h6'
                fontWeight={600}
                color='text.primary'
                sx={{ fontSize: { xs: 16, md: 20 } }}
              >
                Asset Inventory
              </Typography>
              <Typography
                variant='body2'
                color='text.secondary'
                sx={{ fontSize: { xs: 11, md: 14 } }}
              >
                {totalAssets} assets tracked
              </Typography>
            </Box>
          </Stack>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={{ xs: 1.5, sm: 1 }}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            sx={{ width: { xs: '100%', md: 'auto' } }}
          >
            <TextField
              placeholder='Search by Asset ID/name'
              size='small'
              value={searchInput}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <SearchIcon
                      sx={{ fontSize: { xs: 16, md: 20 }, color: '#8C8AA0' }}
                    />
                  </InputAdornment>
                ),
              }}
              sx={{
                width: { xs: '100%', sm: 'auto' },
                minWidth: { xs: '100%', sm: 260 },
                '& .MuiOutlinedInput-root': {
                  height: { xs: 36, md: 40 },
                  borderRadius: 1,
                  fontSize: { xs: 13, md: 14 },
                },
              }}
              onChange={event => handleSearchInput(event.target.value)}
              onKeyDown={handleKeyDown}
            />

            <Box sx={{ flexShrink: 0, width: { xs: '100%', sm: 'auto' } }}>
              <ExportDropdown
                options={[
                  { label: 'Export as PDF', onClick: onExport },
                  { label: 'Export as Excel', onClick: onExport },
                ]}
              />
            </Box>

            <Button
              variant='contained'
              startIcon={
                <AddCircleOutlineIcon sx={{ fontSize: { xs: 16, md: 20 } }} />
              }
              onClick={onAddAsset}
              sx={{
                height: { xs: 36, md: 40 },
                textTransform: 'none',
                borderRadius: 1,
                px: { xs: 2, md: 2.5 },
                backgroundColor: '#1A165B',
                color: '#fff',
                fontWeight: 600,
                fontSize: { xs: 13, md: 14 },
                width: { xs: '100%', sm: 'auto' },
              }}
            >
              Add asset
            </Button>
          </Stack>
        </Box>
      </Stack>
    );
  }
);

AssetHeader.displayName = 'AssetHeader';

export default AssetHeader;
