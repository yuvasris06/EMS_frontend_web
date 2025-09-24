import { Card, CardContent, Avatar, Typography, Box } from '@mui/material';

import useResponsiveFont from '../../../hooks/useResponsiveFont';

const WelcomeCard = () => {
  const { heading, text, icon } = useResponsiveFont();

  return (
    <Card
      sx={{
        mb: 2,
        bgcolor: '#fff',
        boxShadow: 2,
        borderRadius: 2,
        width: '100%',
        maxWidth: '100%',
      }}
    >
      <CardContent
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: { xs: 1.5, sm: 2 },
          py: { xs: 1.5, sm: 2 },
          px: { xs: 2, sm: 3 },
        }}
      >
        <Avatar
          alt='MD Radha'
          sx={{
            width: `calc(${icon} + 0.5rem)`,
            height: `calc(${icon} + 0.5rem)`,
            bgcolor: '#F06292',
            fontSize: `calc(${text} + 0.4rem)`,
          }}
        >
          R
        </Avatar>

        <Typography
          variant='h6'
          sx={{
            fontWeight: 700,
            color: '#000',
            fontSize: heading,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          Welcome Back, MD Radha
        </Typography>
      </CardContent>
    </Card>
  );
};

export default WelcomeCard;
