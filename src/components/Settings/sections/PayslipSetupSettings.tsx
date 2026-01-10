import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityIcon from '@mui/icons-material/Visibility';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

import { usePayslipTemplateStore } from '../../../store/payslipTemplateStore';
import { PayslipTemplate } from '../../../types/payslipTemplate';

// Type alias for compatibility
type PayslipModel = PayslipTemplate;

interface PayslipSetupSettingsProps {
  onBack?: () => void;
}

// Square Logo Component
interface SquareLogoProps {
  size?: number;
  borderColor?: string;
  textColor?: string;
  bgColor?: string;
}

const SquareLogo: React.FC<SquareLogoProps> = ({
  size = 40,
  borderColor = '#000',
  textColor = '#000',
  bgColor = '#fff',
}) => (
  <Box
    sx={{
      width: size,
      height: size,
      border: `2px solid ${borderColor}`,
      borderRadius: 1,
      backgroundColor: bgColor,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <Typography
      sx={{
        fontSize: size * 0.5,
        fontWeight: 700,
        color: textColor,
      }}
    >
      G
    </Typography>
  </Box>
);

const PayslipSetupSettings: React.FC<PayslipSetupSettingsProps> = ({
  onBack,
}) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const {
    templates,
    selectedTemplateId,
    activeTemplateId,
    selectTemplate,
    setActiveTemplate,
    getSelectedTemplate,
  } = usePayslipTemplateStore();

  // Debug: Log templates to verify all 4 are loaded
  React.useEffect(() => {
    console.log(
      'Payslip Templates:',
      templates.length,
      templates.map(t => ({ id: t.id, name: t.name, design: t.design }))
    );
  }, [templates]);

  const [viewModel, setViewModel] = useState<string | null>(null);

  const handleSelectModel = (templateId: string) => {
    selectTemplate(templateId);
  };

  const handleSave = () => {
    if (!selectedTemplateId) {
      Swal.fire({
        icon: 'warning',
        title: 'No Template Selected',
        text: 'Please select a template before saving.',
        customClass: {
          popup: 'custom-swal-popup',
          title: 'custom-swal-title',
          htmlContainer: 'custom-swal-text',
        },
      });
      return;
    }

    setActiveTemplate(selectedTemplateId);

    Swal.fire({
      icon: 'success',
      title: 'Saved!',
      text: 'Payslip template saved successfully.',
      timer: 2000,
      showConfirmButton: false,
      customClass: {
        popup: 'custom-swal-popup',
        title: 'custom-swal-title',
        htmlContainer: 'custom-swal-text',
      },
    });
  };

  // Common Payslip Content Component
  const PayslipContent: React.FC<{
    model: PayslipModel;
    isPreview?: boolean;
  }> = ({ model, isPreview = false }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.down('md'));
    const scale = isPreview ? 0.35 : 1;
    const fontSize = (size: number) => size * scale;
    const padding = (size: number) => size * scale;
    const design = model.design; // Extract to avoid type narrowing issues

    return (
      <Box
        sx={{
          width: isPreview ? 280 : { xs: '100%', sm: '100%', md: 800 },
          maxWidth: { xs: '100%', md: 800 },
          backgroundColor: '#fff',
          p: isPreview
            ? padding(2.5)
            : { xs: padding(1.5), sm: padding(2), md: padding(2.5) },
          fontSize: fontSize(12),
          border: '1px solid #D1D5DB',
          borderRadius: 1,
          overflowX: 'auto',
        }}
      >
        {/* Company Header */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'flex-start' },
            mb: padding(1.5),
            pb: padding(1.5),
            borderBottom:
              design === 'dark'
                ? `1px solid #6F7CF9`
                : design === 'geometric'
                  ? '1px solid #E5E7EB'
                  : '2px solid #E5E7EB',
            gap: { xs: padding(1), sm: 0 },
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography
              sx={{
                fontSize: {
                  xs: fontSize(14),
                  sm: fontSize(15),
                  md: fontSize(16),
                },
                fontWeight: 700,
                mb: padding(0.5),
                color: '#000',
              }}
            >
              Company Name
            </Typography>
            <Typography
              sx={{
                fontSize: {
                  xs: fontSize(9),
                  sm: fontSize(9.5),
                  md: fontSize(10),
                },
                color: '#6B7280',
                lineHeight: 1.4,
              }}
            >
              4/356, Eastern Portion Vijayapuram Sithalapakkam, Chennai-61006
            </Typography>
          </Box>
          <Box
            sx={{
              ml: { xs: 0, sm: padding(2) },
              mt: { xs: padding(1), sm: 0 },
            }}
          >
            <SquareLogo
              size={isMobile ? fontSize(40) : fontSize(50)}
              borderColor='#000'
              textColor='#000'
              bgColor='#fff'
            />
          </Box>
        </Box>

        {/* Payslip Title */}
        <Typography
          sx={{
            fontSize: { xs: fontSize(13), sm: fontSize(14), md: fontSize(15) },
            fontWeight: 600,
            mb: padding(2),
            textAlign:
              design === 'dark' ? 'left' : { xs: 'left', sm: 'center' },
            color: '#000',
          }}
        >
          Payslip for the month of June, 2025
        </Typography>

        {/* Employee Pay Summary Section */}
        {design === 'modern' ? (
          // Template 2 - Modern Design with Employee Net Pay Box
          <Box
            sx={{
              mb: padding(2),
              p: padding(1.5),
            }}
          >
            <Typography
              sx={{
                fontSize: fontSize(12),
                fontWeight: 700,
                mb: padding(1),
                color: '#000',
                textTransform: 'uppercase',
              }}
            >
              EMPLOYEE PAY SUMMARY
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: padding(2),
                alignItems: { xs: 'stretch', sm: 'flex-start' },
              }}
            >
              {/* Single Column for Employee Details */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: padding(0.8),
                  flex: 1,
                }}
              >
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  Employee Name :XXXXXXX
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  Date of joining :XX XX XXXX
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  Pay Date :XX XX XXXX
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  Designation :XXXXXXX
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  A/C Number :XXXXXXXXX
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  Pay Period :XX XX XX
                </Typography>
              </Box>
              {/* Employee Net Pay Box */}
              <Box
                sx={{
                  p: padding(1.5),
                  backgroundColor: '#fff',
                  borderRadius: 1,
                  border: '1px solid #E5E7EB',
                  minWidth: { xs: '100%', sm: padding(180) },
                  width: { xs: '100%', sm: 'auto' },
                  textAlign: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                    mb: padding(0.5),
                  }}
                >
                  Employee Net Pay
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(16),
                      sm: fontSize(17),
                      md: fontSize(18),
                    },
                    fontWeight: 700,
                    color: '#10B981',
                    mb: padding(0.5),
                  }}
                >
                  ₹ 45,150.00
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(8),
                      sm: fontSize(8.5),
                      md: fontSize(9),
                    },
                    color: '#6B7280',
                  }}
                >
                  Paid Days : 28 | LOP : 3
                </Typography>
              </Box>
            </Box>
          </Box>
        ) : design === 'dark' ? (
          // Template 3 - Dark Design with Light Blue Title and Black Amount
          <Box
            sx={{
              mb: padding(2),
              p: padding(1.5),
              backgroundColor: '#fff',
              borderRadius: 1,
              border: 'none',
            }}
          >
            <Typography
              sx={{
                fontSize: fontSize(12),
                fontWeight: 700,
                mb: padding(1),
                color: '#6F7CF9',
                textTransform: 'uppercase',
              }}
            >
              EMPLOYEE PAY SUMMARY
            </Typography>
            <Box
              sx={{
                display: 'flex',
                gap: padding(2),
                alignItems: 'flex-start',
              }}
            >
              {/* Single Column Layout for Employee Details */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: padding(0.8),
                  flex: 1,
                }}
              >
                <Typography sx={{ fontSize: fontSize(10), color: '#000' }}>
                  Employee Name :XXXXXXX
                </Typography>
                <Typography sx={{ fontSize: fontSize(10), color: '#000' }}>
                  Date of joining :XX XX XXXX
                </Typography>
                <Typography sx={{ fontSize: fontSize(10), color: '#000' }}>
                  Pay Date :XX XX XXXX
                </Typography>
                <Typography sx={{ fontSize: fontSize(10), color: '#000' }}>
                  Designation :XXXXXXX
                </Typography>
                <Typography sx={{ fontSize: fontSize(10), color: '#000' }}>
                  A/C Number :XXXXXXXXX
                </Typography>
                <Typography sx={{ fontSize: fontSize(10), color: '#000' }}>
                  Pay Period :XX XX XX
                </Typography>
              </Box>
              {/* Employee Net Pay Box */}
              <Box
                sx={{
                  p: padding(1.5),
                  backgroundColor: '#fff',
                  borderRadius: 1,
                  border: '1px solid #E5E7EB',
                  minWidth: padding(180),
                  textAlign: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: fontSize(10),
                    color: '#6B7280',
                    mb: padding(0.5),
                  }}
                >
                  Employee Net Pay
                </Typography>
                <Typography
                  sx={{
                    fontSize: fontSize(18),
                    fontWeight: 700,
                    color: '#000',
                    mb: padding(0.5),
                  }}
                >
                  ₹ 45,150.00
                </Typography>
                <Typography sx={{ fontSize: fontSize(9), color: '#6B7280' }}>
                  Paid Days : 28 | LOP : 3
                </Typography>
              </Box>
            </Box>
          </Box>
        ) : design === 'geometric' ? (
          // Template 4 - Geometric Design with 2-row, 3-column layout
          <Box
            sx={{
              mb: padding(2),
              p: padding(1.5),
            }}
          >
            <Typography
              sx={{
                fontSize: fontSize(12),
                fontWeight: 700,
                mb: padding(1),
                color: '#000',
                textTransform: 'uppercase',
              }}
            >
              EMPLOYEE PAY SUMMARY
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: padding(2),
                alignItems: { xs: 'stretch', sm: 'flex-start' },
                justifyContent: 'space-between',
              }}
            >
              {/* Left Section - Employee Name and Details Grid */}
              <Box sx={{ flex: 1, width: { xs: '100%', sm: 'auto' } }}>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#000',
                    fontWeight: 600,
                    mb: padding(1),
                  }}
                >
                  Employeename | EMPXXXX | Testing
                </Typography>
                {/* 2-row, 3-column Grid Layout */}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '1fr',
                      sm: '1fr 1fr',
                      md: '1fr 1fr 1fr',
                    },
                    gap: padding(1),
                    rowGap: padding(0.3),
                  }}
                >
                  {/* Date of joining */}
                  <Box>
                    <Typography
                      sx={{ fontSize: fontSize(10), color: '#6B7280' }}
                    >
                      Date of joining
                    </Typography>
                    <Typography sx={{ fontSize: fontSize(10), color: '#000' }}>
                      XX XX XXXX
                    </Typography>
                  </Box>
                  {/* A/C Number */}
                  <Box>
                    <Typography
                      sx={{ fontSize: fontSize(10), color: '#6B7280' }}
                    >
                      A/C Number
                    </Typography>
                    <Typography sx={{ fontSize: fontSize(10), color: '#000' }}>
                      XXXXXXXXXXXX
                    </Typography>
                  </Box>
                  {/* Pay Period */}
                  <Box>
                    <Typography
                      sx={{ fontSize: fontSize(10), color: '#6B7280' }}
                    >
                      Pay Period
                    </Typography>
                    <Typography sx={{ fontSize: fontSize(10), color: '#000' }}>
                      XX XX XXXX
                    </Typography>
                  </Box>
                </Box>
              </Box>
              {/* Right Section - Employee Net Pay Box */}
              <Box
                sx={{
                  p: padding(1.5),
                  backgroundColor: '#fff',
                  borderRadius: 1,
                  border: '1px solid #E5E7EB',
                  minWidth: { xs: '100%', sm: padding(180) },
                  width: { xs: '100%', sm: 'auto' },
                  textAlign: 'center',
                }}
              >
                <Typography
                  sx={{
                    fontSize: fontSize(10),
                    color: '#6B7280',
                    mb: padding(0.5),
                  }}
                >
                  Employee Net Pay
                </Typography>
                <Typography
                  sx={{
                    fontSize: fontSize(18),
                    fontWeight: 700,
                    color: '#000',
                    mb: padding(0.5),
                  }}
                >
                  ₹ 45,150.00
                </Typography>
                <Typography sx={{ fontSize: fontSize(9), color: '#6B7280' }}>
                  Paid Days : 28 | LOP : 3
                </Typography>
              </Box>
            </Box>
          </Box>
        ) : (
          // Template 1 - Classic Design
          <Box
            sx={{
              mb: padding(2),
              p: padding(1.5),
              backgroundColor: '#F9FAFB',
              borderRadius: 1,
              border: '1px solid #E5E7EB',
            }}
          >
            <Typography
              sx={{
                fontSize: fontSize(12),
                fontWeight: 700,
                mb: padding(1),
                color: '#000',
                textTransform: 'uppercase',
              }}
            >
              EMPLOYEE PAY SUMMARY
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: padding(1.5),
              }}
            >
              {/* Left Column */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: padding(0.8),
                }}
              >
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  Employee Name :XXXXXXX
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  Date of joining :XX XX XXXX
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  Pay Date :XX XX XXXX
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  Paid Days :XX
                </Typography>
              </Box>
              {/* Right Column */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: padding(0.8),
                }}
              >
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  Designation :XXXXXXX
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  Pay Period :XX XX XX
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  A/C Number :XXXXXXXXX
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#6B7280',
                  }}
                >
                  LOP :XX
                </Typography>
              </Box>
            </Box>
          </Box>
        )}

        {/* Earnings and Deductions Tables - Template 3 stacked, Template 4 side-by-side */}
        {design === 'dark' ? (
          <>
            {/* Template 3 - Stacked Layout: EARNINGS, then DEDUCTIONS, then EARNINGS (Reimbursements) */}
            {/* First EARNINGS Table */}
            <Box sx={{ mb: padding(1.5), overflowX: 'auto' }}>
              <Box sx={{ borderTop: '1px solid #6F7CF9', mb: 0 }} />
              <Table
                size='small'
                sx={{
                  fontSize: {
                    xs: fontSize(9),
                    sm: fontSize(9.5),
                    md: fontSize(10),
                  },
                  border: 'none',
                  width: '100%',
                  minWidth: { xs: 400, sm: 'auto' },
                  '& .MuiTableCell-root': {
                    border: 'none',
                    borderBottom: '1px dotted #E5E7EB',
                    py: { xs: padding(0.5), sm: padding(0.75) },
                    px: { xs: padding(0.75), sm: padding(1) },
                    fontSize: 'inherit',
                    whiteSpace: { xs: 'nowrap', sm: 'normal' },
                  },
                  '& .MuiTableHead .MuiTableCell-root': {
                    borderBottom: '1px dotted #E5E7EB',
                  },
                }}
              >
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'transparent' }}>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        fontWeight: 700,
                        color: '#6F7CF9',
                      }}
                    >
                      EARNINGS
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        fontWeight: 700,
                        color: '#6F7CF9',
                        textAlign: 'right',
                      }}
                    >
                      AMOUNT
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        fontWeight: 700,
                        color: '#6F7CF9',
                        textAlign: 'right',
                      }}
                    >
                      YTD
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      Basic
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹25,000.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹75,000.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      House Rent Allowance
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹12,500.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹37,500.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      Other Allowance
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹5,200.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹15,600.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        fontWeight: 700,
                        color: '#000',
                        borderBottom: 'none !important',
                      }}
                    >
                      Gross Earnings
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        fontWeight: 700,
                        color: '#000',
                        textAlign: 'right',
                        borderBottom: 'none !important',
                      }}
                    >
                      ₹42,700.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        color: '#000',
                        textAlign: 'right',
                        borderBottom: 'none !important',
                      }}
                    >
                      {''}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>

            {/* DEDUCTIONS Table */}
            <Box sx={{ mb: padding(1.5), overflowX: 'auto' }}>
              <Box sx={{ borderTop: '1px solid #6F7CF9', mb: 0 }} />
              <Table
                size='small'
                sx={{
                  fontSize: {
                    xs: fontSize(9),
                    sm: fontSize(9.5),
                    md: fontSize(10),
                  },
                  border: 'none',
                  width: '100%',
                  minWidth: { xs: 400, sm: 'auto' },
                  '& .MuiTableCell-root': {
                    border: 'none',
                    borderBottom: '1px dotted #E5E7EB',
                    py: { xs: padding(0.5), sm: padding(0.75) },
                    px: { xs: padding(0.75), sm: padding(1) },
                    fontSize: 'inherit',
                    whiteSpace: { xs: 'nowrap', sm: 'normal' },
                  },
                  '& .MuiTableHead .MuiTableCell-root': {
                    borderBottom: '1px dotted #E5E7EB',
                  },
                }}
              >
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'transparent' }}>
                    <TableCell
                      sx={{
                        fontSize: fontSize(11),
                        fontWeight: 700,
                        color: '#6F7CF9',
                      }}
                    >
                      DEDUCTIONS
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(11),
                        fontWeight: 700,
                        color: '#6F7CF9',
                        textAlign: 'right',
                      }}
                    >
                      AMOUNT
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(11),
                        fontWeight: 700,
                        color: '#6F7CF9',
                        textAlign: 'right',
                      }}
                    >
                      YTD
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      EPF contribution
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹3,000.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹9,000.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      Income Tax
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹850.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹2,550.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        fontWeight: 700,
                        color: '#000',
                        borderBottom: 'none !important',
                      }}
                    >
                      Total Deductions
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        fontWeight: 700,
                        color: '#000',
                        textAlign: 'right',
                        borderBottom: 'none !important',
                      }}
                    >
                      ₹3,850.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        color: '#000',
                        textAlign: 'right',
                        borderBottom: 'none !important',
                      }}
                    >
                      {''}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>

            {/* Second EARNINGS Table (Reimbursements) */}
            <Box sx={{ mb: padding(1.5), overflowX: 'auto' }}>
              <Box sx={{ borderTop: '1px solid #6F7CF9', mb: 0 }} />
              <Table
                size='small'
                sx={{
                  fontSize: {
                    xs: fontSize(9),
                    sm: fontSize(9.5),
                    md: fontSize(10),
                  },
                  border: 'none',
                  width: '100%',
                  minWidth: { xs: 400, sm: 'auto' },
                  '& .MuiTableCell-root': {
                    border: 'none',
                    borderBottom: '1px dotted #E5E7EB',
                    py: { xs: padding(0.5), sm: padding(0.75) },
                    px: { xs: padding(0.75), sm: padding(1) },
                    fontSize: 'inherit',
                    whiteSpace: { xs: 'nowrap', sm: 'normal' },
                  },
                  '& .MuiTableHead .MuiTableCell-root': {
                    borderBottom: '1px dotted #E5E7EB',
                  },
                }}
              >
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'transparent' }}>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        fontWeight: 700,
                        color: '#6F7CF9',
                      }}
                    >
                      EARNINGS
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        fontWeight: 700,
                        color: '#6F7CF9',
                        textAlign: 'right',
                      }}
                    >
                      AMOUNT
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        fontWeight: 700,
                        color: '#6F7CF9',
                        textAlign: 'right',
                      }}
                    >
                      YTD
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      Fuel Reimbursement
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹500.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹1,500.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      Driver Reimbursement
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹2,000.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹6,000.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        fontWeight: 700,
                        color: '#000',
                        borderBottom: 'none !important',
                      }}
                    >
                      Total Reimbursement
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        fontWeight: 700,
                        color: '#000',
                        textAlign: 'right',
                        borderBottom: 'none !important',
                      }}
                    >
                      ₹2,500.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        color: '#000',
                        textAlign: 'right',
                        borderBottom: 'none !important',
                      }}
                    >
                      {''}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          </>
        ) : design === 'geometric' ? (
          <>
            {/* Template 4 - Side by Side Earnings and Deductions */}
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: padding(1.5),
                mb: padding(1.5),
                alignItems: 'start',
              }}
            >
              {/* Earnings Table */}
              <Box sx={{ width: '100%', overflowX: 'auto' }}>
                <Table
                  size='small'
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    border: 'none',
                    width: '100%',
                    minWidth: { xs: 400, sm: 'auto' },
                    '& .MuiTableCell-root': {
                      border: 'none',
                      borderBottom: '1px dotted #E5E7EB',
                      py: { xs: padding(0.5), sm: padding(0.75) },
                      px: { xs: padding(0.75), sm: padding(1) },
                      fontSize: 'inherit',
                      whiteSpace: { xs: 'nowrap', sm: 'normal' },
                    },
                    '& .MuiTableHead .MuiTableCell-root': {
                      borderBottom: '1px dotted #E5E7EB',
                    },
                  }}
                >
                  <TableHead>
                    <TableRow sx={{ backgroundColor: 'transparent' }}>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          fontWeight: 700,
                          color: '#6F7CF9',
                        }}
                      >
                        EARNINGS
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          fontWeight: 700,
                          color: '#6F7CF9',
                          textAlign: 'right',
                        }}
                      >
                        AMOUNT
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          fontWeight: 700,
                          color: '#6F7CF9',
                          textAlign: 'right',
                        }}
                      >
                        YTD
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                        Basic
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹25,000.00
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹75,000.00
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                        House Rent Allowance
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹12,500.00
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹37,500.00
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                        Other Allowance
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹5,200.00
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹15,600.00
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell
                        sx={{
                          fontSize: fontSize(10),
                          fontWeight: 700,
                          color: '#000',
                          borderBottom: 'none !important',
                        }}
                      >
                        Gross Earnings
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: fontSize(10),
                          fontWeight: 700,
                          color: '#000',
                          textAlign: 'right',
                          borderBottom: 'none !important',
                        }}
                      >
                        ₹42,700.00
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: fontSize(10),
                          color: '#000',
                          textAlign: 'right',
                          borderBottom: 'none !important',
                        }}
                      >
                        {''}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Box>

              {/* Deductions Table */}
              <Box sx={{ width: '100%', overflowX: 'auto' }}>
                <Table
                  size='small'
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    border: 'none',
                    width: '100%',
                    minWidth: { xs: 400, sm: 'auto' },
                    '& .MuiTableCell-root': {
                      border: 'none',
                      borderBottom: '1px dotted #E5E7EB',
                      py: { xs: padding(0.5), sm: padding(0.75) },
                      px: { xs: padding(0.75), sm: padding(1) },
                      fontSize: 'inherit',
                      whiteSpace: { xs: 'nowrap', sm: 'normal' },
                    },
                    '& .MuiTableHead .MuiTableCell-root': {
                      borderBottom: '1px dotted #E5E7EB',
                    },
                  }}
                >
                  <TableHead>
                    <TableRow sx={{ backgroundColor: 'transparent' }}>
                      <TableCell
                        sx={{
                          fontSize: fontSize(11),
                          fontWeight: 700,
                          color: '#6F7CF9',
                        }}
                      >
                        DEDUCTIONS
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: fontSize(11),
                          fontWeight: 700,
                          color: '#6F7CF9',
                          textAlign: 'right',
                        }}
                      >
                        AMOUNT
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: fontSize(11),
                          fontWeight: 700,
                          color: '#6F7CF9',
                          textAlign: 'right',
                        }}
                      >
                        YTD
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                        EPF contribution
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹3,000.00
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹9,000.00
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                        Income Tax
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹850.00
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹2,550.00
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell
                        sx={{
                          fontSize: fontSize(10),
                          fontWeight: 700,
                          color: '#000',
                          borderBottom: 'none !important',
                        }}
                      >
                        Total Deductions
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: fontSize(10),
                          fontWeight: 700,
                          color: '#000',
                          textAlign: 'right',
                          borderBottom: 'none !important',
                        }}
                      >
                        ₹3,850.00
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: fontSize(10),
                          color: '#000',
                          textAlign: 'right',
                          borderBottom: 'none !important',
                        }}
                      >
                        {''}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Box>
            </Box>

            {/* Reimbursements Table for Template 4 - Outside the grid */}
            {design === 'geometric' && (
              <Box sx={{ mb: padding(1.5), overflowX: 'auto' }}>
                <Table
                  size='small'
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    border: 'none',
                    minWidth: { xs: 400, sm: 'auto' },
                    '& .MuiTableCell-root': {
                      border: 'none',
                      borderBottom: '1px dotted #E5E7EB',
                      py: { xs: padding(0.5), sm: padding(0.75) },
                      px: { xs: padding(0.75), sm: padding(1) },
                      fontSize: 'inherit',
                      whiteSpace: { xs: 'nowrap', sm: 'normal' },
                    },
                    '& .MuiTableHead .MuiTableCell-root': {
                      borderBottom: '1px dotted #E5E7EB',
                    },
                  }}
                >
                  <TableHead>
                    <TableRow sx={{ backgroundColor: 'transparent' }}>
                      <TableCell
                        sx={{
                          fontSize: fontSize(11),
                          fontWeight: 700,
                          color: '#6F7CF9',
                        }}
                      >
                        REIMBURSEMENTS
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: fontSize(11),
                          fontWeight: 700,
                          color: '#6F7CF9',
                          textAlign: 'right',
                        }}
                      >
                        AMOUNT
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: fontSize(11),
                          fontWeight: 700,
                          color: '#6F7CF9',
                          textAlign: 'right',
                        }}
                      >
                        YTD
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                        Fuel Reimbursement
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹500.00
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹1,500.00
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                        Driver Reimbursement
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹2,000.00
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: 'inherit',
                          color: '#000',
                          textAlign: 'right',
                        }}
                      >
                        ₹6,000.00
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell
                        sx={{
                          fontSize: fontSize(10),
                          fontWeight: 700,
                          color: '#000',
                          borderBottom: 'none !important',
                        }}
                      >
                        Total Reimbursement
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: fontSize(10),
                          fontWeight: 700,
                          color: '#000',
                          textAlign: 'right',
                          borderBottom: 'none !important',
                        }}
                      >
                        ₹2,500.00
                      </TableCell>
                      <TableCell
                        sx={{
                          fontSize: fontSize(10),
                          color: '#000',
                          textAlign: 'right',
                          borderBottom: 'none !important',
                        }}
                      >
                        {''}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Box>
            )}

            {/* Total Net Payable for Template 4 - Outside the grid */}
            {design === 'geometric' && (
              <Box
                sx={{
                  mt: padding(2),
                  p: padding(1.5),
                  borderRadius: 1,
                  border: '1px solid #E5E7EB',
                }}
              >
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(11),
                      sm: fontSize(12),
                      md: fontSize(13),
                    },
                    fontWeight: 700,
                    mb: padding(0.5),
                    color: '#000',
                  }}
                >
                  Total Net Payable 45,150.00
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(9),
                      sm: fontSize(9.5),
                      md: fontSize(10),
                    },
                    color: '#000',
                    fontStyle: 'italic',
                    mb: padding(0.5),
                  }}
                >
                  (Rupees forty three thousand hundred&fifty only)
                </Typography>
                <Typography
                  sx={{
                    fontSize: {
                      xs: fontSize(8),
                      sm: fontSize(8.5),
                      md: fontSize(9),
                    },
                    color: '#000',
                    mt: padding(0.5),
                  }}
                >
                  Total Net Payable=(Gross Earning - Total Deductions +
                  Reimbursement)
                </Typography>
              </Box>
            )}
          </>
        ) : (
          // Templates 1 and 2 - Stacked Layout (Earnings, Deductions, Reimbursements all stacked)
          <>
            {/* Earnings Table */}
            <Box sx={{ mb: padding(1.5), overflowX: 'auto' }}>
              <Table
                size='small'
                sx={{
                  fontSize: {
                    xs: fontSize(9),
                    sm: fontSize(9.5),
                    md: fontSize(10),
                  },
                  border: 'none',
                  minWidth: { xs: 400, sm: 'auto' },
                  '& .MuiTableCell-root': {
                    border: 'none',
                    borderLeft: 'none',
                    borderRight: 'none',
                    borderBottom: '1px solid #E5E7EB',
                    py: { xs: padding(0.5), sm: padding(0.75) },
                    px: { xs: padding(0.75), sm: padding(1) },
                    fontSize: 'inherit',
                    whiteSpace: { xs: 'nowrap', sm: 'normal' },
                  },
                  '& .MuiTableHead .MuiTableCell-root': {
                    borderBottom:
                      design === 'modern'
                        ? '2px solid #E5E7EB'
                        : '1px solid #E5E7EB',
                  },
                }}
              >
                <TableHead>
                  <TableRow
                    sx={{
                      backgroundColor:
                        design === 'modern' ? '#E0F2F1' : '#F9FAFB',
                    }}
                  >
                    <TableCell
                      sx={{
                        fontSize: fontSize(11),
                        fontWeight: 700,
                        color: '#000',
                      }}
                    >
                      EARNINGS
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(11),
                        fontWeight: 700,
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      AMOUNT
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(11),
                        fontWeight: 700,
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      YTD
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      Basic
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹25,000.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹75,000.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      House Rent Allowance
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹12,500.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹37,500.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      Other Allowance
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹5,200.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹15,600.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        fontWeight: 700,
                        color: '#000',
                        borderBottom: '1px dotted #E5E7EB',
                      }}
                    >
                      Gross Earnings
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        fontWeight: 700,
                        color: '#000',
                        textAlign: 'right',
                        borderBottom: '1px dotted #E5E7EB',
                      }}
                    >
                      ₹42,700.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        color: '#000',
                        textAlign: 'right',
                        borderBottom: '1px dotted #E5E7EB',
                      }}
                    >
                      {design === 'modern' ? '' : '₹1,28,100.00'}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>

            {/* Deductions Table */}
            <Box sx={{ mb: padding(1.5), overflowX: 'auto' }}>
              <Table
                size='small'
                sx={{
                  fontSize: {
                    xs: fontSize(9),
                    sm: fontSize(9.5),
                    md: fontSize(10),
                  },
                  border: 'none',
                  minWidth: { xs: 400, sm: 'auto' },
                  '& .MuiTableCell-root': {
                    border: 'none',
                    borderLeft: 'none',
                    borderRight: 'none',
                    borderBottom: '1px solid #E5E7EB',
                    py: { xs: padding(0.5), sm: padding(0.75) },
                    px: { xs: padding(0.75), sm: padding(1) },
                    fontSize: 'inherit',
                    whiteSpace: { xs: 'nowrap', sm: 'normal' },
                  },
                  '& .MuiTableHead .MuiTableCell-root': {
                    borderBottom:
                      design === 'modern'
                        ? '2px solid #E5E7EB'
                        : '1px solid #E5E7EB',
                  },
                }}
              >
                <TableHead>
                  <TableRow
                    sx={{
                      backgroundColor:
                        design === 'modern' ? '#E0F2F1' : '#F9FAFB',
                    }}
                  >
                    <TableCell
                      sx={{
                        fontSize: fontSize(11),
                        fontWeight: 700,
                        color: '#000',
                      }}
                    >
                      DEDUCTIONS
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(11),
                        fontWeight: 700,
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      AMOUNT
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(11),
                        fontWeight: 700,
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      YTD
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      EPF contribution
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹3,000.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹9,000.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      Income Tax
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹850.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹2,550.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        fontWeight: 700,
                        color: '#000',
                        borderBottom: '1px dotted #E5E7EB',
                      }}
                    >
                      Total Deductions
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        fontWeight: 700,
                        color: '#000',
                        textAlign: 'right',
                        borderBottom: '1px dotted #E5E7EB',
                      }}
                    >
                      ₹3,850.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        color: '#000',
                        textAlign: 'right',
                        borderBottom: '1px dotted #E5E7EB',
                      }}
                    >
                      {design === 'modern' ? '' : '₹11,550.00'}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>

            {/* Reimbursements Table */}
            <Box sx={{ mb: padding(1.5), overflowX: 'auto' }}>
              <Table
                size='small'
                sx={{
                  fontSize: {
                    xs: fontSize(9),
                    sm: fontSize(9.5),
                    md: fontSize(10),
                  },
                  border: 'none',
                  minWidth: { xs: 400, sm: 'auto' },
                  '& .MuiTableCell-root': {
                    border: 'none',
                    borderLeft: 'none',
                    borderRight: 'none',
                    borderBottom: '1px solid #E5E7EB',
                    py: { xs: padding(0.5), sm: padding(0.75) },
                    px: { xs: padding(0.75), sm: padding(1) },
                    fontSize: 'inherit',
                    whiteSpace: { xs: 'nowrap', sm: 'normal' },
                  },
                  '& .MuiTableHead .MuiTableCell-root': {
                    borderBottom:
                      design === 'modern'
                        ? '2px solid #E5E7EB'
                        : '1px solid #E5E7EB',
                  },
                }}
              >
                <TableHead>
                  <TableRow
                    sx={{
                      backgroundColor:
                        design === 'modern' ? '#E0F2F1' : '#F9FAFB',
                    }}
                  >
                    <TableCell
                      sx={{
                        fontSize: fontSize(11),
                        fontWeight: 700,
                        color: '#000',
                      }}
                    >
                      EARNINGS
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(11),
                        fontWeight: 700,
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      AMOUNT
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(11),
                        fontWeight: 700,
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      YTD
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      Fuel Reimbursement
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹500.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹1,500.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontSize: 'inherit', color: '#000' }}>
                      Driver Reimbursement
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹2,000.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: 'inherit',
                        color: '#000',
                        textAlign: 'right',
                      }}
                    >
                      ₹6,000.00
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        fontWeight: 700,
                        color: '#000',
                        borderBottom: '1px dotted #E5E7EB',
                      }}
                    >
                      Total Reimbursement
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        fontWeight: 700,
                        color: '#000',
                        textAlign: 'right',
                        borderBottom: '1px dotted #E5E7EB',
                      }}
                    >
                      ₹2,500.00
                    </TableCell>
                    <TableCell
                      sx={{
                        fontSize: fontSize(10),
                        color: '#000',
                        textAlign: 'right',
                        borderBottom: '1px dotted #E5E7EB',
                      }}
                    >
                      {design === 'modern' ? '' : '₹7,500.00'}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          </>
        )}

        {/* NET PAY Section for Template 3 and Reimbursements for Template 4 */}
        {design === 'dark' ? (
          <Box
            sx={{
              mt: padding(2),
              mb: padding(1),
              p: padding(1.5),
              backgroundColor: '#E6E3F5',
              borderRadius: 1,
            }}
          >
            {/* First Line: NET PAY with formula - left aligned, amount - right aligned */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: padding(0.5),
              }}
            >
              <Typography
                sx={{
                  fontSize: {
                    xs: fontSize(9),
                    sm: fontSize(9.5),
                    md: fontSize(10),
                  },
                  color: '#000',
                }}
              >
                NET PAY (Gross Earning - Total Deductions + Reimbursment)
              </Typography>
              <Typography
                sx={{
                  fontSize: {
                    xs: fontSize(11),
                    sm: fontSize(12),
                    md: fontSize(13),
                  },
                  fontWeight: 700,
                  color: '#000',
                }}
              >
                ₹ 45,150.00
              </Typography>
            </Box>
            {/* Second Line: Total Net Payable in words - left aligned */}
            <Typography
              sx={{
                fontSize: {
                  xs: fontSize(9),
                  sm: fontSize(9.5),
                  md: fontSize(10),
                },
                color: '#000',
              }}
            >
              Total Net Payable ₹45,150.00 (Rupees forty five thousand one
              hundred & fifty only)
            </Typography>
          </Box>
        ) : design !== 'geometric' ? (
          <Box
            sx={{
              mt: padding(2),
              p: padding(1.5),
              backgroundColor: design === 'modern' ? '#E0F2F1' : '#F3F4F6',
              borderRadius: 1,
              borderTop: design === 'modern' ? 'none' : `3px solid #D1D5DB`,
            }}
          >
            <Typography
              sx={{
                fontSize: {
                  xs: fontSize(11),
                  sm: fontSize(12),
                  md: fontSize(13),
                },
                fontWeight: 700,
                mb: padding(0.5),
                color: '#000',
              }}
            >
              Total Net Payable 45,150.00
            </Typography>
            <Typography
              sx={{
                fontSize: {
                  xs: fontSize(9),
                  sm: fontSize(9.5),
                  md: fontSize(10),
                },
                color: '#6B7280',
                fontStyle: 'italic',
                mb: padding(0.5),
              }}
            >
              (Rupees forty three thousand hundred&fifty only)
            </Typography>
            <Typography
              sx={{
                fontSize: {
                  xs: fontSize(8),
                  sm: fontSize(8.5),
                  md: fontSize(9),
                },
                color: '#6B7280',
                mt: padding(0.5),
              }}
            >
              Total Net Payable=(Gross Earning - Total Deductions +
              Reimbursement)
            </Typography>
          </Box>
        ) : null}
      </Box>
    );
  };

  const renderTemplatePreview = (model: PayslipModel) => {
    return (
      <Paper
        elevation={0}
        sx={{
          width: 280,
          height: 400,
          backgroundColor: '#fff',
          borderRadius: 2,
          overflow: 'hidden',
          border: '1px solid #E5E7EB',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          transform: 'scale(0.85)',
          transformOrigin: 'top center',
        }}
      >
        <PayslipContent model={model} isPreview={true} />
      </Paper>
    );
  };

  return (
    <Box sx={{ width: '100%', maxWidth: 1400 }}>
      {/* Header with Back Button */}
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
        <IconButton
          onClick={() => {
            if (onBack) {
              onBack();
            } else {
              navigate(-1);
            }
          }}
          sx={{
            color: '#1A165B',
            '&:hover': { backgroundColor: '#F3F4F6' },
          }}
        >
          <ArrowBackIcon />
        </IconButton>
        <Typography variant='h6' fontWeight={700}>
          Payslip Setup
        </Typography>
      </Box>

      {/* Default Templates Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant='h5' fontWeight={700} mb={3}>
          Default Templates ({templates.length} templates)
        </Typography>

        <Box
          sx={{
            display: 'flex',
            gap: { xs: 2, sm: 3 },
            pb: 2,
            overflowX: 'auto',
            overflowY: 'hidden',
            scrollbarWidth: 'thin',
            '&::-webkit-scrollbar': {
              height: 8,
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: '#F3F4F6',
              borderRadius: 4,
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#9CA3AF',
              borderRadius: 4,
              '&:hover': {
                backgroundColor: '#6B7280',
              },
            },
          }}
        >
          {templates.map(model => {
            const isSelected = selectedTemplateId === model.id;
            const isSaved = activeTemplateId === model.id;

            return (
              <Box
                key={model.id}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  minWidth: { xs: 240, sm: 280 },
                  flexShrink: 0,
                }}
              >
                <Card
                  sx={{
                    position: 'relative',
                    cursor: 'pointer',
                    border: isSelected
                      ? '2px solid #1A165B'
                      : '1px solid #E5E7EB',
                    borderRadius: 2,
                    transition: 'all 0.3s ease',
                    backgroundColor: '#fff',
                    boxShadow: isSelected ? 4 : 2,
                    '&:hover': {
                      boxShadow: 4,
                      transform: 'translateY(-4px)',
                    },
                  }}
                  onClick={() => handleSelectModel(model.id)}
                >
                  {/* View Button */}
                  <Button
                    variant='contained'
                    size='small'
                    startIcon={<VisibilityIcon sx={{ fontSize: 16 }} />}
                    onClick={e => {
                      e.stopPropagation();
                      setViewModel(model.id);
                    }}
                    sx={{
                      position: 'absolute',
                      bottom: 8,
                      right: 8,
                      zIndex: 10,
                      backgroundColor: '#3B82F6',
                      color: '#fff',
                      fontSize: 11,
                      px: 1.5,
                      py: 0.5,
                      minWidth: 'auto',
                      textTransform: 'none',
                      borderRadius: 1.5,
                      boxShadow: 2,
                      '&:hover': {
                        backgroundColor: '#2563EB',
                        boxShadow: 3,
                      },
                    }}
                  >
                    View
                  </Button>

                  <CardContent
                    sx={{ p: 2, display: 'flex', justifyContent: 'center' }}
                  >
                    {renderTemplatePreview(model)}
                  </CardContent>
                </Card>

                {/* Template Label and Selected Indicator */}
                <Box
                  sx={{
                    mt: 1.5,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 0.5,
                  }}
                >
                  <Typography variant='subtitle2' fontWeight={600}>
                    {model.name}
                  </Typography>
                  {isSaved && (
                    <Box
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: '#10B981',
                        }}
                      />
                      <Typography
                        variant='caption'
                        sx={{ fontSize: 12, color: '#10B981', fontWeight: 500 }}
                      >
                        Selected
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Action Buttons */}
      <Box
        sx={{
          mt: 4,
          display: 'flex',
          flexDirection: { xs: 'column-reverse', sm: 'row' },
          justifyContent: { xs: 'stretch', sm: 'flex-end' },
          gap: 2,
        }}
      >
        <Button
          variant='outlined'
          onClick={() => {
            if (onBack) {
              onBack();
            } else {
              navigate(-1);
            }
          }}
          sx={{
            borderColor: '#D1D5DB',
            color: '#6B7280',
            '&:hover': {
              borderColor: '#9CA3AF',
              backgroundColor: '#F9FAFB',
            },
          }}
        >
          CANCEL
        </Button>
        <Button
          variant='contained'
          onClick={handleSave}
          disabled={!selectedTemplateId}
          sx={{
            backgroundColor: selectedTemplateId ? '#1A165B' : '#D1D5DB',
            color: '#fff',
            '&:hover': {
              backgroundColor: selectedTemplateId ? '#130F3B' : '#D1D5DB',
            },
            '&.Mui-disabled': {
              backgroundColor: '#D1D5DB',
              color: '#9CA3AF',
            },
          }}
        >
          SAVE SELECTION
        </Button>
      </Box>

      {/* View Dialog */}
      <Dialog
        open={viewModel !== null}
        onClose={() => setViewModel(null)}
        maxWidth='md'
        fullWidth
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontWeight: 700,
          }}
        >
          {templates.find(t => t.id === viewModel)?.name}
          <IconButton
            onClick={() => setViewModel(null)}
            sx={{ color: '#6B7280' }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent
          sx={{
            p: { xs: 1, sm: 2 },
            overflowX: 'auto',
            '&::-webkit-scrollbar': {
              width: 8,
              height: 8,
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: '#F3F4F6',
              borderRadius: 4,
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#9CA3AF',
              borderRadius: 4,
              '&:hover': {
                backgroundColor: '#6B7280',
              },
            },
          }}
        >
          {viewModel && (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                p: { xs: 1, sm: 2 },
              }}
            >
              <PayslipContent
                model={templates.find(t => t.id === viewModel)!}
                isPreview={false}
              />
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default PayslipSetupSettings;
