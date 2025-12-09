# Mock API Setup Instructions

## Overview
This document provides complete instructions for integrating the mock API-based organization structure system into your project.

## 📦 Installation

### Step 1: Install axios-mock-adapter

```bash
npm install axios-mock-adapter --save-dev
```

or with yarn:

```bash
yarn add -D axios-mock-adapter
```

## 📁 File Structure

The implementation includes the following new files:

```
src/
├── services/
│   ├── mockApi.ts                    # Mock API adapter with endpoints
│   └── mockOrgStructureService.ts    # Service layer for org structure
├── components/
│   └── OrgStructure/
│       ├── OrgStructurePage.tsx      # Updated main page
│       ├── AddDepartmentModal.tsx    # Updated modal
│       └── AddUserModal.tsx          # Updated modal
└── MOCK_API_SETUP_INSTRUCTIONS.md    # This file
```

## 🚀 Quick Start

### 1. Enable Demo Mode

The application now uses demo mode with the mock API by default. Simply:

1. Navigate to the Organization Structure page
2. The **"Demo Mode ON"** button should be green and active
3. All operations will use the mock API

### 2. Switch Between Modes

The application supports three modes:

- **Demo Mode (Mock API)** - Uses axios-mock-adapter with full CRUD operations
- **Real API Mode** - Connects to your actual backend
- **Mock Data Mode** - Uses static mock data (legacy)

Toggle between modes using the button in the top-right corner.

## 🔧 Technical Implementation

### Mock API Endpoints

The mock API implements the following endpoints:

#### GET Endpoints
- `GET /api/mock/departments` - Returns all departments
- `GET /api/mock/users` - Returns all users
  - Query param: `?unassignedOnly=true` - Returns only unassigned users
- `GET /api/mock/users/:id` - Returns a specific user
- `GET /api/mock/org-structure` - Returns complete org structure

#### POST Endpoints
- `POST /api/mock/departments` - Create a new department
  ```json
  {
    "name": "Engineering",
    "description": "Engineering Department",
    "parentDepartmentId": "dept-1",
    "departmentHeadId": "user-1"
  }
  ```

- `POST /api/mock/users` - Assign user to organization
  ```json
  {
    "userId": "user-1",
    "managerId": "user-2",
    "departmentId": "dept-1"
  }
  ```

#### DELETE Endpoints
- `DELETE /api/mock/departments/:id` - Delete a department

### Data Models

#### Department
```typescript
interface Department {
  id: string;
  name: string;
  description?: string;
  parentDepartmentId?: string | null;
  departmentHeadId: string;
  createdAt: string;
  isActive: boolean;
}
```

#### User
```typescript
interface User {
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

## 🎨 UI Features

### 1. Dynamic Org Structure Tree
- Renders department hierarchy automatically
- Shows user count under each department
- Department heads are marked with "Head" in their role
- Child departments nest under parent departments

### 2. Add Department Modal
**Features:**
- ✅ Department name input
- ✅ Description (optional)
- ✅ Parent department dropdown (dynamically populated)
- ✅ Department head selection (from all users)
- ✅ Live validation
- ✅ Auto-refresh on save

**Dynamic Behavior:**
- Dropdowns populate from mock API
- Parent department list updates as departments are added
- Department head can be any user

### 3. Add User Modal
**Features:**
- ✅ Department selection (required)
- ✅ Manager/Reporting to (required)
- ✅ User selection (only unassigned users shown)
- ✅ Live validation
- ✅ Auto-refresh on save

**Dynamic Behavior:**
- Only shows users not yet assigned to org structure
- Manager list shows only assigned users
- Department list updates dynamically
- Shows helpful message when no unassigned users available

## 📊 Sample Mock Data

### Initial Departments (8 total)
1. Executive (CEO level)
2. Operations (under Executive)
3. Technology (under Operations)
4. Marketing (under Technology)
5. Media (under Technology)
6. Design (under Technology)
7. Hardware (under Technology)
8. Development (under Technology)

### Initial Users (10 total)
- 8 assigned users (department heads)
- 2 unassigned users available for testing

### Department Hierarchy
```
Executive (Renjith & Radha)
  └── Operations (Chithambaram)
        └── Technology (Ajith Kumar)
              ├── Marketing (Angelín)
              ├── Media (Arvind Swamy)
              ├── Design (Gopika)
              ├── Hardware (Pradeepkumar)
              └── Development (Santhosh Kumar)
```

## 🧪 Testing the Implementation

### Test Case 1: Add a Department
1. Click **"Add Department"** button
2. Fill in:
   - Department name: "DevOps"
   - Description: "DevOps Engineering Team"
   - Department under: "Technology"
   - Department head: Select "Ashadhini"
3. Click **"Save"**
4. Verify: New department appears under Technology with Ashadhini as head

### Test Case 2: Add a User
1. Click **"Add User"** button
2. Fill in:
   - Department: "Development"
   - Reporting to: "Santhosh Kumar"
   - Select user: "Yuvaraj"
3. Click **"Add to Organization"**
4. Verify: Yuvaraj appears under Santhosh Kumar in Development

### Test Case 3: Reset Mock Data
1. Toggle **"Demo Mode"** off then on
2. Verify: Data resets to initial state
3. Previously added departments/users are removed

## 🔍 How It Works

### Architecture Flow

```
Component (OrgStructurePage)
    ↓
