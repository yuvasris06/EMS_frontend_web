/**
 * Mock API Service
 * Simple in-memory mock service (no external dependencies needed)
 */

// =====================
// Types
// =====================
export interface Department {
  id: string;
  name: string;
  description?: string;
  parentDepartmentId?: string | null;
  departmentHeadId: string;
  createdAt: string;
  isActive: boolean;
}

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

// =====================
// Mock Data Store
// =====================
let mockDepartments: Department[] = [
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
    description: 'Operational Management',
    parentDepartmentId: 'dept-1',
    departmentHeadId: 'user-2',
    createdAt: '2024-01-02T00:00:00Z',
    isActive: true,
  },
  {
    id: 'dept-3',
    name: 'Technology',
    description: 'Technology and Development',
    parentDepartmentId: 'dept-2',
    departmentHeadId: 'user-3',
    createdAt: '2024-01-03T00:00:00Z',
    isActive: true,
  },
  {
    id: 'dept-4',
    name: 'Marketing',
    description: 'Marketing and Communications',
    parentDepartmentId: null,
    departmentHeadId: 'user-4',
    createdAt: '2024-01-04T00:00:00Z',
    isActive: true,
  },
  {
    id: 'dept-5',
    name: 'Video Editor',
    description: 'Video Editing',
    parentDepartmentId: null,
    departmentHeadId: 'user-5',
    createdAt: '2024-01-05T00:00:00Z',
    isActive: true,
  },
  {
    id: 'dept-6',
    name: 'Designer',
    description: 'Creative Design',
    parentDepartmentId: null,
    departmentHeadId: 'user-6',
    createdAt: '2024-01-06T00:00:00Z',
    isActive: true,
  },
  {
    id: 'dept-7',
    name: 'Hardware',
    description: 'Hardware Engineering',
    parentDepartmentId: null,
    departmentHeadId: 'user-7',
    createdAt: '2024-01-07T00:00:00Z',
    isActive: true,
  },
  {
    id: 'dept-8',
    name: 'Developing',
    description: 'Software Development',
    parentDepartmentId: null,
    departmentHeadId: 'user-8',
    createdAt: '2024-01-08T00:00:00Z',
    isActive: true,
  },
];

let mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'Renjith & Radha',
    email: 'ceo@company.com',
    role: 'Founder(CEO)',
    departmentId: 'dept-1',
    managerId: null,
    isAssignedToOrg: true,
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'user-2',
    name: 'Chithambaram',
    email: 'om@company.com',
    role: 'Operational Manager',
    departmentId: 'dept-2',
    managerId: 'user-1',
    isAssignedToOrg: true,
    createdAt: '2024-01-02T00:00:00Z',
  },
  {
    id: 'user-3',
    name: 'Ajith Kumar',
    email: 'tl@company.com',
    role: 'Team Leader(TL)',
    departmentId: 'dept-3',
    managerId: 'user-2',
    isAssignedToOrg: true,
    createdAt: '2024-01-03T00:00:00Z',
  },
  {
    id: 'user-4',
    name: 'Angelin',
    email: 'marketing@company.com',
    role: 'Marketing',
    departmentId: 'dept-4',
    managerId: 'user-3',
    isAssignedToOrg: true,
    createdAt: '2024-01-04T00:00:00Z',
  },
  {
    id: 'user-5',
    name: 'Arvind Swamy',
    email: 'video@company.com',
    role: 'Video Editor',
    departmentId: 'dept-5',
    managerId: 'user-3',
    isAssignedToOrg: true,
    createdAt: '2024-01-05T00:00:00Z',
  },
  {
    id: 'user-6',
    name: 'Gopika',
    email: 'design@company.com',
    role: 'Designer',
    departmentId: 'dept-6',
    managerId: 'user-3',
    isAssignedToOrg: true,
    createdAt: '2024-01-06T00:00:00Z',
  },
  {
    id: 'user-7',
    name: 'Pradeepkumar',
    email: 'hardware@company.com',
    role: 'Hardware',
    departmentId: 'dept-7',
    managerId: 'user-3',
    isAssignedToOrg: true,
    createdAt: '2024-01-07T00:00:00Z',
  },
  {
    id: 'user-8',
    name: 'Santhosh Kumar',
    email: 'dev@company.com',
    role: 'Senior Developer',
    departmentId: 'dept-8',
    managerId: 'user-3',
    isAssignedToOrg: true,
    createdAt: '2024-01-08T00:00:00Z',
  },
  // Additional users under Santhosh Kumar
  {
    id: 'user-9',
    name: 'Ashadhini',
    email: 'ashadhini@company.com',
    role: 'Junior Developer',
    departmentId: 'dept-8',
    managerId: 'user-8',
    isAssignedToOrg: true,
    createdAt: '2024-01-09T00:00:00Z',
  },
  {
    id: 'user-10',
    name: 'Yuvasri',
    email: 'yuvasri@company.com',
    role: 'Junior Developer',
    departmentId: 'dept-8',
    managerId: 'user-8',
    isAssignedToOrg: true,
    createdAt: '2024-01-10T00:00:00Z',
  },
  {
    id: 'user-11',
    name: 'Lakshmi Narayanan',
    email: 'lakshmi@company.com',
    role: 'QA Engineer',
    departmentId: '',
    managerId: null,
    isAssignedToOrg: false,
    createdAt: '2024-01-11T00:00:00Z',
  },
  {
    id: 'user-12',
    name: 'Rohit Varma',
    email: 'rohit@company.com',
    role: 'Business Analyst',
    departmentId: '',
    managerId: null,
    isAssignedToOrg: false,
    createdAt: '2024-01-12T00:00:00Z',
  },
];

