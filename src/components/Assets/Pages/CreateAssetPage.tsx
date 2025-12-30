import HomeIcon from '@mui/icons-material/Home';
import { Box, Breadcrumbs, Paper, Typography } from '@mui/material';
import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

import AssetDetailsForm, { AssetDetailsFormState } from '../formSections/AssetDetailsForm';

const INITIAL_FORM_STATE: AssetDetailsFormState = {
  assetName: '',
  modelName: '',
  category: '',
  assetType: '',
  uniqueId: '',
  assignedFrom: '',
  amount: '',
  identificationName: '',
  identificationType: '',
  assignedTo: '',
  maintainedBy: '',
  assignedBy: '',
  remark: '',
  images: [],
};

const CreateAssetPage: React.FC = React.memo(() => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<AssetDetailsFormState>(INITIAL_FORM_STATE);

  const handleCancel = useCallback(() => {
    Swal.fire({
      title: 'Discard asset draft?',
      text: 'Your unsaved changes will be lost.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Discard',
      cancelButtonText: 'Keep editing',
    }).then(result => {
      if (result.isConfirmed) {
        formData.images.forEach(image => URL.revokeObjectURL(image.preview));
        setFormData(INITIAL_FORM_STATE);
        navigate('/assets');
      }
    });
  }, [formData.images, navigate]);

  const handleSubmit = useCallback(() => {
    formData.images.forEach(image => URL.revokeObjectURL(image.preview));
    Swal.fire({
      icon: 'success',
      title: 'Asset captured!',
      text: 'The asset has been added to the inventory.',
      confirmButtonText: 'Go to assets',
    }).then(() => navigate('/assets'));
  }, [formData.images, navigate]);

  return (
    <Paper
      elevation={4}
      sx={{
        width: '100%',
        height: '100vh',
        backgroundColor: '#fff',
        padding: 2,
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        marginTop: -2,
      }}
    >
      <Box sx={{ padding: 2, backgroundColor: '#fff' }}>
        <Breadcrumbs separator='›'>
          <Typography
            onClick={() => navigate('/dashboard')}
            sx={{
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              fontSize: 14,
            }}
          >
            <HomeIcon fontSize='small' />
          </Typography>
          <Typography onClick={() => navigate('/assets')} sx={{ cursor: 'pointer', fontSize: 14 }}>
            Assets
          </Typography>
          <Typography color='text.primary' sx={{ fontSize: 14 }}>
            Add Asset
          </Typography>
        </Breadcrumbs>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flex: 1,
          overflow: 'hidden',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            height: 'calc(100vh - 120px)',
            padding: 2,
            backgroundColor: '#fff',
            borderRadius: 1,
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          <AssetDetailsForm
            values={formData}
            onChange={setFormData}
            onCancel={handleCancel}
            onSubmit={handleSubmit}
          />
        </Box>
      </Box>
    </Paper>
  );
});

CreateAssetPage.displayName = 'CreateAssetPage';

export default CreateAssetPage;

