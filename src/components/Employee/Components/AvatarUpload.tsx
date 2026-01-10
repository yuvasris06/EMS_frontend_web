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
  CircularProgress,
} from '@mui/material';
import React, { useRef, useState, useEffect } from 'react';

import { useFileStore } from '../../../store/useFileUploadStore';

interface AvatarUploaderProps {
  onUpload?: (url: string) => void; // rename for clarity
  initialUrl?: string;
}

const AvatarUploader: React.FC<AvatarUploaderProps> = ({
  onUpload,
  initialUrl,
}) => {
  const [showActions, setShowActions] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(
    initialUrl || null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const actionBoxRef = useRef<HTMLDivElement>(null);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const { uploadedFiles, uploadFileAction, removeFile, isLoading } =
    useFileStore();
  const displayedImage = uploadedFiles['photo']?.fileURL || localPreview || '';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        actionBoxRef.current &&
        !actionBoxRef.current.contains(event.target as Node)
      ) {
        setShowActions(false);
      }
    };
    if (showActions) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showActions]);

  const handleCameraClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLocalPreview(URL.createObjectURL(file));

    const res = await uploadFileAction(file, 'photo');
    if (res?.fileURL) {
      onUpload?.(res.fileURL);
      setLocalPreview(res.fileURL);
    }
  };

  const handleDelete = () => {
    removeFile('photo');
    setLocalPreview(null);
    onUpload?.('');
  };

  return (
    <Box
      sx={{
        position: 'relative',
        width: isMobile ? 100 : 140,
        height: isMobile ? 100 : 140,
      }}
    >
      <Avatar
        src={displayedImage}
        alt='User profile image'
        sx={{
          width: '100%',
          height: '100%',
          bgcolor: '#e0e0e0',
          fontSize: 48,
          border: '2px solid #ddd',
          overflow: 'hidden',
          '&:hover': { boxShadow: '0 0 0 3px rgba(0,0,0,0.1)' },
        }}
      >
        {isLoading && <CircularProgress size={40} />}
      </Avatar>

      {!showActions && !isLoading && (
        <Tooltip title='Edit avatar'>
          <IconButton
            onClick={() => setShowActions(true)}
            sx={{
              position: 'absolute',
              bottom: 10,
              right: 10,
              padding: 0.5,
              color: '#555',
              backgroundColor: '#f5f5f5',
              borderRadius: '50%',
              '&:hover': { transform: 'scale(1.1)' },
            }}
          >
            <AddIcon fontSize='small' />
          </IconButton>
        </Tooltip>
      )}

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
            <IconButton size='small' onClick={handleCameraClick}>
              <PhotoCameraIcon fontSize='small' />
            </IconButton>
          </Tooltip>
          <Tooltip title='Delete image'>
            <IconButton size='small' color='error' onClick={handleDelete}>
              <DeleteIcon fontSize='small' />
            </IconButton>
          </Tooltip>
        </Box>
      </Fade>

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
