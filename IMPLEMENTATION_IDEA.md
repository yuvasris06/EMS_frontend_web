# 🎯 Dynamic Org Structure Implementation - Complete Guide

## 📸 Target Structure (From Your Reference Image)

```
CEO Department (Gray Box with Building Icon)
    └── Adnan Khan (CEO) - 3 Users
          ├── Sales department (Gray Box)
          │     └── Diana Haddad (Manager) - 2 Users
          │           ├── Omar (UI Designer)
          │           └── [Another Designer]
          │
          ├── Engineering department (Gray Box)
          │     └── Wael Ghonim (Lead Developer) - 2 Users
          │           ├── Abbar (Backend Engineer) - 2 Users
          │           └── Esther Eden (Frontend Engineer) - 2 Users
          │
          └── HR department (Gray Box)
                └── Mohammad Omar (Manager) - 4 Users
```

**Key Features:**
- ✅ Department boxes as **separate nodes** (gray with building icons)
- ✅ Managers appear **under** department boxes
- ✅ Users appear **under** managers
- ✅ User count badges with expand/collapse
- ✅ Profile pictures on user cards

---

## 🔧 Implementation Strategy

### Phase 1: Create Department Card Component

**New Component:** `DepartmentCard.tsx`

```typescript
// src/components/OrgStructure/DepartmentCard.tsx
import React from 'react';
import { Box, Typography } from '@mui/material';
import BusinessIcon from '@mui/icons-material/Business';

interface DepartmentCardProps {
  name: string;
  description?: string;
}

const DepartmentCard: React.FC<DepartmentCardProps> = ({ name, description }) => {
  return (
    <Box
      sx={{
        minWidth: 200,
        maxWidth: 220,
        bgcolor: '#F3F4F6', // Light gray background
        border: '1px solid #D1D5DB',
        borderRadius: 2,
        px: 2.5,
        py: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      }}
    >
      <BusinessIcon sx={{ color: '#6B7280', fontSize: 24 }} />
      <Box>
        <Typography
          sx={{
            fontWeight: 600,
            fontSize: 14,
            color: '#1F2937',
          }}
        >
          {name}
        </Typography>
        {description && (
          <Typography
            sx={{
              fontSize: 11,
              color: '#6B7280',
              mt: 0.5,
            }}
          >
            {description}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default DepartmentCard;
```

---

### Phase 2: Modify Tree Building Logic

**Update:** `mockOrgStructureService.ts`

The key change is to create a structure where:
1. **Department** is a node
2. **Department Head** is a child of department
3. **Users** are children of department head

```typescript
// New function to build proper hierarchy
export function buildDepartmentBasedTree(
  departments: Department[],
  users: User[]
): OrgNode | null {
  if (departments.length === 0) return null;

  // Group users by department
  const usersByDept = new Map<string, User[]>();
  users.forEach((user) => {
    if (!usersByDept.has(user.departmentId)) {
      usersByDept.set(user.departmentId, []);
    }
    usersByDept.get(user.departmentId)!.push(user);
  });

  // Find root department (no parent)
  const rootDept = departments.find(d => !d.parentDepartmentId);
  if (!rootDept) return null;

  // Build tree recursively
  function buildNode(dept: Department, parentManagerId: string | null = null): OrgNode | null {
    const deptUsers = usersByDept.get(dept.id) || [];
    const deptHead = users.find(u => u.id === dept.departmentHeadId);
    
    if (!deptHead) return null;

    // Create department head node
    const headNode: OrgNode = {
      id: deptHead.id,
      name: deptHead.name,
      role: deptHead.role,
      email: deptHead.email,
      department: dept.name,
      managerId: parentManagerId,
      children: [],
    };

    // Add users reporting to department head
    deptUsers
      .filter(u => u.id !== deptHead.id && u.managerId === deptHead.id)
      .forEach(user => {
        headNode.children.push({
          id: user.id,
          name: user.name,
          role: user.role,
          email: user.email,
          department: dept.name,
          managerId: deptHead.id,
          children: [],
        });
      });

    // Add child departments
    const childDepts = departments.filter(d => d.parentDepartmentId === dept.id);
    childDepts.forEach(childDept => {
      const childNode = buildNode(childDept, deptHead.id);
      if (childNode) {
        headNode.children.push(childNode);
      }
    });

    return headNode;
  }

  return buildNode(rootDept);
}
```

