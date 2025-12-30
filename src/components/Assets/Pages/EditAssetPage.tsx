import HomeIcon from '@mui/icons-material/Home';
import {
  Box,
  Breadcrumbs,
  CircularProgress,
  Paper,
  Typography,
} from '@mui/material';
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import Swal from 'sweetalert2';

import { assetFormSchema } from '../../../components/Schema/assetFormSchema';
import { updateAsset } from '../../../services/assetService';
import {
  AssetViewResponse,
  AssetEditNavigationState,
} from '../../../types/asset';
import AssetDetailsForm, {
  AssetDetailsFormState,
  AssetImage,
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

const EditAssetPage: React.FC = React.memo(() => {
  const navigate = useNavigate();
  const location = useLocation();
  const { assetId } = useParams<{ assetId: string }>();
  const [formData, setFormData] =
    useState<AssetDetailsFormState>(INITIAL_FORM_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const lastLoadedIdRef = useRef<string>('');

  // Load asset data on mount
  // Similar to employee page: if data is passed via navigation state (from view page), use it
  // Otherwise, call VIEW API to fetch data
  // Note: The EDIT/UPDATE API (updateAsset) is ONLY called when user clicks "Save Asset" button
  useEffect(() => {
    if (!assetId) {
      setError('Asset ID is required');
      setIsLoading(false);
      return;
    }

    const cacheKey = `edit-${assetId}`;
    if (lastLoadedIdRef.current === cacheKey) return;
    lastLoadedIdRef.current = cacheKey;

    const loadAsset = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Check if data was passed via navigation state (from view page)
        // NO API CALLS - only use data from navigation state
        const navigationState =
          location.state as AssetEditNavigationState | null;
        const stateData = navigationState?.assetData;

        if (!stateData) {
          // If no data in state (e.g., direct URL access), redirect to view page
          setError('Please navigate from the asset view page to edit.');
          await Swal.fire({
            icon: 'warning',
            title: 'Navigation Required',
            text: 'Please navigate to edit page from the asset view page.',
            confirmButtonText: 'Go to View Page',
            confirmButtonColor: '#1A165B',
          });
          navigate(`/assets/view/${assetId}`, { replace: true });
          setIsLoading(false);
          return;
        }

        const data: AssetViewResponse = stateData;

        // Map backend response to form state
        // Handle existing images from backend
        const existingImages: AssetImage[] = [];
        if (
          data.images &&
          Array.isArray(data.images) &&
          data.images.length > 0
        ) {
          existingImages.push(
            ...data.images.map((img, index: number) => {
              let imageUrl = '';
              let imageId: string | undefined;
              let fileName: string | undefined;

              if (typeof img === 'string') {
                imageUrl = img;
              } else {
                const imageObj = img as {
                  id?: string;
                  documentUrl?: string;
                  url?: string;
                  metaData?: { fileName?: string };
                };
                imageUrl = imageObj?.documentUrl || imageObj?.url || '';
                imageId = imageObj?.id;
                fileName = imageObj?.metaData?.fileName;
              }

              return {
                id: `existing-${imageId || index}-${Date.now()}`,
                name: fileName || `Image ${index + 1}`,
                preview: imageUrl,
                fileURL: imageUrl, // Existing images already have URLs
                isUploading: false,
                uploadError: undefined,
              };
            })
          );
        }

        // Set form data with IDs from backend
        // Backend returns both IDs and names - we'll use names to create minimal options for display
        const formDataToSet = {
          assetName: data.name || '',
          modelName: data.modelName || '',
          category: data.category || '',
          assetType: data.assetType || '',
          uniqueId: data.assetTag || '',
          assignedFrom: data.assignedFrom || '',
          amount: data.amount ? String(data.amount) : '',
          identificationName: data.identificationName || '',
          identificationType: data.identificationType || '',
          assignedTo: data.assignedTo || '', // Backend returns ID
          maintainedBy: data.maintainedBy || '', // Backend returns ID
          assignedBy: data.assignedBy || '', // Backend returns user ID
          remark: data.remarks || '',
          images: existingImages,
        };

        // Create minimal options from backend response data for immediate display
        // This allows dropdowns to show values without API calls
        const minimalEmployeeOptions: Array<{
          id: string;
          name: string;
          userId?: string;
        }> = [];
        const minimalUserOptions: Array<{
          id: string;
          name: string;
          email?: string;
        }> = [];

        if (data.assignedTo && data.assignedToName) {
          minimalEmployeeOptions.push({
            id: data.assignedTo,
            name: data.assignedToName,
          });
        }
        if (data.maintainedBy && data.maintainedByName) {
          minimalEmployeeOptions.push({
            id: data.maintainedBy,
            name: data.maintainedByName,
          });
        }
        if (data.assignedBy && data.assignedByName) {
          minimalUserOptions.push({
            id: data.assignedBy,
            name: data.assignedByName,
            email: data.assignedBy, // Use ID as email fallback
          });
        }

        // Store minimal options in formData for AssetDetailsForm to use
        // Extend formData with additional properties for dropdown options
        const formDataWithOptions = {
          ...formDataToSet,
          minimalEmployeeOptions,
          minimalUserOptions,
        } as AssetDetailsFormState & {
          minimalEmployeeOptions?: Array<{
            id: string;
            name: string;
            userId?: string;
          }>;
          minimalUserOptions?: Array<{
            id: string;
            name: string;
            email?: string;
          }>;
        };

        setFormData(formDataWithOptions);
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to load asset';
        setError(errorMessage);
        Swal.fire({
          icon: 'error',
          title: 'Failed to load asset',
          text: errorMessage || 'Please try again later.',
          confirmButtonColor: '#E53935',
        });
        navigate('/assets', { replace: true });
      } finally {
        setIsLoading(false);
      }
    };

    loadAsset();
  }, [assetId, navigate]);

  const handleCancel = useCallback(() => {
    Swal.fire({
      title: 'Discard changes?',
      text: 'Your unsaved changes will be lost.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Discard',
      cancelButtonText: 'Keep editing',
    }).then(result => {
      if (result.isConfirmed) {
        // Clean up preview URLs for new images only
        formData.images.forEach(image => {
          if (image.preview && !image.fileURL) {
            URL.revokeObjectURL(image.preview);
          }
        });
        navigate(`/assets/view/${assetId}`);
      }
    });
  }, [formData.images, navigate, assetId]);

  const handleSubmit = useCallback(async () => {
    if (!assetId) {
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Asset ID is missing.',
        confirmButtonText: 'OK',
      });
      return;
    }

    // Validate all fields using schema
    const validationResult = assetFormSchema.safeParse(formData);
    if (!validationResult.success) {
      const firstError = validationResult.error.issues[0];
      await Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text:
          firstError?.message || 'Please fill all required fields correctly.',
        confirmButtonText: 'OK',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare images: combine existing images (with fileURL) and newly uploaded images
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

          // Use uploaded URL if available (both existing and newly uploaded images)
          if (image.fileURL) {
            uploadedImages.push({
              documentUrl: image.fileURL,
              metaData: image.id.startsWith('existing-')
                ? undefined // Existing images may not have metadata
                : {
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
            html: `The following images have issues:<br>${imagesWithErrors.join('<br>')}<br><br>The asset will be updated with the successfully uploaded images.`,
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

      // Get current logged-in user ID for updatedBy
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
        assignedBy: formData.assignedBy || undefined, // User ID (from auth.users)
        remark: formData.remark || undefined,
        images: uploadedImages.length > 0 ? uploadedImages : undefined,
        updatedBy: currentUserId,
      };

      // Log images being sent

      // EDIT/UPDATE API call - ONLY called when user clicks "Save Asset" button
      // This is NOT called on page load - only on form submission after user makes changes
      const result = await updateAsset(assetId, payload);

      if (result.success) {
        // Clean up preview URLs for new images only
        formData.images.forEach(image => {
          if (image.preview && !image.fileURL) {
            URL.revokeObjectURL(image.preview);
          }
        });

        // Show success message briefly, then navigate automatically
        await Swal.fire({
          icon: 'success',
          title: 'Asset updated!',
          text: result.message || 'The asset has been updated successfully.',
          confirmButtonText: 'OK',
          timer: 2000,
          timerProgressBar: true,
        });

        // Navigate to asset view page automatically
        navigate(`/assets/view/${assetId}`);
      } else {
        await Swal.fire({
          icon: 'error',
          title: 'Failed to update asset',
          text:
            result.message ||
            'An error occurred while updating the asset. Please try again.',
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
  }, [formData, navigate, assetId]);

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Typography variant='h6' color='text.secondary'>
          {error}
        </Typography>
        <Typography
          onClick={() => navigate('/assets')}
          sx={{
            cursor: 'pointer',
            color: '#1A165B',
            textDecoration: 'underline',
          }}
        >
          Go back to assets
        </Typography>
      </Box>
    );
  }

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
          <Typography
            onClick={() => navigate(`/assets/view/${assetId}`)}
            sx={{ cursor: 'pointer', fontSize: 14 }}
          >
            View Asset
          </Typography>
          <Typography color='text.primary' sx={{ fontSize: 14 }}>
            Edit Asset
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
            preloadEmployees={false} // NO API calls on page load - backend returns IDs directly, options load when dropdowns open
          />
        </Box>
      </Box>
    </Paper>
  );
});

EditAssetPage.displayName = 'EditAssetPage';

export default EditAssetPage;
