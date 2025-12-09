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
          Announcement
        </Typography>
      </Breadcrumbs>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: { xs: 'flex-start', md: 'center' },
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <TextField
          placeholder='Search by title'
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
            width: { xs: 200, sm: 240 },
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

        <Button
          variant='contained'
          startIcon={<AddIcon fontSize='small' />}
          onClick={onAddAnnouncement}
          sx={{
            height: 40,
            textTransform: 'none',
            borderRadius: 1,
            px: 2.5,
            backgroundColor: '#1E1B4B',
            color: '#fff',
            fontWeight: 500,
            fontSize: 13,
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

