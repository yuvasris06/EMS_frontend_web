// src/components/Dashboard/Cards/ProjectsCard.tsx
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Stack,
} from '@mui/material';

import useResponsiveFont from '../../../hooks/useResponsiveFont';

const projects = [
  {
    id: 'EMP1001',
    name: 'Blackpoetry',
    team: ['👨‍💻', '👩‍💻', '👨‍💼', '👩‍💼'],
    status: 'Done',
  },
  {
    id: 'EMP1002',
    name: 'Cue Entertainment',
    team: ['👩‍💻', '👨‍💻', '👩‍💼'],
    status: 'Pending',
  },
  {
    id: 'EMP1003',
    name: 'Ulta Pulta',
    team: ['👨‍💻', '👩‍💼', '👨‍💼'],
    status: 'Done',
  },
  { id: 'EMP1004', name: 'Prepare4 MBA', team: ['👨‍💻', '👩‍💼'], status: 'Done' },
  {
    id: 'EMP1005',
    name: 'Indiamart',
    team: ['👨‍💼', '👩‍💻', '👩‍💼'],
    status: 'Pending',
  },
  { id: 'EMP1006', name: 'UI/UX', team: ['👩‍💻', '👨‍💼'], status: 'Done' },
  {
    id: 'EMP1007',
    name: 'Inventory Management',
    team: ['👩‍💻', '👨‍💼', '👩‍💼'],
    status: 'Pending',
  },
];

const ProjectsCard = () => {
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
          p: { xs: 2, sm: 2.5, md: 3 },
          flexGrow: 1,
          overflowY: 'auto',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row', // always row, enable scroll instead of wrapping
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1.2,
            pb: 1,
            borderBottom: '1px solid #E0E0E0',
            mb: 1.5,
            overflowX: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            minWidth: 'max-content', // prevents wrapping, allows scrolling
          }}
        >
          <Typography
            sx={{
              fontSize: { xs: heading * 0.65, sm: heading * 0.85, md: heading },
              fontWeight: 700,
              color: '#181818',
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
              pr: 2,
            }}
          >
            Projects
          </Typography>
          <Button
            variant='contained'
            sx={{
              backgroundColor: '#191266',
              color: '#fff',
              textTransform: 'none',
              borderRadius: 1.5,
              fontWeight: 600,
              fontSize: { xs: button * 0.75, sm: button * 0.75, md: button },
              minWidth: 60,
              boxShadow: 'none',
              px: { xs: 1.5, sm: 2, md: 2.3 },
              py: 0.6,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              '&:hover': { backgroundColor: '#191266', boxShadow: 'none' },
            }}
          >
            View All
          </Button>
        </Box>

        {/* Projects Table */}
        <Box
          sx={{
            overflowX: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
          }}
        >
          <Table size='small' sx={{ minWidth: 500 }}>
            <TableHead>
              <TableRow>
                {['ID#', 'Project Name', 'Team', 'Status'].map(header => (
                  <TableCell
                    key={header}
                    sx={{
                      fontWeight: 600,
                      fontFamily: 'Noto Sans',
                      color: '#181818',
                      fontSize: text,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {header}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {projects.map(project => (
                <TableRow key={project.id} hover>
                  <TableCell
                    sx={{
                      fontFamily: 'Noto Sans',
                      fontSize: text,
                      color: '#222',
                    }}
                  >
                    {project.id}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontFamily: 'Noto Sans',
                      fontSize: text,
                      color: '#222',
                    }}
                  >
                    {project.name}
                  </TableCell>
                  <TableCell>
                    <Stack direction='row' spacing={0.5} flexWrap='wrap'>
                      {project.team.map((emoji, idx) => (
                        <span
                          key={idx}
                          style={{ fontSize: text * 1.1, lineHeight: 1 }}
                        >
                          {emoji}
                        </span>
                      ))}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography
                      sx={{
                        fontSize: text,
                        fontWeight: 600,
                        fontFamily: 'Noto Sans',
                        color:
                          project.status === 'Done' ? '#009a34' : '#d60000',
                      }}
                    >
                      {project.status}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ProjectsCard;
