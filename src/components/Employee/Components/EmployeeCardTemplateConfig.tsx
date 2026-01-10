import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import {
  Box,
  Paper,
  Typography,
  Button,
  Switch,
  FormControlLabel,
  TextField,
  Stack,
  Divider,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import React, { useState } from 'react';

import { useEmployeeCardTemplateStore } from '../../../store/employeeCardTemplateStore';
import {
  EmployeeCardTemplate,
  FieldConfig,
} from '../../../types/employeeCardTemplate';

interface EmployeeCardTemplateConfigProps {
  onSave?: (template: EmployeeCardTemplate) => void;
}

/**
 * Admin Template Configuration Component
 * Allows admins to configure which fields appear and in what order
 */
const EmployeeCardTemplateConfig: React.FC<EmployeeCardTemplateConfigProps> = ({
  onSave,
}) => {
  const { currentTemplate, updateTemplate, setTemplate } =
    useEmployeeCardTemplateStore();
  const [localTemplate, setLocalTemplate] =
    useState<EmployeeCardTemplate>(currentTemplate);
  const [editingField, setEditingField] = useState<FieldConfig | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleToggleField = (fieldKey: string) => {
    setLocalTemplate(prev => ({
      ...prev,
      fields: prev.fields.map(f =>
        f.key === fieldKey ? { ...f, visible: !f.visible } : f
      ),
    }));
  };

  const handleUpdateFieldOrder = (fieldKey: string, newOrder: number) => {
    setLocalTemplate(prev => {
      const fields = [...prev.fields];
      const fieldIndex = fields.findIndex(f => f.key === fieldKey);
      if (fieldIndex === -1) return prev;

      const field = fields[fieldIndex];
      fields.splice(fieldIndex, 1);
      fields.splice(newOrder - 1, 0, { ...field, order: newOrder });

      // Reorder all fields
      return {
        ...prev,
        fields: fields.map((f, idx) => ({ ...f, order: idx + 1 })),
      };
    });
  };

  const handleAddField = (newField: FieldConfig) => {
    setLocalTemplate(prev => ({
      ...prev,
      fields: [...prev.fields, { ...newField, order: prev.fields.length + 1 }],
    }));
    setDialogOpen(false);
  };

  const handleSave = () => {
    updateTemplate(localTemplate.id, localTemplate);
    setTemplate(localTemplate);
    onSave?.(localTemplate);
  };

  const handleReset = () => {
    setLocalTemplate(currentTemplate);
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant='h6' gutterBottom>
            Employee Card Template Configuration
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            Configure which fields appear on employee cards and their display
            order. Changes will apply to all employee views.
          </Typography>
        </Box>

        <Divider />

        {/* Template Name */}
        <TextField
          label='Template Name'
          value={localTemplate.name}
          onChange={e =>
            setLocalTemplate(prev => ({ ...prev, name: e.target.value }))
          }
          fullWidth
        />

        {/* Fields Configuration */}
        <Box>
          <Typography variant='subtitle1' gutterBottom>
            Fields Configuration
          </Typography>
          <Stack spacing={1}>
            {localTemplate.fields
              .sort((a, b) => a.order - b.order)
              .map(field => (
                <Paper
                  key={field.key}
                  sx={{
                    p: 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                  }}
                >
                  <DragIndicatorIcon
                    sx={{ color: 'text.secondary', cursor: 'grab' }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant='body2' fontWeight={500}>
                      {field.label || field.key}
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      Type: {field.type} | Order: {field.order}
                    </Typography>
                  </Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={field.visible}
                        onChange={() => handleToggleField(field.key)}
                      />
                    }
                    label='Visible'
                  />
                  <IconButton
                    size='small'
                    onClick={() => {
                      setLocalTemplate(prev => ({
                        ...prev,
                        fields: prev.fields.filter(f => f.key !== field.key),
                      }));
                    }}
                  >
                    <DeleteIcon fontSize='small' />
                  </IconButton>
                </Paper>
              ))}
          </Stack>
        </Box>

        {/* Add Field Button */}
        <Button
          startIcon={<AddIcon />}
          variant='outlined'
          onClick={() => setDialogOpen(true)}
        >
          Add Field
        </Button>

        {/* Actions */}
        <Stack direction='row' spacing={2} justifyContent='flex-end'>
          <Button variant='outlined' onClick={handleReset}>
            Reset
          </Button>
          <Button variant='contained' onClick={handleSave}>
            Save Template
          </Button>
        </Stack>
      </Stack>

      {/* Add Field Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>Add New Field</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1, minWidth: 400 }}>
            <TextField label='Field Key' fullWidth />
            <TextField label='Field Label' fullWidth />
            <TextField label='Field Type' select fullWidth />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button
            variant='contained'
            onClick={() => {
              // Handle add field logic
              setDialogOpen(false);
            }}
          >
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default EmployeeCardTemplateConfig;
