/**
 * Mock Organization Structure Service
 * Uses simple in-memory mock API (no external dependencies)
 */

import {
  getDepartments,
  getUsers,
  getOrgStructure,
  createDepartment as createDept,
  assignUserToOrg as assignUser,
  Department,
  User,
} from './mockApi';

// =====================
// Types
// =====================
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

export interface OrgStructureData {
  departments: Department[];
  users: User[];
}

// =====================
// API Functions
// =====================

/**
 * Fetch all departments
 */
export async function fetchDepartmentsFromMock(): Promise<Department[]> {
  try {
    const response = await getDepartments();
    console.log('✅ Fetched departments:', response);
    return response.data || [];
  } catch (error) {
    console.error('❌ Error fetching departments:', error);
    return [];
  }
}

/**
 * Fetch all users
 * @param unassignedOnly - If true, only return users not assigned to org
 */
export async function fetchUsersFromMock(
  unassignedOnly: boolean = false
): Promise<User[]> {
  try {
    const response = await getUsers(unassignedOnly);
    console.log('✅ Fetched users:', response);
    return response.data || [];
  } catch (error) {
    console.error('❌ Error fetching users:', error);
    return [];
  }
}

/**
 * Fetch complete org structure
 */
export async function fetchOrgStructureFromMock(): Promise<OrgStructureData> {
  try {
    const response = await getOrgStructure();
    console.log('✅ Fetched org structure:', response);
    return response.data || { departments: [], users: [] };
  } catch (error) {
    console.error('❌ Error fetching org structure:', error);
    return { departments: [], users: [] };
  }
}

/**
 * Create a new department
 */
export async function createDepartmentInMock(data: {
  name: string;
  description?: string;
  parentDepartmentId?: string;
  departmentHeadId: string;
}): Promise<{ success: boolean; data?: Department; message?: string }> {
  try {
    const response = await createDept(data);
    console.log('✅ Created department:', response);
    return {
      success: response.success,
      data: response.data,
      message: response.message,
    };
  } catch (error: any) {
    console.error('❌ Error creating department:', error);
    return {
      success: false,
      message: error?.message || 'Failed to create department',
    };
  }
}

/**
 * Assign a user to the org structure
 */
export async function assignUserToOrgInMock(data: {
  userId: string;
  managerId: string;
  departmentId: string;
}): Promise<{ success: boolean; data?: User; message?: string }> {
  try {
    const response = await assignUser(data);
    console.log('✅ Assigned user:', response);
    return {
      success: response.success,
      data: response.data,
      message: response.message,
    };
  } catch (error: any) {
    console.error('❌ Error assigning user:', error);
    return {
      success: false,
      message: error?.message || 'Failed to assign user',
    };
  }
}

// =====================
// Utility Functions
// =====================

/**
 * Build department hierarchy tree
 */
export function buildDepartmentTree(
  departments: Department[],
  users: User[]
): DepartmentNode | null {
  if (departments.length === 0) return null;

  // Create a map for quick lookup
  const deptMap = new Map<string, DepartmentNode>();
  const usersByDept = new Map<string, User[]>();

  // Group users by department
  users.forEach(user => {
    if (!usersByDept.has(user.departmentId)) {
      usersByDept.set(user.departmentId, []);
    }
    usersByDept.get(user.departmentId)!.push(user);
  });

  // Initialize department nodes
  departments.forEach(dept => {
    const deptHead = users.find(u => u.id === dept.departmentHeadId);
    const deptUsers = usersByDept.get(dept.id) || [];

    if (deptHead) {
      deptMap.set(dept.id, {
        id: dept.id,
        name: dept.name,
        description: dept.description,
        parentDepartmentId: dept.parentDepartmentId,
        departmentHead: deptHead,
        children: [],
        users: deptUsers.filter(u => u.id !== dept.departmentHeadId), // Exclude head
        userCount: deptUsers.length,
      });
    }
  });

  // Build hierarchy
  let root: DepartmentNode | null = null;

  departments.forEach(dept => {
    const node = deptMap.get(dept.id);
    if (!node) return;

    if (!dept.parentDepartmentId) {
      root = node;
    } else {
      const parent = deptMap.get(dept.parentDepartmentId);
      if (parent) {
        parent.children.push(node);
      } else if (!root) {
        root = node;
      }
    }
  });

  return root;
}

/**
 * Convert department tree to flat employee list for org chart
 * (backwards compatible with existing org chart component)
 */
