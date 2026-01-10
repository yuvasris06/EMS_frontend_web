import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import HomeIcon from '@mui/icons-material/Home';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import {
  Box,
  Breadcrumbs,
  Button,
  Stack,
  Typography,
  Paper,
  useTheme,
  CircularProgress,
  Alert,
  Snackbar,
} from '@mui/material';
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Tree, TreeNode } from 'react-organizational-chart';
import { useNavigate } from 'react-router-dom';

import '../../styles/orgChart.css';
import { resetMockData } from '../../services/mockApi';
import {
  fetchOrgStructure,
  getMockOrgStructure,
} from '../../services/orgStructureService';
import { OrgNode } from '../../types/orgStructure';
import { buildOrgTree } from '../../utils/orgStructureUtils';

import AddDepartmentModal from './AddDepartmentModal';
import AddUserModal from './AddUserModal';
import DepartmentCard from './DepartmentCard';

const OrgAvatar = React.memo<{ name: string }>(({ name }) => {
  const initials = name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Box
      sx={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        background:
          'linear-gradient(135deg, #FFCF71 0%, #FF9F43 40%, #FF6CAB 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontWeight: 700,
        fontSize: 14,
        boxShadow: '0 4px 10px rgba(0,0,0,0.12)',
      }}
    >
      {initials}
    </Box>
  );
});
OrgAvatar.displayName = 'OrgAvatar';

interface OrgNodeCardProps {
  name: string;
  role: string;
  subordinatesCount?: number;
  highlight?: boolean;
  department?: string;
}

const OrgNodeCard = React.memo<OrgNodeCardProps>(
  ({ name, role, subordinatesCount, highlight, department }) => {
    return (
      <Box
        sx={{
          minWidth: 180,
          maxWidth: 200,
          bgcolor: '#fff',
          border: '1px solid #E5E7EB',
          borderRadius: 1.5,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          mx: 'auto',
        }}
      >
        {/* Main content area */}
        <Box
          sx={{
            px: 2,
            py: 1.5,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <OrgAvatar name={name} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: 13,
                color: '#1F2937',
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                lineHeight: 1.3,
              }}
            >
              {name}
            </Typography>
            <Typography
              sx={{
                fontSize: 11,
                color: '#9CA3AF',
                lineHeight: 1.3,
                mt: 0.25,
              }}
            >
              {role}
            </Typography>
            {department && (
              <Typography
                sx={{
                  fontSize: 10,
                  color: '#6B7280',
                  lineHeight: 1.3,
                  mt: 0.25,
                  whiteSpace: 'nowrap',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                }}
              >
                {department}
              </Typography>
            )}
          </Box>
        </Box>

        {/* User count badge */}
        {subordinatesCount !== undefined && subordinatesCount > 0 && (
          <Box
            sx={{
              bgcolor: '#E8E5FF',
              px: 2,
              py: 0.75,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid #E5E7EB',
            }}
          >
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 500,
                color: '#5B21B6',
              }}
            >
              {subordinatesCount} {subordinatesCount === 1 ? 'User' : 'Users'}
            </Typography>
            <Typography
              sx={{
                fontSize: 10,
                color: '#9CA3AF',
              }}
            >
              ▼
            </Typography>
          </Box>
        )}
      </Box>
    );
  }
);

OrgNodeCard.displayName = 'OrgNodeCard';

/**
 * Department Label Component (for leaf nodes with departments)
 */
const DepartmentLabel = React.memo<{ label: string }>(({ label }) => {
  return (
    <Box
      sx={{
        bgcolor: '#1E1B4B',
        color: '#fff',
        px: 2.5,
        py: 0.75,
        borderRadius: 1,
        fontSize: 12,
        fontWeight: 600,
        textAlign: 'center',
        mb: 1,
        display: 'inline-block',
      }}
    >
      {label}
    </Box>
  );
});
DepartmentLabel.displayName = 'DepartmentLabel';

/**
 * Recursive component to render org tree nodes
 * Supports both department boxes and person cards
 */
