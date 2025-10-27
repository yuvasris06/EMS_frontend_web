import FileDownloadIcon from '@mui/icons-material/DriveFolderUpload';
import { Button, Menu, MenuItem, useTheme } from '@mui/material';
import React, { useState } from 'react';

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
  const theme = useTheme();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <>
      <Button
        startIcon={
          <FileDownloadIcon
            sx={{
              fontSize: {
                xs: 16,
                sm: 18,
                md: 20,
              },
            }}
          />
        }
        onClick={handleClick}
        sx={{
          height: 40,
          minWidth: 80,
          fontSize: {
            xs: 11,
            sm: 13,
            md: 14,
          },
          textTransform: 'none',
          borderRadius: 1,
          px: {
            xs: 1,
            sm: 2,
            md: 2.5,
          },
          backgroundColor: '#D4D2ED',
          color: '#000',
          border: '1px solid #5856566c',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          [theme.breakpoints.down('sm')]: {
            height: 36,
          },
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
        PaperProps={{
          sx: {
            fontSize: {
              xs: 12,
              sm: 13,
              md: 14,
            },
          },
        }}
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
