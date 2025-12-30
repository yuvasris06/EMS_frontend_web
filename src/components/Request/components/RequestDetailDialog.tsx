import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Typography,
} from '@mui/material';
import React from 'react';

import type { RequestRecord } from '../../Masters/forms/request/RequestPage';

type RequestDetailRecord = RequestRecord & {
  employeeId?: string;
  employeeName?: string;
  department?: string;
  email?: string;
  type?: string;
  subType?: string;
  date?: string;
  fromDate?: string;
  toDate?: string;
  reason?: string;
  attachmentName?: string;
  statusLabel?: 'Pending' | 'Approved' | 'Rejected';
};

interface Props {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly record: RequestDetailRecord | null;
  readonly onStatusChange?: (
    id: string,
    status: 'Pending' | 'Approved' | 'Rejected'
  ) => void;
}

const RequestDetailDialog: React.FC<Props> = ({
  open,
  onClose,
  record,
  onStatusChange,
}) => {
  if (!record) return null;

  const statusLabel: 'Pending' | 'Approved' | 'Rejected' =
    record.statusLabel ?? 'Pending';

  let statusColors: { bg: string; text: string; border: string } = {
    bg: '#FEF3C7',
    text: '#92400E',
    border: '#FBBF24',
  };
  if (statusLabel === 'Approved') {
    statusColors = { bg: '#DCFCE7', text: '#166534', border: '#22C55E' };
  } else if (statusLabel === 'Rejected') {
    statusColors = { bg: '#FEE2E2', text: '#B91C1C', border: '#F87171' };
  }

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
          maxWidth: 600,
          mx: 'auto',
        },
      }}
    >
      <DialogTitle
        sx={{
          m: 0,
          px: 3,
          py: 1.5,
          backgroundColor: '#1A165B',
          color: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 16,
          fontWeight: 600,
        }}
      >
        Request Details
        <IconButton onClick={onClose} size='small' sx={{ color: '#FFFFFF' }}>
          <CloseRoundedIcon fontSize='small' />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          px: 3,
          pt: 2.5,
          pb: 2.5,
          backgroundColor: '#F9F8FF',
        }}
      >
        {/* Header with employee info */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
            mt: 3,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                backgroundColor: '#E5E7EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                fontWeight: 600,
                color: '#111827',
              }}
            >
              {record.employeeName?.charAt(0) ?? 'A'}
            </Box>
            <Box>
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>
                {record.employeeName}
              </Typography>
              <Typography sx={{ fontSize: 12, color: '#6B7280' }}>
                {record.employeeId}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ textAlign: 'right' }}>
            <Typography
              sx={{ fontSize: 13, fontWeight: 500, color: '#111827' }}
            >
              {record.department}
            </Typography>
            <Typography sx={{ fontSize: 12, color: '#6B7280', mb: 0.5 }}>
              {record.email}
            </Typography>
            <Box
              sx={{
                px: 1.6,
                py: 0.3,
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 500,
                display: 'inline-block',
                backgroundColor: statusColors.bg,
                color: statusColors.text,
                border: `1px solid ${statusColors.border}`,
                textAlign: 'center',
                minWidth: 80,
              }}
            >
              {statusLabel}
            </Box>
          </Box>
        </Box>

        <Divider sx={{ my: 1.5 }} />

        {/* Request information */}
        <Typography
          sx={{ fontSize: 13, fontWeight: 600, mb: 1.5, color: '#111827' }}
        >
          Request Information
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            rowGap: 1,
            columnGap: 4,
            mb: 2,
          }}
        >
          <InfoRow label='Request Type' value={record.type ?? '-'} />
          <InfoRow label='From Date' value={record.fromDate ?? '-'} />
          <InfoRow label='SubType' value={record.subType ?? '-'} />
          <InfoRow label='To Date' value={record.toDate ?? '-'} />
          <InfoRow label='Date of Request' value={record.date ?? '-'} />
        </Box>

        {/* Reason */}
        <Typography
          sx={{ fontSize: 13, fontWeight: 600, mb: 0.5, color: '#111827' }}
        >
          Reason
        </Typography>
        <Box
          sx={{
            borderRadius: 1.5,
            border: '1px solid #E5E7EB',
            backgroundColor: '#FFFFFF',
            px: 1.5,
            py: 1,
            fontSize: 13,
            color: '#4B5563',
            minHeight: 80,
            mb: 2,
          }}
        >
          {record.reason || '-'}
        </Box>

        {/* Attachments */}
        {record.attachmentName && (
          <>
            <Typography
              sx={{ fontSize: 13, fontWeight: 600, mb: 0.5, color: '#111827' }}
            >
              Attachments
            </Typography>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                borderRadius: 999,
                border: '1px solid #D1D5DB',
                backgroundColor: '#F9FAFB',
                px: 1.5,
                py: 0.5,
                fontSize: 12,
                color: '#111827',
                mb: 2,
              }}
            >
              <PictureAsPdfOutlinedIcon
                sx={{ fontSize: 18, color: '#EF4444' }}
              />
              {record.attachmentName}
            </Box>
          </>
        )}

        {/* Actions */}
        {statusLabel === 'Pending' && (
          <Box
            sx={{
              mt: 1,
              display: 'flex',
              justifyContent: 'center',
              gap: 2,
            }}
          >
            <Button
              variant='contained'
              size='small'
              sx={{
                textTransform: 'none',
                borderRadius: 1.5,
                px: 3,
                fontSize: 13,
                backgroundColor: '#16A34A',
                '&:hover': { backgroundColor: '#15803D' },
              }}
              onClick={() => {
                if (onStatusChange) {
                  onStatusChange(record.id, 'Approved');
                }
              }}
            >
              Approve
            </Button>
            <Button
              variant='contained'
              size='small'
              sx={{
                textTransform: 'none',
                borderRadius: 1.5,
                px: 3,
                fontSize: 13,
                backgroundColor: '#DC2626',
                '&:hover': { backgroundColor: '#B91C1C' },
              }}
              onClick={() => {
                if (onStatusChange) {
                  onStatusChange(record.id, 'Rejected');
                }
              }}
            >
              Reject
            </Button>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
};

const InfoRow: React.FC<{ label: string; value?: string }> = ({
  label,
  value,
}) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
    <Typography sx={{ fontSize: 11, color: '#6B7280' }}>{label}</Typography>
    <Typography sx={{ fontSize: 13, color: '#111827', fontWeight: 500 }}>
      {value ?? '-'}
    </Typography>
  </Box>
);

export default RequestDetailDialog;