---

### Phase 3: Create Special Department Node Type

**Update:** `OrgStructurePage.tsx`

We need to distinguish between:
- **Department nodes** (gray boxes)
- **Person nodes** (white cards with avatars)

```typescript
// Add to types
interface OrgNode {
  id: string;
  name: string;
  role: string;
  email: string;
  department?: string;
  managerId?: string | null;
  children: OrgNode[];
  nodeType?: 'department' | 'person'; // NEW
  departmentId?: string; // NEW - for department nodes
}

// Modified tree building
const buildTreeWithDepartments = (departments: Department[], users: User[]): OrgNode | null => {
  // Find root department
  const rootDept = departments.find(d => !d.parentDepartmentId);
  if (!rootDept) return null;

  function createDepartmentNode(dept: Department, parentId: string | null): OrgNode {
    const deptHead = users.find(u => u.id === dept.departmentHeadId);
    if (!deptHead) return null;

    // Create department node (gray box)
    const deptNode: OrgNode = {
      id: `dept-${dept.id}`,
      name: dept.name,
      role: 'Department',
      email: '',
      department: dept.name,
      managerId: parentId,
      nodeType: 'department',
      departmentId: dept.id,
      children: [],
    };

    // Add department head as child (white card)
    const headNode: OrgNode = {
      id: deptHead.id,
      name: deptHead.name,
      role: deptHead.role,
      email: deptHead.email,
      department: dept.name,
      managerId: `dept-${dept.id}`, // Reports to department
      nodeType: 'person',
      children: [],
    };

    // Add users under department head
    const deptUsers = users.filter(u => 
      u.departmentId === dept.id && 
      u.id !== deptHead.id &&
      u.managerId === deptHead.id
    );

    deptUsers.forEach(user => {
      headNode.children.push({
        id: user.id,
        name: user.name,
        role: user.role,
        email: user.email,
        department: dept.name,
        managerId: deptHead.id,
        nodeType: 'person',
        children: [],
      });
    });

    // Add child departments
    const childDepts = departments.filter(d => d.parentDepartmentId === dept.id);
    childDepts.forEach(childDept => {
      const childNode = createDepartmentNode(childDept, `dept-${dept.id}`);
      if (childNode) {
        deptNode.children.push(childNode);
      }
    });

    deptNode.children.push(headNode);
    return deptNode;
  }

  return createDepartmentNode(rootDept, null);
};
```

---

### Phase 4: Update Rendering Component

**Update:** `OrgStructurePage.tsx` - `OrgTreeNode` component

```typescript
const OrgTreeNode: React.FC<{ 
  node: OrgNode; 
  isRoot?: boolean;
}> = ({ node, isRoot = false }) => {
  // Check if this is a department node
  const isDepartment = node.nodeType === 'department';

  return (
    <TreeNode
      label={
        isDepartment ? (
          // Render department card (gray box)
          <DepartmentCard 
            name={node.name} 
            description={node.department}
          />
        ) : (
          // Render person card (white card with avatar)
          <OrgNodeCard
            name={node.name}
            role={node.role}
            department={node.department}
            subordinatesCount={node.children.length}
            highlight={isRoot}
          />
        )
      }
    >
      {node.children.map(child => (
        <OrgTreeNode 
          key={child.id} 
          node={child}
        />
      ))}
    </TreeNode>
  );
};
```

---

### Phase 5: Update Data Conversion

**Update:** `mockOrgStructureService.ts`

