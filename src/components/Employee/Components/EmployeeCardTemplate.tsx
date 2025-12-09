import React from 'react';
import {
  Card,
  CardContent,
  Avatar,
  Box,
  Typography,
  Stack,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { EmployeeData, EmployeeCardTemplate, FieldConfig } from '../../../types/employeeCardTemplate';
import { useEmployeeCardTemplateStore } from '../../../store/employeeCardTemplateStore';

interface EmployeeCardTemplateProps {
  employee: EmployeeData;
  template?: EmployeeCardTemplate;
  onClick?: () => void;
}

/**
 * Field Renderer - Plugin-like system for rendering different field types
 */
const FieldRenderer: React.FC<{
  field: FieldConfig;
  employee: EmployeeData;
  template: EmployeeCardTemplate;
}> = ({ field, employee, template }) => {
  const value = employee[field.key] || employee[field.dataPath as string];

  // Custom render function takes priority
  if (field.render) {
    return <>{field.render(value, employee)}</>;
  }

  switch (field.type) {
    case 'avatar':
      const avatarStyles = {
        width: 48,
        height: 48,
        bgcolor: '#1A165B',
        fontSize: '1rem',
        fontWeight: 600,
        ...(template.styles.avatar as Record<string, any>),
        ...(field.sx as Record<string, any>),
      };
      return (
        <Avatar
          src={employee.avatar}
          sx={avatarStyles}
        >
          {employee.name
            ?.split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2) || 'E'}
        </Avatar>
      );

    case 'status':
      if (employee.status === 'Active') {
        const statusStyles = {
          fontSize: 18,
          color: '#10B981',
          backgroundColor: '#fff',
          borderRadius: '50%',
          position: 'absolute',
          top: -4,
          right: -4,
          zIndex: 2,
          ...(template.styles.statusIcon as Record<string, any>),
        };
        return (
          <CheckCircleIcon sx={statusStyles} />
        );
      }
      return null;

    case 'text':
      const isName = field.key === 'name';
      const isDesignation = field.key === 'designation';
      const textStyles = {
        fontSize: isName ? '0.875rem' : '0.8125rem',
        fontWeight: isName ? 600 : 400,
        color: isName ? '#1F2937' : '#6B7280',
        ...(isName 
          ? (template.styles.nameText as Record<string, any>)
          : (template.styles.designationText as Record<string, any>)),
        ...(template.styles.text as Record<string, any>),
        ...(field.sx as Record<string, any>),
      };
      return (
        <Typography sx={textStyles}>
          {value || '—'}
        </Typography>
      );

    case 'badge':
      return (
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            px: 1,
            py: 0.5,
            borderRadius: 1,
            backgroundColor: employee.status === 'Active' ? '#ECFDF5' : '#FEF2F2',
            color: employee.status === 'Active' ? '#059669' : '#DC2626',
            fontSize: '0.75rem',
            fontWeight: 500,
            ...field.sx,
          }}
        >
          {value || '—'}
        </Box>
      );

    case 'icon':
      return <Box sx={{ display: 'flex', alignItems: 'center' }}>{field.icon}</Box>;

    default:
      return <Typography>{String(value || '—')}</Typography>;
  }
};

/**
 * Main Employee Card Template Component
 */
const EmployeeCardTemplate: React.FC<EmployeeCardTemplateProps> = ({
  employee,
  template,
  onClick,
}) => {
  const { currentTemplate } = useEmployeeCardTemplateStore();
  const activeTemplate = template || currentTemplate;

  // Get visible fields sorted by order
  const visibleFields = activeTemplate.fields
    .filter((field) => field.visible)
    .sort((a, b) => a.order - b.order);

  // Separate avatar and status fields
  const avatarField = visibleFields.find((f) => f.type === 'avatar');
  const statusField = visibleFields.find((f) => f.type === 'status');
  const otherFields = visibleFields.filter(
    (f) => f.type !== 'avatar' && f.type !== 'status'
  );

  // Determine layout based on template
  const isLeftAvatar = activeTemplate.layout.avatarPosition === 'left';

  return (
    <Card
      onClick={onClick}
      sx={{
        borderRadius: 2,
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        backgroundColor: '#fff',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.3s ease',
        '&:hover': onClick
          ? {
              boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
              transform: 'translateY(-2px)',
            }
          : {},
        ...activeTemplate.styles.card,
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Stack
          direction={isLeftAvatar ? 'row' : 'row-reverse'}
          spacing={2}
          alignItems="center"
        >
          {/* Left: Avatar with Status */}
          <Box sx={{ position: 'relative', flexShrink: 0 }}>
            {avatarField && (
              <FieldRenderer
                field={avatarField}
                employee={employee}
                template={activeTemplate}
              />
            )}
            {statusField && employee.status === 'Active' && (
              <FieldRenderer
                field={statusField}
                employee={employee}
                template={activeTemplate}
              />
            )}
          </Box>

          {/* Right: Name and Designation */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack spacing={0.5}>
              {otherFields.map((field) => (
                <FieldRenderer
                  key={field.key}
                  field={field}
                  employee={employee}
                  template={activeTemplate}
                />
              ))}
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default EmployeeCardTemplate;

