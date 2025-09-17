import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  Typography,
  Button,
  Modal,
  Paper,
  TextField,
  Chip,
  Alert,
  List,
  ListItemButton,
  ListItemText,
  CircularProgress,
} from '@mui/material';
import React, { useEffect, useState, useCallback, memo } from 'react';

import {
  Designation,
  useDesignationStore,
} from '../../store/useDesignationStore';

const PRIMARY_BLUE = '#355ad5';

type DesignationSelectorProps = {
  open: boolean;
  onClose: () => void;
  onSave: (selected: string[]) => void;
  selectedDesignations: string[];
};

const DesignationList: React.FC<{
  items: Designation[];
  selected: string[];
  search: string;
  onSelect: (depId: string) => void;
  onAddNew: () => void;
  onListScroll: (e: React.UIEvent<HTMLUListElement>) => void;
  loading: boolean;
  hasMore: boolean;
}> = memo(
  ({
    items,
    selected,
    search,
    onSelect,
    onAddNew,
    onListScroll,
    loading,
    hasMore,
  }) => {
    const filtered = items.filter(
      d =>
        !selected.includes(d.id) &&
        d.name.toLowerCase().includes(search.toLowerCase())
    );

    const noResults = search.trim() && filtered.length === 0;

    if (noResults) {
      return (
        <Box
          sx={{
            py: 4,
            textAlign: 'center',
            color: '#b5b8c5',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            fontSize: 14,
            gap: 1,
          }}
        >
          <Box sx={{ width: '100%' }}>Oops, no matches found.</Box>
          <Button
            startIcon={<AddIcon sx={{ color: PRIMARY_BLUE, fontSize: 20 }} />}
            onClick={onAddNew}
            sx={{
              fontWeight: 600,
              color: PRIMARY_BLUE,
              px: 2,
              bgcolor: '#eff3fd',
              borderRadius: 2,
              fontSize: { xs: 13, sm: 14 },
              '&:hover': { bgcolor: '#e5ecfb' },
            }}
          >
            Add New Designation
          </Button>
        </Box>
      );
    }

    if (!filtered.length) {
      return (
        <Box sx={{ py: 3, textAlign: 'center', color: '#b5b8c5' }}>
          No data found
        </Box>
      );
    }

    return (
      <List
        sx={{ p: 0, maxHeight: 180, overflowY: 'auto' }}
        onScroll={onListScroll}
      >
        {filtered.map(dep => (
          <ListItemButton
            key={dep.id}
            onClick={() => onSelect(dep.id)}
            sx={{
              px: 3,
              py: 1,
              borderBottom: '1px solid #f3f3f3',
              '&:last-child': { borderBottom: 0 },
            }}
          >
            <ListItemText
              primary={dep.name}
              primaryTypographyProps={{ fontSize: 14, color: '#222' }}
            />
          </ListItemButton>
        ))}
        {loading && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              py: 2,
            }}
          >
            <CircularProgress size={20} />
          </Box>
        )}
        {!hasMore && !loading && (
          <Box
            sx={{
              py: 2,
              textAlign: 'center',
              color: '#b5b8c5',
              fontSize: 14,
            }}
          >
            No more designations.
          </Box>
        )}
      </List>
    );
  }
);

const SelectedChips: React.FC<{
  selected: string[];
  allDesignations: Designation[];
  onRemove: (id: string) => void;
}> = ({ selected, allDesignations, onRemove }) => {
  const getName = (id: string) =>
    allDesignations.find(dep => dep.id === id)?.name || id;

  return (
    <Box
      sx={{
        bgcolor: '#fff',
        border: '1px solid #dadada',
        borderRadius: 2,
        minHeight: 40,
        display: 'flex',
        flexWrap: 'wrap',
        gap: 1,
        p: 2,
        mb: 3,
      }}
    >
      {selected.length ? (
        selected.map(depId => (
          <Chip
            key={depId}
            label={getName(depId)}
            onDelete={() => onRemove(depId)}
            variant='outlined'
            sx={{
              bgcolor: '#fff',
              borderColor: '#e0e0e0',
              fontSize: 14,
              height: 30,
            }}
          />
        ))
      ) : (
        <Typography sx={{ color: '#b5b8c5', fontSize: 14 }}>
          No designation selected.
        </Typography>
      )}
    </Box>
  );
};

const AddDesignationModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (name: string, desc: string) => void;
}> = ({ open, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  useEffect(() => {
    if (open) {
      setName('');
      setDesc('');
    }
  }, [open]);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave(name.trim(), desc.trim());
    setName('');
    setDesc('');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      BackdropProps={{
        sx: { bgcolor: 'rgba(40,51,90,0.26)', backdropFilter: 'blur(8px)' },
      }}
    >
      <Box
        sx={{
          width: { xs: '100%', sm: 360 },
          maxWidth: '96vw',
          bgcolor: '#fff',
          borderRadius: 2,
          boxShadow: '0 12px 40px #223caa30',
          mx: 'auto',
          my: { xs: 4, sm: 8 },
        }}
      >
        <Box sx={{ bgcolor: PRIMARY_BLUE, color: '#fff', py: 2, px: 3 }}>
          <Typography fontSize={{ xs: 16, sm: 18 }} fontWeight={700}>
            Add Designation
          </Typography>
        </Box>
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
          <TextField
            fullWidth
            label='Designation Name'
            value={name}
            onChange={e => setName(e.target.value)}
            size='small'
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label='Description (optional)'
            value={desc}
            onChange={e => setDesc(e.target.value)}
            size='small'
            multiline
            minRows={3}
            sx={{ mb: 3 }}
          />
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 2,
              flexDirection: { xs: 'column', sm: 'row' },
            }}
          >
            <Button onClick={onClose} variant='outlined'>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              variant='contained'
              disabled={!name.trim()}
              sx={{ bgcolor: '#0c8f4fff', '&:hover': { bgcolor: '#169f54' } }}
            >
              Save
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