export function departmentTreeToEmployeeList(
  deptNode: DepartmentNode | null
): any[] {
  if (!deptNode) return [];

  const employees: any[] = [];

  function traverse(node: DepartmentNode, parentId: string | null = null) {
    // Add department head
    employees.push({
      id: node.departmentHead.id,
      name: node.departmentHead.name,
      role: node.departmentHead.role,
      email: node.departmentHead.email,
      department: node.name,
      managerId: parentId,
    });

    // Add other users in this department (reporting to head)
    node.users.forEach(user => {
      employees.push({
        id: user.id,
        name: user.name,
        role: user.role,
        email: user.email,
        department: node.name,
        managerId: user.managerId || node.departmentHead.id,
      });
    });

    // Recursively add child departments
    node.children.forEach(child => {
      traverse(child, node.departmentHead.id);
    });
  }

  traverse(deptNode);
  return employees;
}

/**
 * Get all users who can be managers (already assigned to org)
 */
export function getAvailableManagers(users: User[]): User[] {
  return users.filter(u => u.isAssignedToOrg);
}

/**
 * Get users available to be assigned (not yet in org structure)
 */
export function getUnassignedUsers(users: User[]): User[] {
  return users.filter(u => !u.isAssignedToOrg);
}

/**
 * Build org tree matching the exact structure from reference image
 * Structure: CEO → Operational Manager → Team Leader → Department Boxes → Department Heads → Users
 */
export function departmentTreeToOrgNodes(
  departments: Department[],
  users: User[]
): any {
  if (departments.length === 0 || users.length === 0) return null;

  // Find root user (CEO/Founder - no manager)
  const rootUser = users.find(u => !u.managerId && u.isAssignedToOrg);
  if (!rootUser) return null;

  const departmentNameById = new Map<string, string>();
  departments.forEach(dept => {
    departmentNameById.set(dept.id, dept.name);
  });

  // Departments to exclude from showing as boxes (Operations and Technology)
  const excludedDeptNames = ['Operations', 'Technology', 'Executive'];

  // Helper function to build user nodes recursively
  function buildUserNode(userId: string, parentId: string | null): any {
    const user = users.find(u => u.id === userId);
    if (!user) return null;

    const departmentName =
      user.departmentId && departmentNameById.has(user.departmentId)
        ? departmentNameById.get(user.departmentId)
        : '';

    // Find direct reports
    const directReports = users.filter(
      u => u.managerId === userId && u.isAssignedToOrg
    );

    // Check if any direct reports are department heads (excluding Operations, Technology, Executive)
    const deptHeadReports = directReports.filter(report => {
      const dept = departments.find(d => d.departmentHeadId === report.id);
      return dept && !excludedDeptNames.includes(dept.name);
    });

    // If this user has multiple department heads as direct reports, show department boxes
    if (deptHeadReports.length > 0) {
      // Calculate actual user count (department heads count as users)
      const actualUserCount =
        deptHeadReports.length +
        directReports.filter(report => {
          const dept = departments.find(d => d.departmentHeadId === report.id);
          return !dept || excludedDeptNames.includes(dept.name);
        }).length;

      const userNode: any = {
        id: user.id,
        name: user.name,
        role: user.role,
        email: user.email,
        department: departmentName || user.departmentId,
        managerId: parentId,
        nodeType: 'person',
        subordinatesCount: actualUserCount,
        children: [],
      };

      // Add department boxes for each department head (excluding Operations, Technology)
      deptHeadReports.forEach(report => {
        const dept = departments.find(d => d.departmentHeadId === report.id);
        if (dept && !excludedDeptNames.includes(dept.name)) {
          // Create department box
          const deptNode: any = {
            id: `dept-${dept.id}`,
            name: dept.name,
            role: 'Department',
            email: '',
            department: dept.name,
            managerId: userId,
            nodeType: 'department',
            departmentId: dept.id,
            children: [],
          };

          // Add department head under department box
          const headNode = buildUserNode(report.id, `dept-${dept.id}`);
          if (headNode) {
            deptNode.children.push(headNode);
          }

          userNode.children.push(deptNode);
        }
      });

      // Add non-department-head reports directly (including Operations and Technology heads)
      const regularReports = directReports.filter(report => {
        const dept = departments.find(d => d.departmentHeadId === report.id);
        return !dept || excludedDeptNames.includes(dept.name);
      });

      regularReports.forEach(report => {
        const reportNode = buildUserNode(report.id, userId);
        if (reportNode) {
          userNode.children.push(reportNode);
        }
      });

      return userNode;
    } else {
      // Regular user node - no department boxes needed
      const userNode: any = {
        id: user.id,
        name: user.name,
        role: user.role,
        email: user.email,
        department: departmentName || user.departmentId,
        managerId: parentId,
        nodeType: 'person',
        subordinatesCount: directReports.length,
        children: [],
      };

      // Add all direct reports
      directReports.forEach(report => {
        const reportNode = buildUserNode(report.id, userId);
        if (reportNode) {
          userNode.children.push(reportNode);
        }
      });

      return userNode;
    }
  }

  return buildUserNode(rootUser.id, null);
}

// Re-export types for convenience
export type { Department, User } from './mockApi';
