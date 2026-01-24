import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import HomeIcon from '@mui/icons-material/Home';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import DeleteIcon from '@mui/icons-material/Delete';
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
  IconButton,
  Tooltip,
} from '@mui/material';
import React, { useEffect, useState, useCallback } from 'react';
import { Tree, TreeNode } from 'react-organizational-chart';
import { useNavigate } from 'react-router-dom';

import '../../styles/orgChart.css';
import { fetchOrgUnitTree, OrgUnitTreeItem } from '../../services/orgUnitsService';
import { OrgNode } from '../../types/orgStructure';
import { buildOrgTree, extractEmployeesFromOrgUnits } from '../../utils/orgTreeBuilder';

import AddDepartmentModal from './AddDepartmentModal';
import EditDepartmentModal from './EditDepartmentModal';
import AddUserModal from './AddUserModal';
import DepartmentCard from './DepartmentCard';

const OrgAvatar = React.memo<{ name: string; profilePic?: string }>(({ name, profilePic }) => {
  // Simply show the profile picture if it exists
  // Let the browser handle loading - no need to preload or wait
  const hasProfilePic = !!profilePic;

  return (
    <Box
      sx={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        background: 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 10px rgba(0,0,0,0.12)',
        overflow: 'hidden',
        backgroundImage: hasProfilePic ? `url("${profilePic}")` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        position: 'relative',
      }}
    />
  );
});
OrgAvatar.displayName = 'OrgAvatar';

interface OrgNodeCardProps {
  name: string;
  role: string;
  subordinatesCount?: number;
  highlight?: boolean;
  department?: string;
  profilePic?: string;
  employeeId?: string;
  onDelete?: (employeeId: string) => void;
}