```typescript
export function departmentTreeToOrgNodes(
  departments: Department[],
  users: User[]
): OrgNode | null {
  const rootDept = departments.find(d => !d.parentDepartmentId);
  if (!rootDept) return null;

  function buildNode(dept: Department, parentId: string | null): OrgNode | null {
    const deptHead = users.find(u => u.id === dept.departmentHeadId);
    if (!deptHead) return null;

    // Department node
    const deptNode: OrgNode = {
      id: `dept-${dept.id}`,
      name: dept.name,
      role: 'Department',
      email: '',
      department: dept.name,
      managerId: parentId,
      nodeType: 'department',
      departmentId: dept.id,
      children: [],
    };

    // Department head
    const headNode: OrgNode = {
      id: deptHead.id,
      name: deptHead.name,
      role: deptHead.role,
      email: deptHead.email,
      department: dept.name,
      managerId: `dept-${dept.id}`,
      nodeType: 'person',
      children: [],
    };

    // Users under head
    const deptUsers = users.filter(u => 
      u.departmentId === dept.id && 
      u.id !== deptHead.id &&
      u.managerId === deptHead.id
    );

    deptUsers.forEach(user => {
      headNode.children.push({
        id: user.id,
        name: user.name,
        role: user.role,
        email: user.email,
        department: dept.name,
        managerId: deptHead.id,
        nodeType: 'person',
        children: [],
      });
    });

    // Child departments
    const childDepts = departments.filter(d => d.parentDepartmentId === dept.id);
    childDepts.forEach(childDept => {
      const childNode = buildNode(childDept, `dept-${dept.id}`);
      if (childNode) {
        deptNode.children.push(childNode);
      }
    });

    deptNode.children.push(headNode);
    return deptNode;
  }

  return buildNode(rootDept, null);
}
```

---

### Phase 6: Update Main Page

**Update:** `OrgStructurePage.tsx` - `loadOrgStructure` function

```typescript
const loadOrgStructure = async () => {
  try {
    setLoading(true);
    setError(null);

    if (useDemoMode) {
      const { 
        fetchOrgStructureFromMock, 
        departmentTreeToOrgNodes  // NEW function
      } = await import('../../services/mockOrgStructureService');
      
      const orgData = await fetchOrgStructureFromMock();
      
      // Build tree with departments as nodes
      const tree = departmentTreeToOrgNodes(orgData.departments, orgData.users);
      
      if (!tree) {
        setError('Unable to build organization structure.');
        setOrgTree(null);
        return;
      }

      setOrgTree(tree);
    }
    // ... rest of code
  } catch (err) {
    console.error('Error loading org structure:', err);
    setError('Failed to load organization structure');
  } finally {
    setLoading(false);
  }
};
```

---

## 🎨 Visual Styling

### Department Card Styling

```typescript
// Gray background (#F3F4F6)
// Light border (#D1D5DB)
// Building icon (BusinessIcon from MUI)
// Department name in bold
// Optional description below
```

### Person Card Styling

```typescript
// White background (#FFFFFF)
// Avatar with gradient
// Name and role
// User count badge at bottom
// Info icon on right (optional)
```

---

## 📊 Data Structure Example

### For Your Reference Image:

```typescript
// Departments
[
  { id: 'dept-1', name: 'CEO Department', parentDepartmentId: null, departmentHeadId: 'user-1' },
  { id: 'dept-2', name: 'Sales department', parentDepartmentId: 'dept-1', departmentHeadId: 'user-2' },
  { id: 'dept-3', name: 'Engineering department', parentDepartmentId: 'dept-1', departmentHeadId: 'user-3' },
  { id: 'dept-4', name: 'HR department', parentDepartmentId: 'dept-1', departmentHeadId: 'user-4' },
]

// Users
[
  { id: 'user-1', name: 'Adnan Khan', role: 'Admin • CEO', departmentId: 'dept-1', managerId: null },
  { id: 'user-2', name: 'Diana Haddad', role: 'Manager • Design', departmentId: 'dept-2', managerId: 'user-1' },
  { id: 'user-3', name: 'Wael Ghonim', role: 'Lead • Developer', departmentId: 'dept-3', managerId: 'user-1' },
  { id: 'user-4', name: 'Mohammad Omar', role: 'Manager • HR Operations', departmentId: 'dept-4', managerId: 'user-1' },
  { id: 'user-5', name: 'Omar', role: 'UI Designer • Design', departmentId: 'dept-2', managerId: 'user-2' },
  // ... more users
]
```

