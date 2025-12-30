import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import React from 'react';

interface MasterFormCardProps {
  readonly title: string;
  readonly onCancel?: () => void;
  readonly onSave?: () => void;
  readonly children: React.ReactNode;
}

const MasterFormCard: React.FC<MasterFormCardProps> = ({
  title,
  onCancel,
  onSave,
  children,
}) => {
  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        borderRadius: 2,
        boxShadow: '0px 18px 60px rgba(15, 15, 40, 0.08)',
        border: '1px solid #E6E3F6',
        overflow: 'hidden',
        minHeight: 0,
        minWidth: 0,
        maxWidth: { xs: '100%', lg: 730 },
        width: '100%',
        alignSelf: { xs: 'stretch', md: 'flex-start' },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #E4E1F5',
          px: { xs: 2, md: 3 },
          py: { xs: 1.5, md: 2 },
          backgroundColor: '#fff',
        }}
      >
        <Typography fontWeight={700} sx={{ color: '#16103A', fontSize: 16 }}>
          {title}
        </Typography>
      </Box>

      <Box
        component="form"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          px: { xs: 2, md: 3 },
          py: { xs: 2, md: 3 },
          overflowY: 'auto',
          minHeight: 0,
        }}
        onSubmit={event => {
          event.preventDefault();
          if (onSave) {
            onSave();
          }
        }}
      >
        {children}

        <Stack
          direction="row"
          spacing={1.5}
          justifyContent="flex-end"
          sx={{ mt: 1.5 }}
        >
          <Button
            variant="outlined"
            size="small"
            onClick={onCancel}
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              px: 2.5,
              fontSize: 13,
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            size="small"
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              px: 2.5,
              fontSize: 13,
              backgroundColor: '#1E1A55',
              '&:hover': { backgroundColor: '#15103C' },
            }}
          >
            Save
          </Button>
        </Stack>
      </Box>
    </Box>
  );
};

export default MasterFormCard;


