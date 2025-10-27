import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import {
  Box,
  IconButton,
  Avatar,
  Fade,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import React, { useRef, useState, useEffect } from 'react';

const AvatarUploader: React.FC = () => {
  const [showActions, setShowActions] = useState(false);
  const [imgUrl, setImgUrl] = useState<string | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const actionBoxRef = useRef<HTMLDivElement>(null);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Handle outside click to close action box
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        actionBoxRef.current &&
        !actionBoxRef.current.contains(event.target as Node)
      ) {
        setShowActions(false);
      }
    };

    if (showActions) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showActions]);

  const handleCameraClick = () => {
    fileInputRef.current?.click();
    setShowActions(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImgUrl(url);
    }
  };

  const handleDelete = () => {
    setImgUrl(undefined);
    setShowActions(false);
  };

  return (
    <Box
      sx={{
        position: 'relative',
        width: isMobile ? 100 : 140,
        height: isMobile ? 100 : 140,
      }}
    >
      {/* Avatar */}
      <Avatar
        src={imgUrl}
        alt='User profile image'
        sx={{
          width: '100%',
          height: '100%',
          bgcolor: '#e0e0e0',
          fontSize: 48,
          border: '2px solid #ddd',
          transition: 'box-shadow 0.3s ease',
          '&:hover': {
            boxShadow: '0 0 0 3px rgba(0,0,0,0.1)',
          },
        }}
      />

      {/* Plus Icon */}
      {!showActions && (
        <Tooltip title='Edit avatar'>
          <IconButton
            aria-label='Edit avatar'
            onClick={() => setShowActions(true)}
            sx={{
              position: 'absolute',
              bottom: 10,
              right: 10,
              padding: 0.5,
              color: '#555',
              backgroundColor: '#f5f5f5ff',
              borderRadius: '50%',
              boxShadow: 2,
              '&:hover': {
                backgroundColor: '#f5f5f5ff',
                transform: 'scale(1.1)',
              },
            }}
          >
            <AddIcon fontSize='small' />
          </IconButton>
        </Tooltip>
      )}

      {/* Camera & Delete Icons */}
      <Fade in={showActions}>
        <Box
          ref={actionBoxRef}
          sx={{
            position: 'absolute',
            bottom: 10,
            right: 10,
            display: 'flex',
            gap: 1,
            bgcolor: '#fff',
            borderRadius: 2,
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
            padding: '4px 6px',
            alignItems: 'center',
          }}
        >
          <Tooltip title='Upload image'>
            <IconButton
              aria-label='Upload image'
              size='small'
              onClick={handleCameraClick}
            >
              <PhotoCameraIcon fontSize='small' />
            </IconButton>
          </Tooltip>
          <Tooltip title='Delete image'>
            <IconButton
              aria-label='Delete image'
              size='small'
              color='error'
              sx={{ padding: '4px' }}
              onClick={handleDelete}
            >
              <DeleteIcon fontSize='small' />
            </IconButton>
          </Tooltip>
        </Box>
      </Fade>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type='file'
        accept='image/*'
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </Box>
  );
};

export default AvatarUploader;