const DesignationSelector: React.FC<DesignationSelectorProps> = ({
  open,
  onClose,
  onSave,
  selectedDesignations,
}) => {
  const { fetchDesignations, createDesignation } = useDesignationStore();

  const [designations, setDesignations] = React.useState<Designation[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [hasMore, setHasMore] = React.useState(true);
  const [offset, setOffset] = React.useState(0);
  const limit = 20;

  const [search, setSearch] = React.useState('');
  const [selected, setSelected] = React.useState<string[]>([]);
  const [error, setError] = React.useState('');
  const [addModalOpen, setAddModalOpen] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setDesignations([]);
      setOffset(0);
      setHasMore(true);
      setIsLoading(false);
      setSelected(selectedDesignations);
      setSearch('');
      setError('');
      loadMoreDesignations(0);
    }
  }, [open]);

  const loadMoreDesignations = React.useCallback(
    async (forcedOffset?: number) => {
      if (isLoading || !hasMore) return;

      setIsLoading(true);

      const fetchOffset = forcedOffset ?? offset;
      const result = await fetchDesignations({ offset: fetchOffset, limit });

      setDesignations(prev => [...prev, ...result]);
      setOffset(fetchOffset + result.length);
      setHasMore(result.length === limit);
      setIsLoading(false);
    },
    [isLoading, hasMore, offset, fetchDesignations]
  );

  const onListScroll = React.useCallback(
    (e: React.UIEvent<HTMLUListElement>) => {
      const t = e.currentTarget;
      if (t.scrollHeight - t.scrollTop <= t.clientHeight + 30) {
        loadMoreDesignations();
      }
    },
    [loadMoreDesignations]
  );

  const handleRemove = React.useCallback(
    (depId: string) => setSelected(s => s.filter(id => id !== depId)),
    []
  );
  const handleSelect = React.useCallback(
    (depId: string) => setSelected(s => [...s, depId]),
    []
  );

  const handleSave = () => {
    if (!selected.length) {
      setError('Please select at least one designation.');
      return;
    }
    onSave(selected);
    onClose();
  };

  const handleAddDesignation = async (name: string, desc: string) => {
    const success = await createDesignation(name, desc);
    if (success) {
      const latest = await fetchDesignations({
        offset: 0,
        limit: offset + limit,
      });
      setDesignations(latest);

      const newDep = latest.find(
        d => d.name.toLowerCase() === name.toLowerCase()
      );
      if (newDep) {
        setSelected(prev => [...prev, newDep.id]);

        setSearch('');
        setAddModalOpen(false);
      }
    }
  };
  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        BackdropProps={{
          sx: { bgcolor: 'rgba(30,41,80,0.20)', backdropFilter: 'blur(6px)' },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '100vh',
            px: 1,
          }}
        >
          <Paper
            sx={{
              width: { xs: '100%', sm: 420 },
              maxWidth: '96vw',
              maxHeight: '90vh',
              overflow: 'auto',
              borderRadius: 2,
              boxShadow: '0 12px 40px #223caa30',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                bgcolor: PRIMARY_BLUE,
                color: '#fff',
                px: 2,
                py: 1.5,
                borderBottom: '4px solid #5084f1',
              }}
            >
              <Typography fontWeight={700} fontSize={{ xs: 16, sm: 18 }}>
                Setup Designations
              </Typography>
              <Button
                onClick={() => setSelected(designations.map(d => d.id))}
                sx={{ color: '#fff', fontWeight: 700, textTransform: 'none' }}
              >
                Select All
              </Button>
            </Box>

            <Box sx={{ px: 2, py: 3, bgcolor: '#fafbfc' }}>
              <Box
                sx={{
                  border: '1px solid #dadada',
                  borderRadius: 2,
                  bgcolor: '#fff',
                  mb: 3,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    px: 2,
                    py: 1.5,
                    borderBottom: '1px solid #eaeaea',
                  }}
                >
                  <SearchIcon sx={{ color: '#838383', fontSize: 22, mr: 1 }} />
                  <TextField
                    variant='standard'
                    placeholder='Search your designation'
                    value={search}
                    onChange={e => {
                      setSearch(e.target.value);
                      setError('');
                    }}
                    InputProps={{ disableUnderline: true, sx: { flex: 1 } }}
                  />
                </Box>

                <DesignationList
                  items={designations}
                  selected={selected}
                  search={search}
                  onSelect={handleSelect}
                  onAddNew={() => setAddModalOpen(true)}
                  onListScroll={onListScroll}
                  loading={isLoading}
                  hasMore={hasMore}
                />
              </Box>

              <SelectedChips
                selected={selected}
                allDesignations={designations}
                onRemove={handleRemove}
              />

              {error && (
                <Alert severity='error' sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                <Button onClick={onClose} variant='outlined'>
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  variant='contained'
                  sx={{
                    bgcolor: '#0c8f4fff',
                    '&:hover': { bgcolor: '#169f54' },
                  }}
                >
                  Save
                </Button>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Modal>

      <AddDesignationModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={handleAddDesignation}
      />
    </>
  );
};

export default DesignationSelector;