const OrgTreeNode = React.memo<{ node: OrgNode; isRoot?: boolean }>(
  ({ node, isRoot = false }) => {
    // Check if this is a department node (gray box)
    const isDepartment = node.nodeType === 'department';

    return (
      <TreeNode
        label={
          isDepartment ? (
            // Render department card (gray box with building icon)
            <DepartmentCard name={node.name} />
          ) : (
            // Render person card (white card with avatar)
            <OrgNodeCard
              name={node.name}
              role={node.role}
              department={node.department}
              subordinatesCount={node.subordinatesCount ?? node.children.length}
              highlight={isRoot}
            />
          )
        }
      >
        {node.children.map(child => (
          <OrgTreeNode key={child.id} node={child} />
        ))}
      </TreeNode>
    );
  }
);

OrgTreeNode.displayName = 'OrgTreeNode';

const OrgStructurePage: React.FC = React.memo(() => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [orgTree, setOrgTree] = useState<OrgNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [useMockData, setUseMockData] = useState(false);
  const [useDemoMode] = useState(true); // Always use demo mode
  const [showAddDepartment, setShowAddDepartment] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadOrgStructure = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch employee data based on mode
      let employees;
      if (useDemoMode) {
        // Demo mode: use mock API for department-based structure
        const { fetchOrgStructureFromMock, departmentTreeToOrgNodes } =
          await import('../../services/mockOrgStructureService');

        const orgData = await fetchOrgStructureFromMock();

        // Build tree with departments as separate nodes
        const tree = departmentTreeToOrgNodes(
          orgData.departments,
          orgData.users
        );

        if (!tree) {
          setError('Unable to build organization structure.');
          setOrgTree(null);
          return;
        }

        setOrgTree(tree);
        setLoading(false);
        return;
      } else if (useMockData) {
        // Mock data mode
        employees = await getMockOrgStructure();
      } else {
        // Real API mode
        employees = await fetchOrgStructure();
      }

      if (employees.length === 0) {
        setError(
          'No employees found. Add some users to see the org structure!'
        );
        setOrgTree(null);
        return;
      }

      // Build hierarchical tree
      const tree = buildOrgTree(employees);

      if (!tree) {
        setError(
          'Unable to build organization structure. Please ensure employees have manager relationships.'
        );
        setOrgTree(null);
        return;
      }

      setOrgTree(tree);
    } catch (err) {
      // Error handling - log in development only
      if (process.env.NODE_ENV === 'development') {
        // eslint-disable-next-line no-console
        console.error('Error loading org structure:', err);
      }
      setError('Failed to load organization structure');
    } finally {
      setLoading(false);
    }
  }, [useMockData, useDemoMode]);

  useEffect(() => {
    loadOrgStructure();
  }, [loadOrgStructure]);

  const handleAddUserSuccess = useCallback(
    (
      userId: string,
      userName: string,
      managerId: string,
      department: string
    ) => {
      // Always refresh the org structure after adding a user
      setSuccessMessage(`${userName} added to organization successfully!`);
      loadOrgStructure(); // Refresh the org chart
    },
    [loadOrgStructure]
  );

  const handleAddDepartmentSuccess = useCallback(
    (
      deptName: string,
      deptHeadId: string,
      deptHeadName: string,
      parentDeptHead?: string,
      description?: string
    ) => {
      // Always refresh the org structure after adding a department
      setSuccessMessage(`${deptName} department created successfully!`);
      loadOrgStructure(); // Refresh the org chart
    },
    [loadOrgStructure]
  );

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        overflow: 'hidden',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        marginTop: -2,
      }}
    >
      <Paper
        elevation={4}
        sx={{
          flex: 1,
          width: '100%',
          height: '80vh',
          backgroundColor: '#fff',
          borderRadius: 1,
          maxHeight: '950px',
          padding: 0,
          boxShadow: '0 6px 16px rgba(0,0,0,0.06)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Sticky header */}
        <Box
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 10,
            backgroundColor: '#fff',
            padding: 3,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 2,
            }}
          >
            <Breadcrumbs separator='›' aria-label='breadcrumb'>
              <Typography
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                }}
                onClick={() => navigate('/dashboard')}
              >
                <HomeIcon fontSize='small' />
              </Typography>
              <Typography color='text.primary'>Org structure</Typography>
            </Breadcrumbs>

            <Stack
              direction='row'
              spacing={1.5}
              alignItems='center'
              sx={{
                flexWrap: 'wrap',
                justifyContent: 'flex-end',
                rowGap: 1,
                [theme.breakpoints.down('sm')]: {
                  width: '100%',
                  justifyContent: 'flex-start',
                },
              }}
            >
              <Button
                startIcon={<AddBusinessIcon fontSize='small' />}
                onClick={() => setShowAddDepartment(true)}
                sx={{
                  height: 38,
                  px: 2.5,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  bgcolor: '#1E1B4B',
                  color: '#fff',
                  fontWeight: 500,
                  fontSize: 13,
                  '&:hover': {
                    bgcolor: '#2D2A5B',
                  },
                }}
              >
                Add department
              </Button>
              <Button
                variant='contained'
                startIcon={<PersonAddAltIcon fontSize='small' />}
                onClick={() => setShowAddUser(true)}
                sx={{
                  height: 38,
                  px: 2.5,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  bgcolor: '#1E1B4B',
                  color: '#fff',
                  fontWeight: 500,
                  fontSize: 13,
                  '&:hover': {
                    bgcolor: '#2D2A5B',
                  },
                }}
              >
                Add user
              </Button>
            </Stack>
          </Box>
        </Box>

        {/* Scrollable org chart area */}
        <Box
          sx={{
            flex: 1,
            overflowX: 'auto',
            overflowY: 'auto',
            borderRadius: 0,
            border: 'none',
            px: 4,
            pt: 2,
            pb: 4,
            m: 0,
          }}
        >
          {loading ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 300,
              }}
            >
              <CircularProgress size={40} />
            </Box>
          ) : error ? (
            <Box sx={{ p: 2 }}>
              <Alert severity='warning' sx={{ mb: 2 }}>
                {error}
              </Alert>
              {!useMockData && (
                <Button
                  variant='outlined'
                  onClick={() => setUseMockData(true)}
                  sx={{ textTransform: 'none' }}
                >
                  Load Mock Data Instead
                </Button>
              )}
            </Box>
          ) : orgTree ? (
            <Box
              sx={{
                minWidth: 'fit-content',
                borderRadius: 2,
                bgcolor: '#F9FAFB',
                p: { xs: 2, md: 4 },
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-start',
                width: '100%',
                overflow: 'auto',
              }}
            >
              <Tree
                lineWidth='2px'
                lineColor='#6B7280'
                lineBorderRadius='0px'
                label={
                  orgTree.nodeType === 'department' ? (
                    <DepartmentCard name={orgTree.name} />
                  ) : (
                    <OrgNodeCard
                      name={orgTree.name}
                      role={orgTree.role}
                      department={orgTree.department}
                      subordinatesCount={
                        orgTree.subordinatesCount ?? orgTree.children.length
                      }
                      highlight
                    />
                  )
                }
              >
                {orgTree.children.map(child => (
                  <OrgTreeNode key={child.id} node={child} />
                ))}
              </Tree>
            </Box>
          ) : (
            <Box sx={{ p: 2 }}>
              <Alert severity='info'>
                No organization structure found. Please add employees with
                manager relationships.
              </Alert>
            </Box>
          )}
        </Box>
      </Paper>

      {/* Modals */}
      <AddDepartmentModal
        open={showAddDepartment}
        onClose={() => setShowAddDepartment(false)}
        onSuccess={(
          deptName: string,
          deptHeadId: string,
          deptHeadName: string,
          parentDeptHead?: string,
          description?: string
        ) =>
          handleAddDepartmentSuccess(
            deptName,
            deptHeadId,
            deptHeadName,
            parentDeptHead,
            description
          )
        }
        isDemoMode={useDemoMode}
      />
      <AddUserModal
        open={showAddUser}
        onClose={() => setShowAddUser(false)}
        onSuccess={(userId, userName, managerId, department) =>
          handleAddUserSuccess(userId, userName, managerId, department)
        }
        isDemoMode={useDemoMode}
      />

      {/* Success notification */}
      <Snackbar
        open={!!successMessage}
        autoHideDuration={3000}
        onClose={() => setSuccessMessage(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSuccessMessage(null)}
          severity='success'
          sx={{ width: '100%' }}
        >
          {successMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
});

OrgStructurePage.displayName = 'OrgStructurePage';

export default OrgStructurePage;
