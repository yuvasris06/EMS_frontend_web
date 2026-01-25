import AddBusinessIcon from '@mui/icons-material/AddBusiness';
import ClearIcon from '@mui/icons-material/Clear';
import DeleteIcon from '@mui/icons-material/Delete';
import FilterListIcon from '@mui/icons-material/FilterList';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import HomeIcon from '@mui/icons-material/Home';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import SearchIcon from '@mui/icons-material/Search';
import TableChartIcon from '@mui/icons-material/TableChart';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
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
  TextField,
  InputAdornment,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  Skeleton,
  Chip,
  Fab,
} from '@mui/material';
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Tree, TreeNode } from 'react-organizational-chart';
import { useNavigate } from 'react-router-dom';

import '../../styles/orgChart.css';
import {
  fetchOrgUnitTree,
  OrgUnitTreeItem,
} from '../../services/orgUnitsService';
import { OrgNode } from '../../types/orgStructure';
import {
  buildOrgTree,
  extractEmployeesFromOrgUnits,
} from '../../utils/orgTreeBuilder';
import ErrorBoundary from '../Common/ErrorBoundary';

import AddDepartmentModal from './AddDepartmentModal';
import AddUserModal from './AddUserModal';
import DepartmentCard from './DepartmentCard';
import EditDepartmentModal from './EditDepartmentModal';
import VirtualizedOrgTree from './VirtualizedOrgTree';
import ExportDropdown from '../Common/ExportDropdown';
import {
  exportToCSV,
  exportToPDF,
  exportToExcel,
} from '../../utils/exportHandlers';

