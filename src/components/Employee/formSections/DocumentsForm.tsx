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
import { ZodIssue } from 'zod';

import { documentsSchema } from '../../Schema/employeeFormSchema';
import { DocumentInfo } from '../../Schema/employeeInitialStates';

interface DocumentInfoFormProps {
  values: DocumentInfo;
  onChange: (data: DocumentInfo) => void;
  onBack: () => void;
  onContinue: () => void;
  mode?: 'create' | 'edit' | 'view';
}

const DocumentInfoForm: React.FC<DocumentInfoFormProps> = ({
  values,
  onChange,
  onBack,
  onContinue,
  mode = 'create',
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Record<number, Record<string, string>>>(
    {}
  );

  // ✅ Validate a single field
  const validateField = (
    index: number,
    field: 'name' | 'url',
    value: string
  ) => {
    const temp = [...values];
    temp[index] = { ...temp[index], [field]: value };

    const result = documentsSchema.safeParse(temp);
    if (!result.success) {
      const docErrors: Record<number, Record<string, string>> = {};
      result.error.issues.forEach((issue: ZodIssue) => {
        const path = issue.path;
        if (path.length >= 2) {
          const i = path[0] as number;
          const key = path[1] as string;
          docErrors[i] = { ...docErrors[i], [key]: issue.message };
        }
      });
      setErrors(docErrors);
    } else {
      setErrors({});
    }
  };

  // ✅ Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    // File type validation
    if (!allowedTypes.includes(file.type)) {
      setErrors({ 0: { url: 'Only PDF, JPG, or PNG files allowed' } });
      return;
    }

    // File size validation
    if (file.size > maxSize) {
      setErrors({ 0: { url: 'File size must be under 5MB' } });
      return;
    }

    const url = URL.createObjectURL(file);

    // If no doc slots exist, add a new one
    const updatedDocs = values.length ? [...values] : [{ name: '', url: '' }];
    const emptyIndex = updatedDocs.findIndex(doc => !doc.url);

    if (emptyIndex !== -1) {
      updatedDocs[emptyIndex] = { name: file.name, url };
    } else {
      updatedDocs.push({ name: file.name, url });
    }

    onChange(updatedDocs);
    validateField(
      emptyIndex !== -1 ? emptyIndex : updatedDocs.length - 1,
      'url',
      url
    );

    e.target.value = ''; // Reset input for re-uploading same file
  };

  // ✅ Add new empty document box (if needed)
  const handleAddDocument = () => {
    if (values.length >= 10) return;
    fileInputRef.current?.click(); // 🔥 Trigger file picker directly
  };

  // ✅ Remove document
  const handleRemoveDocument = (index: number) => {
    const updated = values.filter((_, i) => i !== index);
    onChange(updated);
  };

  // ✅ Validate before continue
  const handleContinueClick = () => {
    const result = documentsSchema.safeParse(values);
    if (result.success) {
      setErrors({});
      onContinue();
    } else {
      const docErrors: Record<number, Record<string, string>> = {};
      result.error.issues.forEach((issue: ZodIssue) => {
        const path = issue.path;
        if (path.length >= 2) {
          const i = path[0] as number;
          const key = path[1] as string;
          docErrors[i] = { ...docErrors[i], [key]: issue.message };
        }
      });
      setErrors(docErrors);
    }
  };

  const isFormValid = documentsSchema.safeParse(values).success;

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
        <Typography variant='h6' fontWeight={700}>
          Documents
        </Typography>

        {mode !== 'view' && (
          <>
            <Button
              variant='contained'
              startIcon={<CloudUpload />}
              onClick={handleAddDocument}
              disabled={values.length >= 10}
              sx={{
                textTransform: 'none',
                backgroundColor: '#1e1a55',
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                '&:hover': { backgroundColor: '#14113d' },
              }}
            >
              Upload
            </Button>

            {/* Hidden Input for Upload */}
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

      {/* Documents Section (old UI style) */}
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
        {values.map((doc, index) => (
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

            {/* Mini Box */}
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
                cursor: doc.url ? 'pointer' : 'default',
                '&:hover': {
                  backgroundColor: doc.url ? '#d9d9d9' : '#e0e0e0',
                },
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
                    color: '#333',
                    backgroundColor: 'transparent',
                    '&:hover': {
                      backgroundColor: 'transparent',
                      color: '#000',
                    },
                  }}
                >
                  <Close fontSize='small' />
                </IconButton>
              )}
            </Box>

            {/* File Name */}
            <Typography
              variant='caption'
              color='text.secondary'
              sx={{
                wordBreak: 'break-word',
                fontSize: { xs: '0.65rem', sm: '0.7rem' },
                cursor: doc.url ? 'pointer' : 'default',
              }}
              onClick={() => doc.url && window.open(doc.url, '_blank')}
            >
              {doc.name || 'No file selected'}
            </Typography>

            {/* Error */}
            {errors[index]?.url && (
              <Typography
                variant='caption'
                color='error'
                sx={{ fontSize: '0.7rem', mt: 0.3 }}
              >
                {errors[index]?.url}
              </Typography>
            )}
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
            onClick={handleContinueClick}
            disabled={!isFormValid}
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

export default DocumentInfoForm;
