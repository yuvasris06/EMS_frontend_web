import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { Box, Dialog, DialogContent, DialogTitle, IconButton, Typography } from '@mui/material';
import React from 'react';

import type { WorkLocationRecord } from './WorkLocationPage';

interface ViewWorkLocationProps {
  open: boolean;
  onClose: () => void;
  record: WorkLocationRecord | null;
}

const ViewWorkLocationPage: React.FC<ViewWorkLocationProps> = ({
  open,
  onClose,
  record,
}) => {
  if (!record) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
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
        View Detail
        <IconButton onClick={onClose} size="small" sx={{ color: '#FFFFFF' }}>
          <CloseRoundedIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          px: 2.5,
          pt: 2.5,
          pb: 2.5,
          backgroundColor: '#F9F8FF',
        }}
      >
        {/* Map preview */}
        <Box
          sx={{
            borderRadius: 1.5,
            overflow: 'hidden',
            border: '1px solid #E3E2F5',
            background:
              'linear-gradient(135deg, #E5E7EB 0%, #F3F4F6 50%, #E5E7EB 100%)',
            height: 200,
            mb: 2,
            mt: 2,
            position: 'relative',
          }}
        >
          {/* Pin */}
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

        {/* Details card */}
        <Box
          sx={{
            borderRadius: 1.5,
            border: '1px solid #E3E2F5',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 10px 30px rgba(15,15,40,0.06)',
            px: 2.5,
            py: 2,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            rowGap: 1.5,
            columnGap: 4,
            fontSize: 12,
          }}
        >
          <DetailRow
            label="Location Name"
            value={record.locationName}
          />
          <DetailRow
            label="Altitude"
            value={record.altitude}
          />

          <DetailRow
            label="Street Name"
            value={record.street}
          />
          <DetailRow
            label="Latitude"
            value={record.latitude}
          />

          <DetailRow
            label="Select Country"
            value={record.country}
          />
          <DetailRow
            label="Select State"
            value={record.state}
          />

          <DetailRow
            label="Select City"
            value={record.city}
          />
          <DetailRow
            label="Pincode"
            value={record.pincode}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
};

const DetailRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <Box sx={{ display: 'flex', gap: 1.5 }}>
    <Typography
      sx={{
        fontWeight: 600,
        color: '#1F2937',
        minWidth: 90,
        fontSize: 12,
      }}
    >
      {label}
    </Typography>
    <Typography
      sx={{
        color: '#4B5563',
        fontSize: 12,
      }}
    >
      {value || '-'}
    </Typography>
  </Box>
);

export default ViewWorkLocationPage;


