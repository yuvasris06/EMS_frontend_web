import HomeIcon from '@mui/icons-material/Home';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import {
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import React, { useMemo, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { MOCK_ASSETS } from '../../../constants/mockAssets';
import { MOCK_ASSET_HISTORY } from '../../../constants/mockAssetHistory';
import { AssetAllocationHistory } from '../../../constants/mockAssetHistory';

const ViewAssetPage: React.FC = () => {
  const { assetId } = useParams<{ assetId: string }>();
  const navigate = useNavigate();

  const asset = useMemo(
    () => MOCK_ASSETS.find(item => item.id === assetId || item.assetTag === assetId),
    [assetId]
  );

  const allocationHistory: AssetAllocationHistory[] = useMemo(() => {
    if (!asset) return [];
    return MOCK_ASSET_HISTORY[asset.id] ?? [];
  }, [asset]);

  if (!asset) {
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
          Asset not found.
        </Typography>
      </Box>
    );
  }

  const displayEmail =
    asset.assignedEmail ||
    (asset.assignedTo ? `${asset.assignedTo.toLowerCase().replace(/\s+/g, '.')}@company.com` : '—');

  const formatCurrency = useCallback((val?: number) =>
    typeof val === 'number' ? `₹ ${val.toLocaleString('en-IN')}` : '—', []);

  const assetDetailItems = useMemo(() => [
    { label: 'Asset Name', value: asset.name },
    { label: 'Model Name', value: asset.modelName ?? asset.name },
    { label: 'Category', value: asset.category },
    { label: 'Type', value: asset.assetType ?? 'Owned' },
    { label: 'Unique ID', value: asset.assetTag },
    { label: 'Assigned From', value: asset.assignedFrom ?? asset.purchaseDate },
    { label: 'Amount', value: formatCurrency(asset.amount ?? asset.value) },
    { label: 'Identification Name', value: asset.identificationName ?? '—' },
    { label: 'Identification Type', value: asset.identificationType ?? '—' },
    { label: 'Assigned To', value: asset.assignedTo ?? '—' },
    { label: 'Maintained By', value: asset.maintainedBy ?? '—' },
    { label: 'Assigned By', value: asset.assignedBy ?? '—' },
    { label: 'Remark', value: asset.remarks ?? '—', fullRow: true },
  ], [asset, formatCurrency]);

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
            sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer', color: 'text.secondary' }}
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
          <Typography color='text.primary' sx={{ fontSize: 14 }}>View Asset</Typography>
        </Breadcrumbs>
        <Button
          variant='contained'
          startIcon={<EditOutlinedIcon fontSize='small' />}
          sx={{ textTransform: 'none', backgroundColor: '#1A165B' }}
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
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
              gap: 2,
            }}
          >
            <DetailRow label='Employee ID' value={asset.employeeCode ?? asset.id} />
            <DetailRow label='Department' value={asset.department ?? '—'} />
            <DetailRow label='Email' value={displayEmail} />
            <DetailRow
              label='Date of Joining'
              value={asset.joiningDate ?? asset.assignedFrom ?? '—'}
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
              }}
            >
              {asset.assignedTo ? asset.assignedTo[0] : 'N'}
            </Avatar>
            <Typography fontWeight={600}>{asset.assignedTo || 'Unassigned'}</Typography>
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
          {(asset.images || ['/assets/image.png']).map((image, index) => (
            <Box
              key={`${image}-${index}`}
              component='img'
              src={image}
              alt={`${asset.name}-img-${index}`}
              sx={{
                width: '100%',
                height: 140,
                objectFit: 'cover',
                borderRadius: 2,
                border: '1px solid #E3E5EE',
                cursor: 'pointer',
              }}
              onClick={() => window.open(image, '_blank')}
            />
          ))}
        </Box>
      </SectionCard>

      <SectionCard title='Asset Details'>
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: 'repeat(1, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' },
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
                        <Typography fontWeight={600}>{history.employee}</Typography>
                        <Typography variant='caption' color='text.secondary'>
                          {history.department}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography>{history.assignedOn}</Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {history.returnedOn ? `Returned: ${history.returnedOn}` : 'Active'}
                      </Typography>
                    </TableCell>
                    <TableCell>{history.condition ?? history.status}</TableCell>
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

const SectionCard = React.memo(({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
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
));

SectionCard.displayName = 'SectionCard';

const DetailCard = React.memo(({ label, value }: { label: string; value: React.ReactNode }) => (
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
));

DetailCard.displayName = 'DetailCard';

const DetailRow = React.memo(({ label, value }: { label: string; value: React.ReactNode }) => (
  <Box>
    <Typography variant='caption' color='text.secondary'>
      {label}
    </Typography>
    <Typography fontWeight={600}>{value}</Typography>
  </Box>
));

DetailRow.displayName = 'DetailRow';

export default ViewAssetPage;

