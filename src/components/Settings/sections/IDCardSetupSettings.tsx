import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonIcon from '@mui/icons-material/Person';
import QrCodeIcon from '@mui/icons-material/QrCode';
import VisibilityIcon from '@mui/icons-material/Visibility';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Paper,
  Avatar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Divider,
} from '@mui/material';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

import { useIdCardTemplateStore } from '../../../store/idCardTemplateStore';
import { IdCardTemplate } from '../../../types/idCardTemplate';

// Type alias for compatibility
type IdCardModel = IdCardTemplate;

interface IdCardSetupSettingsProps {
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

interface PreviewEmployeeData {
  name: string;
  position: string;
  employeeId: string;
  department: string;
  designation: string;
  bloodGroup: string;
  dateOfBirth: string;
  dateOfJoining: string;
  contactNumber: string;
  emergencyContact: string;
  email: string;
  address: string;
}

const IdCardSetupSettings: React.FC<IdCardSetupSettingsProps> = ({
  onBack,
}) => {
  const navigate = useNavigate();
  const {
    templates,
    selectedTemplateId,
    activeTemplateId,
    selectTemplate,
    setActiveTemplate,
    getSelectedTemplate,
  } = useIdCardTemplateStore();

  const [viewModel, setViewModel] = useState<string | null>(null);
  const [showLivePreview, setShowLivePreview] = useState<boolean>(false);
  const [previewData, setPreviewData] = useState<PreviewEmployeeData>({
    name: 'John Doe',
    position: 'Senior Developer',
    employeeId: 'EMP-001234',
    department: 'Technology',
    designation: 'Senior Software Engineer',
    bloodGroup: 'O+ve',
    dateOfBirth: '10.09.1999',
    dateOfJoining: '01.07.2024',
    contactNumber: '93 44 08 98 05',
    emergencyContact: '86 78 91 88 30',
    email: 'john.doe@company.com',
    address: 'YYY, MG Road, Shantinagar, Bengaluru, Karnataka - 560001, India',
  });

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
      text: 'ID card template saved successfully.',
      timer: 2000,
      showConfirmButton: false,
      customClass: {
        popup: 'custom-swal-popup',
        title: 'custom-swal-title',
        htmlContainer: 'custom-swal-text',
      },
    });
  };

  const renderTemplatePreview = (model: IdCardModel) => {
    const isSelected = selectedTemplateId === model.id;
    const isSaved = activeTemplateId === model.id;

    switch (model.design) {
      case 'classic':
        return (
          <Paper
            elevation={0}
            sx={{
              width: 200,
              height: 320,
              backgroundColor: '#fff',
              borderRadius: 2,
              overflow: 'hidden',
              border: '1px solid #E5E7EB',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Logo Section - SQUARE */}
            <Box
              sx={{
                p: 2,
                pt: 2.5,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <SquareLogo
                size={40}
                borderColor='#000'
                textColor='#000'
                bgColor='#fff'
              />
            </Box>

            {/* Name Section */}
            <Box sx={{ px: 2, pb: 2, flex: 1 }}>
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 600,
                  mb: 0.5,
                  color: '#000',
                  textAlign: 'left',
                }}
              >
                Enter Name
              </Typography>
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: '#000',
                  mb: 0.5,
                  textAlign: 'left',
                }}
              >
                POSITION
              </Typography>
              <Typography
                sx={{ fontSize: 9, color: '#000', textAlign: 'left' }}
              >
                Employee ID : XXXXXXXXXX
              </Typography>
            </Box>

            {/* Signature Band with Improved Curved Top Edge */}
            <Box
              sx={{
                backgroundColor: model.primaryColor,
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                pb: 2.5,
                pt: 3,
                minHeight: 120,
                clipPath: 'ellipse(100% 80% at 50% 0%)',
                overflow: 'hidden',
              }}
            >
              {/* Profile Picture with Brackets */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  position: 'relative',
                }}
              >
                {/* Left Bracket - More semi-circular */}
                <Box
                  sx={{
                    width: 20,
                    height: 30,
                    border: '2px solid #fff',
                    borderRight: 'none',
                    borderTopLeftRadius: 25,
                    borderBottomLeftRadius: 25,
                  }}
                />
                <Avatar
                  sx={{
                    width: 60,
                    height: 60,
                    bgcolor: '#fff',
                    border: '2px solid #fff',
                  }}
                >
                  <PersonIcon
                    sx={{ color: model.primaryColor, fontSize: 30 }}
                  />
                </Avatar>
                {/* Right Bracket - More semi-circular */}
                <Box
                  sx={{
                    width: 20,
                    height: 30,
                    border: '2px solid #fff',
                    borderLeft: 'none',
                    borderTopRightRadius: 25,
                    borderBottomRightRadius: 25,
                  }}
                />
              </Box>
            </Box>

            {/* Signature Authority Text - LEFT-ALIGNED (FIXED) */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                justifyContent: 'center',
                py: 1.5,
                px: 2,
                backgroundColor: '#fff',
              }}
            >
              <Typography
                sx={{
                  fontSize: 9,
                  color: '#000',
                  fontWeight: 500,
                  textAlign: 'left',
                }}
              >
                Signature Authority
              </Typography>
              <Typography
                sx={{
                  fontSize: 9,
                  color: '#000',
                  fontWeight: 500,
                  textAlign: 'left',
                }}
              >
                Director
              </Typography>
            </Box>
          </Paper>
        );

      case 'modern':
        return (
          <Paper
            elevation={0}
            sx={{
              width: 200,
              height: 320,
              backgroundColor: '#fff',
              borderRadius: 2,
              overflow: 'hidden',
              border: '1px solid #E5E7EB',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Top Left Corner Accent - Dark Blue Triangle */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: 0,
                height: 0,
                borderStyle: 'solid',
                borderWidth: '40px 40px 0 0',
                borderColor: `${model.primaryColor} transparent transparent transparent`,
                zIndex: 1,
              }}
            />
            {/* Top Light Purple/Gray Horizontal Stripe - Below Triangle */}
            <Box
              sx={{
                position: 'absolute',
                top: 40,
                left: 0,
                right: 0,
                height: 4,
                backgroundColor: model.accentColor || '#9CA3AF',
                zIndex: 2,
              }}
            />

            {/* Logo Section - SQUARE */}
            <Box
              sx={{
                p: 2,
                pt: 3,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <SquareLogo
                size={40}
                borderColor='#000'
                textColor='#000'
                bgColor='#fff'
              />
            </Box>

            {/* Name Section */}
            <Box sx={{ px: 2, pb: 1 }}>
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 600,
                  mb: 0.5,
                  color: '#000',
                  textAlign: 'center',
                }}
              >
                Enter Name
              </Typography>
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: '#000',
                  mb: 0.5,
                  textAlign: 'center',
                }}
              >
                POSITION
              </Typography>
              <Typography
                sx={{ fontSize: 9, color: '#000', textAlign: 'center' }}
              >
                Employee ID : XXXXXXXXXX
              </Typography>
            </Box>

            {/* Photo Section - Light Gray Circle with Dark Blue Border and Dark Blue Icon */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                py: 2,
              }}
            >
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  bgcolor: '#E5E7EB',
                  border: `3px solid ${model.primaryColor}`,
                }}
              >
                <PersonIcon sx={{ color: model.primaryColor, fontSize: 40 }} />
              </Avatar>
            </Box>

            {/* Bottom Light Purple/Gray Horizontal Stripe - Above Triangle */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 40,
                left: 0,
                right: 0,
                height: 4,
                backgroundColor: model.accentColor || '#9CA3AF',
                zIndex: 2,
              }}
            />

            {/* Footer - Signature Text */}
            <Box sx={{ px: 2, pb: 2 }}>
              <Typography
                sx={{ fontSize: 9, color: '#000', textAlign: 'center' }}
              >
                Signature Authority
              </Typography>
              <Typography
                sx={{ fontSize: 9, color: '#000', textAlign: 'center' }}
              >
                Director
              </Typography>
            </Box>

            {/* Bottom Right Corner Accent - Dark Blue Triangle */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: 0,
                height: 0,
                borderStyle: 'solid',
                borderWidth: '0 0 40px 40px',
                borderColor: `transparent transparent ${model.primaryColor} transparent`,
                zIndex: 1,
              }}
            />
          </Paper>
        );

      case 'dark':
        return (
          <Paper
            elevation={0}
            sx={{
              width: 200,
              height: 320,
              backgroundColor: '#fff',
              borderRadius: 2,
              overflow: 'hidden',
              border: '1px solid #E5E7EB',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Top White Section with Logo - SQUARE */}
            <Box
              sx={{
                backgroundColor: '#fff',
                p: 2,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                zIndex: 2,
              }}
            >
              <SquareLogo
                size={40}
                borderColor='#000'
                textColor='#000'
                bgColor='#fff'
              />
            </Box>

            {/* Teal Curved Shape - More Prominent */}
            <Box
              sx={{
                position: 'relative',
                backgroundColor: model.secondaryColor,
                height: 100,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                clipPath: 'ellipse(120% 90% at 50% 0%)',
                mb: -3,
                zIndex: 1,
              }}
            >
              {/* Photo overlapping teal and black - Light Gray with Dark Blue outline and icon */}
              <Avatar
                sx={{
                  width: 70,
                  height: 70,
                  bgcolor: '#E5E7EB',
                  border: '3px solid #1A165B',
                  position: 'relative',
                  zIndex: 3,
                }}
              >
                <PersonIcon sx={{ color: '#1A165B', fontSize: 35 }} />
              </Avatar>
            </Box>

            {/* Bottom Black Section - CENTERED TEXT (FIXED) */}
            <Box
              sx={{
                flex: 1,
                backgroundColor: model.primaryColor,
                p: 2,
                pt: 5,
                color: '#fff',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
              }}
            >
              {/* Teal Curve at Bottom Edge */}
              <Box
                sx={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 8,
                  backgroundColor: model.secondaryColor,
                  borderRadius: '50% 50% 0 0',
                }}
              />
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 600,
                  mb: 0.5,
                  color: '#fff',
                  textAlign: 'center',
                }}
              >
                Enter Name
              </Typography>
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: '#fff',
                  mb: 0.5,
                  textAlign: 'center',
                }}
              >
                POSITION
              </Typography>
              <Typography
                sx={{ fontSize: 9, color: '#fff', mb: 2, textAlign: 'center' }}
              >
                Employee ID : XXXXXXXXX
              </Typography>
              <Typography
                sx={{ fontSize: 9, color: '#fff', textAlign: 'center' }}
              >
                Signature Authority
              </Typography>
              <Typography
                sx={{ fontSize: 9, color: '#fff', textAlign: 'center' }}
              >
                Director
              </Typography>
            </Box>
          </Paper>
        );

      case 'geometric':
        return (
          <Paper
            elevation={0}
            sx={{
              width: 200,
              height: 320,
              backgroundColor: '#fff',
              borderRadius: 2,
              overflow: 'hidden',
              border: '1px solid #E5E7EB',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Top Left Corner - Dark Blue Triangle */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: 0,
                height: 0,
                borderStyle: 'solid',
                borderWidth: '50px 50px 0 0',
                borderColor: `${model.primaryColor} transparent transparent transparent`,
                zIndex: 1,
              }}
            />
            {/* Top Right - Light Gray Triangle Overlapping */}
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: 0,
                height: 0,
                borderStyle: 'solid',
                borderWidth: '35px 35px 0 0',
                borderColor: `${model.accentColor || '#9CA3AF'} transparent transparent transparent`,
                zIndex: 2,
              }}
            />

            {/* Logo Section - SQUARE */}
            <Box
              sx={{
                p: 2,
                pt: 2.5,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <SquareLogo
                size={40}
                borderColor='#000'
                textColor='#000'
                bgColor='#fff'
              />
            </Box>

            {/* Photo Section - FIXED: Light Gray Circle with Dark Blue Border and Dark Blue Icon */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                py: 2,
              }}
            >
              <Avatar
                sx={{
                  width: 70,
                  height: 70,
                  bgcolor: '#E5E7EB',
                  border: `2px solid ${model.primaryColor}`,
                }}
              >
                <PersonIcon sx={{ color: model.primaryColor, fontSize: 30 }} />
              </Avatar>
            </Box>

            {/* Name Section - Below Photo */}
            <Box sx={{ px: 2, pb: 1, textAlign: 'center' }}>
              <Typography
                sx={{ fontSize: 13, fontWeight: 600, mb: 0.5, color: '#000' }}
              >
                Enter Name
              </Typography>
              <Typography
                sx={{ fontSize: 10, fontWeight: 600, color: '#000', mb: 0.5 }}
              >
                POSITION
              </Typography>
              <Typography sx={{ fontSize: 9, color: '#000' }}>
                Employee ID : XXXXXXXXXX
              </Typography>
            </Box>

            {/* Signature Authority Section */}
            <Box sx={{ py: 1.5, backgroundColor: '#fff', textAlign: 'center' }}>
              <Typography sx={{ fontSize: 9, fontWeight: 500, color: '#000' }}>
                Signature Authority
              </Typography>
              <Typography sx={{ fontSize: 9, fontWeight: 500, color: '#000' }}>
                Director
              </Typography>
            </Box>

            {/* Bottom Right Corner - Dark Blue Triangle */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: 0,
                height: 0,
                borderStyle: 'solid',
                borderWidth: '0 0 50px 50px',
                borderColor: `transparent transparent ${model.primaryColor} transparent`,
                zIndex: 1,
              }}
            />
            {/* Bottom Left - Light Gray Triangle Overlapping */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: 0,
                height: 0,
                borderStyle: 'solid',
                borderWidth: '0 0 35px 35px',
                borderColor: `transparent transparent ${model.accentColor || '#9CA3AF'} transparent`,
                zIndex: 2,
              }}
            />
          </Paper>
        );

      default:
        return null;
    }
  };

  const renderIdCardBack = (model: IdCardModel) => {
    // For Template 1, show the company details back design
    if (model.design === 'classic') {
      return (
        <Paper
          elevation={0}
          sx={{
            width: 200,
            height: 320,
            backgroundColor: '#fff',
            borderRadius: 1,
            overflow: 'hidden',
            border: '1px solid #E5E7EB',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Dark Purple Header */}
          <Box
            sx={{
              backgroundColor: model.primaryColor,
              p: 1.5,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <Box
              sx={{
                width: 35,
                height: 35,
                border: '2px solid #fff',
                borderRadius: 1,
                backgroundColor: 'transparent',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 1,
              }}
            >
              <Typography
                sx={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: model.primaryColor,
                }}
              >
                G
              </Typography>
            </Box>
            <Typography
              sx={{ fontSize: 11, fontWeight: 700, color: '#fff', mb: 0.5 }}
            >
              COMPANY NAME
            </Typography>
            <Typography
              sx={{
                fontSize: 7,
                color: '#fff',
                textAlign: 'center',
                lineHeight: 1.3,
              }}
            >
              Plot No:1, Door No:4/356, Eastern Portion Vijayapuram,
              Sithalapakkam, Chennai-60016,
            </Typography>
            <Typography sx={{ fontSize: 7, color: '#fff', mt: 0.5 }}>
              Phone Number: 93 63 97 98 99
            </Typography>
          </Box>

          {/* White Middle Section with Employee Details */}
          <Box
            sx={{
              flex: 1,
              backgroundColor: '#fff',
              p: 1.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 0.8,
            }}
          >
            <Typography sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}>
              Blood Group : O+ve
            </Typography>
            <Typography sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}>
              Date of Birth : 10.09.1999
            </Typography>
            <Typography sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}>
              Date of Joining : 01.07.2024
            </Typography>
            <Typography sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}>
              Contact Number : 93 44 08 98 05
            </Typography>
            <Typography sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}>
              Emergency Contact : 86 78 91 88 30
            </Typography>

            <Box
              sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}
            >
              <EmailIcon sx={{ fontSize: 10, color: '#000' }} />
              <Typography sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}>
                sample@gmail.com
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 0.5,
                mt: 0.5,
              }}
            >
              <LocationOnIcon sx={{ fontSize: 10, color: '#000', mt: 0.2 }} />
              <Typography
                sx={{
                  fontSize: 8,
                  color: '#000',
                  fontWeight: 500,
                  lineHeight: 1.3,
                }}
              >
                YYY, MG Road,Shantinagar, Bengaluru, Karnataka - XXXXX, India
              </Typography>
            </Box>
          </Box>

          {/* White Button at Bottom */}
          <Box
            sx={{
              backgroundColor: '#fff',
              borderTop: '1px solid #E5E7EB',
              p: 1,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Button
              variant='outlined'
              sx={{
                backgroundColor: '#fff',
                border: '1px solid #E5E7EB',
                borderRadius: 1,
                px: 2,
                py: 0.5,
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: '#F9FAFB',
                  border: '1px solid #D1D5DB',
                },
              }}
            >
              <Typography sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}>
                WWW.Sample.com
              </Typography>
            </Button>
          </Box>
        </Paper>
      );
    }

    // For other templates, show generic back design
    return (
      <Paper
        elevation={0}
        sx={{
          width: 200,
          height: 320,
          backgroundColor: '#fff',
          borderRadius: 1,
          overflow: 'hidden',
          border: '1px solid #E5E7EB',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          p: 2,
        }}
      >
        {/* Header */}
        <Box sx={{ mb: 2, textAlign: 'center' }}>
          <Typography
            sx={{
              fontSize: 12,
              fontWeight: 600,
              color: model.primaryColor,
              mb: 1,
            }}
          >
            TERMS & CONDITIONS
          </Typography>
          <Box
            sx={{
              width: '100%',
              height: 2,
              backgroundColor: model.secondaryColor,
              mb: 1,
            }}
          />
        </Box>

        {/* Terms Content */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          <Typography
            sx={{ fontSize: 8, color: '#6B7280', mb: 1.5, lineHeight: 1.4 }}
          >
            1. This card is the property of the organization and must be
            returned upon termination.
          </Typography>
          <Typography
            sx={{ fontSize: 8, color: '#6B7280', mb: 1.5, lineHeight: 1.4 }}
          >
            2. The cardholder is responsible for the safekeeping of this card.
          </Typography>
          <Typography
            sx={{ fontSize: 8, color: '#6B7280', mb: 1.5, lineHeight: 1.4 }}
          >
            3. This card must be presented upon request for identification
            purposes.
          </Typography>
          <Typography
            sx={{ fontSize: 8, color: '#6B7280', mb: 1.5, lineHeight: 1.4 }}
          >
            4. Lost or stolen cards must be reported immediately.
          </Typography>
          <Typography
            sx={{ fontSize: 8, color: '#6B7280', mb: 1.5, lineHeight: 1.4 }}
          >
            5. Unauthorized use of this card is strictly prohibited.
          </Typography>
        </Box>

        {/* QR Code Section */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            mt: 2,
            pt: 2,
            borderTop: `1px solid ${model.secondaryColor}`,
          }}
        >
          <Box
            sx={{
              width: 60,
              height: 60,
              backgroundColor: '#000',
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 1,
            }}
          >
            <QrCodeIcon sx={{ color: '#fff', fontSize: 40 }} />
          </Box>
          <Typography
            sx={{ fontSize: 8, color: '#6B7280', textAlign: 'center' }}
          >
            Scan for verification
          </Typography>
        </Box>

        {/* Footer */}
        <Box
          sx={{
            mt: 1.5,
            pt: 1,
            borderTop: `1px solid ${model.secondaryColor}`,
            textAlign: 'center',
          }}
        >
          <Typography sx={{ fontSize: 7, color: '#9CA3AF' }}>
            Issued by: Organization Name
          </Typography>
          <Typography sx={{ fontSize: 7, color: '#9CA3AF', mt: 0.5 }}>
            Valid until: 31/12/2025
          </Typography>
        </Box>
      </Paper>
    );
  };

  const selectedViewModel = viewModel
    ? templates.find(t => t.id === viewModel)
    : null;
  const previewModel = selectedTemplateId
    ? templates.find(t => t.id === selectedTemplateId)
    : templates.find(t => t.isDefault) || templates[0];

  const renderLivePreview = (
    model: IdCardModel,
    data: PreviewEmployeeData,
    side: 'front' | 'back'
  ) => {
    if (side === 'front') {
      // Render front side with live data
      if (model.design === 'classic') {
        return (
          <Paper
            elevation={0}
            sx={{
              width: 200,
              height: 320,
              backgroundColor: '#fff',
              borderRadius: 1,
              overflow: 'hidden',
              border: '1px solid #E5E7EB',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Logo Section */}
            <Box
              sx={{
                p: 2,
                pt: 2.5,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  border: '2px solid #000',
                  borderRadius: 1,
                  backgroundColor: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography
                  sx={{ fontSize: 20, fontWeight: 700, color: '#000' }}
                >
                  G
                </Typography>
              </Box>
            </Box>

            {/* Name Section */}
            <Box sx={{ px: 2, pb: 2, flex: 1 }}>
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 600,
                  mb: 0.5,
                  color: '#000',
                  textAlign: 'left',
                }}
              >
                {data.name}
              </Typography>
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: '#000',
                  mb: 0.5,
                  textAlign: 'left',
                }}
              >
                {data.position}
              </Typography>
              <Typography
                sx={{ fontSize: 9, color: '#000', textAlign: 'left' }}
              >
                Employee ID : {data.employeeId}
              </Typography>
            </Box>

            {/* Signature Band with Curved Top Edge */}
            <Box
              sx={{
                backgroundColor: model.primaryColor,
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                pb: 2.5,
                pt: 3,
                minHeight: 120,
                borderTopLeftRadius: '50% 30%',
                borderTopRightRadius: '50% 30%',
                overflow: 'hidden',
              }}
            >
              {/* Profile Picture with Brackets */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  position: 'relative',
                }}
              >
                <Box
                  sx={{
                    width: 20,
                    height: 30,
                    border: '2px solid #fff',
                    borderRight: 'none',
                    borderTopLeftRadius: 20,
                    borderBottomLeftRadius: 20,
                  }}
                />
                <Avatar
                  sx={{
                    width: 60,
                    height: 60,
                    bgcolor: '#fff',
                    border: '2px solid #fff',
                  }}
                >
                  <PersonIcon
                    sx={{ color: model.primaryColor, fontSize: 30 }}
                  />
                </Avatar>
                <Box
                  sx={{
                    width: 20,
                    height: 30,
                    border: '2px solid #fff',
                    borderLeft: 'none',
                    borderTopRightRadius: 20,
                    borderBottomRightRadius: 20,
                  }}
                />
              </Box>
            </Box>

            {/* Signature Authority Text - Below the purple band on white background */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                py: 1.5,
                backgroundColor: '#fff',
              }}
            >
              <Typography
                sx={{
                  fontSize: 9,
                  color: '#000',
                  fontWeight: 500,
                  textAlign: 'center',
                }}
              >
                Signature Authority
              </Typography>
              <Typography
                sx={{
                  fontSize: 9,
                  color: '#000',
                  fontWeight: 500,
                  textAlign: 'center',
                }}
              >
                Director
              </Typography>
            </Box>
          </Paper>
        );
      }
      // For other designs, show the template preview with data replaced
      const template = renderTemplatePreview(model);
      return template;
    } else {
      // Back side
      if (model.design === 'classic') {
        return (
          <Paper
            elevation={0}
            sx={{
              width: 200,
              height: 320,
              backgroundColor: '#fff',
              borderRadius: 1,
              overflow: 'hidden',
              border: '1px solid #E5E7EB',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Dark Purple Header */}
            <Box
              sx={{
                backgroundColor: model.primaryColor,
                p: 1.5,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Box
                sx={{
                  width: 35,
                  height: 35,
                  border: '2px solid #fff',
                  borderRadius: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 1,
                }}
              >
                <Typography
                  sx={{ fontSize: 18, fontWeight: 700, color: '#fff' }}
                >
                  G
                </Typography>
              </Box>
              <Typography
                sx={{ fontSize: 11, fontWeight: 700, color: '#fff', mb: 0.5 }}
              >
                COMPANY NAME
              </Typography>
              <Typography
                sx={{
                  fontSize: 7,
                  color: '#fff',
                  textAlign: 'center',
                  lineHeight: 1.3,
                }}
              >
                Plot No:1, Door No:4/356, Eastern Portion Vijayapuram,
                Sithalapakkam, Chennai-60016,
              </Typography>
              <Typography sx={{ fontSize: 7, color: '#fff', mt: 0.5 }}>
                Phone Number: 93 63 97 98 99
              </Typography>
            </Box>

            {/* White Middle Section with Employee Details */}
            <Box
              sx={{
                flex: 1,
                backgroundColor: '#fff',
                p: 1.5,
                display: 'flex',
                flexDirection: 'column',
                gap: 0.8,
              }}
            >
              <Typography sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}>
                Blood Group : {data.bloodGroup}
              </Typography>
              <Typography sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}>
                Date of Birth : {data.dateOfBirth}
              </Typography>
              <Typography sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}>
                Date of Joining : {data.dateOfJoining}
              </Typography>
              <Typography sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}>
                Contact Number : {data.contactNumber}
              </Typography>
              <Typography sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}>
                Emergency Contact : {data.emergencyContact}
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  mt: 0.5,
                }}
              >
                <EmailIcon sx={{ fontSize: 10, color: '#000' }} />
                <Typography
                  sx={{ fontSize: 8, color: '#000', fontWeight: 500 }}
                >
                  {data.email}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 0.5,
                  mt: 0.5,
                }}
              >
                <LocationOnIcon sx={{ fontSize: 10, color: '#000', mt: 0.2 }} />
                <Typography
                  sx={{
                    fontSize: 8,
                    color: '#000',
                    fontWeight: 500,
                    lineHeight: 1.3,
                  }}
                >
                  {data.address}
                </Typography>
              </Box>
            </Box>

            {/* White Button at Bottom */}
            <Box
              sx={{
                backgroundColor: '#fff',
                borderTop: '1px solid #E5E7EB',
                p: 1,
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <Button
                variant='outlined'
                sx={{
                  backgroundColor: '#fff',
                  border: '1px solid #E5E7EB',
                  borderRadius: 1,
                  px: 2,
                  py: 0.5,
                  textTransform: 'none',
                  '&:hover': {
                    backgroundColor: '#F9FAFB',
                    border: '1px solid #D1D5DB',
                  },
                }}
              >
                <Typography
                  sx={{
                    fontSize: 8,
                    color: model.primaryColor,
                    fontWeight: 500,
                  }}
                >
                  WWW.Sample.com
                </Typography>
              </Button>
            </Box>
          </Paper>
        );
      }
      // For other designs, show generic back
      return renderIdCardBack(model);
    }
    // Fallback - should not reach here, but return template preview if it does
    return renderTemplatePreview(model);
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
          ID-Card Setup
        </Typography>
      </Box>

      {/* Default Templates Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant='h5' fontWeight={700} mb={3}>
          Default Templates
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(2, 1fr)',
              lg: 'repeat(4, 1fr)',
            },
            gap: 3,
            pb: 2,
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
                      top: 8,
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

      {/* Live Preview Section */}
      {selectedTemplateId && (
        <Box sx={{ mt: 4, mb: 4 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 3,
            }}
          >
            <Typography variant='h5' fontWeight={700}>
              Live Preview
            </Typography>
            <Button
              variant='outlined'
              onClick={() => setShowLivePreview(!showLivePreview)}
              sx={{
                borderColor: '#1A165B',
                color: '#1A165B',
                '&:hover': {
                  borderColor: '#130F3B',
                  backgroundColor: '#F3F4F6',
                },
              }}
            >
              {showLivePreview ? 'Hide Preview' : 'Show Preview'}
            </Button>
          </Box>

          {showLivePreview && previewModel && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', lg: 'row' },
                gap: 3,
              }}
            >
              {/* Edit Form Section */}
              <Box
                sx={{
                  flex: { xs: 1, lg: '0 0 400px' },
                  backgroundColor: '#fff',
                  borderRadius: 2,
                  p: 3,
                  border: '1px solid #E5E7EB',
                  maxHeight: { xs: 'none', lg: '600px' },
                  overflowY: 'auto',
                }}
              >
                <Typography variant='subtitle1' fontWeight={600} mb={2}>
                  Edit Preview Data
                </Typography>
                <Divider sx={{ mb: 2 }} />

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <TextField
                    label='Employee Name'
                    value={previewData.name}
                    onChange={e =>
                      setPreviewData({ ...previewData, name: e.target.value })
                    }
                    size='small'
                    fullWidth
                  />
                  <TextField
                    label='Position'
                    value={previewData.position}
                    onChange={e =>
                      setPreviewData({
                        ...previewData,
                        position: e.target.value,
                      })
                    }
                    size='small'
                    fullWidth
                  />
                  <TextField
                    label='Employee ID'
                    value={previewData.employeeId}
                    onChange={e =>
                      setPreviewData({
                        ...previewData,
                        employeeId: e.target.value,
                      })
                    }
                    size='small'
                    fullWidth
                  />
                  <TextField
                    label='Department'
                    value={previewData.department}
                    onChange={e =>
                      setPreviewData({
                        ...previewData,
                        department: e.target.value,
                      })
                    }
                    size='small'
                    fullWidth
                  />
                  <TextField
                    label='Designation'
                    value={previewData.designation}
                    onChange={e =>
                      setPreviewData({
                        ...previewData,
                        designation: e.target.value,
                      })
                    }
                    size='small'
                    fullWidth
                  />
                  <Divider sx={{ my: 1 }} />
                  <TextField
                    label='Blood Group'
                    value={previewData.bloodGroup}
                    onChange={e =>
                      setPreviewData({
                        ...previewData,
                        bloodGroup: e.target.value,
                      })
                    }
                    size='small'
                    fullWidth
                  />
                  <TextField
                    label='Date of Birth'
                    value={previewData.dateOfBirth}
                    onChange={e =>
                      setPreviewData({
                        ...previewData,
                        dateOfBirth: e.target.value,
                      })
                    }
                    size='small'
                    fullWidth
                    placeholder='DD.MM.YYYY'
                  />
                  <TextField
                    label='Date of Joining'
                    value={previewData.dateOfJoining}
                    onChange={e =>
                      setPreviewData({
                        ...previewData,
                        dateOfJoining: e.target.value,
                      })
                    }
                    size='small'
                    fullWidth
                    placeholder='DD.MM.YYYY'
                  />
                  <TextField
                    label='Contact Number'
                    value={previewData.contactNumber}
                    onChange={e =>
                      setPreviewData({
                        ...previewData,
                        contactNumber: e.target.value,
                      })
                    }
                    size='small'
                    fullWidth
                  />
                  <TextField
                    label='Emergency Contact'
                    value={previewData.emergencyContact}
                    onChange={e =>
                      setPreviewData({
                        ...previewData,
                        emergencyContact: e.target.value,
                      })
                    }
                    size='small'
                    fullWidth
                  />
                  <TextField
                    label='Email'
                    type='email'
                    value={previewData.email}
                    onChange={e =>
                      setPreviewData({ ...previewData, email: e.target.value })
                    }
                    size='small'
                    fullWidth
                  />
                  <TextField
                    label='Address'
                    value={previewData.address}
                    onChange={e =>
                      setPreviewData({
                        ...previewData,
                        address: e.target.value,
                      })
                    }
                    size='small'
                    fullWidth
                    multiline
                    rows={2}
                  />
                </Box>
              </Box>

              {/* Preview Cards Section */}
              <Box
                sx={{
                  flex: 1,
                  backgroundColor: '#F9FAFB',
                  borderRadius: 2,
                  p: 4,
                  display: 'flex',
                  flexDirection: { xs: 'column', md: 'row' },
                  gap: 4,
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: { xs: 'auto', lg: '600px' },
                }}
              >
                {/* Front Side */}
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Typography variant='subtitle1' fontWeight={600} mb={1}>
                    Front Side
                  </Typography>
                  {renderLivePreview(previewModel, previewData, 'front')}
                </Box>

                {/* Back Side */}
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Typography variant='subtitle1' fontWeight={600} mb={1}>
                    Back Side
                  </Typography>
                  {renderLivePreview(previewModel, previewData, 'back')}
                </Box>
              </Box>
            </Box>
          )}
        </Box>
      )}

      {/* Action Buttons */}
      <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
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
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={handleSave}
          disabled={!selectedTemplateId}
          sx={{
            backgroundColor: '#1A165B',
            '&:hover': { backgroundColor: '#130F3B' },
            '&:disabled': {
              backgroundColor: '#E5E7EB',
              color: '#9CA3AF',
            },
          }}
        >
          Save Selection
        </Button>
      </Box>

      {/* View Modal - Front and Back */}
      <Dialog
        open={!!viewModel}
        onClose={() => setViewModel(null)}
        maxWidth='md'
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            maxWidth: 900,
          },
        }}
      >
        <DialogTitle
          sx={{
            backgroundColor: '#1A165B',
            color: '#fff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            py: 2,
            fontWeight: 600,
          }}
        >
          {selectedViewModel?.name} - Front & Back Preview
          <IconButton
            onClick={() => setViewModel(null)}
            sx={{
              color: '#fff',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 4 }}>
          {selectedViewModel && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                gap: 4,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {/* Front Side */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <Typography variant='subtitle1' fontWeight={600} mb={1}>
                  Front Side
                </Typography>
                {renderTemplatePreview(selectedViewModel)}
              </Box>

              {/* Back Side */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <Typography variant='subtitle1' fontWeight={600} mb={1}>
                  Back Side
                </Typography>
                {renderIdCardBack(selectedViewModel)}
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default IdCardSetupSettings;
