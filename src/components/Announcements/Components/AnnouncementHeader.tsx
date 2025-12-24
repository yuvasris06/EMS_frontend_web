import AddIcon from '@mui/icons-material/Add';
import HomeIcon from '@mui/icons-material/Home';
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

interface AnnouncementHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  onAddAnnouncement: () => void;
}

const AnnouncementHeader: React.FC<AnnouncementHeaderProps> = ({
  search,
  onSearchChange,
  onAddAnnouncement,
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
        <Typography color='text.primary' sx={{ fontSize: { xs: 12, md: 14 } }}>
          Announcement
        </Typography>
      </Breadcrumbs>

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: { xs: 'flex-start', sm: 'flex-end' },
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: { xs: 1.5, sm: 2 },
        }}
      >
        <TextField
          placeholder='Search by title'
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
            width: { xs: '100%', sm: 240 },
            '& .MuiOutlinedInput-root': {
              height: { xs: 36, md: 40 },
              borderRadius: 1,
              fontSize: { xs: 13, md: 14 },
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

        <Button
          variant='contained'
          startIcon={<AddIcon sx={{ fontSize: { xs: 16, md: 20 } }} />}
          onClick={onAddAnnouncement}
          sx={{
            height: { xs: 36, md: 40 },
            textTransform: 'none',
            borderRadius: 1,
            px: { xs: 2, md: 2.5 },
            backgroundColor: '#1E1B4B',
            color: '#fff',
            fontWeight: 500,
            fontSize: { xs: 12, md: 13 },
            width: { xs: '100%', sm: 'auto' },
            '&:hover': {
              backgroundColor: '#2D2A5B',
            },
          }}
        >
          Add Announcement
        </Button>
      </Box>
    </Stack>
  );
};

export default AnnouncementHeader;
