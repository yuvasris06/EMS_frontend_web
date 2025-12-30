import { Box, Paper } from '@mui/material';
import React, { useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

import { MOCK_ASSETS } from '../../../constants/mockAssets';
import AssetHeader from '../Components/AssetHeader';
import AssetList from '../Components/AssetList';

const AssetPage: React.FC = React.memo(() => {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const filteredAssets = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return MOCK_ASSETS;
    return MOCK_ASSETS.filter(asset => {
      const composite = `${asset.name} ${asset.assetTag} ${asset.assignedTo || ''} ${
        asset.department || ''
      }`.toLowerCase();
      return composite.includes(query);
    });
  }, [search]);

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
            totalAssets={filteredAssets.length}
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
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            overflowX: 'hidden',
          }}
        >
          <AssetList assets={filteredAssets} />
        </Box>
      </Paper>
    </Box>
  );
});

AssetPage.displayName = 'AssetPage';

export default AssetPage;

