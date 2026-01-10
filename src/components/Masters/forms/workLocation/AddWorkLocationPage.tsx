import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  MenuItem,
  Typography,
} from '@mui/material';
import React, { useState } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
}

const AddWorkLocationModal: React.FC<Props> = ({ open, onClose }) => {
  const [formData, setFormData] = useState({
    locationName: '',
    altitude: '',
    latitude: '',
    street: '',
    pincode: '',
    country: 'India',
    state: '',
    city: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='sm'
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          overflow: 'hidden',
          maxWidth: 500,
          mx: 'auto',
        },
      }}
    >
      <DialogTitle
        sx={{
          m: 0,
          px: 2.5,
          py: 1.2,
          backgroundColor: '#1A165B',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 16,
          fontWeight: 600,
        }}
      >
        Add Work Location
        <IconButton onClick={onClose} size='small' sx={{ color: '#FFFFFF' }}>
          <CloseRoundedIcon fontSize='small' />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          px: { xs: 2, md: 2.5 },
          pt: 5,
          pb: 2,
          backgroundColor: '#F9F8FF',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          {/* Location name */}
          <TextField
            fullWidth
            size='small'
            label='Location Name'
            placeholder='Adyar'
            name='locationName'
            value={formData.locationName}
            onChange={handleChange}
            InputLabelProps={{
              sx: { fontSize: 11 },
            }}
            sx={{
              '& .MuiInputBase-input': { fontSize: 12 },
            }}
          />

          {/* Altitude / Latitude */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              gap: 2,
            }}
          >
            <TextField
              fullWidth
              size='small'
              label='Altitude'
              placeholder='12.9791'
              name='altitude'
              value={formData.altitude}
              onChange={handleChange}
              InputLabelProps={{
                sx: { fontSize: 11 },
              }}
              sx={{
                '& .MuiInputBase-input': { fontSize: 12 },
              }}
            />
            <TextField
              fullWidth
              size='small'
              label='Latitude'
              placeholder='80.2180'
              name='latitude'
              value={formData.latitude}
              onChange={handleChange}
              InputLabelProps={{
                sx: { fontSize: 11 },
              }}
              sx={{
                '& .MuiInputBase-input': { fontSize: 12 },
              }}
            />
          </Box>

          {/* Map area with search + "Use my location" */}
          <Box
            sx={{
              position: 'relative',
              borderRadius: 1.5,
              overflow: 'hidden',
              border: '1px solid #E3E2F5',
              background:
                'linear-gradient(135deg, #E5E7EB 0%, #F3F4F6 50%, #E5E7EB 100%)',
              height: 180,
              mb: 1,
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                top: 12,
                left: 12,
                right: 12,
                display: 'flex',
                gap: 1.5,
                zIndex: 1,
              }}
            >
              <TextField
                variant='outlined'
                size='small'
                placeholder='Search by location'
                fullWidth
                sx={{
                  backgroundColor: '#FFFFFF',
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 999,
                    px: 1.5,
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <SearchIcon
                      fontSize='small'
                      sx={{ color: '#6B7280', mr: 1 }}
                    />
                  ),
                }}
              />
              <Button
                variant='outlined'
                size='small'
                startIcon={<MyLocationIcon />}
                sx={{
                  textTransform: 'none',
                  whiteSpace: 'nowrap',
                  borderRadius: 999,
                  borderColor: '#D4D4DD',
                  color: '#374151',
                  px: 2,
                  backgroundColor: '#FFFFFF',
                }}
              >
                Use my location
              </Button>
            </Box>

            {/* Map pin placeholder */}
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -100%)',
                width: 16,
                height: 16,
                borderRadius: '50%',
                backgroundColor: '#EF4444',
                boxShadow: '0 4px 10px rgba(0,0,0,0.25)',
              }}
            />
          </Box>

          {/* Street / Pincode */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              gap: 2,
            }}
          >
            <TextField
              fullWidth
              size='small'
              label='Street Name'
              placeholder='Kamaraj nagar'
              name='street'
              value={formData.street}
              onChange={handleChange}
              InputLabelProps={{
                sx: { fontSize: 11 },
              }}
              sx={{
                '& .MuiInputBase-input': { fontSize: 12 },
              }}
            />
            <TextField
              fullWidth
              size='small'
              label='Pincode'
              placeholder='761003'
              name='pincode'
              value={formData.pincode}
              onChange={handleChange}
              InputLabelProps={{
                sx: { fontSize: 11 },
              }}
              sx={{
                '& .MuiInputBase-input': { fontSize: 12 },
              }}
            />
          </Box>

          {/* Country / State / City */}
          <TextField
            select
            fullWidth
            size='small'
            label='Select Country'
            placeholder='India'
            name='country'
            value={formData.country}
            onChange={handleChange}
            InputLabelProps={{
              sx: { fontSize: 11 },
            }}
            sx={{
              '& .MuiInputBase-input': { fontSize: 12 },
            }}
          >
            <MenuItem value='India'>India</MenuItem>
          </TextField>
          <TextField
            select
            fullWidth
            size='small'
            label='Select State'
            placeholder='Tamil Nadu'
            name='state'
            value={formData.state}
            onChange={handleChange}
            InputLabelProps={{
              sx: { fontSize: 11 },
            }}
            sx={{
              '& .MuiInputBase-input': { fontSize: 12 },
            }}
          >
            <MenuItem value='Tamil Nadu'>Tamil Nadu</MenuItem>
          </TextField>
          <TextField
            select
            fullWidth
            size='small'
            label='Select City'
            placeholder='Chennai'
            name='city'
            value={formData.city}
            onChange={handleChange}
            InputLabelProps={{
              sx: { fontSize: 11 },
            }}
            sx={{
              '& .MuiInputBase-input': { fontSize: 12 },
            }}
          >
            <MenuItem value='Chennai'>Chennai</MenuItem>
          </TextField>
        </Box>
      </DialogContent>

      <Box
        sx={{
          px: { xs: 2.5, md: 3 },
          pt: 1.5,
          pb: 2.5,
          borderTop: '1px solid #E3E2F5',
          backgroundColor: '#FFFFFF',
        }}
      >
        <Button
          variant='contained'
          fullWidth
          onClick={() => console.log('Save', formData)}
          sx={{
            textTransform: 'none',
            borderRadius: 1.5,
            py: 1,
            fontSize: 14,
            fontWeight: 600,
            backgroundColor: '#1A165B',
            '&:hover': { backgroundColor: '#130F3B' },
          }}
        >
          Save
        </Button>
      </Box>
    </Dialog>
  );
};

export default AddWorkLocationModal;
