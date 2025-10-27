import CloseIcon from '@mui/icons-material/Close';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import {
  Box,
  Button,
  Typography,
  Modal,
  IconButton,
  useTheme,
} from '@mui/material';
import React, { useRef, useState } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
}

const ImportModal: React.FC<Props> = ({ open, onClose }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const theme = useTheme();

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      console.log('Selected file:', file.name);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      setSelectedFile(file);
      console.log('Dropped file:', file.name);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          width: 480,
          bgcolor: '#fff',
          borderRadius: 2,
          boxShadow: 24,
          p: 0,
          mx: 'auto',
          mt: '8%',
          position: 'relative',
          [theme.breakpoints.down('md')]: {
            width: 400,
          },
          [theme.breakpoints.down('sm')]: {
            width: '90%',
            mt: '15%',
          },
        }}
      >
        {/* Close Button */}
        <IconButton
          onClick={onClose}
          sx={{ position: 'absolute', top: 12, right: 12, color: '#fff' }}
        >
          <CloseIcon fontSize='small' />
        </IconButton>

        {/* Header */}
        <Box
          sx={{
            backgroundColor: '#1A165B',
            borderTopLeftRadius: 8,
            borderTopRightRadius: 8,
            px: 3,
            py: 2,
            color: '#fff',
            [theme.breakpoints.down('sm')]: {
              px: 2,
              py: 1.5,
            },
          }}
        >
          <Typography
            variant='h6'
            fontWeight={600}
            fontSize='1.1rem'
            sx={{
              [theme.breakpoints.down('sm')]: {
                fontSize: '1rem',
              },
            }}
          >
            Import Employee Data
          </Typography>
        </Box>

        {/* Content */}
        <Box
          sx={{
            px: 3,
            py: 3,
            [theme.breakpoints.down('sm')]: {
              px: 2,
              py: 2,
            },
          }}
        >
          <Typography
            fontSize='0.875rem'
            color='text.secondary'
            mb={3}
            sx={{
              [theme.breakpoints.down('sm')]: {
                fontSize: '0.8rem',
                mb: 2,
              },
            }}
          >
            Fill out our template and upload your file below to import multiple
            employees at once.
          </Typography>

          {/* Drag & Drop Zone */}
          <Box
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            sx={{
              border: '2px dashed #BDBDBD',
              borderRadius: 2,
              height: 120,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: dragOver ? '#1A165B' : '#757575',
              fontSize: '0.875rem',
              mb: 2,
              backgroundColor: dragOver ? '#F0F0F0' : 'transparent',
              transition: 'all 0.2s ease-in-out',
              [theme.breakpoints.down('sm')]: {
                height: 100,
                fontSize: '0.75rem',
              },
            }}
          >
            Drag and drop your file here
          </Box>

          {/* Separator */}
          <Typography
            align='center'
            fontSize='0.75rem'
            color='text.secondary'
            mb={2}
            sx={{
              [theme.breakpoints.down('sm')]: {
                fontSize: '0.7rem',
                mb: 1.5,
              },
            }}
          >
            — OR —
          </Typography>

          {/* Upload Button */}
          <Button
            variant='contained'
            startIcon={<FileUploadIcon fontSize='small' />}
            onClick={handleUploadClick}
            sx={{
              backgroundColor: '#1A165B',
              color: '#fff',
              textTransform: 'none',
              borderRadius: 2,
              width: '100%',
              fontSize: '0.875rem',
              py: 1.2,
              '&:hover': {
                backgroundColor: '#15124A',
              },
              [theme.breakpoints.down('sm')]: {
                fontSize: '0.75rem',
                py: 1,
              },
            }}
          >
            Upload File
          </Button>

          {/* Hidden File Input */}
          <input
            type='file'
            hidden
            ref={fileInputRef}
            onChange={handleFileChange}
          />

          {/* File Preview */}
          {selectedFile && (
            <Box
              sx={{
                mt: 2,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: '#F5F5F5',
                borderRadius: 1,
                px: 2,
                py: 1,
                fontSize: '0.75rem',
                color: '#333',
                [theme.breakpoints.down('sm')]: {
                  fontSize: '0.7rem',
                  px: 1.5,
                  py: 0.8,
                },
              }}
            >
              <Typography>Selected file: {selectedFile.name}</Typography>
              <Button
                size='small'
                onClick={() => setSelectedFile(null)}
                sx={{
                  textTransform: 'none',
                  fontSize: '0.75rem',
                  color: '#1A165B',
                  minWidth: 0,
                  px: 1,
                  [theme.breakpoints.down('sm')]: {
                    fontSize: '0.7rem',
                    px: 0.8,
                  },
                }}
              >
                Remove
              </Button>
            </Box>
          )}
        </Box>
      </Box>
    </Modal>
  );
};

export default ImportModal;
