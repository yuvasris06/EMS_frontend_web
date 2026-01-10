import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import HomeIcon from '@mui/icons-material/Home';
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import React, {
  useEffect,
  useMemo,
  useCallback,
  useState,
  useRef,
} from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { getAssetById } from '../../../services/assetService';
import {
  AssetRecord,
  AssetViewResponse,
  AllocationHistory,
} from '../../../types/asset';

const ViewAssetPage: React.FC = () => {
  const { assetId } = useParams<{ assetId: string }>();
  const navigate = useNavigate();
  const [assetData, setAssetData] = useState<AssetViewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const lastLoadedIdRef = useRef<string>('');

  // Fetch asset from API
  useEffect(() => {
    if (!assetId) {
      setError('Asset ID is required');
      setLoading(false);
      return;
    }

    const cacheKey = `view-${assetId}`;
    if (lastLoadedIdRef.current === cacheKey) return;
    lastLoadedIdRef.current = cacheKey;

    const loadAsset = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await getAssetById(assetId);

        if (!data) {
          setError('Asset not found');
          setAssetData(null);
          return;
        }

        // Map the backend response to our view data structure
        // Backend returns: { employeeBasicDetails, images, ...assetDetails, allocationHistory }
        setAssetData(data as AssetViewResponse);
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to load asset';
        setError(errorMessage);
        setAssetData(null);
      } finally {
        setLoading(false);
      }
    };

    loadAsset();
  }, [assetId]);

  // Map API data to AssetRecord format for compatibility
  const asset: AssetRecord | null = useMemo(() => {
    if (!assetData) return null;

    // Extract names from nested data structure if present
    const dataSource = assetData.data || assetData;
    const assignedToName =
      assetData.assignedToName || dataSource.assignedToName;
    const maintainedByName =
      assetData.maintainedByName || dataSource.maintainedByName;
    const assignedByName =
      assetData.assignedByName || dataSource.assignedByName;

    return {
      id: assetData.id || assetId || '',
      assetTag: assetData.assetTag || '',
      name: assetData.name || '',
      modelName: assetData.modelName,
      category: assetData.category || '',
      condition: assetData.condition || 'Good',
      assignedTo:
        assignedToName ||
        assetData.assignedTo ||
        assetData.employeeBasicDetails?.name ||
        '—',
      department: assetData.employeeBasicDetails?.department,
      assignedEmail: assetData.employeeBasicDetails?.email,
      employeeCode: assetData.employeeBasicDetails?.employeeCode,
      joiningDate: assetData.employeeBasicDetails?.joiningDate,
      status: (assetData.status as 'Active' | 'Inactive') || 'Active',
      purchaseDate: assetData.assignedFrom || '',
      warrantyEnd: '',
      location: '',
      lastAudit: '',
      value: assetData.amount || 0,
      images: (() => {
        const imagesArray = assetData.images;

        if (!imagesArray || !Array.isArray(imagesArray)) {
          return [];
        }

        const mappedImages = imagesArray
          .map(img => {
            // Handle both object format {documentUrl: ...} and string format
            if (typeof img === 'string') {
              return img;
            }
            const imageObj = img as { documentUrl?: string; url?: string };
            const url = imageObj?.documentUrl || imageObj?.url || null;
            return url;
          })
          .filter((url: string | null): url is string => {
            return !!url && typeof url === 'string';
          });

        return mappedImages;
      })(),
      assetType: assetData.assetType,
      remarks: assetData.remarks,
      assignedFrom: assetData.assignedFrom,
      amount: assetData.amount,
      identificationName: assetData.identificationName,
      identificationType: assetData.identificationType,
      maintainedBy: maintainedByName || assetData.maintainedBy || '—',
      assignedBy: assignedByName || assetData.assignedBy || '—',
    };
  }, [assetData, assetId]);

  const allocationHistory: AllocationHistory[] = useMemo(() => {
    const history = assetData?.allocationHistory || [];
    // Deduplicate by ID to prevent duplicate entries (safety check)
    const uniqueMap = new Map<string, AllocationHistory>();
    history.forEach(item => {
      if (item.id && !uniqueMap.has(item.id)) {
        uniqueMap.set(item.id, item);
      }
    });
    return Array.from(uniqueMap.values());
  }, [assetData]);

  const displayEmail = useMemo(() => {
    if (!assetData) return '—';
    const email = assetData.employeeBasicDetails?.email;
    const assignedTo =
      assetData.assignedTo || assetData.employeeBasicDetails?.name;
    if (email) return email;
    if (assignedTo)
      return `${assignedTo.toLowerCase().replace(/\s+/g, '.')}@company.com`;
    return '—';
  }, [assetData]);

  const formatCurrency = useCallback(
    (val?: number) =>
      typeof val === 'number' ? `₹ ${val.toLocaleString('en-IN')}` : '—',
    []
  );

  const assetDetailItems = useMemo(() => {
    if (!asset || !assetData) return [];
    // Use names directly from backend response (assignedToName, maintainedByName, assignedByName)
    // Check both direct properties and nested data property
    const dataSource = assetData.data || assetData;
    const assignedToName: string =
      assetData.assignedToName ||
      (dataSource as AssetViewResponse).assignedToName ||
      (dataSource as AssetViewResponse).assignedTo ||
      asset.assignedTo ||
      '—';
    const maintainedByName: string =
      assetData.maintainedByName ||
      (dataSource as AssetViewResponse).maintainedByName ||
      (dataSource as AssetViewResponse).maintainedBy ||
      asset.maintainedBy ||
      '—';
    const assignedByName: string =
      assetData.assignedByName ||
      (dataSource as AssetViewResponse).assignedByName ||
      (dataSource as AssetViewResponse).assignedBy ||
      asset.assignedBy ||
      '—';

    return [
      { label: 'Asset Name', value: (asset.name || '—') as React.ReactNode },
      {
        label: 'Model Name',
        value: (asset.modelName || asset.name || '—') as React.ReactNode,
      },
      { label: 'Category', value: (asset.category || '—') as React.ReactNode },
      { label: 'Type', value: (asset.assetType || 'Owned') as React.ReactNode },
      { label: 'Unique ID', value: (asset.assetTag || '—') as React.ReactNode },
      {
        label: 'Assigned From',
        value: (asset.assignedFrom ||
          asset.purchaseDate ||
          '—') as React.ReactNode,
      },
      {
        label: 'Amount',
        value: formatCurrency(asset.amount ?? asset.value) as React.ReactNode,
      },
      {
        label: 'Identification Name',
        value: (asset.identificationName || '—') as React.ReactNode,
      },
      {
        label: 'Identification Type',
        value: (asset.identificationType || '—') as React.ReactNode,
      },
      { label: 'Assigned To', value: assignedToName as React.ReactNode },
      { label: 'Maintained By', value: maintainedByName as React.ReactNode },
      { label: 'Assigned By', value: assignedByName as React.ReactNode },
      {
        label: 'Remark',
        value: (asset.remarks || '—') as React.ReactNode,
        fullRow: true,
      },
    ];
  }, [asset, assetData, formatCurrency]);

  // Early returns AFTER all hooks
  if (loading) {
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

  if (error || !asset || !assetData) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
        }}
      >
        <Typography variant='h6' color='text.secondary'>
          {error || 'Asset not found.'}
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
        bgcolor: '#F7F7FB',
        borderRadius: 2,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Breadcrumbs separator='›'>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              cursor: 'pointer',
              color: 'text.secondary',
            }}
            onClick={() => navigate('/dashboard')}
          >
            <HomeIcon fontSize='small' />
          </Box>
          <Typography
            sx={{ cursor: 'pointer', fontSize: 14 }}
            onClick={() => navigate('/assets')}
          >
            Assets
          </Typography>
          <Typography color='text.primary' sx={{ fontSize: 14 }}>
            View Asset
          </Typography>
        </Breadcrumbs>
        <Button
          variant='contained'
          startIcon={<EditOutlinedIcon fontSize='small' />}
          sx={{ textTransform: 'none', backgroundColor: '#1A165B' }}
          onClick={() => {
            // Navigate to edit page and pass existing data via state
            // This way edit page doesn't need to call VIEW API again
            navigate(`/assets/edit/${assetId}`, {
              state: { assetData: assetData },
            });
          }}
        >
          Edit
        </Button>
      </Box>

      <SectionCard title='Employee Basic Details'>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            gap: 3,
          }}
        >
          <Box
            sx={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
              },
              gap: 2,
            }}
          >
            <DetailRow
              label='Employee ID'
              value={
                asset.employeeCode ??
                assetData.employeeBasicDetails?.employeeCode ??
                asset.id
              }
            />
            <DetailRow
              label='Department'
              value={
                asset.department ??
                assetData.employeeBasicDetails?.department ??
                '—'
              }
            />
            <DetailRow label='Email' value={displayEmail} />
            <DetailRow
              label='Date of Joining'
              value={
                asset.joiningDate ??
                assetData.employeeBasicDetails?.joiningDate ??
                asset.assignedFrom ??
                '—'
              }
            />
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1,
              alignSelf: { xs: 'center', md: 'flex-start' },
            }}
          >
            <Avatar
              sx={{
                width: 96,
                height: 96,
                bgcolor: '#E6E3F5',
                color: '#1A165B',
                fontSize: '2.5rem',
                fontWeight: 600,
                border: '2px solid #E3E5EE',
              }}
              src={assetData.employeeBasicDetails?.profilePic || undefined}
              alt={assetData.employeeBasicDetails?.name || 'Employee'}
            >
              {(() => {
                const name =
                  assetData.employeeBasicDetails?.name || asset.assignedTo;
                if (name) {
                  const parts = name.trim().split(' ');
                  if (parts.length === 1) {
                    return parts[0][0]?.toUpperCase() || 'N';
                  }
                  return (
                    parts[0][0] + parts[parts.length - 1][0]
                  ).toUpperCase();
                }
                return 'N';
              })()}
            </Avatar>
            <Typography fontWeight={600}>
              {assetData.employeeBasicDetails?.name ||
                asset.assignedTo ||
                'Unassigned'}
            </Typography>
          </Box>
        </Box>
      </SectionCard>

      <SectionCard title='Asset Images'>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(auto-fit, minmax(120px, 1fr))',
              md: 'repeat(auto-fit, minmax(160px, 1fr))',
            },
            gap: 1.5,
          }}
        >
          {(() => {
            // Try to get images from multiple sources
            let imagesToDisplay: string[] = [];

            // First, try from mapped asset.images
            if (
              asset.images &&
              Array.isArray(asset.images) &&
              asset.images.length > 0
            ) {
              imagesToDisplay = asset.images.filter(
                (url): url is string =>
                  typeof url === 'string' && url.length > 0
              );
            }

            // If no images from asset, try directly from assetData
            if (imagesToDisplay.length === 0 && assetData?.images) {
              if (Array.isArray(assetData.images)) {
                imagesToDisplay = assetData.images
                  .map(img => {
                    if (typeof img === 'string') return img;
                    const imageObj = img as {
                      documentUrl?: string;
                      url?: string;
                    };
                    return imageObj?.documentUrl || imageObj?.url || null;
                  })
                  .filter(
                    (url: string | null): url is string =>
                      typeof url === 'string' && url.length > 0
                  );
              }
            }

            if (imagesToDisplay.length > 0) {
              return imagesToDisplay.map((imageUrl, index) => (
                <Box
                  key={`asset-image-${asset.id}-${index}-${imageUrl.substring(0, 20)}`}
                  component='img'
                  src={imageUrl}
                  alt={`${asset.name}-img-${index + 1}`}
                  onError={e => {
                    // Hide broken image
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                  sx={{
                    width: '100%',
                    height: 140,
                    objectFit: 'cover',
                    borderRadius: 2,
                    border: '1px solid #E3E5EE',
                    cursor: 'pointer',
                    '&:hover': {
                      opacity: 0.8,
                      borderColor: '#1A165B',
                    },
                  }}
                  onClick={() => window.open(imageUrl, '_blank')}
                />
              ));
            }

            return (
              <Typography variant='body2' color='text.secondary'>
                No images available
              </Typography>
            );
          })()}
        </Box>
      </SectionCard>

      <SectionCard title='Asset Details'>
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: {
              xs: 'repeat(1, minmax(0, 1fr))',
              md: 'repeat(3, minmax(0, 1fr))',
            },
          }}
        >
          {assetDetailItems.map(item => (
            <Box
              key={item.label}
              sx={{
                gridColumn: item.fullRow ? '1 / -1' : 'auto',
              }}
            >
              <DetailCard label={item.label} value={item.value} />
            </Box>
          ))}
        </Box>
      </SectionCard>

      <SectionCard title='Allocation History'>
        <TableContainer>
          <Table size='small'>
            <TableHead sx={{ bgcolor: '#F5F5FA' }}>
              <TableRow>
                <TableCell>S.No</TableCell>
                <TableCell>Assigned To</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell>Condition</TableCell>
                <TableCell>Remarks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {allocationHistory.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align='center'>
                    <Typography color='text.secondary' variant='body2'>
                      No allocation history recorded.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                allocationHistory.map((history, index) => (
                  <TableRow key={history.id}>
                    <TableCell>{String(index + 1).padStart(2, '0')}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Typography fontWeight={600}>
                          {history.employee}
                        </Typography>
                        <Typography variant='caption' color='text.secondary'>
                          {history.department}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography>
                        {history.assignedOn
                          ? new Date(history.assignedOn).toLocaleDateString()
                          : '—'}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {history.returnedOn
                          ? `Returned: ${new Date(history.returnedOn).toLocaleDateString()}`
                          : history.status || 'Active'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {history.condition ?? history.status ?? '—'}
                    </TableCell>
                    <TableCell>{history.note ?? '—'}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </SectionCard>
    </Box>
  );
};

const SectionCard = React.memo(
  ({ title, children }: { title: string; children: React.ReactNode }) => (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 2,
        overflow: 'hidden',
        border: '1px solid #E1E1F0',
        backgroundColor: '#fff',
      }}
    >
      <Box
        sx={{
          backgroundColor: '#1A165B',
          color: '#fff',
          px: 3,
          py: 1.5,
        }}
      >
        <Typography fontWeight={600}>{title}</Typography>
      </Box>
      <Box sx={{ p: { xs: 2, md: 3 } }}>{children}</Box>
    </Paper>
  )
);

SectionCard.displayName = 'SectionCard';

const DetailCard = React.memo(
  ({ label, value }: { label: string; value: React.ReactNode }) => (
    <Box
      sx={{
        border: '1px solid #ECEFF3',
        borderRadius: 2,
        p: 2,
        height: '100%',
        backgroundColor: '#FAFAFE',
      }}
    >
      <Typography variant='caption' color='text.secondary'>
        {label}
      </Typography>
      <Typography variant='body1' fontWeight={600}>
        {value}
      </Typography>
    </Box>
  )
);

DetailCard.displayName = 'DetailCard';

const DetailRow = React.memo(
  ({ label, value }: { label: string; value: React.ReactNode }) => (
    <Box>
      <Typography variant='caption' color='text.secondary'>
        {label}
      </Typography>
      <Typography fontWeight={600}>{value}</Typography>
    </Box>
  )
);

DetailRow.displayName = 'DetailRow';

export default ViewAssetPage;
