import FileDownloadIcon from '@mui/icons-material/FileDownload';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import {
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  CircularProgress,
} from '@mui/material';
import React from 'react';

import { useExportDropdown, ExportOption } from '../../hooks/useExportDropdown';

interface ExportDropdownProps {
  options: ExportOption[];
  loading?: boolean;
  disabled?: boolean;
  buttonText?: string;
  variant?: 'contained' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
  size?: 'small' | 'medium' | 'large';
}

/**
 * Common export dropdown component that can be used across different pages
 * Each page can configure their own export options, icons, and handlers
 *
 * Example usage:
 *
 * const exportOptions = [
 *   {
 *     key: 'pdf',
 *     label: 'PDF Report',
 *     icon: <PictureAsPdfIcon />,
 *     handler: () => handlePdfExport()
 *   },
 *   {
 *     key: 'excel',
 *     label: 'Excel File',
 *     icon: <TableChartIcon />,
 *     handler: () => handleExcelExport()
 *   }
 * ];
 *
 * <ExportDropdown options={exportOptions} />
 */
export const ExportDropdown: React.FC<ExportDropdownProps> = ({
  options,
  loading = false,
  disabled = false,
  buttonText = 'Export',
  variant = 'outlined',
  color = 'primary',
  size = 'medium',
}) => {
  const {
    exportMenuAnchor,
    exportMenuOpen,
    handleExportClick,
    handleExportClose,
    handleExportSelect,
  } = useExportDropdown({ options });

  if (options.length === 0) {
    return null;
  }

  return (
    <>
      <Button
        variant={variant}
        color={color}
        size={size}
        onClick={handleExportClick}
        disabled={disabled || loading}
        startIcon={
          loading ? <CircularProgress size={16} /> : <FileDownloadIcon />
        }
        endIcon={!loading && <KeyboardArrowDownIcon />}
        aria-controls={exportMenuOpen ? 'export-menu' : undefined}
        aria-haspopup='true'
        aria-expanded={exportMenuOpen ? 'true' : undefined}
      >
        {loading ? 'Exporting...' : buttonText}
      </Button>

      <Menu
        id='export-menu'
        anchorEl={exportMenuAnchor}
        open={exportMenuOpen}
        onClose={handleExportClose}
        MenuListProps={{
          'aria-labelledby': 'export-button',
        }}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        {options.map(option => (
          <MenuItem
            key={option.key}
            onClick={() => handleExportSelect(option.key)}
            disabled={loading}
          >
            <ListItemIcon>{option.icon}</ListItemIcon>
            <ListItemText primary={option.label} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default ExportDropdown;
