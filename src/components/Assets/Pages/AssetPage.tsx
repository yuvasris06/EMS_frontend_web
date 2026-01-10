import { Box, Paper, CircularProgress, Typography } from '@mui/material';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

import { fetchAssets } from '../../../services/assetService';
import { AssetRecord } from '../../../types/asset';
import AssetHeader from '../Components/AssetHeader';
import AssetList from '../Components/AssetList';

const AssetPage: React.FC = React.memo(() => {
  const [search, setSearch] = useState('');
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const rowsPerPage = 10;
  const lastRequestKeyRef = useRef<string>('');
  const navigate = useNavigate();

  // Fetch assets from API
  useEffect(() => {
    const loadAssets = async () => {
      const requestKey = `${page}-${rowsPerPage}-${search}`;
      if (lastRequestKeyRef.current === requestKey) return;
      lastRequestKeyRef.current = requestKey;

      setLoading(true);
      setError(null);

      try {
        const data = await fetchAssets(page + 1, rowsPerPage, {
          search: search || undefined,
        });

        // Handle different response structures
        const rawAssetsList =
          data?.page ||
          data?.assets ||
          data?.data ||
          data?.items ||
          (Array.isArray(data) ? data : []);

        // Map assets to extract profile pictures from various possible locations
        // Backend now returns profilePic directly in the asset object
        const assetsList = (rawAssetsList as any[]).map((asset: any) => ({
          ...asset,
          profilePic:
            asset.profilePic ||
            asset.profile_pic ||
            asset.employeeBasicDetails?.profilePic ||
            asset.employeeBasicDetails?.profile_pic ||
            asset.assignedEmployee?.profile_pic ||
            asset.assignedEmployee?.profilePic ||
            asset.asset_user_informations?.[0]?.assigned_to_employee_information
              ?.profile_pic ||
            null,
        }));

        const count =
          data?.totalCount ||
          data?.total ||
          data?.count ||
          (Array.isArray(assetsList) ? assetsList.length : 0);

        setAssets(assetsList);
        setTotalCount(count);
      } catch (err: any) {
        setError(err?.message || 'Failed to load assets');
        setAssets([]);
        setTotalCount(0);
      } finally {
        setLoading(false);
      }
    };

    loadAssets();
  }, [page, rowsPerPage, search]);

  // Filter assets client-side if needed (or use backend search)
  const filteredAssets = assets;

  const handleAddAsset = useCallback(() => {
    navigate('/assets/create');
  }, [navigate]);

  const handleExportAssets = useCallback(() => {
    void Swal.fire({
      icon: 'info',
      title: 'Export coming soon',
      text: 'Asset export (CSV/PDF) will be available shortly.',
      confirmButtonText: 'Okay',
    });
  }, []);

  // Refresh assets list after deletion
  const handleAssetDeleted = useCallback((assetId: string) => {
    // Remove the deleted asset from local state immediately
    setAssets(prev => prev.filter(asset => asset.id !== assetId));
    setTotalCount(prev => Math.max(0, prev - 1));

    // Optionally, refetch from server to ensure consistency
    // The useEffect will handle this automatically on next render
    lastRequestKeyRef.current = ''; // Force refetch
  }, []);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        overflow: 'hidden',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        marginTop: -2,
      }}
    >
      <Paper
        elevation={4}
        sx={{
          flex: 1,
          width: '100%',
          height: '80vh',
          backgroundColor: '#fff',
          borderRadius: 1,
          maxHeight: '950px',
          padding: 0,
          boxShadow: '0 6px 16px rgba(0,0,0,0.06)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            backgroundColor: '#fff',
            padding: { xs: 2, md: 3 },
          }}
        >
          <AssetHeader
            search={search}
            onSearchChange={setSearch}
            totalAssets={totalCount}
            onExport={handleExportAssets}
            onAddAsset={handleAddAsset}
          />
        </Box>

        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            borderRadius: 0,
            border: 'none',
            padding: { xs: 1, md: 2 },
            margin: 0,
            minHeight: 0, // Important for flex scrolling
          }}
        >
          {loading ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '200px',
              }}
            >
              <CircularProgress />
            </Box>
          ) : error ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '200px',
              }}
            >
              <Typography color='error'>{error}</Typography>
            </Box>
          ) : (
            <AssetList
              assets={filteredAssets}
              onAssetDeleted={handleAssetDeleted}
            />
          )}
        </Box>
      </Paper>
    </Box>
  );
});

AssetPage.displayName = 'AssetPage';

export default AssetPage;
