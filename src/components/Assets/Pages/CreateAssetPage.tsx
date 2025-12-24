import HomeIcon from '@mui/icons-material/Home';
import { Box, Breadcrumbs, Paper, Typography } from '@mui/material';
import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

import { assetFormSchema } from '../../../components/Schema/assetFormSchema';
import { createAsset } from '../../../services/assetService';
import AssetDetailsForm, {
  AssetDetailsFormState,
} from '../formSections/AssetDetailsForm';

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
  const [formData, setFormData] =
    useState<AssetDetailsFormState>(INITIAL_FORM_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Note: No API calls on component mount - create API is only called when user clicks "Save Asset"

  // Cleanup blob URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      formData.images.forEach(image => {
        if (image.preview && image.preview.startsWith('blob:')) {
          URL.revokeObjectURL(image.preview);
        }
      });
    };
  }, [formData.images]);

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

  const handleSubmit = useCallback(async () => {
    // Validate all fields using schema
    const validationResult = assetFormSchema.safeParse(formData);
    if (!validationResult.success) {
      // Collect all validation errors
      const fieldErrors: Record<string, string> = {};
      validationResult.error.issues.forEach(issue => {
        const field = issue.path[0] as string;
        if (field && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      });

      // Pass errors to form component to display below each field
      // The form component will handle displaying errors via the errors state
      // For now, show a general error message
      const firstError = validationResult.error.issues[0];
      await Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text:
          firstError?.message || 'Please fill all required fields correctly.',
        confirmButtonText: 'OK',
      });

      // Trigger validation in form to show field-level errors
      // This will be handled by the form's validateField function when fields change
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare uploaded images from form state (images are already uploaded when selected)
      const uploadedImages: { documentUrl: string; metaData?: object }[] = [];
      const imagesWithErrors: string[] = [];

      if (formData.images && formData.images.length > 0) {
        for (let i = 0; i < formData.images.length; i++) {
          const image = formData.images[i];

          // Check if image has upload error
          if (image.uploadError) {
            imagesWithErrors.push(image.name);
            continue;
          }

          // Use uploaded URL if available
          if (image.fileURL) {
            uploadedImages.push({
              documentUrl: image.fileURL,
              metaData: {
                fileName: image.name,
                size: image.file?.size || 0,
                type: image.file?.type || 'image/jpeg',
                uploadedFrom: 'admin-panel',
              },
            });
          } else if (image.isUploading) {
            // Image is still uploading
            imagesWithErrors.push(`${image.name} (still uploading)`);
          } else {
            imagesWithErrors.push(`${image.name} (not uploaded)`);
          }
        }

        // Show warning if some images have errors or are still uploading
        if (imagesWithErrors.length > 0 && uploadedImages.length > 0) {
          await Swal.fire({
            icon: 'warning',
            title: 'Some images have issues',
            html: `The following images have issues:<br>${imagesWithErrors.join('<br>')}<br><br>The asset will be created with the successfully uploaded images.`,
            confirmButtonText: 'Continue',
          });
        } else if (imagesWithErrors.length > 0 && uploadedImages.length === 0) {
          // All images have issues - ask user if they want to continue
          const result = await Swal.fire({
            icon: 'error',
            title: 'Image issues',
            html: `All images have issues:<br>${imagesWithErrors.join('<br>')}<br><br>Do you want to continue without images?`,
            showCancelButton: true,
            confirmButtonText: 'Yes, continue',
            cancelButtonText: 'Cancel',
          });

          if (!result.isConfirmed) {
            setIsSubmitting(false);
            return;
          }
        }
      }

      // Get current logged-in user ID for assignedBy (the person creating the asset)
      const currentUserId = localStorage.getItem('userId') || '';

      // Prepare API payload with all form data
      // Note: Backend expects:
      // - assignedTo: employee ID (from employee_informations)
      // - maintainedBy: employee ID (from employee_informations)
      // - assignedBy: user ID (from auth.users)
      const payload = {
        assetName: formData.assetName,
        modelName: formData.modelName || undefined,
        category: formData.category || undefined,
        assetType: formData.assetType || undefined,
        uniqueId: formData.uniqueId,
        assignedFrom: formData.assignedFrom || undefined,
        amount: formData.amount ? parseFloat(formData.amount) : undefined,
        identificationName: formData.identificationName || undefined,
        identificationType: formData.identificationType || undefined,
        assignedTo: formData.assignedTo || undefined, // Employee ID (from employee_informations)
        maintainedBy: formData.maintainedBy || undefined, // Employee ID (from employee_informations)
        assignedBy: currentUserId || formData.assignedBy || undefined, // User ID (from auth.users)
        remark: formData.remark || undefined,
        images: uploadedImages.length > 0 ? uploadedImages : undefined,
      };

      // Create asset API call - only executed when user clicks "Save Asset" button
      const result = await createAsset(payload);

      if (result.success) {
        // Clean up preview URLs
        formData.images.forEach(image => URL.revokeObjectURL(image.preview));

        // Show success message briefly, then navigate automatically
        await Swal.fire({
          icon: 'success',
          title: 'Asset created!',
          text: result.message || 'The asset has been added to the inventory.',
          confirmButtonText: 'OK',
          timer: 2000,
          timerProgressBar: true,
        });

        setFormData(INITIAL_FORM_STATE);
        // Navigate to assets list page automatically
        navigate('/assets');
      } else {
        await Swal.fire({
          icon: 'error',
          title: 'Failed to create asset',
          text:
            result.message ||
            'An error occurred while creating the asset. Please try again.',
          confirmButtonText: 'OK',
        });
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred. Please try again.';
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: errorMessage,
        confirmButtonText: 'OK',
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, navigate]);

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
          <Typography
            onClick={() => navigate('/assets')}
            sx={{ cursor: 'pointer', fontSize: 14 }}
          >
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
            disabled={isSubmitting}
          />
        </Box>
      </Box>
    </Paper>
  );
});

CreateAssetPage.displayName = 'CreateAssetPage';

export default CreateAssetPage;