Service Layer (mockOrgStructureService)
    ↓
Mock API (mockApi.ts)
    ↓
axios-mock-adapter
    ↓
In-Memory Data Store
```

### Key Functions

#### `mockApi.ts`
- `initializeMockApi()` - Sets up mock endpoints
- `resetMockData()` - Resets data to initial state
- Intercepts axios calls matching `/api/mock/*` pattern

#### `mockOrgStructureService.ts`
- `fetchDepartmentsFromMock()` - Get all departments
- `fetchUsersFromMock()` - Get all users
- `createDepartmentInMock()` - Create department
- `assignUserToOrgInMock()` - Assign user to org
- `buildDepartmentTree()` - Build hierarchy
- `departmentTreeToEmployeeList()` - Convert to flat list

### Data Flow for Adding Department

1. User fills form in `AddDepartmentModal`
2. Modal calls `createDepartmentInMock()`
3. Service makes POST to `/api/mock/departments`
4. Mock adapter intercepts request
5. New department added to in-memory store
6. Department head user updated with new department
7. Response returned with new department data
8. Modal closes and success message shown
9. `OrgStructurePage` refreshes and rebuilds tree
10. New department appears in UI

## 🎯 No Hard-Coded Values

All data is now dynamic:

✅ **Departments** - Loaded from mock API  
✅ **Users** - Loaded from mock API  
✅ **Managers** - Filtered from assigned users  
✅ **Unassigned Users** - Filtered from user list  
✅ **Org Tree** - Built from department hierarchy  
✅ **User Counts** - Calculated from actual data  

## 🔄 Live Updates

The system updates in real-time:

- Add department → Tree updates immediately
- Add user → Appears under correct manager
- User count badges update automatically
- Dropdowns refresh with new data

## 🛠 Customization

### Adding More Mock Users

Edit `src/services/mockApi.ts`:

```typescript
let mockUsers: User[] = [
  // ... existing users
  {
    id: 'user-11',
    name: 'New User',
    email: 'newuser@company.com',
    role: 'Employee',
    departmentId: 'dept-8',
    managerId: null,
    isAssignedToOrg: false, // Set false for unassigned users
    createdAt: '2024-01-11T00:00:00Z',
  },
];
```

### Adding More Mock Departments

```typescript
let mockDepartments: Department[] = [
  // ... existing departments
  {
    id: 'dept-9',
    name: 'Quality Assurance',
    description: 'QA Team',
    parentDepartmentId: 'dept-3',
    departmentHeadId: 'user-11',
    createdAt: '2024-01-09T00:00:00Z',
    isActive: true,
  },
];
```

### Changing API Delay

In `mockApi.ts`, find:

```typescript
mockAdapter = new MockAdapter(axiosInstance, { delayResponse: 300 });
```

Change `300` to your desired delay in milliseconds.

## 🐛 Troubleshooting

### Issue: "Mock API not initialized"
**Solution:** Ensure `initializeMockApi()` is called. It's automatically called when importing the service.

### Issue: Dropdowns are empty
**Solution:** 
1. Check browser console for errors
2. Verify demo mode is enabled
3. Check if mock data loaded: `console.log` in loadData()

### Issue: Data doesn't persist after refresh
**Expected Behavior:** Mock data is in-memory only. It resets on page refresh. For persistence, use localStorage or connect to real API.

### Issue: TypeScript errors
**Solution:** Ensure all types are imported:
```typescript
import type { Department, User } from '../../services/mockApi';
```

## 📝 Integration with Real API

When ready to connect to your real backend:

1. Keep mock API files for development/testing
2. Set `isDemoMode = false` in components
3. Ensure your real API endpoints match the expected response format:

```typescript
// Department Response
{
  success: true,
  data: Department[],
  total: number
}

// User Response
{
  success: true,
  data: User[],
  total: number
}
```

4. Update the API endpoint URLs in your real service files
5. Map your backend response to match the `Department` and `User` types

## 🎉 Summary

You now have a fully functional mock API-based organization structure system with:

✅ Complete CRUD operations  
✅ Dynamic department hierarchy  
✅ Dynamic dropdowns (no hard-coded values)  
✅ Live UI updates  
✅ User count badges  
✅ Automatic tree rendering  
✅ Proper validation  
✅ Success/error messages  
✅ Modern, clean UI  

The system is ready for demo/testing and can easily be switched to real API when needed.

## 📚 Additional Resources

- [axios-mock-adapter Documentation](https://github.com/ctimmerm/axios-mock-adapter)
- [React Organizational Chart](https://github.com/daniel-hauser/react-organizational-chart)
- [MUI Components](https://mui.com/)

---

**Need Help?** Check the console logs for detailed debugging information. All service calls log their operations with emoji prefixes:
- 🔵 Mock API calls
- ✅ Successful operations
- ❌ Errors
- 📊 Data fetching
- 🎯 Demo mode operations

