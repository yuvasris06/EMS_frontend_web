import CloseIcon from '@mui/icons-material/Close';
import UploadIcon from '@mui/icons-material/Upload';
import {
  Box,
  Button,
  Typography,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import React, { useRef, useState } from 'react';

interface DocumentUploadFormProps {
  onContinue: () => void;
  onBack?: () => void;
  mode?: 'create' | 'edit' | 'view';
}

const DocumentUploadForm: React.FC<DocumentUploadFormProps> = ({
  onContinue,
  onBack,
  mode = 'create',
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedDocs, setUploadedDocs] = useState<File[]>([]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (uploadedDocs.length < 10) {
      setUploadedDocs([...uploadedDocs, file]);
    }
    event.target.value = '';
  };

  const handleRemove = (index: number) => {
    const updated = [...uploadedDocs];
    updated.splice(index, 1);
    setUploadedDocs(updated);
  };

  return (
    <Box
      sx={{
        maxWidth: 1200,
        mx: 'auto',
        pb: 4,
        px: 2,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Typography
          variant='h6'
          fontWeight={700}
          fontSize={{ xs: '1rem', sm: '1.1rem', md: '1.25rem' }}
        >
          Documents
        </Typography>
        <Button
          variant='contained'
          startIcon={<UploadIcon />}
          onClick={handleUploadClick}
          disabled={uploadedDocs.length >= 10 || mode === 'view'}
          sx={{
            textTransform: 'none',
            backgroundColor: '#1e1a55',
            fontSize: { xs: '0.75rem', sm: '0.85rem' },
            '&:hover': { backgroundColor: '#14113d' },
          }}
        >
          Upload
        </Button>
        <input
          type='file'
          hidden
          ref={fileInputRef}
          onChange={handleFileChange}
        />
      </Box>

      {/* Document Items */}
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            sm: 'repeat(3, 1fr)',
            md: 'repeat(5, 1fr)',
          },
        }}
      >
        {uploadedDocs.map((doc, index) => (
          <Box
            key={index}
            sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}
          >
            {/* Label */}
            <Typography
              variant='body2'
              fontWeight={600}
              fontSize={{ xs: '0.8rem', sm: '0.9rem' }}
            >
              Document {String(index + 1).padStart(2, '0')}
            </Typography>

            {/* Mini Preview Box with Remove Icon at Top-Right Edge */}
            <Box
              sx={{
                width: '100%',
                height: 32,
                backgroundColor: '#e0e0e0',
                borderRadius: 1,
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.7rem',
                color: '#555',
              }}
            >
              document
              <IconButton
                onClick={() => handleRemove(index)}
                disabled={mode === 'view'}
                sx={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  padding: 0,
                  margin: 0,
                  width: 20,
                  height: 20,
                  color: '#333',
                  backgroundColor: 'transparent',
                  borderTopRightRadius: 4,
                  '&:hover': {
                    backgroundColor: 'transparent',
                    color: '#000',
                  },
                }}
              >
                <CloseIcon fontSize='small' />
              </IconButton>
            </Box>

            {/* File Name */}
            <Typography
              variant='caption'
              color='text.secondary'
              sx={{
                wordBreak: 'break-word',
                fontSize: { xs: '0.65rem', sm: '0.7rem' },
              }}
            >
              {doc.name}
            </Typography>
          </Box>
        ))}
      </Box>

      {/* Action Buttons */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <Button
          variant='outlined'
          onClick={onBack}
          sx={{
            minWidth: 100,
            textTransform: 'none',
            borderColor: '#bbb',
            backgroundColor: '#dfdfdf',
            color: '#000',
            fontSize: { xs: '0.75rem', sm: '0.85rem' },
            '&:hover': { backgroundColor: '#cfcfcf', borderColor: '#aaa' },
          }}
        >
          Back
        </Button>
        {mode !== 'view' && (
          <Button
            variant='contained'
            onClick={onContinue}
            sx={{
              minWidth: 100,
              textTransform: 'none',
              backgroundColor: '#1e1a55',
              fontSize: { xs: '0.75rem', sm: '0.85rem' },
              '&:hover': { backgroundColor: '#14113d' },
            }}
          >
            Continue
          </Button>
        )}
      </Box>
    </Box>
  );
};

export default DocumentUploadForm;