const OrgNodeCard = React.memo<OrgNodeCardProps>(
  ({ name, role, subordinatesCount, highlight, department, profilePic, employeeId, onDelete }) => {
    // Remove duplicate role text if role and designation are the same
    const displayRole = role || 'Employee';
    
    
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
          position: 'relative',
          '&:hover .delete-employee-button': {
            opacity: 1,
          },
        }}
      >
        {/* Delete button - appears on hover */}
        {onDelete && employeeId && (
          <Box
            className="delete-employee-button"
            sx={{
              position: 'absolute',
              top: 4,
              right: 4,
              opacity: 0,
              transition: 'opacity 0.2s',
              zIndex: 1,
            }}
          >
            <Tooltip title="Delete Employee">
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(employeeId);
                }}
                sx={{
                  color: '#DC2626',
                  bgcolor: 'rgba(220, 38, 38, 0.1)',
                  '&:hover': { bgcolor: 'rgba(220, 38, 38, 0.2)' },
                  width: 24,
                  height: 24,
                }}
              >
                <DeleteIcon sx={{ fontSize: 14 }} />
              </IconButton>
            </Tooltip>
          </Box>
        )}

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
          <OrgAvatar name={name} profilePic={profilePic} />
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
              {displayRole}
            </Typography>
            {department && department !== displayRole && (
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

interface MultiPersonCardProps {
  people: Array<{
    name: string;
    role: string;
    profilePic?: string;
    department?: string;
  }>;
  subordinatesCount?: number;
  highlight?: boolean;
}

const MultiPersonCard = React.memo<MultiPersonCardProps>(
  ({ people, subordinatesCount, highlight }) => {
    // Limit to 3 people max
    const displayPeople = people.slice(0, 3);
    // Combine names with "&" separator
    const combinedNames = displayPeople.map(p => p.name).join(' & ');
    // Use the first person's role (since they're all CEOs)
    const role = displayPeople[0]?.role || 'CEO';
    
    return (
      <Box
        sx={{
          minWidth: 180,
          maxWidth: 220,
          bgcolor: '#fff',
          border: highlight ? '2px solid #1E1B4B' : '1px solid #E5E7EB',
          borderRadius: 1.5,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          boxShadow: highlight ? '0 4px 12px rgba(30, 27, 75, 0.2)' : '0 1px 3px rgba(0, 0, 0, 0.1)',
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
          {/* Profile pictures side by side with slight overlap */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              position: 'relative',
            }}
          >
            {displayPeople.map((person, index) => (
              <Box
                key={index}
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  border: '2px solid #fff',
                  overflow: 'hidden',
                  background: 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  marginLeft: index > 0 ? '-8px' : 0,
                  zIndex: displayPeople.length - index,
                  backgroundImage: person.profilePic ? `url("${person.profilePic}")` : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                }}
              />
            ))}
          </Box>
          
          {/* Names and role */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              sx={{
                fontWeight: 600,
                fontSize: 13,
                color: '#1F2937',
                lineHeight: 1.3,
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
              }}
            >
              {combinedNames}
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

MultiPersonCard.displayName = 'MultiPersonCard';

/**
 * Recursive component to render org tree nodes
 * Supports both department boxes and person cards
 */
const OrgTreeNode = React.memo<{ 
  node: OrgNode & { orgUnitId?: string }; 
  isRoot?: boolean;
  onEdit?: (orgUnitId: string) => void;
  onDeleteEmployee?: (employeeId: string) => void;
}>(
  ({ node, isRoot = false, onEdit, onDeleteEmployee }) => {
    // Check if this is a department node (gray box)
    const isDepartment = node.nodeType === 'department';

    // Extract profilePic from multiple possible locations
    const profilePic = node.profilePic || (node as any).profile_pic || (node as any).profilePic;

    return (
      <TreeNode
        label={
          isDepartment ? (
            // Render department card (gray box with building icon)
            <DepartmentCard 
              name={node.name} 
              orgUnitId={node.orgUnitId}
              onEdit={onEdit}
            />
          ) : (
            // Render person card (white card with avatar)
            <OrgNodeCard
              name={node.name}
              role={node.role || node.designation || 'Employee'}
              department={node.department}
              subordinatesCount={node.subordinatesCount ?? node.children.length}
              highlight={isRoot}
              profilePic={profilePic}
              employeeId={node.id}
              onDelete={onDeleteEmployee}
            />
          )
        }
      >
        {node.children.map(child => (
          <OrgTreeNode 
            key={child.id} 
            node={child as OrgNode & { orgUnitId?: string }}
            onEdit={onEdit}
            onDeleteEmployee={onDeleteEmployee}
          />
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
  const [showAddDepartment, setShowAddDepartment] = useState(false);
  const [showEditDepartment, setShowEditDepartment] = useState(false);
  const [editingOrgUnitId, setEditingOrgUnitId] = useState<string | null>(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadOrgStructure = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch org unit tree from backend
      const orgUnitTree = await fetchOrgUnitTree();

      if (!orgUnitTree || orgUnitTree.length === 0) {
        setError('No organizational units found. Add some departments to see the structure!');
        setOrgTree(null);
            return;
          }

      // Convert to OrgNode format using refactored utility
      const employees = extractEmployeesFromOrgUnits(orgUnitTree);
      
      // Extract org units into a map
      const orgUnitsMap = new Map<string, OrgUnitTreeItem>();
      const collectOrgUnits = (units: OrgUnitTreeItem[]) => {
      units.forEach(unit => {
          orgUnitsMap.set(unit.id, unit);
        if (unit.children && Array.isArray(unit.children)) {
          const childUnits = unit.children.filter((child: any) => 
            child.parent_org_unit_id || child.id?.startsWith('org-')
          ) as OrgUnitTreeItem[];
          if (childUnits.length > 0) {
              collectOrgUnits(childUnits);
          }
        }
      });
    };
      collectOrgUnits(orgUnitTree);
      
      const tree = buildOrgTree(employees, orgUnitsMap);

      if (!tree) {
        setError('Unable to build organization structure.');
        setOrgTree(null);
        return;
      }

      setOrgTree(tree);
      setError(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to load organization structure. Please try again.');
      setOrgTree(null);
    } finally {
      setLoading(false);
    }
  }, []);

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
      // Add a small delay to ensure backend has processed the change
      setTimeout(() => {
        loadOrgStructure(); // Refresh the org chart
      }, 300);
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

  const handleEditDepartment = useCallback((orgUnitId: string) => {
    setEditingOrgUnitId(orgUnitId);
    setShowEditDepartment(true);
  }, []);

  const handleEditDepartmentSuccess = useCallback(
    (
      deptName: string,
      deptHeadId: string,
      deptHeadName: string,
      parentDeptHead?: string,
      description?: string
    ) => {
      setSuccessMessage(`${deptName} department updated successfully!`);
      loadOrgStructure(); // Refresh the org chart
      setShowEditDepartment(false);
      setEditingOrgUnitId(null);
    },
    [loadOrgStructure]
  );

  const handleDeleteEmployee = useCallback(async (employeeId: string) => {
    if (window.confirm('Are you sure you want to delete this employee? This will remove them from the org structure and delete them from the employee list. This action cannot be undone.')) {
      try {
        const { removeEmployeeFromOrgStructure } = await import('../../services/orgUnitsService');
        const result = await removeEmployeeFromOrgStructure(employeeId);
        if (result.success) {
          setSuccessMessage(result.message || 'Employee removed from org structure successfully!');
          loadOrgStructure();
        } else {
          setError(result.message || 'Failed to remove employee from org structure. Please try again.');
        }
      } catch (error: any) {
        setError(error?.message || 'Failed to remove employee from org structure');
      }
    }
  }, [loadOrgStructure]);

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
                  (orgTree as any).isMultiCEO && (orgTree as any).ceoNodes ? (
                    // Render multiple CEOs in a single card
                    <MultiPersonCard
                      people={(orgTree as any).ceoNodes.map((ceo: OrgNode) => ({
                        name: ceo.name,
                        role: ceo.role || ceo.designation || 'CEO',
                        profilePic: ceo.profilePic || (ceo as any).profile_pic || (ceo as any).profilePic,
                        department: ceo.department,
                      }))}
                      subordinatesCount={orgTree.subordinatesCount ?? orgTree.children.length}
                      highlight
                    />
                  ) : orgTree.nodeType === 'department' ? (
                    <DepartmentCard 
                      name={orgTree.name} 
                      orgUnitId={(orgTree as any).orgUnitId}
                      onEdit={handleEditDepartment}
                    />
                  ) : (
                    <OrgNodeCard
                      name={orgTree.name}
                      role={orgTree.role}
                      department={orgTree.department}
                      subordinatesCount={
                        orgTree.subordinatesCount ?? orgTree.children.length
                      }
                      highlight
                      profilePic={orgTree.profilePic || (orgTree as any).profile_pic || (orgTree as any).profilePic}
                      employeeId={orgTree.id}
                      onDelete={handleDeleteEmployee}
                    />
                  )
                }
              >
                {orgTree.children.map(child => (
                  <OrgTreeNode 
                    key={child.id} 
                    node={child as OrgNode & { orgUnitId?: string }}
                    onEdit={handleEditDepartment}
                    onDeleteEmployee={handleDeleteEmployee}
                  />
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
      />
      <EditDepartmentModal
        open={showEditDepartment}
        orgUnitId={editingOrgUnitId}
        onClose={() => {
          setShowEditDepartment(false);
          setEditingOrgUnitId(null);
        }}
        onSuccess={(
          deptName: string,
          deptHeadId: string,
          deptHeadName: string,
          parentDeptHead?: string,
          description?: string
        ) =>
          handleEditDepartmentSuccess(
            deptName,
            deptHeadId,
            deptHeadName,
            parentDeptHead,
            description
          )
        }
      />
      <AddUserModal
        open={showAddUser}
        onClose={() => setShowAddUser(false)}
        onSuccess={(userId, userName, managerId, department) =>
          handleAddUserSuccess(userId, userName, managerId, department)
        }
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