// =====================
// Helper to simulate API delay
// =====================
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

// =====================
// Mock API Functions
// =====================

/**
 * GET /departments - Get all departments
 */
export async function getDepartments(): Promise<{ success: boolean; data: Department[]; total: number }> {
  await delay();
  console.log('🔵 Mock API: GET /departments');
  return {
    success: true,
    data: [...mockDepartments],
    total: mockDepartments.length,
  };
}

/**
 * GET /users - Get all users
 * @param unassignedOnly - If true, only return unassigned users
 */
export async function getUsers(unassignedOnly: boolean = false): Promise<{ success: boolean; data: User[]; total: number }> {
  await delay();
  console.log('🔵 Mock API: GET /users', { unassignedOnly });
  
  const filteredUsers = unassignedOnly
    ? mockUsers.filter((u) => !u.isAssignedToOrg)
    : mockUsers;
  
  return {
    success: true,
    data: [...filteredUsers],
    total: filteredUsers.length,
  };
}

/**
 * GET /users/:id - Get a specific user
 */
export async function getUserById(id: string): Promise<{ success: boolean; data?: User; message?: string }> {
  await delay();
  console.log('🔵 Mock API: GET /users/:id', id);
  
  const user = mockUsers.find((u) => u.id === id);
  
  if (user) {
    return { success: true, data: user };
  }
  return { success: false, message: 'User not found' };
}

/**
 * POST /departments - Create a new department
 */
export async function createDepartment(payload: {
  name: string;
  description?: string;
  parentDepartmentId?: string;
  departmentHeadId: string;
}): Promise<{ success: boolean; data?: Department; message: string }> {
  await delay();
  console.log('🔵 Mock API: POST /departments', payload);
  
  const newDepartment: Department = {
    id: `dept-${Date.now()}`,
    name: payload.name,
    description: payload.description,
    parentDepartmentId: payload.parentDepartmentId || null,
    departmentHeadId: payload.departmentHeadId,
    createdAt: new Date().toISOString(),
    isActive: true,
  };
  
  mockDepartments.push(newDepartment);
  
  // Update the department head's department
  const headUser = mockUsers.find((u) => u.id === payload.departmentHeadId);
  if (headUser) {
    headUser.departmentId = newDepartment.id;
    headUser.role = `${payload.name} Head`;
    headUser.isAssignedToOrg = true;
    // Set manager to parent department head if specified
    if (payload.parentDepartmentId) {
      const parentDept = mockDepartments.find((d) => d.id === payload.parentDepartmentId);
      if (parentDept) {
        headUser.managerId = parentDept.departmentHeadId;
      }
    }
  }
  
  console.log('✅ Created department:', newDepartment);
  return {
    success: true,
    data: newDepartment,
    message: 'Department created successfully',
  };
}

/**
 * POST /users - Assign user to organization
 */
export async function assignUserToOrg(payload: {
  userId: string;
  managerId: string;
  departmentId: string;
}): Promise<{ success: boolean; data?: User; message: string }> {
  await delay();
  console.log('🔵 Mock API: POST /users', payload);
  
  // Find the user
  const user = mockUsers.find((u) => u.id === payload.userId);
  
  if (!user) {
    return { success: false, message: 'User not found' };
  }
  
  // Update user with manager and department
  user.managerId = payload.managerId;
  user.departmentId = payload.departmentId;
  user.isAssignedToOrg = true;
  
  console.log('✅ Assigned user to org:', user);
  return {
    success: true,
    data: user,
    message: 'User assigned to organization successfully',
  };
}

/**
 * DELETE /departments/:id - Delete a department
 */
export async function deleteDepartment(id: string): Promise<{ success: boolean; message: string }> {
  await delay();
  console.log('🔵 Mock API: DELETE /departments/:id', id);
  
  const index = mockDepartments.findIndex((d) => d.id === id);
  
  if (index === -1) {
    return { success: false, message: 'Department not found' };
  }
  
  mockDepartments.splice(index, 1);
  
  return { success: true, message: 'Department deleted successfully' };
}

/**
 * GET /org-structure - Get complete org structure
 */
export async function getOrgStructure(): Promise<{ success: boolean; data: { departments: Department[]; users: User[] } }> {
  await delay();
  console.log('🔵 Mock API: GET /org-structure');
  
  // Only return assigned users
  const assignedUsers = mockUsers.filter((u) => u.isAssignedToOrg);
  
  return {
    success: true,
    data: {
      departments: [...mockDepartments],
      users: [...assignedUsers],
    },
  };
}

