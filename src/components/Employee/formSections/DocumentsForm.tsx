import { CloudUpload, Close } from '@mui/icons-material';
import {
  Box,
  Button,
  Typography,
  IconButton,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import React, { useRef, useState } from 'react';

import { useFileStore } from '../../../store/useFileUploadStore';
import { UploadedDoc } from '../../Schema/employeeInitialStates';

interface DocumentFormProps {
  values: UploadedDoc[];
  onChange: (data: UploadedDoc[]) => void;
  onBack: () => void;
  onContinue: () => void;
  mode?: 'create' | 'edit' | 'view';
}

const DocumentForm: React.FC<DocumentFormProps> = React.memo(
  ({ values, onChange, onBack, onContinue, mode = 'create' }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [errors, setErrors] = useState<Record<number, string>>({});

    const { uploadFileAction, uploadedFiles, isLoading, removeFile } =
      useFileStore();

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      const maxSize = 5 * 1024 * 1024;

      if (!allowedTypes.includes(file.type))
        return setErrors({ 0: 'Only PDF, JPG, or PNG allowed' });
      if (file.size > maxSize)
        return setErrors({ 0: 'File must be under 5MB' });

      const uploaded = await uploadFileAction(file, `doc-${Date.now()}`);
      if (!uploaded) return setErrors({ 0: 'Upload failed' });

      onChange([...values, { name: uploaded.fileName, url: uploaded.fileURL }]);
      setErrors({});
      e.target.value = '';
    };

    const handleRemoveDocument = (index: number) => {
      const removed = values[index];
      const keyToRemove = Object.keys(uploadedFiles).find(
        k => uploadedFiles[k].fileURL === removed.url
      );
      if (keyToRemove) removeFile(keyToRemove);
      onChange(values.filter((_, i) => i !== index));
    };

    const handleAddDocument = () => fileInputRef.current?.click();

    return (
      <Box
        sx={{
          maxWidth: 1200,
          mx: 'auto',
          py: 4,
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
            gap: 2,
          }}
        >
          <Typography variant='h6' fontWeight={700}>
            Documents
          </Typography>
          {mode !== 'view' && (
            <>
              <Button
                variant='contained'
                startIcon={<CloudUpload />}
                onClick={handleAddDocument}
                disabled={isLoading}
              >
                {isLoading ? 'Uploading...' : 'Upload'}
              </Button>
              <input
                type='file'
                hidden
                ref={fileInputRef}
                accept='.pdf,.jpg,.jpeg,.png'
                onChange={handleFileUpload}
              />
            </>
          )}
        </Box>

        {/* Document List */}
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: {
              xs: 'repeat(2,1fr)',
              sm: 'repeat(3,1fr)',
              md: 'repeat(5,1fr)',
            },
          }}
        >
          {values.map((doc, index) => (
            <Box
              key={index}
              sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}
            >
              <Typography
                variant='body2'
                fontWeight={600}
              >{`Document ${index + 1}`}</Typography>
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
                  cursor: doc.url ? 'pointer' : 'default',
                }}
                onClick={() => doc.url && window.open(doc.url, '_blank')}
              >
                {doc.url ? 'Uploaded' : 'No file'}
                {mode !== 'view' && (
                  <IconButton
                    onClick={e => {
                      e.stopPropagation();
                      handleRemoveDocument(index);
                    }}
                    sx={{
                      position: 'absolute',
                      top: 0,
                      right: 0,
                      padding: 0,
                      width: 20,
                      height: 20,
                    }}
                  >
                    <Close fontSize='small' />
                  </IconButton>
                )}
              </Box>
              <Typography variant='caption' color='text.secondary'>
                {doc.name || 'No file selected'}
              </Typography>
              {errors[index] && (
                <Typography variant='caption' color='error'>
                  {errors[index]}
                </Typography>
              )}
            </Box>
          ))}
        </Box>

        {/* Footer */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button variant='outlined' onClick={onBack}>
            Back
          </Button>
          {mode !== 'view' && (
            <Button
              variant='contained'
              onClick={onContinue}
              sx={{ backgroundColor: '#1e1a55' }}
            >
              {mode === 'edit' ? 'Save' : 'Continue'}
            </Button>
          )}
        </Box>
      </Box>
    );
  }
);

DocumentForm.displayName = 'DocumentForm';

export default DocumentForm;
