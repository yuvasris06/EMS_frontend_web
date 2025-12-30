import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
  Box,
  Button,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import React, { useRef } from 'react';

import { AssetFieldGrid, AssetFormSection, fieldStyle } from './AssetFormLayout';

export interface AssetImage {
  id: string;
  name: string;
  preview: string;
}

export interface AssetDetailsFormState {
  assetName: string;
  modelName: string;
  category: string;
  assetType: string;
  uniqueId: string;
  assignedFrom: string;
  amount: string;
  identificationName: string;
  identificationType: string;
  assignedTo: string;
  maintainedBy: string;
  assignedBy: string;
  remark: string;
  images: AssetImage[];
}

interface AssetDetailsFormProps {
  values: AssetDetailsFormState;
  onChange: (values: AssetDetailsFormState) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

const categoryOptions = ['Laptop', 'Monitor', 'Phone', 'Furniture', 'Network'];
const peopleOptions = ['Priya Singh', 'Karthik Iyer', 'Neha Rao', 'Vikram Das'];

const AssetDetailsForm: React.FC<AssetDetailsFormProps> = ({
  values,
  onChange,
  onSubmit,
  onCancel,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const handleFieldChange = (field: keyof AssetDetailsFormState, value: string) => {
    onChange({ ...values, [field]: value });
  };

  const handleImagesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const newImages: AssetImage[] = Array.from(files).map(file => ({
      id: `${file.name}-${crypto.randomUUID()}`,
      name: file.name,
      preview: URL.createObjectURL(file),
    }));
    onChange({ ...values, images: [...values.images, ...newImages] });
  };

  const handleRemoveImage = (id: string) => {
    const removed = values.images.find(img => img.id === id);
    if (removed) URL.revokeObjectURL(removed.preview);
    onChange({ ...values, images: values.images.filter(img => img.id !== id) });
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, md: 3 },
        borderRadius: 2,
        border: '1px solid #ECEFF3',
        backgroundColor: '#fff',
      }}
    >
      <input
        type='file'
        accept='image/*'
        multiple
        hidden
        ref={fileInputRef}
        onChange={event => {
          handleImagesSelected(event.target.files);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }}
      />

      <AssetFormSection
        title='Asset Photos'
        description='Upload multiple images or documents that identify this asset.'
      >
        <Box
          sx={{
            border: '1px dashed #BEBED1',
            borderRadius: 2,
            p: 2.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Stack direction='row' spacing={2} alignItems='center'>
            <CloudUploadIcon sx={{ color: '#1A165B', fontSize: 28 }} />
            <Box>
              <Typography fontWeight={600}>Drag & drop files here</Typography>
              <Typography variant='body2' color='text.secondary'>
                Supported formats: JPG, PNG, PDF (max 10MB each)
              </Typography>
            </Box>
          </Stack>
          <Button
            variant='contained'
            onClick={() => fileInputRef.current?.click()}
            sx={{
              textTransform: 'none',
              backgroundColor: '#1A165B',
              px: 3,
              '&:hover': { backgroundColor: '#120F3A' },
            }}
          >
            Select files
          </Button>
        </Box>

        {values.images.length > 0 && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(auto-fit, minmax(90px, 1fr))',
                sm: 'repeat(auto-fit, minmax(110px, 1fr))',
                md: 'repeat(auto-fit, minmax(120px, 1fr))',
              },
              gap: 1,
              mt: 2,
              width: '100%',
            }}
          >
            {values.images.map(image => (
              <Box
                key={image.id}
          sx={{
            border: '1px solid #E5E5F0',
            borderRadius: 2,
            p: 1,
            position: 'relative',
            backgroundColor: '#F8F7FA',
                  cursor: 'pointer',
          }}
          onClick={() => window.open(image.preview, '_blank')}
              >
                <Box
                  component='img'
                  src={image.preview}
                  alt={image.name}
                  sx={{
              width: '100%',
                    height: 90,
              objectFit: 'cover',
              borderRadius: 1,
                  }}
                />
                <Typography
                  variant='caption'
                  sx={{
                    display: 'block',
                    mt: 0.5,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {image.name}
                </Typography>
                <IconButton
                  size='small'
                  color='error'
                  onClick={() => handleRemoveImage(image.id)}
                  sx={{ position: 'absolute', top: 4, right: 4, bgcolor: '#fff' }}
                >
                  <DeleteOutlineIcon fontSize='small' />
                </IconButton>
              </Box>
            ))}
          </Box>
        )}
      </AssetFormSection>

      <AssetFormSection title='Asset Details'>
        <AssetFieldGrid columns={{ xs: 1, sm: 2, md: 3 }}>
          <TextField
            label='Asset Name'
            fullWidth
            value={values.assetName}
            onChange={event => handleFieldChange('assetName', event.target.value)}
            sx={fieldStyle}
          />
          <TextField
            label='Model Name'
            fullWidth
            value={values.modelName}
            onChange={event => handleFieldChange('modelName', event.target.value)}
            sx={fieldStyle}
          />
          <TextField
            select
            label='Category'
            fullWidth
            value={values.category}
            onChange={event => handleFieldChange('category', event.target.value)}
            sx={fieldStyle}
          >
            {categoryOptions.map(option => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label='Type'
            fullWidth
            value={values.assetType}
            onChange={event => handleFieldChange('assetType', event.target.value)}
            sx={fieldStyle}
          />
          <TextField
            label='Unique ID'
            fullWidth
            value={values.uniqueId}
            onChange={event => handleFieldChange('uniqueId', event.target.value)}
            sx={fieldStyle}
          />
          <TextField
            label='Assigned From'
            type='date'
            fullWidth
            InputLabelProps={{ shrink: true }}
            value={values.assignedFrom}
            onChange={event => handleFieldChange('assignedFrom', event.target.value)}
            sx={fieldStyle}
          />
          <TextField
            label='Amount (₹)'
            fullWidth
            value={values.amount}
            onChange={event => handleFieldChange('amount', event.target.value)}
            sx={fieldStyle}
          />
        </AssetFieldGrid>
      </AssetFormSection>

      <AssetFormSection title='Identification & Assignment'>
        <AssetFieldGrid columns={{ xs: 1, sm: 2, md: 3 }}>
          <TextField
            label='Identification Name'
            fullWidth
            value={values.identificationName}
            onChange={event => handleFieldChange('identificationName', event.target.value)}
            sx={fieldStyle}
          />
          <TextField
            label='Identification Type'
            fullWidth
            value={values.identificationType}
            onChange={event => handleFieldChange('identificationType', event.target.value)}
            sx={fieldStyle}
          />
          <TextField
            select
            label='Assigned To'
            fullWidth
            value={values.assignedTo}
            onChange={event => handleFieldChange('assignedTo', event.target.value)}
            sx={fieldStyle}
          >
            {peopleOptions.map(option => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label='Maintained By'
            fullWidth
            value={values.maintainedBy}
            onChange={event => handleFieldChange('maintainedBy', event.target.value)}
            sx={fieldStyle}
          >
            {peopleOptions.map(option => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label='Assigned By'
            fullWidth
            value={values.assignedBy}
            onChange={event => handleFieldChange('assignedBy', event.target.value)}
            sx={fieldStyle}
          >
            {peopleOptions.map(option => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
        </AssetFieldGrid>
      </AssetFormSection>

      <AssetFormSection title='Remarks'>
        <TextField
          label='Remark'
          fullWidth
          multiline
          minRows={4}
          value={values.remark}
          onChange={event => handleFieldChange('remark', event.target.value)}
          sx={fieldStyle}
        />
      </AssetFormSection>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 2,
          mt: 4,
          flexWrap: { xs: 'wrap', sm: 'nowrap' },
        }}
      >
        <Button
          variant='outlined'
          onClick={onCancel}
          sx={{
            textTransform: 'none',
            borderColor: '#bbb',
            color: '#333',
            minWidth: 130,
          }}
        >
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={onSubmit}
          sx={{
            textTransform: 'none',
            backgroundColor: '#1A165B',
            minWidth: 130,
            '&:hover': { backgroundColor: '#120F3A' },
          }}
        >
          Save Asset
        </Button>
      </Box>
    </Paper>
  );
};

export default AssetDetailsForm;