---

## 🔄 Complete Flow

### When Adding a User:

1. User selects:
   - Department: "Engineering department"
   - Reporting to: "Wael Ghonim"
   - User: "New Engineer"

2. System updates:
   ```typescript
   user.departmentId = 'dept-3';
   user.managerId = 'user-3'; // Wael's ID
   user.isAssignedToOrg = true;
   ```

3. Tree rebuilds:
   ```
   Engineering department (Gray Box)
     └── Wael Ghonim (Manager) - 3 Users ← Updated count
           ├── Abbar
           ├── Esther Eden
           └── New Engineer ← New user appears
   ```

---

## ✅ Implementation Checklist

- [ ] Create `DepartmentCard.tsx` component
- [ ] Add `nodeType` to `OrgNode` interface
- [ ] Create `departmentTreeToOrgNodes()` function
- [ ] Update `OrgTreeNode` to render department vs person
- [ ] Update `loadOrgStructure()` to use new function
- [ ] Test with sample data
- [ ] Add expand/collapse functionality (optional)
- [ ] Add profile pictures (if not already)
- [ ] Style department cards (gray with building icon)
- [ ] Test adding users under managers

---

## 🚀 Quick Start Implementation

### Step 1: Create Department Card

Create `src/components/OrgStructure/DepartmentCard.tsx` with the code from Phase 1.

### Step 2: Update Types

Add to `src/types/orgStructure.ts`:

```typescript
export interface OrgNode extends OrgEmployee {
  children: OrgNode[];
  level?: number;
  subordinatesCount?: number;
  nodeType?: 'department' | 'person'; // NEW
  departmentId?: string; // NEW
}
```

### Step 3: Add New Function

Add `departmentTreeToOrgNodes()` to `mockOrgStructureService.ts` (from Phase 5).

### Step 4: Update Rendering

Update `OrgTreeNode` in `OrgStructurePage.tsx` (from Phase 4).

### Step 5: Update Load Function

Update `loadOrgStructure()` to use new function (from Phase 6).

---

## 🎯 Expected Result

After implementation, you'll see:

```
┌─────────────────────────┐
│ 🏢 CEO Department       │ ← Gray box
└─────────────────────────┘
         │
┌─────────────────────────┐
│ 👤 Adnan Khan          │ ← White card
│    Admin • CEO         │
│    3 Users ▼          │
└─────────────────────────┘
    ├─ 🏢 Sales department
    │     └─ 👤 Diana Haddad
    │           ├─ 👤 Omar
    │           └─ 👤 [Designer]
    │
    ├─ 🏢 Engineering department
    │     └─ 👤 Wael Ghonim
    │           ├─ 👤 Abbar
    │           └─ 👤 Esther Eden
    │
    └─ 🏢 HR department
          └─ 👤 Mohammad Omar
```

---

## 💡 Key Differences from Current Implementation

**Current:**
- Department labels appear above department heads
- Flat structure: Manager → Users

**New (Your Reference):**
- Department boxes as **separate nodes**
- Hierarchical: Department → Manager → Users
- Department boxes have building icons
- Clear visual separation

---

## 🔧 Next Steps

1. **Implement Phase 1-6** in order
2. **Test with sample data** matching your reference
3. **Adjust styling** to match your design
4. **Add expand/collapse** if needed
5. **Test adding users** dynamically

This implementation will give you the exact structure from your reference image! 🎉

