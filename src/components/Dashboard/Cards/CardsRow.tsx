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
  const { heading, button, text, spacing, isMobile } = useResponsiveFont();

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: { xs: spacing.sm, sm: spacing.md, md: spacing.lg },
        justifyContent: { xs: 'center', sm: 'space-between' },
      }}
    >
      {summaryCards.map(card => (
        <Card
          key={card.label}
          sx={{
            flex: {
              xs: '1 1 100%',
              sm: '1 1 calc(50% - 16px)',
              md: '1 1 calc(25% - 24px)',
            },
            minWidth: { xs: 280, sm: 200, md: 220 },
            height: { xs: 120, sm: 140, md: 150 },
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
              py: { xs: 1, sm: 1.2, md: 1.2 },
              px: { xs: 1.5, sm: 2, md: 2 },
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
                width: { xs: 28, sm: 30, md: 32 },
                height: { xs: 28, sm: 30, md: 32 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: { xs: 0.8, sm: 1, md: 1 },
              }}
            >
              {React.cloneElement(card.icon, {
                sx: {
                  color: card.iconColor,
                  fontSize: {
                    xs: heading * 0.8,
                    sm: heading * 0.9,
                    md: heading,
                  },
                },
              })}
            </Box>

            {/* Value and Label */}
            <Typography
              sx={{
                fontWeight: 'bold',
                fontSize: { xs: heading * 0.9, sm: heading, md: heading },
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
                fontSize: { xs: text * 0.9, sm: text, md: text },
                lineHeight: 1.2,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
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
                fontSize: { xs: button * 0.8, sm: button * 0.9, md: button },
                color: '#000',
                p: 0,
                mt: 0.5,
                minWidth: 'auto',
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
