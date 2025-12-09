# Code Examples - Key Implementation Snippets

## 🎯 Quick Reference Guide

This document shows the key code snippets for understanding the implementation.

## 1️⃣ Mock API Setup

### Initialize Mock Adapter

```typescript
// src/services/mockApi.ts

import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

const mockAdapter = new MockAdapter(axios, { delayResponse: 300 });

// GET /api/mock/departments
mockAdapter.onGet(/\/api\/mock\/departments/).reply(() => {
  return [200, {
    success: true,
    data: mockDepartments,
    total: mockDepartments.length,
  }];
});

// POST /api/mock/departments
mockAdapter.onPost(/\/api\/mock\/departments/).reply((config) => {
  const payload = JSON.parse(config.data);
  const newDepartment = {
    id: `dept-${Date.now()}`,
    name: payload.name,
    ...payload
  };
  mockDepartments.push(newDepartment);
  return [201, { success: true, data: newDepartment }];
});
```

## 2️⃣ Service Layer

### Fetch Departments

```typescript
// src/services/mockOrgStructureService.ts

export async function fetchDepartmentsFromMock(): Promise<Department[]> {
  const response = await mockAxios.get('/api/mock/departments');
  return response.data.data || [];
}
```

### Create Department

```typescript
export async function createDepartmentInMock(data: {
  name: string;
  description?: string;
  parentDepartmentId?: string;
  departmentHeadId: string;
}): Promise<{ success: boolean; data?: Department; message?: string }> {
  try {
    const response = await mockAxios.post('/api/mock/departments', data);
    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error?.response?.data?.message || 'Failed',
    };
  }
}
```

### Build Department Tree

```typescript
export function buildDepartmentTree(
  departments: Department[],
  users: User[]
): DepartmentNode | null {
  // Create map for quick lookup
  const deptMap = new Map<string, DepartmentNode>();
  
  // Group users by department
  const usersByDept = new Map<string, User[]>();
  users.forEach(user => {
    if (!usersByDept.has(user.departmentId)) {
      usersByDept.set(user.departmentId, []);
    }
    usersByDept.get(user.departmentId)!.push(user);
  });
  
  // Initialize nodes
  departments.forEach(dept => {
    const head = users.find(u => u.id === dept.departmentHeadId);
    const deptUsers = usersByDept.get(dept.id) || [];
    
    deptMap.set(dept.id, {
      id: dept.id,
      name: dept.name,
      departmentHead: head!,
      children: [],
      users: deptUsers.filter(u => u.id !== dept.departmentHeadId),
      userCount: deptUsers.length,
    });
  });
  
  // Build hierarchy
  let root: DepartmentNode | null = null;
  departments.forEach(dept => {
    const node = deptMap.get(dept.id)!;
    if (!dept.parentDepartmentId) {
      root = node;
    } else {
      const parent = deptMap.get(dept.parentDepartmentId);
      if (parent) parent.children.push(node);
    }
  });
  
  return root;
}
```

## 3️⃣ Component Integration

### OrgStructurePage - Load Data

```typescript
// src/components/OrgStructure/OrgStructurePage.tsx

const loadOrgStructure = async () => {
  try {
    setLoading(true);
    
    if (useDemoMode) {
      // Use mock API
      const { 
        fetchOrgStructureFromMock, 
        buildDepartmentTree, 
        departmentTreeToEmployeeList 
      } = await import('../../services/mockOrgStructureService');
      
      // Fetch from mock API
      const orgData = await fetchOrgStructureFromMock();
      
      // Build department tree
      const deptTree = buildDepartmentTree(orgData.departments, orgData.users);
      
      // Convert to employee list
      const employees = departmentTreeToEmployeeList(deptTree);
      
      // Build org chart tree
      const tree = buildOrgTree(employees);
      setOrgTree(tree);
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    setLoading(false);
  }
};
```

### OrgStructurePage - Handle Success

```typescript
const handleAddDepartmentSuccess = () => {
  setSuccessMessage('Department created successfully!');
  loadOrgStructure(); // Reload entire structure
};

const handleAddUserSuccess = () => {
  setSuccessMessage('User added successfully!');
  loadOrgStructure(); // Reload entire structure
};
```