const OrgAvatar = React.memo<{ name: string; profilePic?: string }>(
  ({ name, profilePic }) => {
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
  }
);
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
  ({
    name,
    role,
    subordinatesCount,
    highlight,
    department,
    profilePic,
    employeeId,
    onDelete,
  }) => {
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
            className='delete-employee-button'
            sx={{
              position: 'absolute',
              top: 4,
              right: 4,
              opacity: 0,
              transition: 'opacity 0.2s',
              zIndex: 1,
            }}
          >
            <Tooltip title='Delete Employee'>
              <IconButton
                size='small'
                onClick={e => {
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
          boxShadow: highlight
            ? '0 4px 12px rgba(30, 27, 75, 0.2)'
            : '0 1px 3px rgba(0, 0, 0, 0.1)',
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
                  backgroundImage: person.profilePic
                    ? `url("${person.profilePic}")`
                    : undefined,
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
}>(({ node, isRoot = false, onEdit, onDeleteEmployee }) => {
  // Check if this is a department node (gray box)
  const isDepartment = node.nodeType === 'department';

  // Extract profilePic from multiple possible locations
  const profilePic =
    node.profilePic || (node as any).profile_pic || (node as any).profilePic;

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
});

OrgTreeNode.displayName = 'OrgTreeNode';

const OrgStructurePage: React.FC = React.memo(() => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [orgTree, setOrgTree] = useState<OrgNode | null>(null);
  const [rawOrgTree, setRawOrgTree] = useState<OrgNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddDepartment, setShowAddDepartment] = useState(false);
  const [showEditDepartment, setShowEditDepartment] = useState(false);
  const [editingOrgUnitId, setEditingOrgUnitId] = useState<string | null>(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // 🔍 Search and Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [levelFilter, setLevelFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  // 📊 Export States
  const [isExporting, setIsExporting] = useState(false);

  // 🎛️ View States
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [useVirtualization, setUseVirtualization] = useState(false);

  // 🔧 Performance Settings
  const VIRTUALIZATION_THRESHOLD = 100; // Use virtualization for 100+ employees

  // 🚀 Memoized Tree Processing for Performance
  const processedOrgTree = useMemo(() => {
    if (!rawOrgTree) return null;
    return rawOrgTree; // Tree is already processed by orgTreeBuilder
  }, [rawOrgTree]);

  // 🔍 Memoized Search and Filtering
  const filteredOrgTree = useMemo(() => {
    if (!processedOrgTree) return null;

    const filterNode = (node: OrgNode): OrgNode | null => {
      // Check if node matches search term - enhanced search
      const matchesSearch =
        !searchTerm ||
        (() => {
          const search = searchTerm.toLowerCase().trim();
          const nodeName = node.name.toLowerCase();
          const nodeRole = (node.role || node.designation || '').toLowerCase();
          const nodeDepartment = (node.department || '').toLowerCase();
          const nodeEmail = (node.email || '').toLowerCase();
          const nodeId = String(
            node.id || node.employeeCode || ''
          ).toLowerCase();

          return (
            nodeName.includes(search) ||
            nodeRole.includes(search) ||
            nodeDepartment.includes(search) ||
            nodeEmail.includes(search) ||
            nodeId.includes(search) ||
            // Support partial name matching (first name or last name)
            nodeName.split(' ').some(namePart => namePart.startsWith(search)) ||
            // Support department type matching for org structure
            (node.nodeType === 'department' && nodeName.includes(search))
          );
        })();

      // Check department filter
      const matchesDepartment =
        departmentFilter === 'all' ||
        (() => {
          const selectedDept = departmentFilter.toLowerCase();
          const nodeDept = (node.department || '').toLowerCase();
          const nodeName = node.name.toLowerCase();

          return (
            // Match employee's department
            nodeDept === selectedDept ||
            nodeDept.includes(selectedDept) ||
            // Match department node name
            (node.nodeType === 'department' &&
              (nodeName === selectedDept || nodeName.includes(selectedDept)))
          );
        })();

      // Check level filter
      const matchesLevel =
        levelFilter === 'all' ||
        String(node.hierarchyLevel || 999) === levelFilter;

      // Filter children recursively
      const filteredChildren =
        (node.children
          ?.map(child => filterNode(child as OrgNode))
          .filter(Boolean) as OrgNode[]) || [];

      // Include node if it matches filters OR has matching children
      const shouldInclude =
        (matchesSearch && matchesDepartment && matchesLevel) ||
        filteredChildren.length > 0;

      if (!shouldInclude) return null;

      return {
        ...node,
        children: filteredChildren,
        subordinatesCount: filteredChildren.length,
      };
    };

    return filterNode(processedOrgTree);
  }, [processedOrgTree, searchTerm, departmentFilter, levelFilter]);

  // 🏢 Extract Available Departments from Org Structure
  const availableDepartments = useMemo(() => {
    if (!rawOrgTree) return [];

    const departments = new Set<string>();

    const extractDepartments = (node: OrgNode) => {
      // Add department if it's a department node
      if (node.nodeType === 'department' && node.name) {
        departments.add(node.name);
      }

      // Add department from employee's department field
      if (node.nodeType === 'person' && node.department) {
        departments.add(node.department);
      }

      // Recursively check children
      if (node.children) {
        node.children.forEach(child => extractDepartments(child as OrgNode));
      }
    };

    extractDepartments(rawOrgTree);
    return Array.from(departments).sort();
  }, [rawOrgTree]);

  // 📊 Analytics Data
  const orgAnalytics = useMemo(() => {
    if (!rawOrgTree) return null;

    const calculateStats = (node: OrgNode): any => {
      let totalEmployees = node.nodeType === 'person' ? 1 : 0;
      let maxDepth = 0;
      let departmentCount = node.nodeType === 'department' ? 1 : 0;
      const levelCounts: Record<number, number> = {};

      if (
        node.nodeType === 'person' &&
        node.hierarchyLevel !== undefined &&
        node.hierarchyLevel !== null
      ) {
        levelCounts[node.hierarchyLevel] =
          (levelCounts[node.hierarchyLevel] || 0) + 1;
      }

      if (node.children && node.children.length > 0) {
        node.children.forEach(child => {
          const childStats = calculateStats(child as OrgNode);
          totalEmployees += childStats.totalEmployees;
          maxDepth = Math.max(maxDepth, childStats.maxDepth + 1);
          departmentCount += childStats.departmentCount;

          // Merge level counts
          Object.keys(childStats.levelCounts).forEach(level => {
            const lvl = parseInt(level);
            levelCounts[lvl] =
              (levelCounts[lvl] || 0) + childStats.levelCounts[lvl];
          });
        });
      }

      return { totalEmployees, maxDepth, departmentCount, levelCounts };
    };

    const stats = calculateStats(rawOrgTree);

    // Auto-enable virtualization for large datasets
    const shouldUseVirtualization =
      stats.totalEmployees > VIRTUALIZATION_THRESHOLD;
    if (shouldUseVirtualization !== useVirtualization) {
      setUseVirtualization(shouldUseVirtualization);
    }

    return stats;
  }, [rawOrgTree, VIRTUALIZATION_THRESHOLD, useVirtualization]);

  // 📊 Export Functionality using common export handlers
  const handlePdfExport = useCallback(async () => {
    if (!filteredOrgTree) return;

    setIsExporting(true);
    try {
      // Flatten org tree for export with proper formatting
      const flattenTree = (node: OrgNode, level: number = 0): any[] => {
        const result: any[] = [];

        if (node.nodeType === 'person') {
          result.push({
            Name: node.name || '',
            Role: node.role || '',
            Department: node.department || '',
            Email: node.email || '',
            'Hierarchy Level': node.hierarchyLevel || `Level ${level + 1}`,
            'Direct Reports': node.subordinatesCount || 0,
            'Report Level': level + 1,
            level: level, // Keep for indentation logic
          });
        }

        if (node.children) {
          node.children.forEach(child => {
            result.push(...flattenTree(child as OrgNode, level + 1));
          });
        }

        return result;
      };

      const exportData = flattenTree(filteredOrgTree);

      await exportToPDF({
        filename: 'organization-structure',
        title: 'Organization Structure Report - EMS System',
        data: exportData,
        customFields: {
          'Generated Date': new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          'Total Employees': orgAnalytics?.totalEmployees || 0,
          'Department Count': orgAnalytics?.departmentCount || 0,
          'Organizational Depth': orgAnalytics?.maxDepth || 0,
          'Applied Filters': `Search: "${searchTerm || 'None'}" | Department: "${
            departmentFilter === 'all' ? 'All' : departmentFilter
          }" | Level: "${levelFilter === 'all' ? 'All' : levelFilter}"`,
        },
      });

      setSuccessMessage('Organization structure exported as PDF successfully!');
    } catch (error) {
      setError('Failed to export as PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [
    filteredOrgTree,
    orgAnalytics,
    searchTerm,
    departmentFilter,
    levelFilter,
  ]);

  const handleExcelExport = useCallback(() => {
    if (!filteredOrgTree) return;

    setIsExporting(true);
    try {
      // Flatten org tree for export
      const flattenTree = (node: OrgNode, level: number = 0): any[] => {
        const result: any[] = [];

        if (node.nodeType === 'person') {
          result.push({
            Name: node.name || '',
            Role: node.role || '',
            Department: node.department || '',
            'Hierarchy Level': node.hierarchyLevel || '',
            Email: node.email || '',
            'Reporting Level': level,
            'Subordinates Count': node.subordinatesCount || 0,
          });
        }

        if (node.children) {
          node.children.forEach(child => {
            result.push(...flattenTree(child as OrgNode, level + 1));
          });
        }

        return result;
      };

      const exportData = flattenTree(filteredOrgTree);
      const headers = [
        'Name',
        'Role',
        'Department',
        'Hierarchy Level',
        'Email',
        'Reporting Level',
        'Subordinates Count',
      ];

      exportToExcel({
        filename: 'organization-structure',
        headers: headers,
        data: exportData,
      });

      setSuccessMessage(
        'Organization structure exported as Excel successfully!'
      );
    } catch (error) {
      setError('Failed to export as Excel. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [filteredOrgTree]);

  const handleCsvExport = useCallback(() => {
    if (!filteredOrgTree) return;

    setIsExporting(true);
    try {
      // Flatten org tree for export
      const flattenTree = (node: OrgNode, level: number = 0): any[] => {
        const result: any[] = [];

        if (node.nodeType === 'person') {
          result.push({
            Name: node.name || '',
            Role: node.role || '',
            Department: node.department || '',
            'Hierarchy Level': node.hierarchyLevel || '',
            Email: node.email || '',
            'Reporting Level': level,
            'Subordinates Count': node.subordinatesCount || 0,
          });
        }

        if (node.children) {
          node.children.forEach(child => {
            result.push(...flattenTree(child as OrgNode, level + 1));
          });
        }

        return result;
      };

      const exportData = flattenTree(filteredOrgTree);
      const headers = [
        'Name',
        'Role',
        'Department',
        'Hierarchy Level',
        'Email',
        'Reporting Level',
        'Subordinates Count',
      ];

      exportToCSV({
        filename: 'organization-structure',
        headers: headers,
        data: exportData,
      });

      setSuccessMessage('Organization structure exported as CSV successfully!');
    } catch (error) {
      setError('Failed to export as CSV. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [filteredOrgTree]);

  // Export options using the handlers above
  const exportOptions = useMemo(
    () => [
      {
        key: 'pdf',
        label: 'PDF Report',
        icon: <PictureAsPdfIcon />,
        handler: handlePdfExport,
      },
      {
        key: 'excel',
        label: 'Excel File',
        icon: <TableChartIcon />,
        handler: handleExcelExport,
      },
      {
        key: 'csv',
        label: 'CSV Data',
        icon: <TableChartIcon />,
        handler: handleCsvExport,
      },
    ],
    [handlePdfExport, handleExcelExport, handleCsvExport]
  );

  const loadOrgStructure = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch org unit tree from backend
      const orgUnitTree = await fetchOrgUnitTree();

      if (!orgUnitTree || orgUnitTree.length === 0) {
        setError(
          'No organizational units found. Add some departments to see the structure!'
        );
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
            const childUnits = unit.children.filter(
              (child: any) =>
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

      setRawOrgTree(tree);
      setError(null);
    } catch (err: any) {
      setError(
        err?.message ||
          'Failed to load organization structure. Please try again.'
      );
      setRawOrgTree(null);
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

  // 🔍 Search and Filter Handlers
  const handleClearFilters = useCallback(() => {
    setSearchTerm('');
    setDepartmentFilter('all');
    setLevelFilter('all');
    setShowFilters(false); // Auto-close filter section after clearing
  }, []);

  const handleDeleteEmployee = useCallback(
    async (employeeId: string) => {
      if (
        window.confirm(
          'Are you sure you want to delete this employee? This will remove them from the org structure and delete them from the employee list. This action cannot be undone.'
        )
      ) {
        try {
          const { removeEmployeeFromOrgStructure } = await import(
            '../../services/orgUnitsService'
          );
          const result = await removeEmployeeFromOrgStructure(employeeId);
          if (result.success) {
            setSuccessMessage(
              result.message ||
                'Employee removed from org structure successfully!'
            );
            loadOrgStructure();
          } else {
            setError(
              result.message ||
                'Failed to remove employee from org structure. Please try again.'
            );
          }
        } catch (error: any) {
          setError(
            error?.message || 'Failed to remove employee from org structure'
          );
        }
      }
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
              {/* Common Export Dropdown Component */}
              <ExportDropdown
                options={exportOptions}
                loading={isExporting}
                disabled={!filteredOrgTree}
                buttonText='Export'
                variant='contained'
                color='primary'
                size='small'
              />

              {/* Filter Toggle */}
              <Button
                startIcon={<FilterListIcon fontSize='small' />}
                onClick={() => setShowFilters(!showFilters)}
                variant={showFilters ? 'contained' : 'outlined'}
                size='small'
                sx={{
                  height: 32,
                  px: 2,
                  textTransform: 'none',
                  borderRadius: 1,
                  fontSize: 12,
                }}
              >
                Filters
              </Button>

              {/* Main Action Buttons */}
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

        {/* 🔍 Search and Filter Section */}
        <Box
          sx={{
            px: 3,
            py: showFilters ? 2 : 1,
            backgroundColor: '#F9FAFB',
            borderBottom: '1px solid #E5E7EB',
            transition: 'all 0.3s ease',
          }}
        >
          {/* Search Bar */}
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              alignItems: 'center',
              flexWrap: 'wrap',
              mb: showFilters ? 2 : 0,
            }}
          >
            <TextField
              placeholder="Search by employee name, department, or role (e.g., 'John', 'IT', 'Manager')..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              size='small'
              sx={{
                minWidth: 300,
                flex: 1,
                maxWidth: 500,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#fff',
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <Tooltip
                      title={
                        <Box>
                          <Typography
                            variant='caption'
                            sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}
                          >
                            You can search by:
                          </Typography>
                          <Typography
                            variant='caption'
                            sx={{ display: 'block', fontSize: 11 }}
                          >
                            • Employee name (e.g., "John", "Smith")
                          </Typography>
                          <Typography
                            variant='caption'
                            sx={{ display: 'block', fontSize: 11 }}
                          >
                            • Department (e.g., "IT", "HR", "Sales")
                          </Typography>
                          <Typography
                            variant='caption'
                            sx={{ display: 'block', fontSize: 11 }}
                          >
                            • Role/Position (e.g., "Manager", "CEO")
                          </Typography>
                          <Typography
                            variant='caption'
                            sx={{ display: 'block', fontSize: 11 }}
                          >
                            • Email or Employee ID
                          </Typography>
                        </Box>
                      }
                      arrow
                      placement='bottom-start'
                    >
                      <SearchIcon
                        fontSize='small'
                        color='action'
                        sx={{ cursor: 'help' }}
                      />
                    </Tooltip>
                  </InputAdornment>
                ),
                endAdornment: searchTerm && (
                  <InputAdornment position='end'>
                    <IconButton
                      size='small'
                      onClick={() => setSearchTerm('')}
                      title='Clear search'
                    >
                      <ClearIcon fontSize='small' />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Analytics Chips */}
            {orgAnalytics && (
              <Stack
                direction='row'
                spacing={1}
                sx={{ flexWrap: 'wrap', gap: 0.5 }}
              >
                <Chip
                  label={`${orgAnalytics.totalEmployees} Employees`}
                  size='small'
                  color='primary'
                  variant='outlined'
                />
                <Chip
                  label={`${orgAnalytics.departmentCount} Departments`}
                  size='small'
                  color='secondary'
                  variant='outlined'
                />
                <Chip
                  label={`${orgAnalytics.maxDepth} Levels`}
                  size='small'
                  color='info'
                  variant='outlined'
                />
                {useVirtualization && (
                  <Chip
                    label='Virtualized View'
                    size='small'
                    color='warning'
                    variant='filled'
                    sx={{ fontWeight: 600 }}
                  />
                )}
              </Stack>
            )}
          </Box>

          {/* Advanced Filters */}
          {showFilters && (
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                alignItems: 'center',
                flexWrap: 'wrap',
                p: 2,
                backgroundColor: '#fff',
                borderRadius: 1,
                border: '1px solid #E5E7EB',
              }}
            >
              <FormControl size='small' sx={{ minWidth: 150 }}>
                <InputLabel>Department</InputLabel>
                <Select
                  value={departmentFilter}
                  onChange={e => setDepartmentFilter(e.target.value)}
                  label='Department'
                  disabled={availableDepartments.length === 0}
                >
                  <MenuItem value='all'>All Departments</MenuItem>
                  {availableDepartments.length === 0 ? (
                    <MenuItem value='' disabled>
                      <em>No departments in org structure</em>
                    </MenuItem>
                  ) : (
                    availableDepartments.map(department => (
                      <MenuItem
                        key={department}
                        value={department.toLowerCase()}
                      >
                        {department}
                      </MenuItem>
                    ))
                  )}
                </Select>
              </FormControl>

              <FormControl size='small' sx={{ minWidth: 120 }}>
                <InputLabel>Level</InputLabel>
                <Select
                  value={levelFilter}
                  onChange={e => setLevelFilter(e.target.value)}
                  label='Level'
                >
                  <MenuItem value='all'>All Levels</MenuItem>
                  <MenuItem value='0'>Level 0 (Executive)</MenuItem>
                  <MenuItem value='1'>Level 1 (VP)</MenuItem>
                  <MenuItem value='2'>Level 2 (Director)</MenuItem>
                  <MenuItem value='3'>Level 3 (Sr. Manager)</MenuItem>
                  <MenuItem value='4'>Level 4 (Manager)</MenuItem>
                  <MenuItem value='5'>Level 5 (Team Lead)</MenuItem>
                  <MenuItem value='6'>Level 6 (Senior)</MenuItem>
                  <MenuItem value='7'>Level 7 (Junior)</MenuItem>
                </Select>
              </FormControl>

              <Button
                startIcon={<ClearIcon fontSize='small' />}
                onClick={handleClearFilters}
                size='small'
                variant='outlined'
                sx={{
                  textTransform: 'none',
                  borderRadius: 1,
                }}
              >
                Clear Filters
              </Button>

              {/* View Mode Toggle */}
              {orgAnalytics && orgAnalytics.totalEmployees > 50 && (
                <Button
                  onClick={() => setUseVirtualization(!useVirtualization)}
                  size='small'
                  variant={useVirtualization ? 'contained' : 'outlined'}
                  sx={{
                    textTransform: 'none',
                    borderRadius: 1,
                  }}
                >
                  {useVirtualization ? 'Tree View' : 'List View'}
                </Button>
              )}
            </Box>
          )}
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
            <Box sx={{ p: 4 }}>
              {/* Loading Skeleton */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 3,
                  minHeight: 400,
                }}
              >
                {/* Root CEO Skeleton */}
                <Skeleton
                  variant='rectangular'
                  width={200}
                  height={80}
                  sx={{ borderRadius: 2 }}
                />

                {/* Level 1 Skeletons */}
                <Box
                  sx={{
                    display: 'flex',
                    gap: 3,
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                  }}
                >
                  {[1, 2, 3].map(i => (
                    <Skeleton
                      key={i}
                      variant='rectangular'
                      width={180}
                      height={70}
                      sx={{ borderRadius: 2 }}
                    />
                  ))}
                </Box>

                {/* Level 2 Skeletons */}
                <Box
                  sx={{
                    display: 'flex',
                    gap: 2,
                    justifyContent: 'center',
                    flexWrap: 'wrap',
                  }}
                >
                  {[1, 2, 3, 4, 5].map(i => (
                    <Skeleton
                      key={i}
                      variant='rectangular'
                      width={160}
                      height={60}
                      sx={{ borderRadius: 1.5 }}
                    />
                  ))}
                </Box>

                {/* Loading Text */}
                <Box sx={{ textAlign: 'center', mt: 2 }}>
                  <CircularProgress size={24} sx={{ mb: 1 }} />
                  <Typography variant='body2' color='text.secondary'>
                    Building organization structure...
                  </Typography>
                </Box>
              </Box>
            </Box>
          ) : error ? (
            <Box sx={{ p: 2 }}>
              <Alert severity='warning' sx={{ mb: 2 }}>
                {error}
              </Alert>
            </Box>
          ) : filteredOrgTree ? (
            useVirtualization ? (
              // Virtualized View for Large Datasets
              <VirtualizedOrgTree
                orgTree={filteredOrgTree}
                onEdit={handleEditDepartment}
                onDeleteEmployee={handleDeleteEmployee}
              />
            ) : (
              // Traditional Tree View
              <Box
                data-org-chart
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
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: 'center top',
                  transition: 'transform 0.3s ease',
                }}
              >
                <Tree
                  lineWidth='2px'
                  lineColor='#6B7280'
                  lineBorderRadius='0px'
                  label={
                    (filteredOrgTree as any).isMultiCEO &&
                    (filteredOrgTree as any).ceoNodes ? (
                      // Render multiple CEOs in a single card
                      <MultiPersonCard
                        people={(filteredOrgTree as any).ceoNodes.map(
                          (ceo: OrgNode) => ({
                            name: ceo.name,
                            role: ceo.role || ceo.designation || 'CEO',
                            profilePic:
                              ceo.profilePic ||
                              (ceo as any).profile_pic ||
                              (ceo as any).profilePic,
                            department: ceo.department,
                          })
                        )}
                        subordinatesCount={
                          filteredOrgTree.subordinatesCount ??
                          filteredOrgTree.children.length
                        }
                        highlight
                      />
                    ) : filteredOrgTree.nodeType === 'department' ? (
                      <DepartmentCard
                        name={filteredOrgTree.name}
                        orgUnitId={(filteredOrgTree as any).orgUnitId}
                        onEdit={handleEditDepartment}
                      />
                    ) : (
                      <OrgNodeCard
                        name={filteredOrgTree.name}
                        role={filteredOrgTree.role}
                        department={filteredOrgTree.department}
                        subordinatesCount={
                          filteredOrgTree.subordinatesCount ??
                          filteredOrgTree.children.length
                        }
                        highlight
                        profilePic={
                          filteredOrgTree.profilePic ||
                          (filteredOrgTree as any).profile_pic ||
                          (filteredOrgTree as any).profilePic
                        }
                        employeeId={filteredOrgTree.id}
                        onDelete={handleDeleteEmployee}
                      />
                    )
                  }
                >
                  {filteredOrgTree.children.map(child => (
                    <OrgTreeNode
                      key={child.id}
                      node={child as OrgNode & { orgUnitId?: string }}
                      onEdit={handleEditDepartment}
                      onDeleteEmployee={handleDeleteEmployee}
                    />
                  ))}
                </Tree>
              </Box>
            )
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

      {/* 🎛️ Floating Controls */}
      <Box
        className='zoom-controls'
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          zIndex: 1000,
        }}
      >
        {/* Zoom Controls */}
        <Fab
          size='small'
          onClick={() => setZoomLevel(prev => Math.min(prev + 0.1, 2))}
          disabled={zoomLevel >= 2}
          sx={{
            bgcolor: '#1E1B4B',
            color: '#fff',
            '&:hover': { bgcolor: '#2D2A5B' },
          }}
        >
          <ZoomInIcon fontSize='small' />
        </Fab>

        <Fab
          size='small'
          onClick={() => setZoomLevel(prev => Math.max(prev - 0.1, 0.5))}
          disabled={zoomLevel <= 0.5}
          sx={{
            bgcolor: '#1E1B4B',
            color: '#fff',
            '&:hover': { bgcolor: '#2D2A5B' },
          }}
        >
          <ZoomOutIcon fontSize='small' />
        </Fab>

        {/* Fullscreen Toggle */}
        <Fab
          size='small'
          onClick={() => setIsFullscreen(!isFullscreen)}
          sx={{
            bgcolor: '#059669',
            color: '#fff',
            '&:hover': { bgcolor: '#047857' },
          }}
        >
          <FullscreenIcon fontSize='small' />
        </Fab>
      </Box>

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

// Export with Error Boundary for production resilience
const OrgStructurePageWithErrorBoundary: React.FC = () => (
  <ErrorBoundary
    onError={(error, errorInfo) => {
      // Log to monitoring service
      console.error('OrgStructurePage Error:', error, errorInfo);
      // TODO: Send to error reporting service
    }}
  >
    <OrgStructurePage />
  </ErrorBoundary>
);

OrgStructurePageWithErrorBoundary.displayName =
  'OrgStructurePageWithErrorBoundary';

export default OrgStructurePageWithErrorBoundary;
