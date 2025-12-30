import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from '@mui/material';
import React from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  record: {
    title: string;
    description: string;
    daysPerYear?: string | number;
    perYear?: string;
    enableCarryOver?: boolean;
    notApplicableAfter?: boolean;
  } | null;
}

const ViewLeaveCategoriesPage: React.FC<Props> = ({
  open,
  onClose,
  record,
}) => {
  if (!record) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='xs'
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          overflow: 'hidden',
          maxWidth: 480,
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
        <IconButton onClick={onClose} size='small' sx={{ color: '#FFFFFF' }}>
          <CloseRoundedIcon fontSize='small' />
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
        <Box
          sx={{
            borderRadius: 1.5,
            border: '1px solid #E3E2F5',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 10px 30px rgba(15,15,40,0.06)',
            px: 2.5,
            py: 2,
            display: 'flex',
            flexDirection: 'column',
            rowGap: 1.5,
            fontSize: 12,
            pt: 2,
            mt: 2,
          }}
        >
          <DetailRow label='Title' value={record.title} />
          <DetailRow label='Description' value={record.description} multiline />
          <DetailRow
            label='No of Days / Year'
            value={
              record.daysPerYear != null ? String(record.daysPerYear) : '-'
            }
          />
          <DetailRow label='Per Year' value={record.perYear ?? 'Calendar'} />
          <DetailRow
            label='Enable Leave Carry Over'
            value={record.enableCarryOver ? 'Yes' : 'No'}
          />
          <DetailRow
            label='Not Applicable after Leave Days Date Passed'
            value={record.notApplicableAfter ? 'Yes' : 'No'}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
};

const DetailRow: React.FC<{
  label: string;
  value: string;
  multiline?: boolean;
}> = ({ label, value, multiline }) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'row',
      gap: 1.5,
      alignItems: multiline ? 'flex-start' : 'center',
    }}
  >
    <Typography
      sx={{
        fontWeight: 600,
        color: '#1F2937',
        minWidth: 110,
        fontSize: 12,
      }}
    >
      {label}:
    </Typography>
    <Typography
      sx={{
        color: '#4B5563',
        fontSize: 12,
        whiteSpace: multiline ? 'normal' : 'nowrap',
      }}
    >
      {value || '-'}
    </Typography>
  </Box>
);

export default ViewLeaveCategoriesPage;