## 4️⃣ Add Department Modal

### Load Data

```typescript
// src/components/OrgStructure/AddDepartmentModal.tsx

const loadData = async () => {
  setLoading(true);
  try {
    if (isDemoMode) {
      // Fetch from mock API
      const [depts, allUsers] = await Promise.all([
        fetchDepartmentsFromMock(),
        fetchUsersFromMock(),
      ]);
      
      setDepartments(depts);
      setUsers(allUsers);
    }
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  if (open) {
    loadData();
  }
}, [open, isDemoMode]);
```

### Save Department

```typescript
const handleSave = async () => {
  if (!formData.name || !formData.departmentHeadId) {
    setError('Please fill required fields');
    return;
  }
  
  setSaving(true);
  try {
    if (isDemoMode) {
      const result = await createDepartmentInMock({
        name: formData.name,
        description: formData.description,
        parentDepartmentId: formData.parentDepartmentId,
        departmentHeadId: formData.departmentHeadId,
      });
      
      if (result.success) {
        onSuccess(); // Notify parent
        handleClose();
      } else {
        setError(result.message);
      }
    }
  } finally {
    setSaving(false);
  }
};
```

### Dynamic Dropdown

```typescript
<Select value={formData.departmentHeadId}>
  <MenuItem value="">Select department head</MenuItem>
  {users.map(user => (
    <MenuItem key={user.id} value={user.id}>
      {user.name} - {user.role}
    </MenuItem>
  ))}
</Select>
```

## 5️⃣ Add User Modal

### Load Data with Filtering

```typescript
// src/components/OrgStructure/AddUserModal.tsx

const loadData = async () => {
  setLoading(true);
  try {
    if (isDemoMode) {
      const [depts, allUsers] = await Promise.all([
        fetchDepartmentsFromMock(),
        fetchUsersFromMock(),
      ]);
      
      setDepartments(depts);
      
      // Only assigned users can be managers
      const assignedManagers = getAvailableManagers(allUsers);
      setManagers(assignedManagers);
      
      // Only unassigned users can be added
      const unassigned = getUnassignedUsers(allUsers);
      setAvailableUsers(unassigned);
    }
  } finally {
    setLoading(false);
  }
};
```

### Save User

```typescript
const handleSave = async () => {
  setSaving(true);
  try {
    if (isDemoMode) {
      const result = await assignUserToOrgInMock({
        userId: formData.userId,
        managerId: formData.managerId,
        departmentId: formData.departmentId,
      });
      
      if (result.success) {
        onSuccess();
        handleClose();
      }
    }
  } finally {
    setSaving(false);
  }
};
```

### Smart User Dropdown

```typescript
<Select value={formData.userId}>
  <MenuItem value="">Select user to add</MenuItem>
  {availableUsers.length === 0 ? (
    <MenuItem disabled>
      No unassigned users available
    </MenuItem>
  ) : (
    availableUsers.map(user => (
      <MenuItem key={user.id} value={user.id}>
        {user.name} - {user.email}
      </MenuItem>
    ))
  )}
</Select>
```

## 6️⃣ Type Definitions

### Department Type

```typescript
export interface Department {
  id: string;
  name: string;
  description?: string;
  parentDepartmentId?: string | null;
  departmentHeadId: string;
  createdAt: string;
  isActive: boolean;
}
```

### User Type

```typescript
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  departmentId: string;
  managerId?: string | null;
  isAssignedToOrg: boolean;
  createdAt: string;
}
```

### Department Node (for tree building)

```typescript
export interface DepartmentNode {
  id: string;
  name: string;
  description?: string;
  parentDepartmentId?: string | null;
  departmentHead: User;
  children: DepartmentNode[];
  users: User[];
  userCount: number;
}
```

## 7️⃣ Utility Functions

### Get Available Managers

```typescript
export function getAvailableManagers(users: User[]): User[] {
  return users.filter(u => u.isAssignedToOrg);
}
```

### Get Unassigned Users

```typescript
export function getUnassignedUsers(users: User[]): User[] {
  return users.filter(u => !u.isAssignedToOrg);
}
```

### Convert Department Tree to Employee List

