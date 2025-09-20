import AssignmentIcon from '@mui/icons-material/Assignment';
import EventNoteIcon from '@mui/icons-material/EventNote';
import GroupIcon from '@mui/icons-material/Group';
import PeopleIcon from '@mui/icons-material/People';
import { Box, Card, CardContent, Typography, Button } from '@mui/material';
import React from 'react';

const summaryCards = [
  {
    label: "Total No of Employee's",
    value: '250',
    icon: <PeopleIcon />,
    iconBgColor: '#28597A', // dark blue-grey behind icon
    bgColor: 'rgba(182, 206, 220, 0.64)', // transparent pastel blue
    glassEffect: true,
  },
  {
    label: "Total No of Project's",
    value: '10/15',
    icon: <AssignmentIcon />,
    iconBgColor: '#D17926', // dark orange behind icon
    bgColor: 'rgba(231, 201, 168, 0.64)', // transparent pastel orange
    glassEffect: true,
  },
  {
    label: 'Total No of Clients',
    value: '159',
    icon: <GroupIcon />,
    iconBgColor: '#258D51', // dark green behind icon
    bgColor: 'rgba(191, 233, 209, 0.64)',
    glassEffect: true,
  },
  {
    label: 'Attendance Overview',
    value: '248/250',
    icon: <EventNoteIcon />,
    iconBgColor: '#9A4F62', // dark pink behind icon
    bgColor: 'rgba(232, 210, 213, 0.7)', // semi-transparent pink
    glassEffect: true,
  },
];

const CardsRow = () => (
  <Box
    sx={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: 2,
      justifyContent: 'space-between',
    }}
  >
    {summaryCards.map(card => (
      <Card
        key={card.label}
        sx={{
          flex: {
            xs: '1 1 100%',
            sm: '1 1 calc(50% - 16px)',
            md: '1 1 calc(25% - 16px)',
          },
          minWidth: 220,
          bgcolor: card.bgColor,
          boxShadow: 2,
          borderRadius: 2,
        }}
      >
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Box
              sx={{
                bgcolor: card.iconBgColor,
                borderRadius: '8px',
                p: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 40,
                height: 40,
              }}
            >
              {React.cloneElement(card.icon, {
                sx: { fontSize: 28, color: '#fff' },
              })}
            </Box>
            <Box sx={{ ml: 2 }}>
              <Typography
                variant='h6'
                sx={{ fontWeight: 'bold', color: '#000' }}
              >
                {card.value}
              </Typography>
              <Typography
                variant='body2'
                sx={{ color: card.iconBgColor, fontWeight: 500 }}
              >
                {card.label}
              </Typography>
            </Box>
          </Box>
          <Button
            variant='text'
            sx={{
              mt: 1,
              float: 'right',
              textTransform: 'none',
              fontWeight: 'bold',
              color: '#000',
            }}
          >
            View All
          </Button>
        </CardContent>
      </Card>
    ))}
  </Box>
);

export default CardsRow;
