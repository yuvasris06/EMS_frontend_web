import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { Box, Typography, IconButton, Tooltip } from '@mui/material';
import React from 'react';

interface DepartmentCardProps {
  name: string;
  orgUnitId?: string;
  onEdit?: (orgUnitId: string) => void;
  onDelete?: (orgUnitId: string) => void;
}

const DepartmentCard: React.FC<DepartmentCardProps> = React.memo(
  ({ name, orgUnitId, onEdit, onDelete }) => {
    return (
      <Box
        sx={{
          minWidth: 150,
          maxWidth: 180,
          bgcolor: '#1E1B4B', // Dark blue background (like in reference)
          color: '#fff',
          borderRadius: 1.5,
          px: 2,
          py: 1.5,
          textAlign: 'center',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.15)',
          mx: 'auto',
          position: 'relative',
          '&:hover .edit-delete-buttons': {
            opacity: 1,
          },
        }}
      >
        <Typography
          sx={{
            fontWeight: 600,
            fontSize: 13,
            color: '#fff',
          }}
        >
          {name}
        </Typography>
        {(onEdit || onDelete) && orgUnitId && (
          <Box
            className='edit-delete-buttons'
            sx={{
              position: 'absolute',
              top: 4,
              right: 4,
              display: 'flex',
              gap: 0.5,
              opacity: 0,
              transition: 'opacity 0.2s',
            }}
          >
            {onEdit && (
              <Tooltip title='Edit'>
                <IconButton
                  size='small'
                  onClick={e => {
                    e.stopPropagation();
                    onEdit(orgUnitId);
                  }}
                  sx={{
                    color: '#fff',
                    bgcolor: 'rgba(255,255,255,0.2)',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.3)' },
                    width: 24,
                    height: 24,
                  }}
                >
                  <EditIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Tooltip>
            )}
            {onDelete && (
              <Tooltip title='Delete'>
                <IconButton
                  size='small'
                  onClick={e => {
                    e.stopPropagation();
                    onDelete(orgUnitId);
                  }}
                  sx={{
                    color: '#fff',
                    bgcolor: 'rgba(255,0,0,0.3)',
                    '&:hover': { bgcolor: 'rgba(255,0,0,0.5)' },
                    width: 24,
                    height: 24,
                  }}
                >
                  <DeleteIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        )}
      </Box>
    );
  }
);

DepartmentCard.displayName = 'DepartmentCard';

export default DepartmentCard;
