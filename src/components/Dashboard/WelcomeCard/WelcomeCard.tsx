import { Card, CardContent, Avatar, Typography } from '@mui/material';

const WelcomeCard = () => (
  <Card
    sx={{
      mb: 3,
      bgcolor: '#fff',
      boxShadow: 2,
      borderRadius: 2,
    }}
  >
    <CardContent
      sx={{
        display: 'flex',
        alignItems: 'center',
        height: 70,
      }}
    >
      <Avatar
        src=''
        alt='MD Radha'
        sx={{ width: 48, height: 48, mr: 2, bgcolor: '#F06292' }} // pink avatar
      >
        R
      </Avatar>
      <Typography variant='h6' sx={{ fontWeight: 'bold', color: '#000' }}>
        Welcome Back, MD Radha
      </Typography>
    </CardContent>
  </Card>
);

export default WelcomeCard;
