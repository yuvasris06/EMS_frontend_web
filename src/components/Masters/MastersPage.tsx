import HomeIcon from '@mui/icons-material/Home';
import { Box, Breadcrumbs, Paper, Stack, Typography } from '@mui/material';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import ContractPage from './forms/contract/ContractPage';
import DeductionTypePage from './forms/deduction/DeductionTypePage';
import LeaveCategoriesPage from './forms/leaveCategories/LeaveCategoriesPage';
import LeaveManagementPage from './forms/leaveManagement/LeaveManagementPage';
import LoanPolicyPage from './forms/loanPolicy/LoanPolicyPage';
import RequestPage from './forms/request/RequestPage';
import WorkLocationPage from './forms/workLocation/WorkLocationPage';

type MasterSection =
  | 'work-location'
  | 'deduction-type'
  | 'request'
  | 'leave-categories'
  | 'leave-management'
  | 'loan-policy'
  | 'contract';

const MASTER_NAV_ITEMS: { id: MasterSection; label: string }[] = [
  { id: 'work-location', label: 'Work Location' },
  { id: 'deduction-type', label: 'Deduction Type' },
  { id: 'request', label: 'Request' },
  { id: 'leave-categories', label: 'Leave Categories' },
  { id: 'leave-management', label: 'Leave Management' },
  { id: 'loan-policy', label: 'Loan Policy' },
  { id: 'contract', label: 'Contract' },
];

const MastersPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] =
    useState<MasterSection>('work-location');

  const renderSection = () => {
    switch (activeSection) {
      case 'work-location':
        return <WorkLocationPage />;
      case 'deduction-type':
        return <DeductionTypePage />;
      case 'request':
        return <RequestPage />;
      case 'leave-categories':
        return <LeaveCategoriesPage />;
      case 'leave-management':
        return <LeaveManagementPage />;
      case 'loan-policy':
        return <LoanPolicyPage />;
      case 'contract':
        return <ContractPage />;
      default:
        return null;
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        overflow: 'hidden',
        marginTop: -2,
      }}
    >
      <Paper
        elevation={4}
        sx={{
          flex: 1,
          width: '100%',
          backgroundColor: '#fff',
          borderRadius: 1,
          px: { xs: 1.5, sm: 2.5, md: 3 },
          py: { xs: 1.5, sm: 2.5, md: 3 },
          boxShadow: '0 6px 18px rgba(15,15,40,0.08)',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            pb: 1.5,
            position: 'sticky',
            top: 0,
            backgroundColor: '#fff',
            zIndex: 5,
          }}
        >
          <Breadcrumbs separator='›' aria-label='breadcrumb'>
            <Typography
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                cursor: 'pointer',
              }}
              onClick={() => navigate('/dashboard')}
            >
              <HomeIcon fontSize='small' />
            </Typography>
            <Typography color='text.primary' sx={{ fontSize: 14 }}>
              Masters
            </Typography>
          </Breadcrumbs>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flex: 1,
            overflow: 'hidden',
            flexDirection: { xs: 'column', md: 'row' },
            gap: { xs: 2, md: 3 },
            pt: 2,
            minHeight: 0,
            alignItems: 'stretch',
          }}
        >
          <MasterSidebar
            activeSection={activeSection}
            onChange={setActiveSection}
          />
          <Box
            sx={{
              flex: 1,
              minHeight: 400,
              minWidth: 0,
              maxWidth: '100%',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: { xs: 'stretch', md: 'flex-start' },
              overflow: 'hidden',
            }}
          >
            {renderSection()}
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

const MasterSidebar = ({
  activeSection,
  onChange,
}: {
  activeSection: MasterSection;
  onChange: (section: MasterSection) => void;
}) => {
  return (
    <Box
      sx={{
        width: { xs: '100%', md: 260 },
        backgroundColor: '#1A165B',
        borderRadius: 2,
        p: { xs: 1.5, md: 2 },
        display: 'flex',
        flexDirection: { xs: 'row', md: 'column' },
        gap: 1,
        color: '#fff',
        overflowX: { xs: 'auto', md: 'visible' },
        scrollbarWidth: 'none',
        flexShrink: 0,
        alignSelf: 'stretch',
        '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      {MASTER_NAV_ITEMS.map(item => {
        const isActive = item.id === activeSection;
        return (
          <Box
            key={item.id}
            role='button'
            tabIndex={0}
            onClick={() => onChange(item.id)}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onChange(item.id);
              }
            }}
            sx={{
              display: 'flex',
              alignItems: 'center',
              borderRadius: 1.5,
              px: { xs: 2, md: 2.5 },
              py: { xs: 1, md: 1.4 },
              cursor: 'pointer',
              backgroundColor: isActive ? '#FFFFFF' : 'transparent',
              color: isActive ? '#1A165B' : '#D7D5F5',
              fontWeight: isActive ? 600 : 500,
              fontSize: 14,
              minWidth: { xs: 180, md: 'auto' },
              flex: { xs: '0 0 auto', md: 'initial' },
              transition: 'background-color 0.2s ease',
              boxShadow: isActive ? '0 12px 30px rgba(0,0,0,0.18)' : 'none',
              '&:hover': {
                backgroundColor: isActive
                  ? '#F4F4FF'
                  : 'rgba(255,255,255,0.08)',
              },
            }}
          >
            {item.label}
          </Box>
        );
      })}
    </Box>
  );
};

export default MastersPage;
