/**
 * Organization Structure Service
 * Handles API calls for org structure data
 */

import { API_ENDPOINTS, AUTH_CONFIG } from '../constants/api';
import { OrgEmployee, OrgStructureResponse } from '../types/orgStructure';

import { apiService } from './api';

/**
 * Fetch all employees with their manager relationships for org structure
 */
export async function fetchOrgStructure(): Promise<OrgEmployee[]> {
  try {
    const token = localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
    const workspaceId = localStorage.getItem('workspaceId') ?? '';

    // Fetch all employees without pagination (or with high limit)
    const { data } = await apiService.get<any>(
      `${API_ENDPOINTS.EMPLOYEES.LIST}?limit=1000&offset=0`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-workspace-id': workspaceId,
        },
      }
    );

    console.log('✅ Org Structure API response:', data);

    // Transform the API response to match OrgEmployee interface
    const employees = (data?.employees || data || []) as any[];

    return employees.map((emp: any) => ({
      id: emp.id || emp.employee_id || emp.employeeId,
      name: emp.name || emp.fullName || emp.full_name || 'Unknown',
      role: emp.role || emp.designation || emp.position || 'Employee',
      email: emp.email || '',
      department: emp.department || emp.department_name || '',
      designation: emp.designation || emp.designation_name || '',
      profilePic: emp.profilePic || emp.profile_pic || emp.avatar,
      managerId: emp.managerId || emp.manager_id || emp.reportsTo || null,
      employeeCode: emp.employeeCode || emp.employee_code,
      joiningDate: emp.joiningDate || emp.joining_date,
    }));
  } catch (error) {
    console.error('❌ Failed to fetch org structure:', error);
    return [];
  }
}

/**
 * Fetch mock org structure data for development/testing
 * Now uses the mock API service
 */
export async function getMockOrgStructure(): Promise<OrgEmployee[]> {
  try {
    const {
      fetchOrgStructureFromMock,
      departmentTreeToEmployeeList,
      buildDepartmentTree,
    } = await import('./mockOrgStructureService');

    const orgData = await fetchOrgStructureFromMock();
    const deptTree = buildDepartmentTree(orgData.departments, orgData.users);
    const employees = departmentTreeToEmployeeList(deptTree);

    console.log('✅ Mock org structure loaded:', employees);
    return employees;
  } catch (error) {
    console.error('❌ Error loading mock org structure:', error);
    // Fallback to static data
    return [
      {
        id: 'user-1',
        name: 'Renjith & Radha',
        role: 'Founder / CEO',
        email: 'ceo@company.com',
        department: 'Executive',
        managerId: null,
      },
      {
        id: 'user-2',
        name: 'Chithambaram',
        role: 'Operations Head',
        email: 'om@company.com',
        department: 'Operations',
        managerId: 'user-1',
      },
      {
        id: 'user-3',
        name: 'Ajith Kumar',
        role: 'Technology Head',
        email: 'tl@company.com',
        department: 'Technology',
        managerId: 'user-2',
      },
      {
        id: 'user-4',
        name: 'Angelín',
        role: 'Marketing Head',
        email: 'marketing@company.com',
        department: 'Marketing',
        managerId: 'user-3',
      },
      {
        id: 'user-5',
        name: 'Arvind Swamy',
        role: 'Media Head',
        email: 'video@company.com',
        department: 'Media',
        managerId: 'user-3',
      },
      {
        id: 'user-6',
        name: 'Gopika',
        role: 'Design Head',
        email: 'design@company.com',
        department: 'Design',
        managerId: 'user-3',
      },
      {
        id: 'user-7',
        name: 'Pradeepkumar',
        role: 'Hardware Head',
        email: 'hardware@company.com',
        department: 'Hardware',
        managerId: 'user-3',
      },
      {
        id: 'user-8',
        name: 'Santhosh Kumar',
        role: 'Development Head',
        email: 'dev@company.com',
        department: 'Development',
        managerId: 'user-3',
      },
    ];
  }
}