/**
 * Reset mock data to initial state
 */
export function resetMockData(): void {
  console.log('🔄 Resetting mock data to initial state');
  
  mockDepartments = [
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
      description: 'Operational Management',
      parentDepartmentId: 'dept-1',
      departmentHeadId: 'user-2',
      createdAt: '2024-01-02T00:00:00Z',
      isActive: true,
    },
    {
      id: 'dept-3',
      name: 'Technology',
      description: 'Technology and Development',
      parentDepartmentId: 'dept-2',
      departmentHeadId: 'user-3',
      createdAt: '2024-01-03T00:00:00Z',
      isActive: true,
    },
    {
      id: 'dept-4',
      name: 'Marketing',
      description: 'Marketing and Communications',
      parentDepartmentId: 'dept-3',
      departmentHeadId: 'user-4',
      createdAt: '2024-01-04T00:00:00Z',
      isActive: true,
    },
    {
      id: 'dept-5',
      name: 'Media',
      description: 'Media Production',
      parentDepartmentId: 'dept-3',
      departmentHeadId: 'user-5',
      createdAt: '2024-01-05T00:00:00Z',
      isActive: true,
    },
    {
      id: 'dept-6',
      name: 'Design',
      description: 'Creative Design',
      parentDepartmentId: 'dept-3',
      departmentHeadId: 'user-6',
      createdAt: '2024-01-06T00:00:00Z',
      isActive: true,
    },
    {
      id: 'dept-7',
      name: 'Hardware',
      description: 'Hardware Engineering',
      parentDepartmentId: 'dept-3',
      departmentHeadId: 'user-7',
      createdAt: '2024-01-07T00:00:00Z',
      isActive: true,
    },
    {
      id: 'dept-8',
      name: 'Development',
      description: 'Software Development',
      parentDepartmentId: 'dept-3',
      departmentHeadId: 'user-8',
      createdAt: '2024-01-08T00:00:00Z',
      isActive: true,
    },
  ];
  
  mockUsers = [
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
      id: 'user-2',
      name: 'Chithambaram',
      email: 'om@company.com',
      role: 'Operations Head',
      departmentId: 'dept-2',
      managerId: 'user-1',
      isAssignedToOrg: true,
      createdAt: '2024-01-02T00:00:00Z',
    },
    {
      id: 'user-3',
      name: 'Ajith Kumar',
      email: 'tl@company.com',
      role: 'Technology Head',
      departmentId: 'dept-3',
      managerId: 'user-2',
      isAssignedToOrg: true,
      createdAt: '2024-01-03T00:00:00Z',
    },
    {
      id: 'user-4',
      name: 'Angelín',
      email: 'marketing@company.com',
      role: 'Marketing Head',
      departmentId: 'dept-4',
      managerId: 'user-3',
      isAssignedToOrg: true,
      createdAt: '2024-01-04T00:00:00Z',
    },
    {
      id: 'user-5',
      name: 'Arvind Swamy',
      email: 'video@company.com',
      role: 'Media Head',
      departmentId: 'dept-5',
      managerId: 'user-3',
      isAssignedToOrg: true,
      createdAt: '2024-01-05T00:00:00Z',
    },
    {
      id: 'user-6',
      name: 'Gopika',
      email: 'design@company.com',
      role: 'Design Head',
      departmentId: 'dept-6',
      managerId: 'user-3',
      isAssignedToOrg: true,
      createdAt: '2024-01-06T00:00:00Z',
    },
    {
      id: 'user-7',
      name: 'Pradeepkumar',
      email: 'hardware@company.com',
      role: 'Hardware Head',
      departmentId: 'dept-7',
      managerId: 'user-3',
      isAssignedToOrg: true,
      createdAt: '2024-01-07T00:00:00Z',
    },
    {
      id: 'user-8',
      name: 'Santhosh Kumar',
      email: 'dev@company.com',
      role: 'Development Head',
      departmentId: 'dept-8',
      managerId: 'user-3',
      isAssignedToOrg: true,
      createdAt: '2024-01-08T00:00:00Z',
    },
    {
      id: 'user-9',
      name: 'Ashadhini',
      email: 'ashadhini@company.com',
      role: 'Employee',
      departmentId: 'dept-8',
      managerId: null,
      isAssignedToOrg: false,
      createdAt: '2024-01-09T00:00:00Z',
    },
    {
      id: 'user-10',
      name: 'Yuvaraj',
      email: 'yuvaraj@company.com',
      role: 'Employee',
      departmentId: 'dept-8',
      managerId: null,
      isAssignedToOrg: false,
      createdAt: '2024-01-10T00:00:00Z',
    },
  ];
}

// Export for backwards compatibility
export function initializeMockApi() {
  console.log('✅ Mock API initialized (simple in-memory version)');
}

export default {
  getDepartments,
  getUsers,
  getUserById,
  createDepartment,
  assignUserToOrg,
  deleteDepartment,
  getOrgStructure,
  resetMockData,
  initializeMockApi,
};
