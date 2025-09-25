import { Card, CardContent, Avatar, Typography, Box } from '@mui/material';

import useResponsiveFont from '../../../hooks/useResponsiveFont';

const WelcomeCard = () => {
  const { heading, text, icon, spacing, isMobile } = useResponsiveFont();

  return (
    <Card
      sx={{
        mb: { xs: spacing.sm, sm: spacing.md, md: spacing.lg },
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
          gap: { xs: 1.5, sm: 2, md: 2 },
          py: { xs: 1.5, sm: 2, md: 2 },
          px: { xs: 2, sm: 3, md: 3 },
        }}
      >
        <Avatar
          alt='MD Radha'
          sx={{
            width: { xs: icon + 8, sm: icon + 12, md: icon + 16 },
            height: { xs: icon + 8, sm: icon + 12, md: icon + 16 },
            bgcolor: '#F06292',
            fontSize: { xs: text + 0.2, sm: text + 0.3, md: text + 0.4 },
          }}
        >
          R
        </Avatar>

        <Typography
          variant='h6'
          sx={{
            fontWeight: 700,
            color: '#000',
            fontSize: { xs: heading * 0.9, sm: heading, md: heading },
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            flex: 1,
          }}
        >
          Welcome Back, MD Radha
        </Typography>
      </CardContent>
    </Card>
  );
};

export default WelcomeCard;
