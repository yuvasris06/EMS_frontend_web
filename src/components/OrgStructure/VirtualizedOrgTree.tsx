/**
 * Virtualized Organization Tree
 * Handles large datasets (2000+ employees) with performance optimization
 */

import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Group as GroupIcon,
} from '@mui/icons-material';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Collapse,
  IconButton,
  Chip,
  Avatar,
  Stack,
  LinearProgress,
} from '@mui/material';
import React, { useMemo, useState, useCallback } from 'react';

import { OrgNode } from '../../types/orgStructure';

interface VirtualizedOrgTreeProps {
  orgTree: OrgNode | null;
  onEdit?: (orgUnitId: string) => void;
  onDeleteEmployee?: (employeeId: string) => void;
  maxInitialDepth?: number;
  itemHeight?: number;
}

interface FlattenedNode extends OrgNode {
  depth: number;
  isExpanded: boolean;
  hasChildren: boolean;
  parentId?: string;
}

const VirtualizedOrgTree: React.FC<VirtualizedOrgTreeProps> = ({
  orgTree,
  onEdit,
  onDeleteEmployee,
  maxInitialDepth = 2,
  itemHeight = 64,
}) => {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [loadedChunks, setLoadedChunks] = useState<Set<number>>(new Set([0]));

  // Flatten the tree structure for virtualization
  const flattenedNodes = useMemo(() => {
    if (!orgTree) return [];

    const flatten = (
      node: OrgNode,
      depth: number = 0,
      parentId?: string
    ): FlattenedNode[] => {
      const hasChildren = node.children && node.children.length > 0;
      const isExpanded = expandedNodes.has(node.id) || depth < maxInitialDepth;

      const flatNode: FlattenedNode = {
        ...node,
        depth,
        isExpanded,
        hasChildren,
        parentId,
      };

      const result: FlattenedNode[] = [flatNode];

      // Add children if expanded
      if (hasChildren && isExpanded) {
        node.children.forEach(child => {
          result.push(...flatten(child as OrgNode, depth + 1, node.id));
        });
      }

      return result;
    };

    return flatten(orgTree);
  }, [orgTree, expandedNodes, maxInitialDepth]);

  // Filter nodes based on search
  const filteredNodes = useMemo(() => {
    if (!searchTerm) return flattenedNodes;

    return flattenedNodes.filter(
      node =>
        node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (node.role || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (node.department || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [flattenedNodes, searchTerm]);

  // Chunk the data for progressive loading
  const CHUNK_SIZE = 50;
  const visibleNodes = useMemo(() => {
    const maxChunk = Math.max(...loadedChunks);
    const maxItems = (maxChunk + 1) * CHUNK_SIZE;
    return filteredNodes.slice(0, maxItems);
  }, [filteredNodes, loadedChunks]);

  // Handle node expansion
  const toggleExpansion = useCallback((nodeId: string) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  }, []);

  // Load more chunks
  const loadMoreChunks = useCallback(() => {
    const maxChunk = Math.max(...loadedChunks);
    const nextChunk = maxChunk + 1;
    const totalChunks = Math.ceil(filteredNodes.length / CHUNK_SIZE);

    if (nextChunk < totalChunks) {
      setLoadedChunks(prev => new Set([...prev, nextChunk]));
    }
  }, [loadedChunks, filteredNodes.length]);

  // Render individual node
  const renderNode = useCallback(
    (node: FlattenedNode, index: number) => {
      const indentLevel = node.depth * 24;
      const isEmployee = node.nodeType === 'person';
      const isDepartment = node.nodeType === 'department';

      return (
        <Card
          key={`${node.id}-${index}`}
          variant='outlined'
          sx={{
            mb: 0.5,
            ml: `${indentLevel}px`,
            transition: 'all 0.2s ease',
            '&:hover': {
              shadow: 2,
              transform: 'translateX(4px)',
            },
          }}
        >
          <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {/* Expansion Button */}
              {node.hasChildren && (
                <IconButton
                  size='small'
                  onClick={() => toggleExpansion(node.id)}
                  sx={{ p: 0.5 }}
                >
                  {node.isExpanded ? (
                    <ExpandLessIcon fontSize='small' />
                  ) : (
                    <ExpandMoreIcon fontSize='small' />
                  )}
                </IconButton>
              )}

              {/* Node Icon */}
              <Box sx={{ minWidth: 32 }}>
                {isEmployee ? (
                  <Avatar
                    src={node.profilePic}
                    sx={{ width: 32, height: 32, fontSize: 14 }}
                  >
                    <PersonIcon fontSize='small' />
                  </Avatar>
                ) : isDepartment ? (
                  <Avatar
                    sx={{
                      width: 32,
                      height: 32,
                      bgcolor: '#E3F2FD',
                      color: '#1976D2',
                    }}
                  >
                    <BusinessIcon fontSize='small' />
                  </Avatar>
                ) : (
                  <Avatar
                    sx={{
                      width: 32,
                      height: 32,
                      bgcolor: '#FFF3E0',
                      color: '#F57C00',
                    }}
                  >
                    <GroupIcon fontSize='small' />
                  </Avatar>
                )}
              </Box>

              {/* Node Information */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant='subtitle2'
                  sx={{
                    fontWeight: 600,
                    fontSize: 14,
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                  }}
                >
                  {node.name}
                </Typography>
                <Typography
                  variant='body2'
                  color='text.secondary'
                  sx={{
                    fontSize: 12,
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                  }}
                >
                  {node.role || node.department || 'No role assigned'}
                </Typography>
              </Box>

              {/* Metadata */}
              <Stack direction='row' spacing={0.5} alignItems='center'>
                {node.subordinatesCount !== undefined &&
                  node.subordinatesCount > 0 && (
                    <Chip
                      label={`${node.subordinatesCount}`}
                      size='small'
                      color='primary'
                      variant='outlined'
                      sx={{ height: 20, fontSize: 10 }}
                    />
                  )}

                {node.hierarchyLevel !== undefined && (
                  <Chip
                    label={`L${node.hierarchyLevel}`}
                    size='small'
                    color='secondary'
                    variant='outlined'
                    sx={{ height: 20, fontSize: 10 }}
                  />
                )}
              </Stack>

              {/* Actions */}
              {isEmployee && onDeleteEmployee && (
                <IconButton
                  size='small'
                  onClick={() => onDeleteEmployee(node.id)}
                  color='error'
                  sx={{ opacity: 0.7, '&:hover': { opacity: 1 } }}
                >
                  ×
                </IconButton>
              )}
            </Box>
          </CardContent>
        </Card>
      );
    },
    [toggleExpansion, onDeleteEmployee]
  );

  if (!orgTree) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography color='text.secondary'>
          No organization data available
        </Typography>
      </Box>
    );
  }

  const hasMoreToLoad = visibleNodes.length < filteredNodes.length;
  const totalEmployees = flattenedNodes.filter(
    n => n.nodeType === 'person'
  ).length;
  const loadingProgress = (visibleNodes.length / filteredNodes.length) * 100;

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header Stats */}
      <Box sx={{ p: 2, borderBottom: '1px solid #E5E7EB' }}>
        <Stack direction='row' spacing={2} alignItems='center' flexWrap='wrap'>
          <Chip
            label={`${totalEmployees} Employees`}
            color='primary'
            variant='outlined'
          />
          <Chip
            label={`${visibleNodes.length} Visible`}
            color='secondary'
            variant='outlined'
          />
          <Chip
            label={`${expandedNodes.size} Expanded`}
            color='info'
            variant='outlined'
          />
        </Stack>
      </Box>

      {/* Virtualized List */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 1 }}>
        {visibleNodes.map((node, index) => renderNode(node, index))}

        {/* Load More Button */}
        {hasMoreToLoad && (
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <Button
              variant='outlined'
              onClick={loadMoreChunks}
              startIcon={<ExpandMoreIcon />}
            >
              Load More ({filteredNodes.length - visibleNodes.length} remaining)
            </Button>
            <LinearProgress
              variant='determinate'
              value={loadingProgress}
              sx={{ mt: 1 }}
            />
          </Box>
        )}
      </Box>

      {/* Performance Info */}
      <Box
        sx={{
          p: 1,
          borderTop: '1px solid #E5E7EB',
          backgroundColor: '#F9FAFB',
        }}
      >
        <Typography variant='caption' color='text.secondary'>
          Virtualized view • Showing {visibleNodes.length} of{' '}
          {filteredNodes.length} nodes
        </Typography>
      </Box>
    </Box>
  );
};

export default VirtualizedOrgTree;
