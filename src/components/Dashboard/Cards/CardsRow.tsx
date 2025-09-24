import AssignmentIcon from '@mui/icons-material/Assignment';
import EventNoteIcon from '@mui/icons-material/EventNote';
import GroupIcon from '@mui/icons-material/Group';
import PeopleIcon from '@mui/icons-material/People';
import { Box, Card, CardContent, Typography, Button } from '@mui/material';
import React from 'react';

import useResponsiveFont from '../../../hooks/useResponsiveFont';

const summaryCards = [
  {
    label: "Total No of Employee's",
    value: '250',
    icon: <PeopleIcon />,
    iconBgColor: '#28597A',
    bgColor: '#B6CEDC', // pastel blue
    iconColor: '#fff',
    labelColor: '#28597A',
  },
  {
    label: "Total No of Project's",
    value: '10/15',
    icon: <AssignmentIcon />,
    iconBgColor: '#D17926',
    bgColor: '#E7C9A8', // pastel orange
    iconColor: '#fff',
    labelColor: '#D17926',
  },
  {
    label: 'Total No of Clients',
    value: '159',
    icon: <GroupIcon />,
    iconBgColor: '#258D51',
    bgColor: '#BFE9D1', // pastel green
    iconColor: '#fff',
    labelColor: '#258D51',
  },
  {
    label: 'Attendance Overview',
    value: '248/250',
    icon: <EventNoteIcon />,
    iconBgColor: '#9A4F62',
    bgColor: '#E8D2D5', // pastel pink
    iconColor: '#fff',
    labelColor: '#9A4F62',
  },
];

const CardsRow = () => {
  const { heading, button, text } = useResponsiveFont();

  return (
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
            height: { xs: 120, sm: 140, md: 150 }, // reduced height
            bgcolor: card.bgColor,
            borderRadius: 2,
            boxShadow: 0,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <CardContent
            sx={{
              display: 'flex',
              flexDirection: 'column',
              py: 1.2,
              px: 2,
              overflowY: 'auto',
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': { display: 'none' },
            }}
          >
            {/* Icon */}
            <Box
              sx={{
                bgcolor: card.iconBgColor,
                borderRadius: 1,
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 1,
              }}
            >
              {React.cloneElement(card.icon, {
                sx: {
                  color: card.iconColor,
                  fontSize: `calc(${heading} + 0.25rem)`,
                },
              })}
            </Box>

            {/* Value and Label */}
            <Typography
              sx={{
                fontWeight: 'bold',
                fontSize: heading,
                color: '#000',
                mb: 0.3,
                lineHeight: 1.2,
              }}
            >
              {card.value}
            </Typography>
            <Typography
              sx={{
                color: card.labelColor,
                fontSize: text,
                lineHeight: 1.2,
              }}
            >
              {card.label}
            </Typography>

            {/* Spacer + Button */}
            <Box sx={{ flexGrow: 1 }} />
            <Button
              variant='text'
              sx={{
                alignSelf: 'flex-end',
                textTransform: 'none',
                fontWeight: 'bold',
                fontSize: button,
                color: '#000',
                p: 0,
                mt: 0.5,
              }}
            >
              View All
            </Button>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

export default CardsRow;
