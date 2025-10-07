import React, { useState } from 'react';
import {
  Button,
  Menu,
  MenuItem,
} from '@mui/material';
import FileDownloadIcon	 from '@mui/icons-material/DriveFolderUpload';

interface ExportOption {
  label: string;
  onClick: () => void;
}

interface Props {
  options: ExportOption[];
}

const ExportDropdown: React.FC<Props> = ({ options }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <>
      <Button
        startIcon={<FileDownloadIcon />}
        onClick={handleClick}
        sx={{
          backgroundColor: '#D4D2ED',
          color: '#000',
          textTransform: 'none',
          borderRadius: 1,
          border: '1px solid #5856566c',
        }}
      >
        Export
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        {options.map((option, index) => (
          <MenuItem
            key={index}
            onClick={() => {
              option.onClick();
              handleClose();
            }}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default ExportDropdown;
