import CakeIcon from '@mui/icons-material/Cake';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Stack,
  Divider,
  Avatar,
} from '@mui/material';

import useResponsiveFont from '../../../hooks/useResponsiveFont';

const events = [
  {
    date: 'Today',
    items: [
      {
        name: 'Angel',
        role: 'React Developer',
        image: '/images/angel.jpg',
        isBirthday: true,
      },
    ],
  },
  {
    date: 'Tomorrow',
    items: [
      {
        name: 'Nabel',
        role: 'UI/UX',
        image: '/images/nabel.jpg',
        isBirthday: true,
      },
    ],
  },
  {
    date: '25 Jan 2025',
    items: [
      {
        name: 'Asha',
        role: 'Fullstack Developer',
        image: '/images/asha.jpg',
        isBirthday: true,
      },
    ],
  },
  {
    date: 'New Joining - 16 May 2025',
    items: [
      {
        name: 'Sweetha',
        role: 'Fullstack Developer',
        image: '/images/sweetha.jpg',
        isBirthday: false,
      },
    ],
  },
];

const EventsCard = () => {
  const { heading, text, button } = useResponsiveFont();

  return (
    <Card
      sx={{
        flex: {
          xs: '1 1 100%',
          sm: '1 1 calc(50% - 8px)',
          md: '1 1 calc(50% - 8px)',
        },
        height: { xs: 260, sm: 300, md: 360 },
        boxShadow: '0px 2px 6px rgba(0,0,0,0.08)',
        borderRadius: 3,
        bgcolor: '#fff',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        fontFamily: 'Noto Sans',
      }}
    >
      <CardContent
        sx={{
          p: { xs: 2, sm: 3 },
          flexGrow: 1,
          overflowY: 'auto',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          fontFamily: 'Noto Sans',
        }}
      >
        {/* Header with horizontal scroll */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            overflowX: 'auto',
            whiteSpace: 'nowrap',
            pb: 1,
            mb: 1.5,
            borderBottom: '1px solid #E0E0E0',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            minWidth: 'max-content',
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: heading * 0.65, sm: heading * 0.85, md: heading },
              fontWeight: 700,
              color: '#181818',
              lineHeight: 1.2,
              pr: 2,
            }}
          >
            Events
          </Typography>
        </Box>

        {/* Events list with horizontal scroll on mobile */}
        <Stack spacing={2}>
          {events.map(group => (
            <Box key={group.date}>
              <Typography
                sx={{
                  mb: 1,
                  fontWeight: 600,
                  fontSize: text,
                  color: '#181818',
                  fontFamily: 'Noto Sans',
                }}
              >
                {group.date}
              </Typography>

              {/* Horizontal scroll for items */}
              <Box
                sx={{
                  display: 'flex',
                  overflowX: { xs: 'auto', sm: 'auto', md: 'visible' },
                  gap: 1.5,
                  pb: 1,
                  scrollbarWidth: 'none',
                  '&::-webkit-scrollbar': { display: 'none' },
                }}
              >
                {group.items.map(event => (
                  <Box
                    key={event.name}
                    sx={{
                      flex: { xs: '0 0 auto', md: '1 1 100%' }, // scrollable cards on mobile, stacked on desktop
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      bgcolor: '#E6E6EE',
                      p: 1.2,
                      borderRadius: 2,
                      minWidth: { xs: 315, sm: 315, md: 'auto' },
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        minWidth: 0,
                      }}
                    >
                      <Avatar
                        alt={event.name}
                        src={event.image}
                        sx={{ width: 32, height: 32 }}
                      />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography
                          sx={{
                            fontWeight: 600,
                            fontSize: text,
                            color: '#181818',
                            fontFamily: 'Noto Sans',
                            textOverflow: 'ellipsis',
                            overflow: 'hidden',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {event.name}
                        </Typography>
                        <Typography
                          sx={{
                            color: '#6A6A80',
                            fontSize: text * 0.85,
                            fontFamily: 'Noto Sans',
                            textOverflow: 'ellipsis',
                            overflow: 'hidden',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {event.role}
                        </Typography>
                      </Box>
                    </Box>

                    {event.isBirthday && (
                      <Button
                        variant='contained'
                        size='small'
                        startIcon={<CakeIcon />}
                        sx={{
                          bgcolor: '#4E398F',
                          color: '#fff',
                          textTransform: 'none',
                          borderRadius: 1,
                          fontWeight: 600,
                          fontSize: button * 0.75, // smaller font
                          minWidth: 55, // reduced width
                          boxShadow: 'none',
                          px: 1.5, // reduced horizontal padding
                          py: 0.3, // reduced vertical padding
                          fontFamily: 'Noto Sans',
                          '& .MuiButton-startIcon': {
                            marginRight: 0.3, // compress icon spacing
                          },
                          '&:hover': { bgcolor: '#4E398F', boxShadow: 'none' },
                          mt: { xs: 1, sm: 0 },
                        }}
                      >
                        Send
                      </Button>
                    )}
                  </Box>
                ))}
              </Box>
            </Box>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default EventsCard;
