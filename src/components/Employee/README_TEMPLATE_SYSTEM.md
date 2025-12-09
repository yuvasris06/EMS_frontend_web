# Employee Card Template System

A fully dynamic, template-based employee card view module that matches Figma designs and supports admin-configurable templates.

## Features

✅ **Template-Based System**: Configure which fields appear and their order  
✅ **Plugin-Like Fields**: Easy to add new field types dynamically  
✅ **Pixel-Perfect Design**: Matches Figma layout exactly  
✅ **Hover Effects**: Smooth elevation transitions  
✅ **Admin Configuration**: Change templates and apply to all views  
✅ **Type-Safe**: Full TypeScript support  

## Quick Start

### Basic Usage

```tsx
import { EmployeeCardGrid } from '../Employee/Components';
import { EmployeeData } from '../../types/employeeCardTemplate';

const employees: EmployeeData[] = [
  {
    id: '1',
    name: 'John Doe',
    designation: 'Senior Developer',
    department: 'Engineering',
    status: 'Active',
    email: 'john@example.com',
  },
];

function MyComponent() {
  return (
    <EmployeeCardGrid
      employees={employees}
      onCardClick={(employee) => {
        // Handle click
        console.log('Clicked:', employee);
      }}
    />
  );
}
```

### Using Custom Template

```tsx
import { EmployeeCardTemplate } from '../Employee/Components';
import { EmployeeCardTemplate as TemplateType } from '../../types/employeeCardTemplate';

const customTemplate: TemplateType = {
  id: 'custom',
  name: 'Custom Template',
  fields: [
    { key: 'avatar', type: 'avatar', visible: true, order: 1 },
    { key: 'status', type: 'status', visible: true, order: 2 },
    { key: 'name', type: 'text', visible: true, order: 3 },
    { key: 'designation', type: 'text', visible: true, order: 4 },
  ],
  styles: {
    card: { borderRadius: 2 },
    avatar: { width: 48, height: 48 },
  },
  layout: {
    avatarPosition: 'left',
    statusPosition: 'top-right',
  },
};

<EmployeeCardTemplate
  employee={employee}
  template={customTemplate}
/>
```

## Template Schema

### Field Types

- `avatar`: Employee profile picture/initials
- `status`: Active/Inactive status indicator (green tick)
- `text`: Regular text field
- `badge`: Colored badge display
- `icon`: Icon display
- `custom`: Custom render function

### Field Configuration

```typescript
interface FieldConfig {
  key: string;              // Plugin-like key (e.g., 'name', 'designation')
  type: FieldType;          // Field type
  label?: string;           // Display label
  visible: boolean;          // Show/hide field
  order: number;            // Display order
  icon?: ReactNode;          // Optional icon
  sx?: SxProps<Theme>;      // Custom styles
  render?: (value: any, employee: EmployeeData) => ReactNode; // Custom render
  dataPath?: string;         // Path to data (e.g., 'personalInfo.name')
}
```

## Admin Template Configuration

```tsx
import { EmployeeCardTemplateConfig } from '../Employee/Components';
import { useEmployeeCardTemplateStore } from '../../store/employeeCardTemplateStore';

function AdminSettings() {
  const { currentTemplate, updateTemplate } = useEmployeeCardTemplateStore();

  return (
    <EmployeeCardTemplateConfig
      onSave={(template) => {
        // Template is automatically saved to store
        // All employee views will update
      }}
    />
  );
}
```

## Store Management

The template system uses Zustand for state management:

```tsx
import { useEmployeeCardTemplateStore } from '../../store/employeeCardTemplateStore';

const {
  currentTemplate,      // Current active template
  templates,           // All available templates
  setTemplate,         // Set active template
  updateTemplate,      // Update a template
  addTemplate,         // Add new template
  resetToDefault,      // Reset to default
} = useEmployeeCardTemplateStore();
```

## Adding New Field Types

1. **Add to FieldType union**:
```typescript
export type FieldType = 'text' | 'avatar' | 'status' | 'badge' | 'icon' | 'custom' | 'yourNewType';
```

2. **Add render case in FieldRenderer**:
```typescript
case 'yourNewType':
  return <YourCustomComponent value={value} />;
```

3. **Use in template**:
```typescript
{
  key: 'yourField',
  type: 'yourNewType',
  visible: true,
  order: 5,
}
```

## Styling

The template system supports full MUI theming:

```typescript
styles: {
  card: {
    borderRadius: 2,
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    '&:hover': {
      boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
    },
  },
  avatar: { width: 48, height: 48 },
  nameText: { fontSize: '0.875rem', fontWeight: 600 },
  designationText: { fontSize: '0.8125rem', color: '#6B7280' },
}
```

## Layout Options

```typescript
layout: {
  avatarPosition: 'left' | 'right' | 'top' | 'center',
  statusPosition: 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left' | 'overlay',
}
```

## Examples

See `EmployeeCardViewExample.tsx` for a complete example implementation.

## Integration with Existing Employee List

To integrate with existing `EmployeeList` component:

```tsx
import { EmployeeCardGrid } from './Components';
import { EmployeeData } from '../../types/employeeCardTemplate';

// Convert existing Employee interface to EmployeeData
const convertedEmployees: EmployeeData[] = employees.map(emp => ({
  id: emp.id,
  name: emp.name,
  designation: emp.designation || '',
  department: emp.department,
  status: emp.status,
  // ... other fields
}));

<EmployeeCardGrid employees={convertedEmployees} />
```