```typescript
export function departmentTreeToEmployeeList(deptNode: DepartmentNode | null): any[] {
  if (!deptNode) return [];
  
  const employees: any[] = [];
  
  function traverse(node: DepartmentNode, parentId: string | null = null) {
    // Add department head
    employees.push({
      id: node.departmentHead.id,
      name: node.departmentHead.name,
      role: node.departmentHead.role,
      department: node.name,
      managerId: parentId,
    });
    
    // Add other users
    node.users.forEach(user => {
      employees.push({
        id: user.id,
        name: user.name,
        role: user.role,
        department: node.name,
        managerId: user.managerId || node.departmentHead.id,
      });
    });
    
    // Traverse children
    node.children.forEach(child => {
      traverse(child, node.departmentHead.id);
    });
  }
  
  traverse(deptNode);
  return employees;
}
```

## 8️⃣ Mock Data Examples

### Sample Departments

```typescript
const mockDepartments: Department[] = [
  {
    id: 'dept-1',
    name: 'Executive',
    description: 'Executive Leadership',
    parentDepartmentId: null,
    departmentHeadId: 'user-1',
    createdAt: '2024-01-01T00:00:00Z',
    isActive: true,
  },
  {
    id: 'dept-2',
    name: 'Operations',
    parentDepartmentId: 'dept-1',
    departmentHeadId: 'user-2',
    // ...
  },
];
```

### Sample Users

```typescript
const mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'Renjith & Radha',
    email: 'ceo@company.com',
    role: 'Founder / CEO',
    departmentId: 'dept-1',
    managerId: null,
    isAssignedToOrg: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'user-9',
    name: 'Ashadhini',
    email: 'ashadhini@company.com',
    role: 'Employee',
    departmentId: 'dept-8',
    managerId: null,
    isAssignedToOrg: false, // Not yet assigned
    createdAt: '2024-01-09T00:00:00Z',
  },
];
```

## 9️⃣ Common Patterns

### Loading State

```typescript
const [loading, setLoading] = useState(false);

// Before async operation
setLoading(true);
try {
  await someAsyncOperation();
} finally {
  setLoading(false); // Always execute
}

// In JSX
{loading ? <CircularProgress /> : <Content />}
```

### Error Handling

```typescript
const [error, setError] = useState<string | null>(null);

try {
  const result = await apiCall();
  if (!result.success) {
    setError(result.message);
  }
} catch (err: any) {
  setError(err?.message || 'Something went wrong');
}

// In JSX
{error && <Alert severity="error">{error}</Alert>}
```

### Form State

```typescript
const [formData, setFormData] = useState({
  field1: '',
  field2: '',
});

const handleChange = (field: string, value: string) => {
  setFormData(prev => ({ ...prev, [field]: value }));
};

// In JSX
<TextField 
  value={formData.field1}
  onChange={(e) => handleChange('field1', e.target.value)}
/>
```

## 🔟 Integration Pattern

```typescript
// 1. Import services
import { 
  fetchDepartmentsFromMock,
  createDepartmentInMock 
} from '../../services/mockOrgStructureService';

// 2. Set up state
const [departments, setDepartments] = useState<Department[]>([]);
const [loading, setLoading] = useState(false);

// 3. Load data on mount
useEffect(() => {
  loadData();
}, []);

// 4. Implement load function
const loadData = async () => {
  setLoading(true);
  const depts = await fetchDepartmentsFromMock();
  setDepartments(depts);
  setLoading(false);
};

// 5. Implement save function
const handleSave = async (data) => {
  const result = await createDepartmentInMock(data);
  if (result.success) {
    loadData(); // Refresh
  }
};
```

## 🎯 Key Takeaways

1. **Mock API** intercepts axios calls, no backend needed
2. **Service layer** provides clean API for components
3. **Type safety** with TypeScript interfaces
4. **Dynamic data** from API, no hard-coded values
5. **Smart filtering** for dropdowns (unassigned users, managers)
6. **Live updates** with React state and useEffect
7. **Error handling** with try-catch and user feedback
8. **Loading states** for better UX

---

**Need More?** See full files in `src/` directory or check `MOCK_API_SETUP_INSTRUCTIONS.md` for complete documentation.

